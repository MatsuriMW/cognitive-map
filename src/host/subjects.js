import { getSemanticEmbedder } from "./bridges.js";
import { t } from "../i18n/i18n.js";
import { cardText, plain } from "../core/card-text.js";
import { fnv, sleep, split, trimSlash } from "../core/utils.js";

// 学科设置 → [{ name, links: Set(小写), folders: [] }]
export function parseSubjects(text) {
    return String(text || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
        const m = l.match(/^([^：:]+)[：:](.*)$/);
        if (!m) return null;
        const [links, folders] = m[2].split("|");
        return {
            name: m[1].trim(),
            links: new Set(split(links).map((x) => x.toLowerCase())),
            folders: split(folders).map(trimSlash),
        };
    }).filter(Boolean);
}

export class SubjectIndex {
    constructor(plugin) {
        this.plugin = plugin;
        this._subsText = null;
        this._subsSig = "";
        this._subs = [];
        this._subjMap = null;
        this._subjMapSig = "";
        this._subjMapLoaded = false;
        this._classifying = false;
        this._lastClassifyRev = "";
        this._cache = new WeakMap();
    }

    list() {
        const raw = this.plugin.settings.subjects;
        if (this._subsText !== raw) {
            this._subsText = raw;
            this._subsSig = fnv(raw);
            this._subs = parseSubjects(raw);
        }
        return this._subs;
    }

    sig() {
        this.list();
        return this._subsSig;
    }

    ruleSubject(it) {
        for (const x of this.list()) {
            if (it.links?.some((n) => x.links.has(n))) return x.name;
            if (x.folders.some((d) => it.file.path.startsWith(d + "/"))) return x.name;
        }
        return null;
    }

    subjectKey(it) {
        return fnv(cardText(it.text));
    }

    of(it) {
        const p = this.plugin;
        const sig = this.sig();
        const snap = p.sync.snap;
        const hit = this._cache.get(it);
        if (hit && hit.sig === sig && hit.snap === snap) return hit.val;
        let s = this.ruleSubject(it);
        if (!s) {
            // 按意思归的结果：电脑上存在本机，手机上从快照里拿
            let saved;
            if (p.mobile) {
                saved = snap?.subjSig === sig ? snap.subj : null;
            } else {
                if (!this._subjMapLoaded || this._subjMapSig !== sig) {
                    this._subjMap = p.lsGet("subj");
                    this._subjMapSig = sig;
                    this._subjMapLoaded = true;
                }
                saved = this._subjMap?.sig === sig ? this._subjMap.map : null;
            }
            s = saved?.[this.subjectKey(it)] || null;
        }
        const val = s || t("other");
        this._cache.set(it, { sig, snap, val });
        return val;
    }

    // 从卡片里推荐学科：候选是卡片本身或母块链到的页、卡片所在的顶层文件夹；每轮挑覆盖「还没归类」的卡最多的那个，覆盖太少就停，最多 8 门
    async suggest() {
        const p = this.plugin, mc = p.app.metadataCache, used = this.list();
        const items = (await p.poolService.allKnowledge()).filter((it) => !it.lang);
        const covered = new Set(items.filter((it) => this.ruleSubject(it)));
        const daily = p.poolService.dailyCfg().folder.split("/")[0];
        // 没建页面的双链在卡池里是小写：从「未解析的链接」里找回原来的大小写
        const caseOf = new Map();
        for (const m of Object.values(mc.unresolvedLinks || {})) {
            for (const k of Object.keys(m)) {
                const n = k.split("/").pop();
                caseOf.set(n.toLowerCase(), n);
            }
        }
        const cand = new Map();
        const add = (key, name, line, it) => {
            if (/[:：|,，]/.test(name)) return;   // 学科那一行的分隔符，名字里有就没法写
            let c = cand.get(key);
            if (!c) cand.set(key, (c = { line, cards: new Set() }));
            c.cards.add(it);
        };
        for (const it of items) {
            for (const l of it.links || []) {
                if (used.some((x) => x.links.has(l))) continue;
                const f = mc.getFirstLinkpathDest(l, it.file.path);
                if (f && p.poolService.journalDate(f)) continue;   // 日记页不当学科
                const name = f?.basename || caseOf.get(l) || l;
                add("l:" + l, name, `${name}：${name}`, it);
            }
            const top = it.file.path.includes("/") ? it.file.path.split("/")[0] : "";
            if (top && top !== daily && !used.some((x) => x.folders.includes(top))) {
                add("f:" + top, top, `${top}：| ${top}`, it);
            }
        }
        const out = [], min = Math.max(3, Math.ceil(items.length * 0.02));
        while (out.length < 8) {
            let best = null, gain = 0;
            for (const [k, c] of cand) {
                let g = 0;
                for (const it of c.cards) if (!covered.has(it)) g++;
                if (g > gain) { gain = g; best = k; }
            }
            if (!best || gain < min) break;
            const c = cand.get(best);
            out.push(c.line);
            for (const it of c.cards) covered.add(it);
            cand.delete(best);
        }
        return out;
    }

    // 没挂上学科双链、也不在学科文件夹里的卡：找 7 张最像的已归类的卡投票，最像的那张不够像（余弦 < 0.62）就算「其他」
    // 向量借第二大脑的（任何提供 embedCached(texts) 的插件都行）；没装就只按规则归
    async classify({ scheduled = false } = {}) {
        const p = this.plugin;
        if (p.mobile || !this.list().length || this._classifying) return;
        const sb = getSemanticEmbedder(p);
        if (!sb) return;
        const sig = this.sig();
        const schedRev = `${sig}|${p.poolService?.cache?.at || 0}|${p._vaultEditRev || 0}`;
        if (scheduled && this._lastClassifyRev === schedRev) return;
        this._classifying = true;
        try {
            let saved = p.lsGet("subj");
            if (!saved || saved.sig !== sig) saved = { sig, map: {} };
            const items = (await p.poolService.allKnowledge()).filter((it) => !it.lang);
            const labeled = [], lab = [], todo = [], todoKeys = [], validUnlabeled = new Set();
            for (const it of items) {
                const rule = this.ruleSubject(it);
                if (rule) {
                    labeled.push(it);
                    lab.push(rule);
                } else {
                    const key = this.subjectKey(it);
                    validUnlabeled.add(key);
                    if (!(key in saved.map)) {
                        todo.push(it);
                        todoKeys.push(key);
                    }
                }
            }
            let pruned = false;
            for (const k of Object.keys(saved.map)) {
                if (!validUnlabeled.has(k)) { delete saved.map[k]; pruned = true; }
            }
            if (!todo.length || !labeled.length) {
                if (pruned) {
                    p.lsSet("subj", saved);
                    this._subjMap = saved;
                    this._subjMapSig = sig;
                    this._subjMapLoaded = true;
                }
                this._lastClassifyRev = `${sig}|${p.poolService?.cache?.at || 0}|${p._vaultEditRev || 0}`;
                return;
            }
            const textOf = (it) => (it.ctx.map((c) => c.text).join(" › ") + "\n" + plain(cardText(it.text))).slice(0, 1200);
            const L = await sb.embedCached(labeled.map(textOf)), U = await sb.embedCached(todo.map(textOf));
            if (!L || !U) return;
            for (let i = 0; i < U.length; i++) {
                if (i > 0 && i % 32 === 0) await sleep(0);
                const u = U[i], key = todoKeys[i];
                if (!u) continue;
                const top = [];
                for (let j = 0; j < L.length; j++) {
                    const v = L[j]; if (!v) continue;
                    let d = 0; for (let k = 0; k < u.length; k++) d += u[k] * v[k];
                    if (top.length < 7 || d > top[top.length - 1][0]) {
                        let pos = top.length;
                        while (pos > 0 && d > top[pos - 1][0]) pos--;
                        top.splice(pos, 0, [d, lab[j]]);
                        if (top.length > 7) top.pop();
                    }
                }
                if (!top.length || top[0][0] < 0.62) { saved.map[key] = ""; continue; }
                const vote = {};
                for (const [d, name] of top) vote[name] = (vote[name] || 0) + d;
                let bestName = "", bestScore = -1;
                for (const [name, score] of Object.entries(vote)) {
                    if (score > bestScore) { bestScore = score; bestName = name; }
                }
                saved.map[key] = bestName;
            }
            p.lsSet("subj", saved);
            this._subjMap = saved;
            this._subjMapSig = sig;
            this._subjMapLoaded = true;
            this._lastClassifyRev = `${sig}|${p.poolService?.cache?.at || 0}|${p._vaultEditRev || 0}`;
            p.sync.snapSoon();
        } finally {
            this._classifying = false;
        }
    }
}
