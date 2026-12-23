import { setIcon } from "obsidian";
import { isSoundEnabled, normalizeVolume } from "../core/audio-policy.js";
import { t } from "../i18n/i18n.js";
import { renderWalkGuide } from "./onboarding.js";
import { openSoundMenu } from "./sound-controller.js";
import { normalizeTheme } from "../core/theme.js";
import { syncUndoButtons, triggerLastUndo } from "./undo-stack.js";

export function syncThemeButton(view) {
    const btn = view?.themeBtn;
    if (!btn) return;
    const isCyber = normalizeTheme(view.plugin?.settings?.uiTheme) === "cyber";
    btn.toggleClass("is-active", isCyber);
    btn.setAttr("aria-pressed", String(isCyber));
    btn.setAttr("aria-label", t("themeTip", { name: t(isCyber ? "themeCyber" : "themeDefault") }));
}

export function syncSoundButton(view) {
    const btn = view?.soundBtn;
    if (!btn) return;
    const on = isSoundEnabled(view.plugin?.settings);
    const vol = normalizeVolume(view.plugin?.settings?.fxVolume);
    setIcon(btn, on ? "volume-2" : "volume-x");
    btn.toggleClass("is-muted", !on);
    btn.setAttr("aria-pressed", String(!on));
    btn.setAttr("aria-label", on ? t("soundTipOn", { v: vol }) : t("soundTipOff"));
}

export function syncPauseButton(view) {
    const on = !!view.plugin.tracker.paused;
    view.contentEl.toggleClass("is-paused", on);
    if (!view.pauseBtn) return;
    view.pauseBtn.setText(on ? "▶︎" : "‖");
    view.pauseBtn.setAttr("aria-label", t(on ? "resumeTip" : "pauseTip"));
}

export function toggleWalkGuide(view, force = !view.guideOpen) {
    view.guideOpen = Boolean(force);
    const host = view.guideHost;
    if (host) {
        host.hidden = !view.guideOpen;
        if (view.guideOpen) renderWalkGuide(view, host, () => toggleWalkGuide(view, false));
        else host.empty();
    }
    if (view.guideBtn) {
        view.guideBtn.setAttr("aria-pressed", String(view.guideOpen));
        view.guideBtn.toggleClass("is-active", view.guideOpen);
    }
}

export function renderViewHeader(view, topEl, today) {
    const p = view.plugin;
    const head = topEl.createDiv({ cls: "cw-head" });
    head.createEl("b", { text: t("head", { date: today }) });
    const btns = head.createSpan({ cls: "cw-head-btns" });
    view.backEls = [];

    const map = btns.createEl("button", { cls: "cw-open-map", attr: { "aria-label": t("mapOpen") } });
    setIcon(map, "map");
    map.onclick = () => p.openMap();

    view.backBtn = btns.createEl("button", { text: "↶", attr: { "aria-label": t("backTip") } });
    view.backBtn.onclick = () => (view.activeMode === "inbox" || view.activeMode === "tutor" ? triggerLastUndo("triage") : view.back());
    syncUndoButtons(view);

    view.focusBtn = btns.createEl("button", { text: "◎", cls: "cw-focus-btn", attr: { "aria-label": t("focusTip") } });
    view.focusBtn.onclick = () => {
        if (view.focusBtn.disabled) return;
        if (view.focus.focused) view.focus.exit(); else view.focus.enter();
    };

    btns.createEl("button", { text: "↻", attr: { "aria-label": t("againTip") } }).onclick = () => {
        if (view.activeMode === "inbox" || view.activeMode === "tutor") p.notify?.("pool");
        else view.shift++;
        view.wrappedUp = false;
        view.render();
    };

    view.soundBtn = btns.createEl("button", { cls: "cw-sound-btn" });
    view.soundBtn.onclick = () => p.toggleSound?.({ notice: false });
    view.soundBtn.addEventListener("contextmenu", (evt) => {
        evt.preventDefault();
        evt.stopPropagation();
        openSoundMenu(p, evt);
    });
    syncSoundButton(view);

    view.themeBtn = btns.createEl("button", { cls: "cw-theme-btn" });
    setIcon(view.themeBtn, "palette");
    view.themeBtn.onclick = () => p.toggleUiTheme?.({ notice: false });
    syncThemeButton(view);

    view.playBtn = p.settings.gamifyEnabled ? btns.createEl("button", { text: "✦", cls: "cw-play-btn" }) : null;
    if (view.playBtn) view.playBtn.onclick = () => p.setPlayMode(!p.isPlayMode());

    view.pauseBtn = p.settings.reviewLog ? btns.createEl("button", { cls: "cw-pause-btn" }) : null;
    if (view.pauseBtn) view.pauseBtn.onclick = () => p.tracker.setPaused(!p.tracker.paused);
    syncPauseButton(view);

    view.guideBtn = btns.createEl("button", {
        cls: "cw-guide-btn" + (view.guideOpen ? " is-active" : ""),
        attr: { "aria-label": t("walkGuideTip"), "aria-pressed": String(!!view.guideOpen) },
    });
    setIcon(view.guideBtn, "help-circle");
    view.guideBtn.onclick = () => toggleWalkGuide(view);

    view.guideHost = topEl.createDiv({ cls: "cw-walk-guide-host" });
    view.guideHost.hidden = !view.guideOpen;
    if (view.guideOpen) renderWalkGuide(view, view.guideHost, () => toggleWalkGuide(view, false));
}
