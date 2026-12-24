import { Keymap, MarkdownRenderer, Notice } from "obsidian";
import { getTutorDelegator, openAgentDeckSession } from "../host/bridges.js";
import { GLIDE_EASE, LIVE_SEL } from "../core/constants.js";
import { formatTutorPrompt, parseSrcRef } from "../core/card-meta.js";
import { cardMd } from "../core/card-text.js";
import { collapseCard, openAt, reducedMotion } from "./dom.js";
import { mapInboxKey, mapTutorKey } from "../core/gamify.js";
import { t } from "../i18n/i18n.js";
import { itemSrcRef, itemUid } from "../core/item-ref.js";
import { renderZeroCardActions } from "./onboarding.js";
import { shortErr } from "../core/utils.js";
import { allCards } from "../host/pool.js";
import {
    clearLastUndo,
    commitWithUndo,
    getUndoCount,
    pushQuietUndo,
    registerUndoHotkey,
    subscribeUndo,
    syncUndoButtons,
    triggerLastUndo,
    undoNotice,
    undoScopeOf,
} from "./undo-stack.js";

export {
    clearLastUndo,
    commitWithUndo,
    getUndoCount,
    pushQuietUndo,
    registerUndoHotkey,
    subscribeUndo,
    syncUndoButtons,
    triggerLastUndo,
    undoNotice,
};

export function exitTriageRow(view, rowEl, selector = ".cw-harvest-item, .cw-triage-card") {
    if (!rowEl?.isConnected) { view.render(); return; }
    const seq = view.renderSeq;
    const live = [...view.contentEl.querySelectorAll(selector)].filter((el) => !el.hasClass("is-leaving"));
    const idx = live.indexOf(rowEl);
    const next = live[idx + 1] || live[idx - 1] || null;
    view._wantSelectIdx = Math.max(0, idx < live.length - 1 ? idx : idx - 1);
    if (next && view.selected === rowEl) view.select(next, true);
    collapseCard(rowEl, () => {
        rowEl.remove();
        if (!view.contentEl?.isConnected || view.renderSeq !== seq) return;
        if (!view.contentEl.querySelector(".is-leaving")) view.render();
    });
}

export function restoreTriageSelection(view, scopeEl, selector) {
    const items = [...scopeEl.querySelectorAll(selector)].filter((el) => !el.hasClass("is-leaving"));
    if (!items.length || view.selected?.isConnected) return;
    const hasIdx = Number.isInteger(view._wantSelectIdx);
    const idx = hasIdx ? Math.min(Math.max(0, view._wantSelectIdx), items.length - 1) : 0;
    view._wantSelectIdx = null;
    view.select(items[idx], hasIdx && idx > 0);
}

export function bindDraftKeys(ta, { onSubmit, onCancel } = {}) {
    if (!ta) return;
    ta.addEventListener("keydown", (evt) => {
        if ((evt.metaKey || evt.ctrlKey) && evt.key === "Enter" && !evt.isComposing) {
            evt.preventDefault();
            evt.stopPropagation();
            onSubmit?.();
        } else if (evt.key === "Escape" && !evt.isComposing) {
            evt.preventDefault();
            evt.stopPropagation();
            onCancel?.();
        }
    });
}

function springClick(btn) {
    if (!btn || btn.disabled) return false;
    if (!reducedMotion()) {
        btn.animate?.([
            { transform: "scale(.9)" },
            { transform: "scale(1.05)", offset: 0.62 },
            { transform: "none" },
        ], { duration: 150, easing: GLIDE_EASE });
    }
    btn.click();
    return true;
}

export function handleViewKey(view, evt, ViewClass) {
    if (evt.defaultPrevented || view.app.workspace.getActiveViewOfType(ViewClass) !== view || evt.altKey || evt.isComposing) return;
    if (typeof evt.target?.closest === "function" && evt.target.closest("input, textarea, select, [contenteditable='true']")) return;
    if (!evt.shiftKey && (evt.key === "z" || evt.key === "Z")) {
        const scope = undoScopeOf(view);
        if (getUndoCount(scope)) {
            evt.preventDefault();
            triggerLastUndo(scope);
            return;
        }
    }
    if (evt.metaKey || evt.ctrlKey) return;
    if ((evt.key === "m" || evt.key === "M") && typeof view.plugin?.toggleSound === "function") {
        evt.preventDefault();
        view.plugin.toggleSound({ notice: true });
        return;
    }
    if (view.activeMode === "tutor") {
        const act = mapTutorKey(evt.key);
        if (!act) return;
        const rows = [...view.contentEl.querySelectorAll(".cw-tutor-row:not(.is-leaving)")];
        if (!rows.length) return;
        const cur = view.selected?.isConnected && view.selected.hasClass("cw-tutor-row") ? view.selected : rows[0];
        if (act.type === "nav") {
            evt.preventDefault();
            const i = rows.indexOf(cur), to = rows[Math.max(0, Math.min(rows.length - 1, (i < 0 ? 0 : i) + act.dir))];
            view.select(to, true);
            return;
        }
        const btn = cur.querySelector(`button[data-action="${act.type}"]`);
        if (btn && !btn.disabled) { evt.preventDefault(); view.select(cur, true); springClick(btn); }
        return;
    }
    if (view.activeMode === "inbox") {
        const act = mapInboxKey(evt.key);
        if (!act) return;
        const cards = [...view.contentEl.querySelectorAll(".cw-harvest-item:not(.is-leaving), .cw-triage-card:not(.is-leaving)")];
        if (!cards.length) return;
        const cur = view.selected?.isConnected && cards.includes(view.selected) ? view.selected : cards[0];
        if (act.type === "nav") {
            evt.preventDefault();
            const i = cards.indexOf(cur), to = cards[Math.max(0, Math.min(cards.length - 1, (i < 0 ? 0 : i) + act.dir))];
            view.select(to, true);
            return;
        }
        const btn = act.type === "promoteNow"
            ? (cur.querySelector('button[data-action="promoteNow"]') || cur.querySelector('button[data-action="promote"]'))
            : cur.querySelector(`button[data-action="${act.type}"]`);
        if (btn && !btn.disabled) { evt.preventDefault(); view.select(cur, true); springClick(btn); }
        return;
    }
    if (evt.key === "ArrowDown" || evt.key === "j" || evt.key === "J" || evt.key === "ArrowUp" || evt.key === "k" || evt.key === "K") {
        if (!view.contentEl.querySelector(LIVE_SEL)) return;
        evt.preventDefault();
        view.stepCard(evt.key === "ArrowDown" || evt.key === "j" || evt.key === "J" ? 1 : -1);
        return;
    }
    if ((evt.key === "f" || evt.key === "F") && view.focus && !view.focusBtn?.disabled) {
        evt.preventDefault();
        if (view.focus.focused) view.focus.exit();
        else view.focus.enter();
        return;
    }
    const c = view.selected?.isConnected && view.selected.matches(LIVE_SEL) ? view.selected : null;
    if (!c) return;
    if (c.cwState?.st?.answered && c.cwState.st.flushDone && (evt.key === " " || evt.key === "Enter")) {
        evt.preventDefault();
        c.cwState.st.flushDone();
        return;
    }
    if ((evt.key === "c" || evt.key === "C") && c.cwState?.cycleCrumb) {
        if (c.cwState.cycleCrumb()) evt.preventDefault();
        return;
    }
    if ((evt.key === "o" || evt.key === "O") && c.cwState?.st?.it?.file) {
        evt.preventDefault();
        openAt(view.app, c.cwState.st.it.file, c.cwState.st.it.line);
        return;
    }
    let btn = null;
    if (evt.key === " " || evt.key === "Enter") btn = c.querySelector(".cw-reveal") || c.querySelector(".cw-ease.is-3");
    else if (evt.key === "t" || evt.key === "T") btn = c.querySelector(".cw-tutor-btn");
    else if (evt.key === "s" || evt.key === "S") btn = c.querySelector(".cw-star-btn");
    else if (evt.key === "e" || evt.key === "E") btn = c.querySelector(".cw-edit-btn");
    else if (/^[1-4]$/.test(evt.key)) {
        const k = view.plugin.settings.simpleRating && evt.key === "2" ? "3" : evt.key;
        btn = c.querySelector(`.cw-ease.is-${k}`);
    }
    if (evt.key === " " || btn) evt.preventDefault();
    springClick(btn);
}

export async function copyTutorPrompt(text) {
    try {
        if (!window.navigator?.clipboard?.writeText) throw new Error("clipboard unavailable");
        await window.navigator.clipboard.writeText(text);
        new Notice(t("tutorCopied"));
        return true;
    } catch (e) {
        new Notice(t("tutorCopyFail", { e: e?.message || e }));
        return false;
    }
}

export { getTutorDelegator };

export async function dispatchToTutor(view, item, promptText) {
    const delegate = getTutorDelegator(view.plugin);
    if (!delegate) return copyTutorPrompt(promptText);
    try {
        await delegate({ file: item.file, line: item.line, newSession: true, promptSuffix: promptText, explicitVault: true });
        new Notice(t("tutorDispatched"));
        return true;
    } catch (e) {
        let copied = false;
        try {
            if (window.navigator?.clipboard?.writeText) {
                await window.navigator.clipboard.writeText(promptText);
                copied = true;
            }
        } catch { /* 剪贴板兜底失败不覆盖原错误 */ }
        new Notice(t("tutorDispatchFallback", { e: e?.message || e }));
        return copied;
    }
}

export function buildCardTutorPrompt(it, reason) {
    const ctx = (it.ctx || []).map((x) => x.text).join(" › ");
    const pathLoc = itemSrcRef(it);
    return formatTutorPrompt(t("tutorPrompt"), {
        typeOrTutor: it.type || (it.kind === "card" ? t("kCard") : t("kCloze")),
        contextOrSrc: ctx ? `${pathLoc} (${ctx})` : pathLoc,
        text: cardMd(it.text),
        reason: reason || t("tutorManual"),
    });
}

export function renderCardMarkdown(view, parent, markdown, sourcePath, owner = view.renderOwner || view) {
    const body = parent.createDiv({ cls: "cw-text cw-md markdown-rendered" });
    bindInternalLinks(view.app, body, sourcePath);
    MarkdownRenderer.render(view.app, markdown, body, sourcePath, owner).catch(e => {
        if (body.isConnected) body.setText(shortErr(e));
    });
    return body;
}

export function bindInternalLinks(app, el, sourcePath) {
    el.addEventListener("click", (evt) => {
        const a = evt.target.closest("a.internal-link");
        if (!a) { if (evt.target.closest("a, img")) evt.stopPropagation(); return; }
        evt.preventDefault(); evt.stopPropagation();
        app.workspace.openLinkText(a.getAttribute("data-href") || a.getAttribute("href"), sourcePath, Keymap.isModEvent(evt));
    });
}

export function formatSrcLabel(src) {
    const ref = parseSrcRef(src);
    if (!ref) return String(src || "");
    if (ref.kind === "session") {
        const shortSid = ref.sid.length > 10 ? ref.sid.slice(0, 8) : ref.sid;
        return `${ref.client} · ${shortSid}${ref.loc ? `#${ref.loc}` : ""}`;
    }
    const base = ref.path.split("/").pop().replace(/\.md$/i, "");
    if (ref.blockId) return `${base}#^${ref.blockId}`;
    if (ref.line != null) return `${base}#L${ref.line + 1}`;
    return base || ref.raw;
}

export async function openMetaSrc(app, src, fallbackFile, fallbackLine = 0, evt = null) {
    const ref = parseSrcRef(src);
    if (!ref) {
        if (fallbackFile) await openAt(app, fallbackFile, fallbackLine, evt);
        return;
    }
    if (ref.kind === "session") {
        await openAgentDeckSession(app, ref.client, ref.sid);
        try { await window.navigator?.clipboard?.writeText(ref.raw); } catch { /* 剪贴板不可用时照样提示 */ }
        new Notice(t("srcCopied", { s: ref.raw }));
        return;
    }
    const f = app.vault.getAbstractFileByPath(ref.path);
    if (!f) { new Notice(t("srcMissing", { s: ref.path })); return; }
    let line = ref.line ?? 0;
    if (ref.blockId) {
        const hit = app.metadataCache.getFileCache(f)?.blocks?.[ref.blockId]?.position?.start?.line;
        if (hit != null) line = hit;
        else new Notice(t("srcFallback"));
    }
    await openAt(app, f, line, evt);
}

export function renderSrcLink(view, wrap, item) {
    const src = item.meta?.src;
    if (!src) return;
    const a = wrap.createEl("button", { cls: "cw-src-link", text: formatSrcLabel(src), attr: { "aria-label": src, title: src } });
    a.onclick = (evt) => { evt.stopPropagation(); openMetaSrc(view.app, src, item.file, item.line, evt); };
}

export function renderChipRow(parent, cls, chips, onSelect) {
    const row = parent.createDiv({ cls });
    for (const ch of chips) {
        const b = row.createEl("button", { cls: "cw-subject" + (ch.active ? " is-active" : "") + (ch.paused ? " is-paused" : "") });
        b.createSpan({ text: ch.paused ? `⏸ ${ch.label}` : ch.label });
        b.createSpan({ cls: "cw-subject-n", text: String(ch.count) });
        b.onclick = () => onSelect(ch.val);
    }
    return row;
}

export function renderPacingSlot(view, sec, pool, stale) {
    const p = view.plugin, slot = sec.createDiv();
    p.scheduler.recentAddedCount(pool).then((cnt) => {
        if (stale() || !slot.isConnected || cnt == null) return;
        const goal = p.tracker.goalTarget();
        if ((cnt / 14) * 8 > goal) slot.createDiv({ cls: "cw-pacing-hint", text: t("pacingHint", { c: cnt, g: goal }) });
    });
}

export function renderSubjectChips(view, sec, { subs, mode, paused, pool, since, canDraw }) {
    const p = view.plugin, inRange = allCards(pool).filter((it) => !it.lang && it.at >= since && canDraw(it));
    const count = {};
    let activeTotal = 0;
    for (const it of inRange) {
        const k = p.subjects.of(it);
        count[k] = (count[k] || 0) + 1;
        if (!paused.has(k)) activeTotal++;
    }
    const chips = [{ val: "main", label: t("all"), count: activeTotal, active: mode === "main", paused: false }];
    for (const name of [...subs.map((x) => x.name), t("other")]) {
        const m = "s:" + name, k = count[name] || 0;
        if (k || m === mode) chips.push({ val: m, label: name, count: k, active: m === mode, paused: paused.has(name) });
    }
    renderChipRow(sec, "cw-subjects", chips, (m) => { view._mapScope = null; p.local.walkMode = m; p.saveLocal(); view.render(); });
}

export function renderTypeChips(view, sec, { typeRules, typeFilter, pool, since, subj, canDraw }) {
    if (!typeRules.length) return;
    const p = view.plugin, list = allCards(pool).filter((it) => !it.lang && it.at >= since && (!subj || p.subjects.of(it) === subj) && canDraw(it));
    const counts = {};
    for (const it of list) if (it.type) counts[it.type] = (counts[it.type] || 0) + 1;
    const chips = [{ val: "", label: t("all"), count: list.length, active: typeFilter === "", paused: false }];
    for (const r of typeRules) {
        const k = counts[r.name] || 0;
        if (k || typeFilter === r.name) chips.push({ val: r.name, label: r.name, count: k, active: typeFilter === r.name, paused: false });
    }
    if (chips.length <= 1) return;
    renderChipRow(sec, "cw-subjects cw-types", chips, (val) => { p.local.walkType = val; p.saveLocal(); view.render(); });
}

export function applyMapWalkPlan(order, { pinItem = null, scope = null, allItems = [] } = {}) {
    let out = [...(order || [])];
    if (scope?.keys?.size) {
        const matched = out.filter(it => scope.keys.has(itemUid(it)));
        out = matched.length ? matched : (allItems || []).filter(it => scope.keys.has(itemUid(it)));
    }
    if (scope?.orderedKeys?.length) {
        const rank = new Map(scope.orderedKeys.map((k, i) => [k, i]));
        out.sort((a, b) => (rank.get(itemUid(a)) ?? 1e9) - (rank.get(itemUid(b)) ?? 1e9));
    }
    if (pinItem) {
        const pinUid = itemUid(pinItem);
        out = [pinItem, ...out.filter(it => itemUid(it) !== pinUid)];
    }
    return out;
}

export function renderWalkEmptyState(view, container, { held = false, lang = false, typeFilter = "", subj = "", days = 0 } = {}) {
    const p = view.plugin;
    const box = container.createDiv({ cls: "cw-card cw-empty-state" });
    const msg = held ? t("emptyDue") : lang ? t("emptyLang") : typeFilter ? t("emptyType") : subj ? t("emptySubj", { s: subj }) : days ? t("emptyRange", { n: days }) : t("emptyAll");
    box.createDiv({ cls: "cw-text", text: msg });
    if (!held && !lang && !typeFilter && !subj && !days) {
        box.createDiv({ cls: "cw-hint", text: t("emptyAllGuide") });
        renderZeroCardActions(view, box);
    }
    const acts = box.createDiv({ cls: "cw-actions" });
    const addAct = (label, fn, cta = false) => {
        const b = acts.createEl("button", { text: label, cls: cta ? "mod-cta" : "" });
        b.onclick = fn;
    };
    if (view._mapScope) addAct(t("mapScopeClear"), () => { view._mapScope = null; view.render(); }, true);
    if (days > 0) addAct(t("emptyShowAllRange"), () => { p.local.walkRange = "all"; p.saveLocal(); view.render(); }, !view._mapScope);
    if (typeFilter) addAct(t("emptyClearType"), () => { p.local.walkType = ""; p.saveLocal(); view.render(); });
    if (subj) addAct(t("emptyShowAllSubj"), () => { p.local.walkMode = "main"; p.saveLocal(); view.render(); });
    if (!acts.children.length) acts.remove();
    return box;
}

export function renderMapScopeBanner(view, container) {
    const scope = view._mapScope;
    if (!scope) return null;
    const bar = container.createDiv({ cls: "cw-map-scope-bar" });
    bar.createSpan({ text: t("mapScopeBanner", { label: scope.label || t("mapTitle"), n: scope.keys?.size || 0 }) });
    const clear = bar.createEl("button", { cls: "cw-btn-quiet", text: t("mapScopeClear") });
    clear.onclick = () => { view._mapScope = null; view.render(); };
    return bar;
}
