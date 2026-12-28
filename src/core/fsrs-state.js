export const ISO_DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function sanitizeSeen(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
        if (k && typeof v === "string" && ISO_DAY_RE.test(v)) out[k] = v;
    }
    return out;
}

export function adoptDiskState(disk, revlogCap) {
    if (!disk || disk.v !== 1 || !disk.cards || typeof disk.cards !== "object" || !disk.byDay || typeof disk.byDay !== "object") return null;
    if (!Array.isArray(disk.revlog) || disk.revlog.length > revlogCap || (disk.bridges && !Array.isArray(disk.bridges))) return null;
    if (disk.seen != null && (typeof disk.seen !== "object" || Array.isArray(disk.seen))) return null;
    let prevTs = -Infinity, prevCid = "";
    for (let i = 0; i < disk.revlog.length; i++) {
        const r = disk.revlog[i];
        if (!Array.isArray(r) || r.length < 4 || r[0] < prevTs || (r[0] === prevTs && r[1] === prevCid)) return null;
        prevTs = r[0]; prevCid = r[1];
    }
    const seen = sanitizeSeen(disk.seen);
    return {
        v: 1, updatedAt: disk.updatedAt || 0, cards: disk.cards, byDay: disk.byDay, revlog: disk.revlog,
        ...(disk.tutor && Object.keys(disk.tutor).length ? { tutor: disk.tutor } : {}),
        ...(disk.bridges?.length ? { bridges: disk.bridges.filter((s) => typeof s === "string" && s.includes("|")).slice(-500) } : {}),
        ...(Object.keys(seen).length ? { seen } : {}),
        ...(disk.seenInit ? { seenInit: true } : {}),
    };
}

const compareLex = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function canonicalStringify(val) {
    if (val === null || typeof val !== "object") return JSON.stringify(val);
    if (Array.isArray(val)) return `[${val.map(canonicalStringify).join(",")}]`;
    const keys = Object.keys(val).filter((k) => val[k] !== undefined).sort(compareLex);
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(val[k])}`).join(",")}}`;
}

function isCardRecNewer(candidate, current) {
    if (!current) return true;
    const diff = ((candidate.last || 0) - (current.last || 0))
        || ((candidate.reps || 0) - (current.reps || 0))
        || ((candidate.lapses || 0) - (current.lapses || 0))
        || ((candidate.due || 0) - (current.due || 0))
        || ((candidate.q || 0) - (current.q || 0));
    if (diff !== 0) return diff > 0;
    return compareLex(canonicalStringify(candidate), canonicalStringify(current)) > 0;
}

function normalizeRevlog(rows, revlogCap) {
    const seenRows = new Map();
    for (const row of rows) {
        if (!Array.isArray(row) || row.length < 4) continue;
        const rk = `${row[0]}:${row[1]}`;
        const prev = seenRows.get(rk);
        if (!prev || compareLex(canonicalStringify(row), canonicalStringify(prev)) > 0) seenRows.set(rk, row);
    }
    const sorted = [...seenRows.values()]
        .sort((x, y) => (x[0] - y[0]) || compareLex(String(x[1]), String(y[1])));
    return revlogCap == null ? sorted : sorted.slice(-revlogCap);
}

export function mergeFsrsState(disk, local, revlogCap) {
    const empty = () => ({ v: 1, updatedAt: 0, cards: {}, byDay: {}, revlog: [] });
    const a = disk || empty(), b = local || empty();
    const cards = { ...a.cards };
    for (const [k, rv] of Object.entries(b.cards || {})) {
        if (isCardRecNewer(rv, cards[k])) cards[k] = rv;
    }
    const byDay = { ...a.byDay };
    for (const [d, n] of Object.entries(b.byDay || {})) byDay[d] = Math.max(byDay[d] || 0, Number(n) || 0);
    const revlog = normalizeRevlog([...(a.revlog || []), ...(b.revlog || [])], revlogCap);
    const tutor = { ...a.tutor };
    for (const [k, n] of Object.entries(b.tutor || {})) tutor[k] = Math.max(tutor[k] || 0, Number(n) || 0);
    const bridgeSet = new Set([...(a.bridges || []), ...(b.bridges || [])].filter((s) => typeof s === "string" && s.includes("|")));
    const bridges = [...bridgeSet].sort().slice(-500);
    const seen = sanitizeSeen(a.seen);
    for (const [k, d] of Object.entries(sanitizeSeen(b.seen))) {
        if (!seen[k] || d < seen[k]) seen[k] = d;
    }
    const seenInit = !!(a.seenInit || b.seenInit);
    return {
        v: 1,
        updatedAt: Math.max(a.updatedAt || 0, b.updatedAt || 0),
        cards,
        byDay,
        revlog,
        ...(Object.keys(tutor).length ? { tutor } : {}),
        ...(bridges.length ? { bridges } : {}),
        ...(Object.keys(seen).length ? { seen } : {}),
        ...(seenInit ? { seenInit: true } : {}),
    };
}

export function migrateFsrsNoteKey(state, oldNoteKey, newNoteKey) {
    if (!state || !oldNoteKey || !newNoteKey || oldNoteKey === newNoteKey) return false;
    const prefix = `${oldNoteKey}:`;
    let changed = false;
    if (state.cards && typeof state.cards === "object") {
        for (const k of Object.keys(state.cards)) {
            if (!k.startsWith(prefix)) continue;
            const target = `${newNoteKey}:${k.slice(prefix.length)}`;
            const src = state.cards[k], dst = state.cards[target];
            if (!dst || isCardRecNewer(src, dst)) state.cards[target] = src;
            delete state.cards[k];
            changed = true;
        }
    }
    if (state.seen && Object.prototype.hasOwnProperty.call(state.seen, oldNoteKey)) {
        const oldDay = state.seen[oldNoteKey], newDay = state.seen[newNoteKey];
        if (oldDay && (!newDay || oldDay < newDay)) state.seen[newNoteKey] = oldDay;
        delete state.seen[oldNoteKey];
        changed = true;
    }
    if (Array.isArray(state.revlog)) {
        let revlogChanged = false;
        for (const r of state.revlog) {
            if (Array.isArray(r) && typeof r[1] === "string" && r[1].startsWith(prefix)) {
                r[1] = `${newNoteKey}:${r[1].slice(prefix.length)}`;
                revlogChanged = true;
            }
        }
        if (revlogChanged) {
            state.revlog = normalizeRevlog(state.revlog);
            changed = true;
        }
    }
    if (state.tutor && typeof state.tutor === "object" && Object.prototype.hasOwnProperty.call(state.tutor, oldNoteKey)) {
        const merged = Math.max(Number(state.tutor[oldNoteKey]) || 0, Number(state.tutor[newNoteKey]) || 0);
        if (merged > 0) state.tutor[newNoteKey] = merged;
        delete state.tutor[oldNoteKey];
        if (!Object.keys(state.tutor).length) delete state.tutor;
        changed = true;
    }
    if (Array.isArray(state.bridges) && state.bridges.length) {
        let bridgeChanged = false;
        const seen = new Set();
        const next = [];
        for (const entry of state.bridges) {
            if (typeof entry !== "string") continue;
            const sep = entry.indexOf("|");
            if (sep <= 0 || sep >= entry.length - 1 || entry.indexOf("|", sep + 1) !== -1) {
                if (!seen.has(entry)) { seen.add(entry); next.push(entry); }
                continue;
            }
            let a = entry.slice(0, sep), b = entry.slice(sep + 1);
            if (a === oldNoteKey) { a = newNoteKey; bridgeChanged = true; }
            if (b === oldNoteKey) { b = newNoteKey; bridgeChanged = true; }
            if (a === b) { bridgeChanged = true; continue; }
            const canon = a < b ? `${a}|${b}` : `${b}|${a}`;
            if (!seen.has(canon)) { seen.add(canon); next.push(canon); }
        }
        if (bridgeChanged) {
            const sorted = next.sort().slice(-500);
            if (sorted.length) state.bridges = sorted;
            else delete state.bridges;
            changed = true;
        }
    }
    return changed;
}

export function reconcileFirstSeen(state, entries, todayBiz) {
    const seeded = !!state?.seenInit;
    const prev = sanitizeSeen(state?.seen);
    if (!entries?.length) return { seen: prev, seenInit: seeded, changed: false };
    const today = typeof todayBiz === "string" && ISO_DAY_RE.test(todayBiz) ? todayBiz : "";
    const next = {};
    const liveKeys = new Set();
    let changed = !seeded;
    for (const entry of entries) {
        const key = String(entry?.key || "");
        if (!key) continue;
        liveKeys.add(key);
        const fb = typeof entry.fallbackDay === "string" && ISO_DAY_RE.test(entry.fallbackDay) ? entry.fallbackDay : "";
        const existing = prev[key] || "";
        if (existing) {
            const val = fb && fb < existing ? fb : existing;
            if (val !== existing) changed = true;
            next[key] = val;
        } else {
            const val = !seeded ? (fb || today) : (entry.isJournal && fb ? fb : (today || fb));
            if (val) {
                next[key] = val;
                changed = true;
            }
        }
    }
    if (!changed) {
        for (const k of Object.keys(prev)) {
            if (!liveKeys.has(k)) { changed = true; break; }
        }
    }
    return { seen: next, seenInit: true, changed };
}

export function captureAnswerSnap(state, cardId, siblings, biz, nowMs) {
    const cards = state?.cards || {};
    const hadCard = Object.prototype.hasOwnProperty.call(cards, cardId);
    return {
        cardId,
        biz,
        nowMs,
        hadCard,
        prevCard: hadCard ? { ...cards[cardId] } : null,
        siblings: (siblings || []).map((sid) => {
            const existed = Object.prototype.hasOwnProperty.call(cards, sid);
            return { sid, existed, prevBuriedDay: existed ? (cards[sid]?.buriedDay ?? null) : null };
        }),
    };
}

export function restoreAnswerSnap(state, snap) {
    if (!state || !snap) return;
    const cards = (state.cards ||= {});
    if (snap.hadCard) cards[snap.cardId] = { ...snap.prevCard };
    else delete cards[snap.cardId];
    for (const { sid, existed, prevBuriedDay } of snap.siblings || []) {
        if (!existed) { delete cards[sid]; continue; }
        if (!cards[sid]) continue;
        if (prevBuriedDay) cards[sid].buriedDay = prevBuriedDay;
        else delete cards[sid].buriedDay;
    }
    if (state.byDay && snap.biz && Object.prototype.hasOwnProperty.call(state.byDay, snap.biz)) {
        const nextCount = (Number(state.byDay[snap.biz]) || 0) - 1;
        if (nextCount > 0) state.byDay[snap.biz] = nextCount;
        else delete state.byDay[snap.biz];
    }
    if (Array.isArray(state.revlog)) {
        for (let i = state.revlog.length - 1; i >= 0; i--) {
            const r = state.revlog[i];
            if (Array.isArray(r) && r[0] === snap.nowMs && r[1] === snap.cardId) {
                state.revlog.splice(i, 1);
                break;
            }
        }
    }
}
