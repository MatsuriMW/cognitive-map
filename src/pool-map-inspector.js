import { Component, Notice, setIcon } from "obsidian";
import { buildHelpedLookup, getTutorDepthMap, helpedCountInLookup } from "./alpha-log.js";
import { stripCwMeta } from "./card-meta.js";
import { cardMd, rankedBlockIds } from "./card-text.js";
import { FX, fxVol } from "./fx.js";
import { normalizeFxPack } from "./gamify.js";
import { stageLabel } from "./gamify-ui.js";
import { t } from "./i18n.js";
import { dismissDraft, promoteDraft, queueTutorItem } from "./inbox.js";
import { allCards } from "./pool.js";
import { PILLAR_BASE_HEIGHT, appendLinkToSubjectRules, categories, generateUniqueBlockId, mapFace } from "./pool-audit.js";
import { openAt } from "./dom.js";
import { commitWithUndo, renderCardMarkdown, renderSrcLink } from "./ui-shared.js";
import { escapeRe, shortErr, trimSlashes } from "./utils.js";
import { invalidateVaultCaches, markInternalWrite, restoreExact, swapExactBlock } from "./vault-edit.js";

export function summarizeMapPool(p, pool, helpedEntries) {
    const local = p.scheduler.local, dates = new Map(), weights = new Map();
    const rules = p.subjects.list(), helpedLookup = buildHelpedLookup(helpedEntries), tutorDepthMap = getTutorDepthMap(p);
    const cards = allCards(pool).map(it => {
        if (!dates.has(it.file)) dates.set(it.file, !!p.poolService.journalDate(it.file));
        const journal = dates.get(it.file);
        const subject = journal ? rules.find(r => it.links.some(l => r.links.has(l)))?.name : p.subjects.ruleSubject(it);
        const key = local.noteKey(it), schedKey = p.scheduler.noteKey(it);
        const blockId = key.startsWith("b:") ? key.slice(key.lastIndexOf("#") + 1) : null;
        const records = local.subCardsOf(it).map(sc => local.state.cards[sc.cardId]).filter(r => r?.reps);
        if (!weights.has(subject)) weights.set(subject, local.resolveWeights(subject));
        const tutorCount = tutorDepthMap.get(key) || tutorDepthMap.get(`${it.file.path}#${it.line}`) || 0;
        return {
            it, journal, subject, blockId, noteKey: key, schedKey, records,
            helped: helpedCountInLookup(helpedLookup, it), tutorCount,
            weights: weights.get(subject), legacy: !!p.ankiClient.nidOf(it),
        };
    });
    for (const d of pool.inbox || []) {
        const rawLinks = (d.cards || []).flatMap(x => x.links || []);
        for (const m of d.text.matchAll(/\[\[([^\]|#\n]+)/g)) rawLinks.push(m[1].split("/").pop().trim().toLowerCase());
        const links = [...new Set(rawLinks.filter(Boolean))];
        const subject = rules.find(r => links.some(l => r.links.has(l)))?.name || null;
        const it = {
            file: d.file, line: d.line, end: d.end, text: d.text, kind: d.cards?.[0]?.kind || "card",
            links, type: d.type, typeTag: d.cards?.[0]?.typeTag || null,
        };
        cards.push({ it, journal: true, subject, draft: d, noteKey: "", helped: 0, tutorCount: 0 });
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
        onUndo: async (ok) => { if (ok && view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true }); },
    });
    if (view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true });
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
    const raw = inBlock ? c.it.text : ((await view.app.vault.cachedRead(c.it.file)).split("\n")[targetLine] || "");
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
        onUndo: async (ok) => { if (ok && view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true }); },
    });
    if (view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true });
}

async function doQueueTutor(view, c) {
    const p = view.plugin;
    const res = await queueTutorItem(p, {
        text: c.it.text, src: `${c.it.file.path}#L${c.it.line + 1}`,
        reason: t(categories[c.category]), todayIso: p.tracker.businessDay(),
    });
    if (!res.ok) { new Notice(t(res.reason, { p: res.targetPath || "" })); return; }
    commitWithUndo(p, { field: "inboxActed", msg: t("queuedTutorMsg"), undo: res.undo });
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

    const refreshAll = async (ok) => {
        if (!ok) return;
        for (const v of p.views()) if (v.activeMode === "inbox") v.render();
        if (view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true });
    };
    const pack = p.isPlayMode() ? normalizeFxPack(p.settings.fxPack) : "classic";
    const actions = card.createDiv("cw-actions cw-map-actions");
    const promBtn = actions.createEl("button", { cls: "mod-cta", text: t("promote") });
    promBtn.onclick = async () => {
        promBtn.disabled = true;
        try {
            const res = await promoteDraft(p, d, todayIso);
            if (!res.ok) { new Notice(t(res.reason, { p: res.targetPath || "" })); return; }
            for (const v of p.views()) if (v.activeMode === "inbox") v.render();
            if (p.settings.fxSound) FX.stamp(fxVol(p.settings), pack);
            commitWithUndo(p, { field: "inboxActed", msg: t("promotedTo", { p: res.targetPath }), undo: res.undo, onUndo: refreshAll });
            if (view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true, solidifyText: stripCwMeta(d.text).trim() });
        } finally { if (promBtn.isConnected) promBtn.disabled = false; }
    };
    const disBtn = actions.createEl("button", { text: t("dismiss") });
    disBtn.onclick = async () => {
        disBtn.disabled = true;
        try {
            const res = await dismissDraft(p, d, todayIso);
            if (!res.ok) { new Notice(t(res.reason)); return; }
            for (const v of p.views()) if (v.activeMode === "inbox") v.render();
            if (p.settings.fxSound) FX.erase(fxVol(p.settings), pack);
            commitWithUndo(p, { field: "inboxActed", msg: t("dismissedMsg"), undo: res.undo, onUndo: refreshAll });
            if (view.contentEl?.isConnected) await view.loadMap(true, { keepCamera: true });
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

export function renderMapInspector(view, host, c) {
    if (!host) return;
    if (view.inspectMd) { view.removeChild(view.inspectMd); view.inspectMd = null; }
    host.empty();
    if (!c) { host.hidden = true; return; }
    host.hidden = false;

    const p = view.plugin, it = c.it;
    const bar = host.createDiv("cw-map-bar");
    bar.createEl("strong", { text: c.district === c.court ? c.court : c.district + " › " + c.court });
    const closeBtn = bar.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapClose") } });
    setIcon(closeBtn, "x");
    closeBtn.onclick = () => view.inspect(null);

    const card = host.createDiv("cw-map-card cw-harvest-item is-selected");
    if (c.draft) { renderDraftInspector(view, host, card, c); return; }
    const meta = card.createDiv("cw-triage-meta cw-map-meta");
    if (c.burned || c.height > PILLAR_BASE_HEIGHT) {
        meta.createSpan({ cls: "cw-score-chip", text: c.burned ? t("mapBurned") : stageLabel(c.stage) });
    }
    if (it.typeTag || it.type) meta.createSpan({ cls: "cw-type-badge", text: it.typeTag || it.type });
    meta.createSpan({ cls: "cw-meta-sep", text: t(categories[c.category]) });
    if (c.record?.s) meta.createSpan({ text: t("mapDays", { n: +c.record.s.toFixed(1) }) });
    if (c.recall < 0.99) meta.createSpan({ text: t("mapRecall", { n: Math.round(c.recall * 100) }) });
    if (c.tutorCount > 0) meta.createSpan({ cls: "cw-score-chip", text: "↓ " + t("mapTutorDepth", { n: c.tutorCount }) });
    if (c.helped > 0) meta.createSpan({ cls: "cw-helped-badge", text: `★ ${c.helped}` });
    if (c.duplicate) meta.createSpan({ text: t("mapDup", { n: c.duplicate }) });

    const front = mapFace(it, {}, false), back = mapFace(it, {}, true), hasBack = front !== back;
    const text = hasBack && view.inspectFull ? back : front;
    const content = card.createDiv("cw-map-content");
    view.inspectMd = view.addChild(new Component());
    renderCardMarkdown(view, content, text, it.file.path, view.inspectMd).addClass("cw-map-md");

    const actions = card.createDiv("cw-actions cw-map-actions");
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
                    for (const v of p.views()) v.render();
                    if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
                },
            });
            for (const v of p.views()) v.render();
            if (view.contentEl?.isConnected) await view.loadMap(false, { keepCamera: true });
        };
    }

    if (c.duplicate > 1 && c.id) {
        actions.createEl("button", { text: t("mapFixDup") }).onclick = () => doFixDupId(view, c);
    }

    if (trimSlashes(p.settings.inboxFolder || "") && (c.category === "overgrown_or_dupid" || c.category === "elliptical_stem" || c.braced)) {
        actions.createEl("button", { text: t("mapQueueTutor") }).onclick = () => doQueueTutor(view, c);
    }

    if (!p.mobile && p.scheduler.isLocal() && c.category === "anki_legacy") {
        actions.createEl("button", { text: t("mapImportAnki") }).onclick = () => runImportAnki(view);
    }

    if (["fleeting_pseudo", "empty_shell", "unanchored_knowledge"].includes(c.category)) {
        actions.createEl("button", { text: t("uncardShort") }).onclick = () => doUncard(view, c);
    }

    const src = actions.createEl("button", {
        cls: "cw-src-link cw-src-tail",
        text: it.file.basename + "#L" + (it.line + 1),
        attr: { "aria-label": t("openSrc") + " · " + it.file.path },
    });
    src.onclick = e => openAt(view.app, it.file, it.line, e);
}

export const MAP_WIKI_URL = "https://github.com/MatsuriMW/cognitive-map/wiki";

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
