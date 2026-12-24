import { BURN_MIN_DAYS } from "./constants.js";
import { cardMd, clozeMask, clozeReveal, extractBlockId, plain } from "./card-text.js";
import { DAY_MS, forgettingCurve } from "./fsrs.js";
import { stageOf } from "./gamify.js";
import { t } from "../i18n/i18n.js";
import { extractWikiLinks, itemUid } from "./item-ref.js";
import { detectEol, splitLines } from "./utils.js";

export const PILLAR_BASE_HEIGHT = 3.4;

export const categories = {
    active_fsrs: "mapActive", outline_ready: "mapReady", inbox_draft: "mapDraftCat",
    unanchored_knowledge: "mapUnlinked", fleeting_pseudo: "mapTodo", empty_shell: "mapShell",
    elliptical_stem: "mapShort", overgrown_or_dupid: "mapLong", anki_legacy: "mapLegacy",
};

export function mapFace(it, info, revealed) {
    const md = cardMd(it.text).replace(/<!--\s*nid:.*?-->/gi, "");
    if (revealed) return clozeReveal(md);
    if (it.kind === "cloze") return clozeMask(md, info.targetCloze ?? null);
    const [head, ...rest] = splitLines(md);
    if (info.reverse && rest.length) return cardMd(rest.join("\n"));
    return clozeMask(head, null);
}

export function pillarHeight(rec) {
    if (!(rec?.s > 0 && rec.reps > 0)) return PILLAR_BASE_HEIGHT;
    return Math.min(74, 6 + 66 * Math.log2(1 + rec.s) / Math.log2(366));
}

function median(nums) {
    if (!nums.length) return 0;
    const s = nums.slice().sort((a, b) => a - b), m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function aggregateSubRecords(records, now = Date.now(), weights = undefined) {
    const active = (records || []).filter(r => r?.reps > 0 && r?.s > 0);
    if (!active.length) return null;
    const recallOf = r => (r.last && r.due <= now && r.s > 0 ? forgettingCurve((now - r.last) / DAY_MS, r.s, weights) : 1);
    if (active.length === 1) return { ...active[0], recall: recallOf(active[0]), subCount: 1 };
    return {
        s: median(active.map(r => r.s)),
        ivl: median(active.map(r => r.ivl || r.s)),
        reps: Math.max(...active.map(r => r.reps || 0)),
        d: Math.max(...active.map(r => r.d || 0)),
        lapses: active.reduce((acc, r) => acc + (r.lapses || 0), 0),
        q: active.every(r => r.q === -1) ? -1 : 2,
        last: Math.max(...active.map(r => r.last || 0)),
        due: Math.min(...active.map(r => r.due || Infinity)),
        recall: Math.min(...active.map(recallOf)),
        subCount: active.length,
    };
}

export function tutorFoundationDepth(count) {
    const n = Math.max(0, Number(count) || 0);
    return n ? Math.min(46, 5 + 11 * Math.log2(1 + n)) : 0;
}

function classify(c) {
    if (c.draft) return "inbox_draft";
    if (c.height > PILLAR_BASE_HEIGHT) return "active_fsrs";
    const md = cardMd(c.it.text), stem = splitLines(md)[0];
    const multi = md.includes("\n"), cloze = /==.+?==|\{(?:\{c)?\d+:/.test(md);
    if (c.duplicate || (!cloze && plain(md).length > 240)) return "overgrown_or_dupid";
    if (c.legacy || /<!--\s*nid:\s*\d+/i.test(md)) return "anki_legacy";
    if (c.links.length && !multi && !cloze && plain(stem.replace(/\[\[.*?\]\]/g, "")).length < 4) return "empty_shell";
    if (multi && !stem.includes("[[") && plain(stem).length < 7 && c.links.length) return "elliptical_stem";
    if (c.links.length) return "outline_ready";
    const task = /\[ \]|\b(?:todo|remember to|need to)\b|待办|记得|明早|明天要|下周一定|一定要|加油|感慨/i.test(md);
    return task && !multi && !cloze && !/[?？]|::/.test(md) ? "fleeting_pseudo" : "unanchored_knowledge";
}

function group(items, key) {
    const groups = new Map();
    for (const item of items) {
        const k = key(item);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(item);
    }
    return groups;
}

// Pack the next strip along the short side while its worst aspect ratio improves.
function treemap(cards, key, box, comparator = null) {
    const groups = [...group(cards, key)].map(([name, members]) => ({
        name, cards: members, count: members.length, area: box.w * box.h * members.length / cards.length,
    })).sort(comparator || ((a, b) => b.count - a.count || a.name.localeCompare(b.name)));
    let { x, y, w, h } = box;
    for (let i = 0; i < groups.length;) {
        const vertical = w >= h, side = Math.min(w, h);
        let area = 0, worst = Infinity, minA = Infinity, maxA = 0, j = i;
        for (; j < groups.length; j++) {
            const a = groups[j].area;
            const next = area + a, width = next / side;
            const lo = Math.min(minA, a), hi = Math.max(maxA, a);
            const ratio = Math.max(hi / (width * width), width * width / lo);
            if (ratio > worst) break;
            worst = ratio;
            area = next;
            minA = lo;
            maxA = hi;
        }
        const width = area / side;
        let offset = 0;
        for (; i < j; i++) {
            const g = groups[i], length = g.area / width;
            Object.assign(g, vertical ? { x, y: y + offset, w: width, h: length }
                : { x: x + offset, y, w: length, h: width });
            offset += length;
        }
        if (vertical) { x += width; w -= width; }
        else { y += width; h -= width; }
    }
    return groups;
}

function inset({ x, y, w, h }, gap) {
    const g = Math.min(gap, w / 10, h / 10);
    return { x: x + g, y: y + g, w: w - 2 * g, h: h - 2 * g };
}

function districtSort(subjectOrder = []) {
    const orderMap = new Map(subjectOrder.map((s, i) => [s, i]));
    const otherName = t("mapOther"), looseName = t("mapLoose");
    const rank = name => orderMap.has(name) ? [0, orderMap.get(name)]
        : name === otherName ? [2, 0] : name === looseName ? [3, 0] : [1, 0];
    return (a, b) => {
        const ra = rank(a.name), rb = rank(b.name);
        return ra[0] - rb[0] || ra[1] - rb[1] || a.name.localeCompare(b.name);
    };
}

export function applyCardMetrics(c, rawRecords, now = Date.now()) {
    const active = (rawRecords || []).filter(r => r?.reps > 0 && r?.s > 0);
    c.records = active;
    const rec = aggregateSubRecords(active, now, c.weights);
    c.record = rec;
    c.height = pillarHeight(rec);
    c.burned = Boolean(rec?.q === -1 && (rec.ivl >= BURN_MIN_DAYS || rec.s >= BURN_MIN_DAYS));
    c.shortTerm = c.height > PILLAR_BASE_HEIGHT && !c.burned && ((rec?.s || 0) < 7 || (rec?.reps || 0) <= 2);
    c.stage = c.burned ? 4 : (rec?.reps > 0 && rec.s > 0 ? stageOf(rec.ivl || rec.s, rec.q ?? 2).id : 0);
    c.recall = rec ? rec.recall : 1;
    c.solid = c.recall < 0.9 ? c.height * c.recall : c.height;
    c.braced = rec?.lapses >= 1 || rec?.d >= 7.1;
    c.category = classify(c);
    return c;
}

export function recomputeMapStats(map) {
    if (!map) return map;
    const alphaTopics = new Set();
    let active = 0, legacyCount = 0, draftCount = 0, helpedTotal = 0, tutoredCount = 0;
    for (const c of map.cards) {
        if (c.draft) { draftCount++; continue; }
        if (c.height > PILLAR_BASE_HEIGHT) active++;
        if (c.category === "anki_legacy") legacyCount++;
        if (c.helped > 0) { helpedTotal += c.helped; for (const k of c.links) alphaTopics.add(k); }
        if (c.tutorCount > 0) tutoredCount++;
    }
    for (const c of map.cards) if (c.draft) c.alphaBoost = c.links.some(k => alphaTopics.has(k));
    Object.assign(map, { active, legacyCount, draftCount, helpedTotal, tutoredCount });
    for (const d of map.districts || []) {
        d.active = 0; d.mature = 0; d.helped = 0; d.helpedHits = 0; d.tutored = 0; d.drafts = 0; d.landmark = null;
        for (const c of d.cards) {
            c.districtObj = d;
            if (c.draft) { d.drafts++; continue; }
            if (c.height > PILLAR_BASE_HEIGHT) {
                d.active++;
                if (!d.landmark || c.height > d.landmark.height || (c.height === d.landmark.height && (c.record?.s || 0) > (d.landmark.record?.s || 0))) {
                    d.landmark = c;
                }
            }
            if (c.stage >= 2) d.mature++;
            if (c.helped > 0) { d.helped++; d.helpedHits += c.helped; }
            if (c.tutorCount > 0) d.tutored++;
        }
        for (const court of d.courts || []) {
            let alphaHits = 0, courtActive = 0;
            for (const c of court.cards) {
                c.courtObj = court;
                alphaHits += c.helped || 0;
                if (!c.draft && (c.height > PILLAR_BASE_HEIGHT || c.tutorCount > 0)) courtActive++;
            }
            court.alphaHits = alphaHits;
            court.active = courtActive;
        }
    }
    return map;
}

function layout(cards, subjectOrder = []) {
    const w = Math.min(700, Math.max(160, Math.sqrt(cards.length * 1.45) * 32)), h = w / 1.45;
    const districts = treemap(cards, c => c.district, { x: -w / 2, y: -h / 2, w, h }, districtSort(subjectOrder));
    for (const d of districts) {
        d.courts = treemap(d.cards, c => c.court, inset(d, 4));
        for (const court of d.courts) {
            const r = inset(court, 1.7), n = court.count;
            const cols = Math.min(n, Math.max(1, Math.round(Math.sqrt(n * r.w / r.h))));
            const rows = Math.ceil(n / cols), dx = r.w / cols, dy = r.h / rows;
            court.cards.forEach((c, i) => {
                c.x = r.x + (i % cols + 0.5) * dx;
                c.y = r.y + (Math.floor(i / cols) + 0.5) * dy;
                c.size = Math.min(dx, dy, 30) * 0.76;
            });
        }
    }
    return { w, h, districts };
}

export function appendLinkToSubjectRules(subjectsText, subjectName, linkName) {
    const cleanLink = String(linkName || "").trim(), target = String(subjectName || "").trim();
    if (!cleanLink || !target) return { text: String(subjectsText || ""), changed: false };
    const eol = detectEol(subjectsText);
    const lines = splitLines(subjectsText);
    let changed = false;
    const out = lines.map(line => {
        const m = line.match(/^(\s*)([^：:]+)([：:])(.*)$/);
        if (!m || m[2].trim() !== target) return line;
        const [linksPart = "", foldersPart] = m[4].split("|");
        const existing = linksPart.split(/[,，]/).map(s => s.trim()).filter(Boolean);
        if (existing.some(s => s.toLowerCase() === cleanLink.toLowerCase())) return line;
        existing.push(cleanLink);
        changed = true;
        const left = existing.join(", ");
        return `${m[1]}${m[2]}${m[3]} ${foldersPart != null ? `${left} | ${foldersPart.trim()}` : left}`;
    });
    return { text: out.join(eol), changed };
}

export function generateUniqueBlockId(existingIds, rand = Math.random) {
    const used = existingIds instanceof Set ? existingIds : new Set([...(existingIds || [])].map(s => String(s).toLowerCase()));
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    for (let attempt = 0; attempt < 1000; attempt++) {
        let s = "q-";
        for (let i = 0; i < 4; i++) s += chars[Math.floor(rand() * chars.length)];
        if (!used.has(s)) { used.add(s); return s; }
    }
    return "q-" + Date.now().toString(36).slice(-4);
}

export function auditPool(entries, boosts = [], now = Date.now(), subjectOrder = []) {
    const links = new Map(), names = new Map(), linkIndex = new Map();
    const cards = entries.map(entry => {
        const { it, blockId } = entry;
        const id = blockId || (it.text.includes("^") ? splitLines(it.text).map(extractBlockId).find(Boolean) : null);
        if (it.text.includes("[[")) {
            for (const name of extractWikiLinks(it.text, { basename: true })) names.set(name.toLowerCase(), name);
        }
        const keys = [...new Set((it.links || []).filter(Boolean).map(l => l.toLowerCase()))];
        for (const k of keys) links.set(k, (links.get(k) || 0) + 1);
        return { ...entry, uid: itemUid(it), noteKey: entry.noteKey || "", id: id?.toLowerCase(), links: keys };
    });
    const duplicates = [...group(cards.filter(c => !c.draft && c.id), c => c.id).values()].filter(g => g.length > 1);
    for (const g of duplicates) for (const c of g) c.duplicate = g.length;
    let missing = 0, uncategorized = 0;
    for (const c of cards) {
        for (const k of c.links) {
            if (!linkIndex.has(k)) linkIndex.set(k, []);
            linkIndex.get(k).push(c);
        }
        const { it, journal, subject } = c;
        const path = it.file.path.replace(/\.md$/i, "").split("/");
        const key = c.links.reduce((a, b) => (links.get(a) || 0) >= links.get(b) ? a : b, "");
        const topic = names.get(key) || key;
        c.district = subject || (journal ? (key ? t("mapOther") : t("mapLoose")) : path[0]);
        c.court = topic || (journal ? t("mapLoose") : path.at(-1));
        if (c.draft) {
            c.height = 11; c.solid = 0; c.burned = false; c.shortTerm = false; c.stage = 0; c.recall = 1;
            c.helped = 0; c.braced = false; c.tutorCount = 0; c.depth = 0;
            c.category = "inbox_draft";
            continue;
        }
        applyCardMetrics(c, c.records?.length ? c.records : c.record ? [c.record] : [], now);
        c.helped = Math.max(0, Number(c.helped) || 0);
        c.tutorCount = Math.max(0, Number(c.tutorCount) || 0);
        c.depth = tutorFoundationDepth(c.tutorCount);
        if (!key) missing++;
        else if (!subject) uncategorized++;
    }
    const empty = new Map();
    for (const name of boosts) {
        const k = name.toLowerCase();
        if (!links.has(k) && !empty.has(k)) empty.set(k, name);
    }
    const map = { cards, missing, uncategorized, empty: [...empty.values()], duplicates, linkIndex, linkNames: names, ...layout(cards, subjectOrder) };
    return recomputeMapStats(map);
}
