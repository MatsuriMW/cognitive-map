import { Component, Notice, setIcon } from "obsidian";
import { getCachedHelpedLookup, getTutorDepthMap, helpedCountInLookup } from "../host/alpha-log.js";
import { stripCwMeta } from "../core/card-meta.js";
import { cardMd, plain, rankedBlockIds } from "../core/card-text.js";
import { MAP_WIKI_URL } from "../core/constants.js";
import { DAY_MS, clamp, forgettingCurve } from "../core/fsrs.js";
import { stageLabel } from "./gamify-ui.js";
import { playSoundCue } from "./sound-controller.js";
import { t } from "../i18n/i18n.js";
import { dismissDraft, promoteDraft, queueTutorItem } from "../host/inbox.js";
import { extractWikiLinks, getInboxDir, itemSrcRef, itemUid } from "../core/item-ref.js";
import { allCards } from "../host/pool.js";
import { PILLAR_BASE_HEIGHT, appendLinkToSubjectRules, categories, generateUniqueBlockId, mapFace } from "../core/pool-audit.js";
import { collectBridgeNeighbors } from "./pool-map-shapes.js";
import { pickRedTeamBundle } from "../core/pool-topology.js";
import { openAt } from "./dom.js";
import { commitWithUndo, renderCardMarkdown, renderSrcLink } from "./ui-shared.js";
import { escapeRe, shortErr, splitLines } from "../core/utils.js";
import { invalidateVaultCaches, markInternalWrite, restoreExact, swapExactBlock } from "../host/vault-edit.js";

export function summarizeMapPool(p, pool, helpedEntries) {
    p.scheduler.syncFirstSeen?.(pool);
    const local = p.scheduler.local, dates = new Map(), weights = new Map();
    const rules = p.subjects.list(), helpedLookup = getCachedHelpedLookup(p, helpedEntries), tutorDepthMap = getTutorDepthMap(p);
    const cards = allCards(pool).map(it => {
        if (!dates.has(it.file)) dates.set(it.file, !!p.poolService.journalDate(it.file));
        const journal = dates.get(it.file);
        const subject = journal ? rules.find(r => it.links.some(l => r.links.has(l)))?.name : p.subjects.ruleSubject(it);
        const key = local.noteKey(it), schedKey = p.scheduler.noteKey(it);
        const blockId = key.startsWith("b:") ? key.slice(key.lastIndexOf("#") + 1) : null;
        const subs = local.subCardsOf(it);
        const records = subs.map(sc => local.state.cards[sc.cardId]).filter(r => r?.reps);
        const subCardIds = subs.map(sc => sc.cardId);
        if (!weights.has(subject)) weights.set(subject, local.resolveWeights(subject));
        const tutorCount = tutorDepthMap.get(key) || tutorDepthMap.get(itemUid(it)) || 0;
        const bornDay = p.scheduler.bornDayOf ? p.scheduler.bornDayOf(it) : "";
        return {
            it, journal, subject, blockId, noteKey: key, schedKey, records, subCardIds, bornDay,
            helped: helpedCountInLookup(helpedLookup, it), tutorCount,
            weights: weights.get(subject), legacy: !!p.ankiClient.nidOf(it),
        };
    });
    for (const d of pool.inbox || []) {
        const rawLinks = [...(d.cards || []).flatMap(x => x.links || []), ...extractWikiLinks(d.text, { basename: true, lower: true })];
        const links = [...new Set(rawLinks.filter(Boolean))];
        const subject = rules.find(r => links.some(l => r.links.has(l)))?.name || null;
        const it = {
            file: d.file, line: d.line, end: d.end, text: d.text, kind: d.cards?.[0]?.kind || "card",
            links, type: d.type, typeTag: d.cards?.[0]?.typeTag || null,
        };
        cards.push({ it, journal: true, subject, draft: d, noteKey: "", bornDay: d.dateIso || "", helped: 0, tutorCount: 0 });
    }
    return cards;
}

export async function runImportAnki(view) {
    const p = view.plugin;
    if (view._importingAnki || p.mobile || !p.scheduler.isLocal()) return;
    view._importingAnki = true;
    new Notice(t("mapImportingAnki"));
    try {
        const res = await p.scheduler.local.importFromAnki();
        new Notice(t("mapImportedAnki", { n: res.imported || 0 }));
        for (const v of p.views()) v.recheck?.();
        if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
    } catch (e) {
        new Notice(t("mapFail", { e: shortErr(e) }));
    } finally {
        view._importingAnki = false;
    }
}

async function doUncard(view, c) {
    const p = view.plugin;
    const res = await p.poolService.uncard(c.it);
    if (!res.ok) { new Notice(t(res.reason)); return; }
    commitWithUndo(p, {
        field: "pruned",
        msg: t("uncarded", { f: c.it.file.basename }),
        undo: res.undo,
        onUndo: async (ok) => {
            if (!ok) return;
            p.notify("pool", { renderViews: true });
            if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
        },
    });
    p.notify("pool", { renderViews: true });
    if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
}

async function doFixDupId(view, c) {
    const p = view.plugin, fc = view.app.metadataCache.getFileCache(c.it.file);
    const existing = new Set([
        ...view.map.cards.map(x => x.id).filter(Boolean),
        ...Object.keys(fc?.blocks || {}).map(id => id.toLowerCase()),
    ]);
    const newId = generateUniqueBlockId(existing);
    const re = new RegExp(`(^|\\s)\\^${escapeRe(c.id)}(?=\\s|$)`, "i");
    const hit = rankedBlockIds(c.it, fc).find(x => x.id.toLowerCase() === c.id.toLowerCase());
    const targetLine = hit ? hit.line : c.it.line;
    const inBlock = targetLine >= c.it.line && targetLine <= (c.it.end ?? c.it.line);
    const raw = inBlock ? c.it.text : (splitLines(await view.app.vault.cachedRead(c.it.file))[targetLine] || "");
    const nextText = raw.replace(re, `$1^${newId}`);
    if (nextText === raw) { new Notice(t("changed")); return; }
    markInternalWrite(p);
    const res = await swapExactBlock(view.app.vault, c.it.file, inBlock ? c.it.line : targetLine, raw, nextText);
    if (!res.ok) { new Notice(t("changed")); return; }
    invalidateVaultCaches(p, { pool: true });
    commitWithUndo(p, {
        field: "pruned",
        msg: t("mapFixedDup", { id: newId }),
        undo: async () => {
            markInternalWrite(p);
            const ok = await restoreExact(view.app.vault, c.it.file, res.after, res.before);
            if (ok) invalidateVaultCaches(p, { pool: true });
            return ok;
        },
        onUndo: async (ok) => {
            if (!ok) return;
            p.notify("pool", { renderViews: true });
            if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
        },
    });
    p.notify("pool", { renderViews: true });
    if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
}

async function doQueueTutor(view, c) {
    const p = view.plugin;
    const res = await queueTutorItem(p, {
        text: c.it.text, src: itemSrcRef(c.it),
        reason: t(categories[c.category]), todayIso: p.tracker.businessDay(),
    });
    if (!res.ok) { new Notice(t(res.reason, { p: res.targetPath || "" })); return; }
    commitWithUndo(p, {
        field: "inboxActed",
        msg: t("queuedTutorMsg"),
        undo: res.undo,
        onUndo: (ok) => { if (ok) p.notify("inbox", { renderViews: true }); },
    });
    p.notify("inbox", { renderViews: true });
}

function renderDraftInspector(view, host, card, c) {
    const p = view.plugin, d = c.draft, todayIso = p.tracker.businessDay();
    const meta = card.createDiv("cw-triage-meta cw-map-meta");
    meta.createSpan({ cls: "cw-score-chip", text: t("mapDraftCat") });
    meta.createSpan({ text: t("draftStats", { c: d.cardCount, b: d.blankCount }) });
    if (d.type) meta.createSpan({ cls: "cw-type-badge", text: d.type });
    if (d.meta?.reason) meta.createSpan({ cls: "cw-muted-tag", text: d.meta.reason });

    const content = card.createDiv("cw-map-content");
    view.inspectMd = view.addChild(new Component());
    renderCardMarkdown(view, content, cardMd(d.text), d.file.path, view.inspectMd).addClass("cw-map-md");
    renderSrcLink(view, card, d);

    const refreshAll = async (ok, mapOpts = {}) => {
        if (!ok) return;
        if (p.notify) p.notify("inbox", { pool: false, onlyInbox: true, mapEvent: null, renderViews: true });
        else for (const v of p.views()) if (v.activeMode === "inbox") v.render();
        if (view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true, ...mapOpts });
    };
    const actions = card.createDiv("cw-actions cw-map-actions");
    const promBtn = actions.createEl("button", { cls: "mod-cta", text: t("promote") });
    promBtn.onclick = async () => {
        promBtn.disabled = true;
        try {
            const res = await promoteDraft(p, d, todayIso);
            if (!res.ok) { new Notice(t(res.reason, { p: res.targetPath || "" })); return; }
            playSoundCue(p, "stamp");
            commitWithUndo(p, { field: "inboxActed", msg: t("promotedTo", { p: res.targetPath }), undo: res.undo, onUndo: (ok) => refreshAll(ok) });
            await refreshAll(true, { solidifyText: stripCwMeta(d.text).trim() });
        } finally { if (promBtn.isConnected) promBtn.disabled = false; }
    };
    const disBtn = actions.createEl("button", { text: t("dismiss") });
    disBtn.onclick = async () => {
        disBtn.disabled = true;
        try {
            const res = await dismissDraft(p, d, todayIso);
            if (!res.ok) { new Notice(t(res.reason)); return; }
            playSoundCue(p, "erase");
            commitWithUndo(p, { field: "inboxActed", msg: t("dismissedMsg"), undo: res.undo, onUndo: (ok) => refreshAll(ok) });
            await refreshAll(true);
        } finally { if (disBtn.isConnected) disBtn.disabled = false; }
    };
    actions.createEl("button", { text: t("mapDraftDetail") }).onclick = () => p.walkFromMap({ inboxDraft: d });
    const src = actions.createEl("button", {
        cls: "cw-src-link cw-src-tail",
        text: d.file.basename + "#L" + (d.line + 1),
        attr: { "aria-label": t("openSrc") + " · " + d.file.path },
    });
    src.onclick = e => openAt(view.app, d.file, d.line, e);
}

function renderRetentionSparkline(parent, c, m, simOff) {
    if (c.draft || m.burned || !(m.record?.s > 0)) return;
    const doc = parent.ownerDocument;
    if (!doc?.createElementNS) return;
    const NS = "http://www.w3.org/2000/svg";
    const s = m.record.s, maxD = Math.max(14, Math.min(90, Math.round(s * 2.5)));
    const nowMs = Date.now() + (simOff || 0) * DAY_MS;
    const elapsed = m.record.last ? clamp((nowMs - m.record.last) / DAY_MS, 0, maxD) : 0;
    const W = 220, H = 40, px = (d) => 4 + (d / maxD) * (W - 8), py = (r) => 4 + (1 - clamp(r, 0, 1)) * (H - 8);
    const wrap = parent.createDiv("cw-map-curve");
    const svg = doc.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("class", "cw-map-curve-svg");
    const mk = (tag, attrs) => {
        const el = doc.createElementNS(NS, tag);
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
        return el;
    };
    const y90 = py(0.9).toFixed(1);
    svg.appendChild(mk("line", { x1: 4, y1: y90, x2: W - 4, y2: y90, class: "cw-curve-ref" }));
    const pts = [];
    for (let i = 0; i <= 24; i++) {
        const tDay = (i / 24) * maxD;
        pts.push(`${px(tDay).toFixed(1)},${py(forgettingCurve(tDay, s, c.weights)).toFixed(1)}`);
    }
    svg.appendChild(mk("polygon", { points: `${px(0).toFixed(1)},${H - 4} ${pts.join(" ")} ${px(maxD).toFixed(1)},${H - 4}`, class: "cw-curve-area" }));
    svg.appendChild(mk("polyline", { points: pts.join(" "), class: "cw-curve-line" }));
    svg.appendChild(mk("circle", { cx: px(elapsed).toFixed(1), cy: py(forgettingCurve(elapsed, s, c.weights)).toFixed(1), r: 3.4, class: "cw-curve-dot" }));
    wrap.appendChild(svg);
    const cap = wrap.createDiv("cw-map-curve-cap");
    cap.createSpan({ text: t("mapCurveLabel", { s: +s.toFixed(1) }) });
    cap.createSpan({ text: t("mapCurveHorizon", { d: maxD }) });
}

export function renderMapInspector(view, host, c) {
    if (!host) return;
    if (view.inspectMd) { view.removeChild(view.inspectMd); view.inspectMd = null; }
    host.empty();
    if (!c) { host.hidden = true; return; }
    host.hidden = false;

    const p = view.plugin, it = c.it;
    const bar = host.createDiv("cw-map-bar");
    bar.createEl("strong", { text: c.district === c.court ? c.court : c.district + " › " + c.court });
    const siblings = !c.draft ? (c.courtObj?.cards || []).filter(x => !x.draft && !(view.canvas?.metricOf?.(x)?.hidden)) : [];
    const sibIdx = siblings.indexOf(c);
    if (siblings.length >= 2 && sibIdx >= 0) {
        const sibNav = bar.createSpan({ cls: "cw-map-sib-nav" });
        const stepSib = (dir) => {
            const nxt = siblings[(sibIdx + dir + siblings.length) % siblings.length];
            view.inspect(nxt);
            view.canvas?.animateTo?.(nxt.x, nxt.y, (nxt.height || 0) * 0.35, Math.max(view.canvas.zoom || 1, 2.2));
        };
        const pb = sibNav.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapSibPrev") } });
        setIcon(pb, "chevron-left"); pb.onclick = () => stepSib(-1);
        sibNav.createSpan({ cls: "cw-map-sib-pos", text: `${sibIdx + 1}/${siblings.length}` });
        const nb = sibNav.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapSibNext") } });
        setIcon(nb, "chevron-right"); nb.onclick = () => stepSib(1);
    }
    const closeBtn = bar.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
    setIcon(closeBtn, "x");
    closeBtn.onclick = () => view.inspect(null);

    const card = host.createDiv("cw-map-card cw-harvest-item is-selected");
    if (c.draft) { renderDraftInspector(view, host, card, c); return; }
    const simOff = view.canvas?.timeState?.offsetDays || 0;
    const m = simOff && view.canvas?.metricOf ? view.canvas.metricOf(c) : c;
    const meta = card.createDiv("cw-triage-meta cw-map-meta");
    if (simOff !== 0) {
        meta.createSpan({ cls: "cw-score-chip", text: t("mapSimTag", { d: simOff > 0 ? `+${simOff}d` : `${simOff}d` }) });
    }
    if (m.approximate) meta.createSpan({ cls: "cw-muted-tag", text: t("mapApproxTag") });
    if (m.burned || m.height > PILLAR_BASE_HEIGHT) {
        meta.createSpan({ cls: "cw-score-chip", text: m.burned ? t("mapBurned") : stageLabel(m.stage) });
    }
    if (it.typeTag || it.type) meta.createSpan({ cls: "cw-type-badge", text: it.typeTag || it.type });
    const showCat = !(m.burned || (m.height > PILLAR_BASE_HEIGHT && c.category === "active_fsrs"));
    if (showCat) meta.createSpan({ cls: "cw-meta-sep", text: t(categories[c.category]) });
    if (m.record?.s) meta.createSpan({ text: t("mapDays", { n: +m.record.s.toFixed(1) }) });
    if (m.recall < 0.95) meta.createSpan({ text: t("mapRecall", { n: Math.round(m.recall * 100) }) });
    if (c.tutorCount > 0) meta.createSpan({ cls: "cw-score-chip", text: t("mapTutorDepth", { n: c.tutorCount }) });
    const crystCount = view.map?.crystallizedByTopic?.get(String(c.court || "").toLowerCase()) || 0;
    if (!simOff && c.topology?.silentMastery) meta.createSpan({ cls: "cw-alpha-chip", text: t("mapSilentMasteryTag") });
    else if (c.topology?.isHub) meta.createSpan({ cls: "cw-alpha-chip", text: t("mapHubTag", { n: c.topology.hubDistricts }) });
    else if (!simOff && c.topology?.shallowTower > 0) meta.createSpan({ cls: "cw-muted-tag", text: t("mapShallowTag") });
    else if (!simOff && c.topology?.deepSeed) meta.createSpan({ cls: "cw-score-chip", text: t("mapDeepSeedTag") });
    else if (crystCount > 0) meta.createSpan({ cls: "cw-score-chip", text: t("mapCrystallizedBadge", { n: crystCount }) });
    if (m.helped > 0) meta.createSpan({ cls: "cw-helped-badge", text: t("mapAssetsHelped", { n: m.helped }) });
    if (c.duplicate) meta.createSpan({ text: t("mapDup", { n: c.duplicate }) });

    const front = mapFace(it, {}, false), back = mapFace(it, {}, true), hasBack = front !== back;
    const text = hasBack && view.inspectFull ? back : front;
    const content = card.createDiv("cw-map-content");
    view.inspectMd = view.addChild(new Component());
    renderCardMarkdown(view, content, text, it.file.path, view.inspectMd).addClass("cw-map-md");
    renderRetentionSparkline(card, c, m, simOff);

    const neighbors = collectBridgeNeighbors(c, view.map, {
        verifiedBridges: view.canvas?.verifiedBridges, metricOf: view.canvas?.metricOf ? a => view.canvas.metricOf(a) : null, limit: 12,
    });
    if (neighbors.length) {
        const box = card.createDiv("cw-map-bridges");
        box.createDiv({ cls: "cw-map-bridges-h", text: t("mapBridgesHead", { n: neighbors.length }) });
        const list = box.createDiv("cw-map-bridges-list");
        const renderChips = (showAll) => {
            list.empty();
            const shown = showAll ? neighbors : neighbors.slice(0, 6);
            const items = shown.map(nb => {
                const link = nb.sharedLinks[0] || "";
                const court = nb.card.court || "";
                const tail = court && court.toLowerCase() !== link.toLowerCase() ? ` · ${court}`
                    : (nb.crossDistrict && nb.card.district ? ` · ${nb.card.district}` : "");
                const baseLbl = (nb.verified ? "◆ " : "") + (link || court) + tail;
                const preview = plain(mapFace(nb.card.it, {}, false)).replace(/\s+/g, " ").trim().slice(0, 70);
                return { nb, baseLbl, preview };
            });
            const labelCounts = new Map();
            for (const item of items) labelCounts.set(item.baseLbl, (labelCounts.get(item.baseLbl) || 0) + 1);
            for (const { nb, baseLbl, preview } of items) {
                const dup = (labelCounts.get(baseLbl) || 0) > 1 && preview;
                const lbl = dup ? `${baseLbl} · ${preview.slice(0, 12)}${preview.length > 12 ? "…" : ""}` : baseLbl;
                const chip = list.createEl("button", {
                    cls: "cw-map-bridge-chip" + (nb.verified ? " is-verified" : ""),
                    text: lbl,
                    attr: { "aria-label": t("mapBridgeFlyTip") + (preview ? " · " + preview : "") },
                });
                chip.onpointerenter = () => { if (view.canvas) { view.canvas.bridgeFocus = nb.card; view.canvas.invalidate?.(); } };
                chip.onpointerleave = () => { if (view.canvas && view.canvas.bridgeFocus === nb.card) { view.canvas.bridgeFocus = null; view.canvas.invalidate?.(); } };
                chip.onclick = () => {
                    if (view.canvas) view.canvas.bridgeFocus = null;
                    view.inspect(nb.card);
                    view.canvas?.animateTo?.(nb.card.x, nb.card.y, (nb.card.height || 0) * 0.35, Math.max(view.canvas.zoom || 1, 2.2));
                };
            }
            if (!showAll && neighbors.length > 6) {
                const more = list.createEl("button", { cls: "cw-map-bridge-chip", text: t("mapBridgesMore", { n: neighbors.length - 6 }) });
                more.onclick = () => renderChips(true);
            }
        };
        renderChips(false);
    }

    const crystSug = c.courtObj?.crystallizeSuggest;
    if (crystSug && getInboxDir(p)) {
        const callout = card.createDiv("cw-map-callout");
        callout.createSpan({ text: t("mapCrystallizeHint", { n: crystSug.count }) });
        callout.createEl("button", { text: t("mapCrystallizeBtn", { n: crystSug.count }) }).onclick = () => p.walkFromMap({
            mergeCards: crystSug.cards.map((x) => x.it),
            mergeRetireTag: "crystallized",
        });
    }

    const actions = card.createDiv("cw-actions cw-map-actions cw-map-actions-primary");
    const walkBtn = actions.createEl("button", { cls: "mod-cta", text: t("mapWalkHere") });
    walkBtn.onclick = () => p.walkFromMap({ item: it });

    if (hasBack) {
        const toggleBtn = actions.createEl("button", { text: t(view.inspectFull ? "mapHideFull" : "mapShowFull") });
        toggleBtn.onclick = () => { view.inspectFull = !view.inspectFull; renderMapInspector(view, host, c); };
    }

    const subjects = p.subjects.list();
    if (!c.subject && c.links.length && subjects.length) {
        const sel = actions.createEl("select", { cls: "cw-map-assign", attr: { "aria-label": t("mapAssignSubj") } });
        sel.createEl("option", { text: t("mapAssignSubj"), value: "" });
        for (const s of subjects) sel.createEl("option", { text: s.name, value: s.name });
        sel.onchange = async () => {
            const name = sel.value;
            if (!name) return;
            const prevSubjects = p.settings.subjects;
            const res = appendLinkToSubjectRules(prevSubjects, name, c.court);
            if (!res.changed) return;
            p.settings.subjects = res.text;
            await p.saveSettings();
            commitWithUndo(p, {
                field: "pruned",
                msg: t("mapAssignedSubj", { link: c.court, subject: name }),
                undo: async () => {
                    if (p.settings.subjects !== res.text) return false;
                    p.settings.subjects = prevSubjects;
                    await p.saveSettings();
                    return true;
                },
                onUndo: async (ok) => {
                    if (!ok) return;
                    if (p.notify) p.notify("settings", { renderViews: true });
                    else for (const v of p.views()) v.render();
                    if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
                },
            });
            if (p.notify) p.notify("settings", { renderViews: true });
            else for (const v of p.views()) v.render();
            if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
        };
    }

    if (c.duplicate > 1 && c.id) {
        actions.createEl("button", { text: t("mapFixDup") }).onclick = () => doFixDupId(view, c);
    }
    if (!p.mobile && p.scheduler.isLocal() && c.category === "anki_legacy") {
        actions.createEl("button", { text: t("mapImportAnki") }).onclick = () => runImportAnki(view);
    }

    const src = actions.createEl("button", {
        cls: "cw-src-link cw-src-tail",
        text: it.file.basename + "#L" + (it.line + 1),
        attr: { "aria-label": t("openSrc") + " · " + it.file.path },
    });
    src.onclick = e => openAt(view.app, it.file, it.line, e);

    const moreSpecs = [];
    if (c.category !== "empty_shell" && c.category !== "fleeting_pseudo") {
        moreSpecs.push({ label: t("tutorProbeBtn"), attr: { "aria-label": t("tutorProbeTip") }, run: () => p.walkFromMap({ item: it, openProbe: true }) });
    }
    if (c.topology?.shallowTower > 0) {
        moreSpecs.push({ label: t("scenarioBtn"), run: () => p.walkFromMap({ item: it, openScenario: true }) });
    }
    if (c.topology?.bridgeUids?.length) {
        const ids = [c.uid, ...c.topology.bridgeUids];
        moreSpecs.push({
            label: t("mapBridgeWalk"),
            run: () => p.walkFromMap({ item: it, scope: { label: t("mapBridgeWalkLabel", { topic: c.court }), keys: new Set(ids), orderedKeys: ids } }),
        });
    }
    const redBundle = pickRedTeamBundle(c, view.map);
    if (redBundle.length >= 2) {
        const bundleIts = redBundle.map((x) => x.it);
        moreSpecs.push({ label: t("redTeamBtn", { n: redBundle.length }), run: () => p.walkFromMap({ item: it, redTeamItems: bundleIts, redTeamMode: "redteam" }) });
        moreSpecs.push({ label: t("transferShortBtn"), attr: { "aria-label": t("transferMenu") }, run: () => p.walkFromMap({ item: it, redTeamItems: bundleIts, redTeamMode: "transfer" }) });
    }
    if (getInboxDir(p) && (c.category === "overgrown_or_dupid" || c.category === "elliptical_stem" || c.braced || c.topology?.shallowTower > 0)) {
        moreSpecs.push({ label: t("mapQueueTutor"), run: () => doQueueTutor(view, c) });
    }
    if (["fleeting_pseudo", "empty_shell", "unanchored_knowledge"].includes(c.category)) {
        moreSpecs.push({ label: t("uncardShort"), run: () => doUncard(view, c) });
    }
    if (moreSpecs.length) {
        const more = card.createEl("details", { cls: "cw-map-more" });
        more.createEl("summary", { text: t("mapInspMoreBtn", { n: moreSpecs.length }) });
        const moreActions = more.createDiv("cw-actions cw-map-actions cw-map-actions-more");
        for (const s of moreSpecs) {
            moreActions.createEl("button", { text: s.label, ...(s.attr ? { attr: s.attr } : {}) }).onclick = s.run;
        }
    }
}

export { MAP_WIKI_URL };

export function renderMapGuide(host, onClose) {
    host.empty();
    const bar = host.createDiv("cw-map-bar");
    bar.createEl("strong", { text: t("mapGuideTitle") });
    const closeBtn = bar.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
    setIcon(closeBtn, "x");
    closeBtn.onclick = () => onClose?.();

    const list = host.createDiv("cw-map-guide-list");
    const sections = [
        ["mapGuideBlocksH", "mapGuideBlocksB"],
        ["mapGuideUseH", "mapGuideUseB"],
        ["mapGuideAlgoH", "mapGuideAlgoB"],
        ["mapGuidePalaceH", "mapGuidePalaceB"],
        ["mapGuideRefsH", "mapGuideRefsB"],
    ];
    sections.forEach(([hk, bk], i) => {
        const sec = list.createEl("details", { cls: "cw-map-guide-sec", attr: i < 2 ? { open: "" } : {} });
        sec.open = i < 2;
        sec.createEl("summary", { text: t(hk) });
        sec.createEl("p", { text: t(bk) });
    });
    const foot = host.createDiv("cw-map-guide-foot");
    foot.createEl("a", {
        cls: "cw-map-guide-link",
        text: t("mapGuideWiki"),
        attr: { href: MAP_WIKI_URL, target: "_blank", rel: "noopener noreferrer" },
    });
}
