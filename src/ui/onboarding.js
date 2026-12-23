import { Notice, setIcon } from "obsidian";
import { MAP_WIKI_URL } from "../core/constants.js";
import { openAt } from "./dom.js";
import { lang, t } from "../i18n/i18n.js";
import { normalizeTheme } from "../core/theme.js";

export function starterNotePath(langCode = lang()) {
    return langCode === "zh" ? "认知地图上手示例.md" : "Cognitive Map Quickstart.md";
}

export function buildStarterNoteContent(langCode = lang()) {
    if (langCode === "zh") {
        return [
            "# 认知地图上手示例",
            "",
            "> 这是自动创建的示例笔记，用来帮你立刻体验刷卡与 2.5D 认知地图；熟悉后随时可以删掉这个文件。",
            "",
            "- [[记忆方法]] 为什么间隔重复比临时抱佛脚更省力？ #card",
            "  - 在快要忘记时回忆一次，记忆牢固度会显著增长；内置 FSRS-6 算法会自动帮你安排下次复习时间。",
            "- [[卡片语法]] 挖空卡片只需要用 ==双等号== 包住想考自己的关键词，不用写任何复杂标签。",
            "- [[效率工具]] 刷卡时有哪些最常用的单手快捷键？ #card",
            "  - `Space / Enter` 揭开答案或评「良好」· `1–4` 评分 · `M` 一键静音 · `F` 聚焦单卡 · `C` 展开上文 · `Z` 撤销。",
            "- [[认知地图]] 在 2.5D 地图里，柱子越高代表 ==记忆牢固度（天）== 越高，顶部虚线框表示 ==快要忘记、值得复习==。",
            "",
        ].join("\n");
    }
    return [
        "# Cognitive Map Quickstart",
        "",
        "> This sample note helps you try reviewing and the 2.5D Cognitive Map right away. Feel free to delete it anytime.",
        "",
        "- [[Spaced Repetition]] Why is spaced repetition more efficient than cramming? #card",
        "  - Recalling an idea right before you forget sharply boosts memory strength. Built-in FSRS-6 schedules the next review automatically.",
        "- [[Card Syntax]] To make a cloze card, wrap the keyword to hide in ==double equals== — no extra markup needed.",
        "- [[Shortcuts]] What are the fastest one-hand review shortcuts? #card",
        "  - `Space / Enter` reveal or rate Good · `1–4` rate · `M` mute/unmute · `F` focus mode · `C` expand context · `Z` undo.",
        "- [[Cognitive Map]] On the 2.5D map, taller pillars mean higher ==memory strength (days)==, and a dashed top marks ==fading recall ready for review==.",
        "",
    ].join("\n");
}

export async function createStarterNote(plugin) {
    const filePath = starterNotePath(lang());
    const vault = plugin?.app?.vault;
    if (!vault) return { ok: false };
    try {
        const existing = vault.getAbstractFileByPath?.(filePath);
        if (existing) {
            new Notice(t("starterExists", { p: filePath }));
            await openAt(plugin.app, existing, 0);
            return { ok: true, existed: true, path: filePath, file: existing };
        }
        const file = await vault.create(filePath, buildStarterNoteContent(lang()));
        plugin.notify?.("pool", { renderViews: true, reloadMap: true });
        new Notice(t("starterCreated", { p: filePath }));
        return { ok: true, existed: false, path: filePath, file };
    } catch (e) {
        new Notice(t("mapFail", { e: e?.message || e }));
        return { ok: false };
    }
}

export function renderWalkGuide(view, host, onClose) {
    host.empty();
    const box = host.createDiv({ cls: "cw-card cw-walk-guide" });
    const head = box.createDiv({ cls: "cw-walk-guide-head" });
    head.createEl("strong", { text: t("walkGuideTitle") });
    const closeBtn = head.createEl("button", { cls: "cw-btn-quiet", attr: { "aria-label": t("mapClose") } });
    setIcon(closeBtn, "x");
    closeBtn.onclick = () => onClose?.();

    const sections = [
        { hk: "walkGuideSyntaxH", bk: "walkGuideSyntaxB", code: true },
        { hk: "walkGuideKeysH", bk: "walkGuideKeysB", code: false },
        { hk: "walkGuideModesH", bk: "walkGuideModesB", code: false },
    ];
    sections.forEach(({ hk, bk, code }, i) => {
        const det = box.createEl("details", { cls: "cw-guide-sec" });
        det.open = i < 2;
        det.createEl("summary", { text: t(hk) });
        det.createEl("p", { text: t(bk) });
        if (code) det.createDiv({ cls: "cw-starter-code", text: t("starterSyntaxDemo") });
    });

    const acts = box.createDiv({ cls: "cw-actions" });
    const settingsBtn = acts.createEl("button", { text: t("walkGuideSettingsBtn") });
    settingsBtn.onclick = () => view.plugin.openSettings?.();
    const starterBtn = acts.createEl("button", { text: t("starterCreateBtn"), cls: "mod-cta" });
    starterBtn.onclick = async () => {
        if (starterBtn.disabled) return;
        starterBtn.disabled = true;
        try {
            const res = await createStarterNote(view.plugin);
            if (res.ok) onClose?.();
        } finally {
            if (starterBtn.isConnected) starterBtn.disabled = false;
        }
    };
    acts.createEl("a", {
        cls: "cw-walk-guide-link",
        text: t("mapGuideWiki"),
        attr: { href: MAP_WIKI_URL, target: "_blank", rel: "noopener noreferrer" },
    });
    return box;
}

export function renderZeroCardActions(view, box) {
    if (!view?.app?.vault && !view?.plugin?.openSettings) return null;
    box.createDiv({ cls: "cw-starter-code", text: t("starterSyntaxDemo") });
    const acts = box.createDiv({ cls: "cw-actions" });
    const starterBtn = acts.createEl("button", { text: t("starterCreateBtn"), cls: "mod-cta" });
    starterBtn.onclick = async () => {
        if (starterBtn.disabled) return;
        starterBtn.disabled = true;
        try { await createStarterNote(view.plugin); }
        finally { if (starterBtn.isConnected) starterBtn.disabled = false; }
    };
    const settingsBtn = acts.createEl("button", { text: t("walkGuideSettingsBtn") });
    settingsBtn.onclick = () => view.plugin.openSettings?.();
    return acts;
}

export function renderMapEmptyState(view, el, statusEl = null) {
    el.addClass("cw-map");
    el.setAttr?.("data-cw-theme", normalizeTheme(view.plugin?.settings?.uiTheme));
    const host = statusEl || el.createDiv({ cls: "cw-map-message" });
    host.empty();
    const box = host.createDiv({ cls: "cw-map-empty-box" });
    box.createEl("strong", { text: t("emptyAll") });
    box.createDiv({ cls: "cw-map-empty-hint", text: t("emptyAllGuide") });
    box.createDiv({ cls: "cw-map-empty-code", text: t("starterSyntaxDemo") });
    const acts = box.createDiv({ cls: "cw-map-empty-acts" });
    const starterBtn = acts.createEl("button", { cls: "cw-map-btn mod-cta", text: t("starterCreateBtn") });
    starterBtn.onclick = async () => {
        if (starterBtn.disabled) return;
        starterBtn.disabled = true;
        try {
            const res = await createStarterNote(view.plugin);
            if (res.ok) view.loadMap?.(true);
        } finally {
            if (starterBtn.isConnected) starterBtn.disabled = false;
        }
    };
    const openWalk = acts.createEl("button", { cls: "cw-map-btn", text: t("open") });
    openWalk.onclick = () => view.plugin.openView?.(true);
    const refresh = acts.createEl("button", { cls: "cw-map-btn", attr: { "aria-label": t("mapRefresh") } });
    setIcon(refresh, "refresh-cw");
    refresh.createSpan({ text: t("mapRefresh") });
    refresh.onclick = () => view.loadMap?.(true);
    return box;
}
