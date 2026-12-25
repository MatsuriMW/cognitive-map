import { Notice } from "obsidian";
import { MERGE_BASKET_MAX, VIEW } from "../core/constants.js";
import { getInboxDir, itemUid, partitionInboxDrafts } from "../core/item-ref.js";
import { buildWalkPlan, createCreatedReviewScope, createdWindowRange, matchCreatedWindow, normalizeWalkScope } from "../core/review-scope.js";
import { allCards } from "../host/pool.js";
import { t } from "../i18n/i18n.js";
import { commitWithUndo } from "./ui-shared.js";

export function scopeLabelForPreset(preset) {
    if (preset === "today") return t("auditScopeToday");
    if (preset === "week") return t("auditScopeWeek");
    return t("auditScope7d");
}

function clearTransientViewTargets(vw) {
    vw._mapScope = null;
    vw._scopePassed = null;
    vw._pinItem = null;
    vw._openScenarioUid = null;
    vw._openProbeUid = null;
    vw._redTeamUid = null;
    vw._redTeamItems = null;
    vw._redTeamMode = null;
}

export async function openWalkSession(plugin, intent = {}) {
    const {
        preset = "",
        item = null,
        scope = null,
        inboxDraft = null,
        openScenario = false,
        openProbe = false,
        mergeCards = null,
        mergeRetireTag = "merged",
        redTeamItems = null,
        redTeamMode = "redteam",
    } = intent || {};
    const ws = plugin.app.workspace;
    const todayBiz = plugin.tracker.businessDay();
    const resolvedScope = preset === "today" || preset === "week" || preset === "7d"
        ? createCreatedReviewScope(preset, todayBiz, scopeLabelForPreset(preset))
        : (scope ? normalizeWalkScope(scope) : null);

    if (inboxDraft || mergeCards?.length) {
        plugin.local.walkMode = "inbox";
        plugin.saveLocal();
    } else if (item) {
        const wantLang = !!item.lang;
        if (wantLang && plugin.poolService.langOn()) plugin.local.walkMode = "lang";
        else if (plugin.local.walkMode === "inbox" || plugin.local.walkMode === "tutor" || (plugin.local.walkMode === "lang") !== wantLang) {
            plugin.local.walkMode = "main";
        }
        plugin.saveLocal();
    } else if (resolvedScope?.bypassFilters && plugin.local.walkMode !== "main") {
        plugin.local.walkMode = "main";
        plugin.saveLocal();
    } else if (resolvedScope && (plugin.local.walkMode === "inbox" || plugin.local.walkMode === "tutor")) {
        plugin.local.walkMode = "main";
        plugin.saveLocal();
    }

    plugin.pruneDuplicateViews?.();
    let leaf = plugin.pickViewLeaf?.(ws.getLeavesOfType(VIEW)) || ws.getLeavesOfType(VIEW)[0];
    if (!leaf) {
        leaf = plugin.mobile ? ws.getLeaf("tab") : ws.getRightLeaf(false);
        plugin._skipNextViewOpenRender = true;
        try { await leaf.setViewState({ type: VIEW, active: true }); }
        finally { plugin._skipNextViewOpenRender = false; }
    } else await leaf.loadIfDeferred?.();

    const vw = leaf.view;
    if (vw?.getViewType?.() === VIEW) {
        clearTransientViewTargets(vw);
        if (mergeCards?.length) {
            vw._mergeCards = mergeCards.slice(0, MERGE_BASKET_MAX);
            vw._mergeMode = true;
            vw._mergeRetireTag = mergeRetireTag || "merged";
            vw._mergeRetireDefault = mergeRetireTag === "crystallized";
            vw._mergePreview = "";
        } else if (inboxDraft) {
            vw._focusDraftUid = itemUid(inboxDraft);
        } else {
            vw._mapScope = resolvedScope;
            vw._scopePassed = resolvedScope?.mode === "audit_all" ? new Set() : null;
            vw._pinItem = item || null;
            vw._openScenarioUid = openScenario && item ? itemUid(item) : null;
            vw._openProbeUid = openProbe && item ? itemUid(item) : null;
            vw._redTeamUid = redTeamItems?.length >= 2 && item ? itemUid(item) : null;
            vw._redTeamItems = redTeamItems?.length >= 2 ? redTeamItems : null;
            vw._redTeamMode = redTeamItems?.length >= 2 ? redTeamMode : null;
        }
        const done = plugin.tracker.goalDone(), wantTarget = vw.target > 0 ? vw.target : plugin.tracker.goalTarget();
        if (!inboxDraft && !mergeCards?.length && !resolvedScope?.bypassGoal && done >= wantTarget) {
            vw.target = done + Math.max(1, resolvedScope ? Math.min(10, resolvedScope.keys?.size || 1) : 1);
            vw.targetDay = todayBiz;
        }
        vw.wrappedUp = false;
        await vw.render();
    }
    ws.revealLeaf(leaf);
    ws.setActiveLeaf(leaf, { focus: true });
}

export function renderQuickReviewBar(view, container, { pool, todayBiz } = {}) {
    const p = view.plugin;
    const todayRange = createdWindowRange("today", todayBiz);
    const weekRange = createdWindowRange("week", todayBiz);
    let todayCount = 0, weekCount = 0;
    for (const it of allCards(pool)) {
        const born = p.scheduler.bornDayOf ? p.scheduler.bornDayOf(it) : "";
        if (matchCreatedWindow(born, todayRange)) todayCount++;
        if (matchCreatedWindow(born, weekRange)) weekCount++;
    }
    const bar = container.createDiv({ cls: "cw-quick-review" });
    const activePreset = view._mapScope?.kind === "created" ? view._mapScope.preset : "";
    const addBtn = (preset, labelKey, tipKey, count) => {
        const active = activePreset === preset;
        const b = bar.createEl("button", {
            cls: "cw-quick-btn" + (active ? " is-active" : ""),
            attr: { "aria-label": t(tipKey), "aria-pressed": String(active) },
        });
        b.createSpan({ text: t(labelKey) });
        b.createSpan({ cls: "cw-quick-n", text: String(count) });
        b.onclick = () => {
            if (active) view.clearScope?.();
            else openWalkSession(p, { preset });
        };
    };
    addBtn("today", "quickToday", "quickTodayTip", todayCount);
    addBtn("week", "quickWeek", "quickWeekTip", weekCount);
    return bar;
}

export function renderScopeBanner(view, container, { plan = null, pool = null, todayBiz = "" } = {}) {
    const scope = view._mapScope;
    if (!scope) return null;
    const p = view.plugin;
    const wrap = container.createDiv({ cls: "cw-map-scope-bar" });
    let text;
    if (scope.mode === "audit_all" && plan) {
        text = plan.reviewableCount > 0 && plan.inspectOnlyCount > 0
            ? t("auditBannerSplit", { label: scope.label, n: plan.totalCount, rev: plan.reviewableCount, chk: plan.inspectOnlyCount })
            : t("auditBanner", { label: scope.label, n: plan.totalCount });
    } else {
        text = t("mapScopeBanner", { label: scope.label || t("mapTitle"), n: plan?.totalCount ?? scope.keys?.size ?? 0 });
    }
    wrap.createSpan({ text });
    const clear = wrap.createEl("button", {
        cls: "cw-btn-quiet",
        text: t(scope.mode === "audit_all" ? "auditExit" : "mapScopeClear"),
    });
    clear.onclick = () => {
        if (view.clearScope) view.clearScope();
        else { view._mapScope = null; view._scopePassed = null; view.render(); }
    };

    if (scope.kind === "created" && scope.range && getInboxDir(p) && pool?.inbox?.length) {
        const draftCount = partitionInboxDrafts(pool.inbox, todayBiz).ready
            .filter((d) => matchCreatedWindow(d.dateIso, scope.range)).length;
        if (draftCount > 0) {
            const hint = container.createEl("button", {
                cls: "cw-scope-draft-hint cw-btn-quiet",
                text: t("auditDraftHint", { n: draftCount }),
            });
            hint.onclick = () => {
                view._mapScope = null;
                view._scopePassed = null;
                p.local.walkMode = "inbox";
                p.saveLocal();
                view.render();
            };
        }
    }
    return wrap;
}

export function renderAuditEmptyState(view, container, scope, { completed = false, passedCount = 0 } = {}) {
    const p = view.plugin;
    const box = container.createDiv({ cls: "cw-card cw-empty-state cw-audit-empty" });
    if (completed || passedCount > 0) {
        box.createDiv({ cls: "cw-text", text: t("auditDoneTitle", { label: scope?.label || "" }) });
        box.createDiv({ cls: "cw-hint", text: t("auditDoneHint", { n: passedCount }) });
        const acts = box.createDiv({ cls: "cw-actions" });
        const replay = acts.createEl("button", { text: t("auditReplay"), cls: "mod-cta" });
        replay.onclick = () => { view._scopePassed = new Set(); view.render(); };
        acts.createEl("button", { text: t("auditExit") }).onclick = () => view.clearScope?.();
        return box;
    }
    const msgKey = scope?.preset === "today" ? "auditEmptyToday"
        : scope?.preset === "week" ? "auditEmptyWeek"
        : scope?.preset === "7d" ? "auditEmpty7d"
        : "auditEmptyFiltered";
    box.createDiv({ cls: "cw-text", text: t(msgKey) });
    if (scope?.preset === "today" || scope?.preset === "week") {
        const acts = box.createDiv({ cls: "cw-actions" });
        if (scope.preset === "today") {
            acts.createEl("button", { text: t("auditTryWeek"), cls: "mod-cta" }).onclick = () => openWalkSession(p, { preset: "week" });
        } else {
            acts.createEl("button", { text: t("auditTry7d"), cls: "mod-cta" }).onclick = () => openWalkSession(p, { preset: "7d" });
        }
    }
    return box;
}

export function renderAuditPassActions(view, row, statusEl, st, cardEl) {
    const p = view.plugin;
    const auditRow = row.createDiv({ cls: "cw-audit-row" });
    const passBtn = auditRow.createEl("button", { cls: "cw-audit-pass mod-cta" });
    passBtn.createSpan({ text: t("auditPassBtn") });
    if (!p.mobile) passBtn.createEl("kbd", { cls: "cw-kbd", text: "␣" });
    passBtn.onclick = (evt) => {
        evt.stopPropagation();
        st.audited = true;
        const uid = itemUid(st.it);
        if (uid) (view._scopePassed ||= new Set()).add(uid);
        row.empty();
        if (statusEl) {
            statusEl.removeClass("is-off");
            statusEl.addClass("is-done");
            statusEl.setText(t("auditPassedStatus"));
        }
        st.done?.();
    };
    if (p.scheduler.isLocal() && st.card && st.card.queue >= 1) {
        const nudgeBtn = auditRow.createEl("button", { cls: "cw-audit-nudge", text: t("nudgeDueBtn") });
        nudgeBtn.onclick = async (evt) => {
            evt.stopPropagation();
            nudgeBtn.disabled = true;
            try {
                const res = await p.scheduler.nudgeNoteDue(st.it);
                if (!res?.ok) { new Notice(t("nudgeAlreadyDue")); return; }
                commitWithUndo(p, {
                    msg: t("nudgedDueMsg"),
                    undo: res.undo,
                    onUndo: () => cardEl.cwState?.refill?.(),
                });
                await cardEl.cwState?.refill?.();
            } finally {
                if (nudgeBtn.isConnected) nudgeBtn.disabled = false;
            }
        };
    }
    return auditRow;
}

export function applyWalkSessionScope(view, container, { order, pool, notes, todayBiz }) {
    const p = view.plugin;
    let plan = null;
    if (view._mapScope || view._pinItem) {
        plan = buildWalkPlan({
            order, allItems: allCards(pool), scope: view._mapScope, pinItem: view._pinItem,
            openSet: notes?.open || null, dueSet: notes?.due || null,
            noteKeyOf: (it) => p.scheduler.noteKey(it),
            bornDayOf: (it) => p.scheduler.bornDayOf?.(it) || "",
            excludeUids: view.isAuditScope?.() ? view._scopePassed : null,
        });
        order.splice(0, order.length, ...plan.items);
        view._pinItem = null;
    }
    if (view._mapScope) renderScopeBanner(view, container, { plan, pool, todayBiz });
    if (!order.length && (view.isAuditScope?.() || view._mapScope?.mode === "audit_all")) {
        const passed = view._scopePassed?.size || 0;
        renderAuditEmptyState(view, container, view._mapScope, { completed: passed > 0, passedCount: passed });
        return { handledEmpty: true, plan };
    }
    return { handledEmpty: false, plan };
}
