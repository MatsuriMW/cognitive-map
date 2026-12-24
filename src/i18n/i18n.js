import { EN } from "./i18n-en.js";
import { ZH } from "./i18n-zh.js";

export const STR = { zh: ZH, en: EN };

let getLang = () => "en";

export function initI18n(langFn) {
    getLang = typeof langFn === "function" ? langFn : () => "en";
}

export const lang = () => (String(getLang() || "en").startsWith("zh") ? "zh" : "en");

export const t = (k, vars) => {
    const s = STR[lang()][k] ?? STR.en[k] ?? k;
    return vars ? s.replace(/\{(\w+)\}/g, (m, n) => (vars[n] ?? m)) : s;
};

export function ago(ts) {
    const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (s < 5) return t("justNow");
    if (s < 60) return t("sAgo", { n: s });
    if (s < 3600) return t("mAgo", { n: Math.round(s / 60) });
    if (s < 86400) return t("hAgo", { n: Math.round(s / 3600) });
    return t("dAgo", { n: Math.round(s / 86400) });
}
