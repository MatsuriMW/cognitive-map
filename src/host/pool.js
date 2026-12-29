import { moment } from "obsidian";
import { POOL_TTL_MS, RECENT_HALF_LIFE_MS } from "../core/constants.js";
import { CARD_TAG_DETECT_RE, CLOZE_DETECT_RE, LIST_PREFIX_RE, cardText, extractClozeBlanks, isForeignText, listEnds, plain, stripBlockId, stripCardMarks } from "../core/card-text.js";
import { detectCardType, isTutorQueueLine, parseCardTypes, parseCwMeta } from "../core/card-meta.js";
import { extractWikiLinks, getInboxDir } from "../core/item-ref.js";
import { buildPrivateRe, posNum, sleep, split, splitLines, trimSlashes, withTrailingSlash } from "../core/utils.js";
import { markInternalWrite, restoreExact, swapExactBlock } from "./vault-edit.js";

const nowMs = () => (typeof performance !== "undefined" ? performance.now() : Date.now());
export const allCards = (pool) => [...(pool?.card || []), ...(pool?.cloze || [])];

export class CardPool {
    constructor(plugin) {
        this.plugin = plugin;
        this._cache = null;
        this._walkPromise = null;
        this._walkGen = 0;
        this._fileCache = new Map();
        this._fileCacheSig = "";
    }

    get cache() { return this._cache; }
    set cache(v) {
        this._cache = v;
        if (!v) { this._walkGen++; this._walkPromise = null; }
    }

    excludeList() { return split(this.plugin.settings.excludeFolders); }

    privateRe() { return buildPrivateRe(this.plugin.settings.privateLinks); }

    langOn() { return !!(String(this.plugin.settings.langPattern).trim() || this.plugin.settings.langGuess); }

    // 日记：文件夹和日期格式跟核心「日记」插件（设置里填了文件夹就用填的）
    dailyCfg() {
        const o = this.plugin.app.internalPlugins?.getPluginById?.("daily-notes")?.instance?.options || {};
        return {
            folder: trimSlashes(this.plugin.settings.journalFolder || o.folder || ""),
            format: o.format || "YYYY-MM-DD",
        };
    }

    journalDate(file, cfg = null) {
        const { folder, format } = cfg || this.dailyCfg();
        if (folder && !file.path.startsWith(folder + "/")) return null;
        if (format === "YYYY-MM-DD" && !/^\d{4}-\d{2}-\d{2}$/.test(file.basename)) return null;
        const d = moment(file.basename, format, true);
        return d.isValid() ? d : null;
    }

    async allKnowledge() {
        return allCards(await this.walk());
    }

    // 卡池：#card 卡片、==挖空== 所在的列表项（连同子项）。全库扫一遍要读文件，结果留 10 分钟
    walk() {
        if (this._cache && Date.now() - this._cache.at < POOL_TTL_MS) return Promise.resolve(this._cache);
        if (this._walkPromise) return this._walkPromise;
        const gen = this._walkGen;
        const run = this._walkImpl(gen).then((pool) => {
            if (gen === this._walkGen) this._cache = pool;
            return pool;
        }).finally(() => {
            if (this._walkPromise === run) this._walkPromise = null;
        });
        this._walkPromise = run;
        return run;
    }

    async _walkImpl(gen = this._walkGen) {
        const p = this.plugin, s = p.settings, mc = p.app.metadataCache;
        const ex = this.excludeList(), exPrefixes = ex.map(withTrailingSlash), priv = this.privateRe();
        const inboxDir = getInboxDir(p);
        const dc = this.dailyCfg();
        const isInbox = (fp) => !!inboxDir && (fp === inboxDir || fp.startsWith(inboxDir + "/"));
        const isEx = (fp) => ex.some((x, i) => fp === x || fp.startsWith(exPrefixes[i]));
        const typeRules = parseCardTypes(s.cardTypes);
        const settingsSig = [
            inboxDir, s.excludeFolders, s.privateLinks, s.cardTypes,
            s.langPattern, s.langExcept, !!s.langGuess, s.knowledgeFolders,
            dc.folder, dc.format,
        ].join("\0");
        if (this._fileCacheSig !== settingsSig) {
            this._fileCache.clear();
            this._fileCacheSig = settingsSig;
        }
        const pool = { card: [], cloze: [], inbox: [], tutor: [], at: Date.now() };
        let langRe = null;
        try {
            langRe = String(s.langPattern).trim() ? new RegExp(s.langPattern) : null;
        } catch (e) { console.warn("[card-walk] 语言类规则写错了", e); }
        const langExcept = new Set(split(s.langExcept));
        const langName = (n) => !!langRe && langRe.test(n) && !langExcept.has(n);
        const knowledge = split(s.knowledgeFolders).map(withTrailingSlash);

        const parseFile = (f, raw, inInbox, fc) => {
            const out = { card: [], cloze: [], inbox: [], tutor: [] };
            if (!CARD_TAG_DETECT_RE.test(raw) && !CLOZE_DETECT_RE.test(raw) && !(inInbox && /#ct\/tutor(?![\w-])/i.test(raw))) return out;
            const L = splitLines(raw);
            const c = fc || {};
            const items = c.listItems || [];
            const jd = this.journalDate(f, dc), born = jd ? jd.valueOf() : f.stat.ctime;
            const dIso = inInbox ? moment(f.basename, "YYYY-MM-DD", true) : null;
            const draftDateIso = inInbox ? (dIso.isValid() ? f.basename : moment(f.stat.ctime).format("YYYY-MM-DD")) : "";
            const draftAt = inInbox ? (dIso.isValid() ? dIso.valueOf() : f.stat.ctime) : born;
            const skip = new Set();
            const owner = Array.from({ length: L.length }, () => null), endOf = listEnds(items);
            for (const sec of c.sections || []) {
                const s0 = sec.position.start.line, e0 = sec.position.end.line;
                const secBox = { s: s0, e: e0 };
                if (sec.type === "code" || sec.type === "yaml") {
                    for (let i = s0; i <= e0; i++) skip.add(i);
                }
                for (let i = s0; i <= e0 && i < L.length; i++) owner[i] = secBox;
            }
            for (const it of items) {
                const st = it.position.start.line;
                for (let i = st; i <= it.position.end.line && i < L.length; i++) owner[i] = st;
            }
            const blockAt = (k) => {
                const o = owner[k];
                if (o == null) return { s: k, e: k };
                return typeof o === "number" ? { s: o, e: endOf.get(o) } : o;
            };
            const linksAt = new Map();
            for (const l of c.links || []) {
                const k = l.position.start.line;
                if (!linksAt.has(k)) linksAt.set(k, []);
                linksAt.get(k).push(l.link.split("|")[0].split("#")[0].trim());
            }
            const lineItem = new Map(items.map((x) => [x.position.start.line, x]));
            const chain = (s0) => {
                const ch = [s0];
                let x = lineItem.get(s0), d = 0;
                while (x && x.parent >= 0 && x.parent !== x.position.start.line && d++ < 30) {
                    ch.push(x.parent);
                    x = lineItem.get(x.parent);
                }
                return ch;
            };
            const collectBlockLinks = (s0, e0, ch) => {
                const res = [];
                for (const k2 of ch) {
                    const list = linksAt.get(k2);
                    if (list) for (const item of list) res.push(item);
                }
                for (let k2 = s0 + 1; k2 <= e0; k2++) {
                    const list = linksAt.get(k2);
                    if (list) for (const item of list) res.push(item);
                }
                return res;
            };
            const isLang = (kind, names, text) => {
                if (names.some(langName)) return true;
                if (!s.langGuess || kind !== "cloze") return false;
                if (knowledge.length && names.some((x) => {
                    const dest = mc.getFirstLinkpathDest(x, f.path)?.path;
                    return dest && knowledge.some((k) => dest.startsWith(k));
                })) return false;
                return isForeignText(text, names.length > 0);
            };
            const ctxOf = (ch) => ch.slice(1).reverse().map((k) => ({
                line: k,
                text: stripBlockId(cardText(L[k] || "").replace(LIST_PREFIX_RE, "")).trim(),
            })).filter((x) => x.text);

            const seen = new Set(), covered = new Uint8Array(L.length), inboxCards = [];
            const targetBucket = (kind) => (inInbox ? inboxCards : out[kind]);
            const add = (kind, k) => {
                const b = blockAt(k);
                // 和 Flashcards 一样：已经包含在上层卡片 / 挖空里的子项不再单算一张
                if (seen.has(b.s) || covered[b.s]) return;
                seen.add(b.s);
                for (let i = b.s + 1; i <= b.e && i < L.length; i++) covered[i] = 1;
                const text = L.slice(b.s, b.e + 1).join("\n");
                if (plain(text).length < 6 || (priv && priv.test(text))) return;
                const ch = chain(b.s);
                const fcLinks = collectBlockLinks(b.s, b.e, ch);
                const textLinks = extractWikiLinks(text, { basename: true, stripMarks: true, excludeCode: true });
                const rawLinks = [...fcLinks, ...textLinks];
                const links = [...new Set(rawLinks.map((x) => x.split("/").pop().toLowerCase()))];
                const ct = detectCardType(L, ch, typeRules);
                targetBucket(kind).push({
                    kind, file: f, line: b.s, end: b.e, text,
                    lang: isLang(kind, rawLinks, text),
                    ctx: ctxOf(ch), at: inInbox ? draftAt : born, links,
                    type: ct?.name || null, typeTag: ct?.tag || null,
                });
            };
            if (inInbox) {
                for (let k = 0; k < L.length; k++) {
                    const line = L[k];
                    if (skip.has(k) || !isTutorQueueLine(line)) continue;
                    out.tutor.push({
                        file: f, line: k, text: line,
                        summary: plain(line.replace(/^\s*-\s+\[\s\]\s+/, "")),
                        meta: parseCwMeta(line), at: draftAt,
                    });
                }
            }
            for (let k = 0; k < L.length; k++) {
                if (!skip.has(k) && !(inInbox && isTutorQueueLine(L[k])) && CARD_TAG_DETECT_RE.test(L[k])) add("card", k);
            }
            for (let k = 0; k < L.length; k++) {
                if (!skip.has(k) && !(inInbox && isTutorQueueLine(L[k])) && CLOZE_DETECT_RE.test(L[k]) && !CARD_TAG_DETECT_RE.test(L[k])) add("cloze", k);
            }
            if (inInbox && inboxCards.length) {
                const groups = new Map();
                for (const card of inboxCards) {
                    const root = chain(card.line).at(-1);
                    if (!groups.has(root)) groups.set(root, []);
                    groups.get(root).push(card);
                }
                for (const [rootLine, cards] of groups) {
                    const o = owner[rootLine];
                    const baseEnd = typeof o === "number" ? endOf.get(rootLine) : o ? o.e : rootLine;
                    const rootEnd = Math.max(baseEnd, ...cards.map((g) => g.end));
                    const rootText = L.slice(rootLine, rootEnd + 1).join("\n");
                    const blankCount = cards.reduce((sum, g) => sum + (g.kind === "cloze" ? extractClozeBlanks(g.text).length : 0), 0);
                    const hasLink = collectBlockLinks(rootLine, rootEnd, chain(rootLine)).length > 0 || extractWikiLinks(rootText, { stripMarks: true, excludeCode: true }).length > 0;
                    const type = cards.find((g) => g.type)?.type || detectCardType(L, [rootLine], typeRules)?.name || null;
                    out.inbox.push({
                        file: f, line: rootLine, end: rootEnd, text: rootText,
                        meta: parseCwMeta(rootText), cardCount: cards.length, blankCount,
                        hasLink, type, cards, at: draftAt, dateIso: draftDateIso,
                    });
                }
            }
            return out;
        };

        const entries = [], misses = [], seenPaths = new Set();
        for (const f of p.app.vault.getMarkdownFiles()) {
            const inInbox = isInbox(f.path);
            if (!inInbox && isEx(f.path)) continue;
            if (inInbox && f.basename.startsWith("_")) continue;
            seenPaths.add(f.path);
            const fc = mc.getFileCache(f) || null;
            const mtime = f.stat?.mtime, size = f.stat?.size;
            const canCache = typeof mtime === "number" && typeof size === "number";
            const hit = canCache ? this._fileCache.get(f.path) : null;
            if (hit && hit.mtime === mtime && hit.size === size && hit.fc === fc && hit.file === f && hit.inInbox === inInbox) {
                entries.push(hit.out);
            } else {
                const slot = { out: null };
                entries.push(slot);
                misses.push({ f, inInbox, fc, mtime, size, canCache, slot });
            }
        }
        for (const path of this._fileCache.keys()) {
            if (!seenPaths.has(path)) this._fileCache.delete(path);
        }

        const BATCH = 16;
        let lastYield = nowMs();
        for (let i = 0; i < misses.length; i += BATCH) {
            if (gen !== this._walkGen) return pool;
            const chunk = misses.slice(i, i + BATCH);
            const raws = await Promise.all(chunk.map((m) => p.app.vault.cachedRead(m.f)));
            if (gen !== this._walkGen) return pool;
            for (let j = 0; j < chunk.length; j++) {
                const m = chunk[j];
                const out = parseFile(m.f, raws[j], m.inInbox, m.fc);
                m.slot.out = out;
                if (m.canCache) {
                    this._fileCache.set(m.f.path, { mtime: m.mtime, size: m.size, fc: m.fc, file: m.f, inInbox: m.inInbox, out });
                }
            }
            if (nowMs() - lastYield >= 16 && i + BATCH < misses.length) {
                await sleep(0);
                lastYield = nowMs();
            }
        }
        for (const item of entries) {
            const out = item.out || item;
            if (out.card.length) pool.card.push(...out.card);
            if (out.cloze.length) pool.cloze.push(...out.cloze);
            if (out.inbox.length) pool.inbox.push(...out.inbox);
            if (out.tutor.length) pool.tutor.push(...out.tutor);
        }
        return pool;
    }

    // 抽卡权重：几项相乘，全是 1 就是纯随机
    drawWeigher(notes) {
        const p = this.plugin, s = p.settings;
        const recent = posNum(s.recentBoost), link = posNum(s.linkBoost), late = posNum(s.dueBoost), now = Date.now();
        const hot = new Set(split(s.boostLinks).map((x) => x.toLowerCase()));
        const keyOf = (it) => (p.scheduler ? p.scheduler.noteKey(it) : p.ankiClient.nidOf(it));
        return (it) =>
            (1 + (recent - 1) * Math.pow(0.5, Math.max(0, now - it.at) / RECENT_HALF_LIFE_MS))
            * (it.links?.some((x) => hot.has(x)) ? link : 1)
            * posNum(s.subjectBoost?.[p.subjects.of(it)])
            * (it.type ? posNum(s.typeBoost?.[it.type], 0.1, 1) : 1)
            * (late > 1 ? Math.pow(late, notes?.late.get(keyOf(it)) || 0) : 1);
    }

    // 把一张卡变回普通文字：改之前核对原文没变；返回撤销回调交由视图展示通知
    async uncard(it) {
        const next = stripCardMarks(it.text, it.kind);
        if (next == null) return { ok: false, reason: "noMark" };
        const vault = this.plugin.app.vault;
        markInternalWrite(this.plugin);
        const res = await swapExactBlock(vault, it.file, it.line, it.text, next);
        if (!res.ok) return { ok: false, reason: "changed" };
        this.cache = null;
        let schedRes = null;
        if (this.plugin.scheduler) {
            try { schedRes = await this.plugin.scheduler.suspendNote(it); } catch { /* 排程不可达仍保留笔记去卡 */ }
        } else {
            const canSuspend = !this.plugin.mobile && this.plugin.settings.ankiReview && typeof this.plugin.ankiClient?.suspendNote === "function";
            const nid = canSuspend ? this.plugin.ankiClient.nidOf(it) : null;
            if (nid) {
                try { schedRes = await this.plugin.ankiClient.suspendNote(nid); } catch { /* Anki 未开或不可达 */ }
            }
        }
        return {
            ok: true,
            undo: async () => {
                markInternalWrite(this.plugin);
                if (!(await restoreExact(vault, it.file, res.after, res.before))) return false;
                if (schedRes?.undo) {
                    try { await schedRes.undo(); } catch { /* 排程不可达时不影响恢复笔记 */ }
                }
                this.cache = null;
                return true;
            },
        };
    }
}
