export const UI_THEMES = ["default", "cyber"];

export const normalizeTheme = (v) => (UI_THEMES.includes(v) ? v : "default");
export const nextTheme = (v) => (normalizeTheme(v) === "cyber" ? "default" : "cyber");

export const MAP_PALETTES = Object.freeze({
    default: Object.freeze({
        dark: Object.freeze({
            cyber: false,
            paper: "#0b0f14", ink: "#dce8f5", edge: "#526379", gridColor: "#202d3b", slab: "#314256", litSlab: "#354b65", cbd: "#194366", base: "#172332", shadow: "#0b172a44", accent: "#38ccf8",
            rock: ["#8496aa", "#4f627b", "#172433"], legacy: ["#8295ab", "#536479", "#26384a"], blue: ["#51aef4", "#216ab4", "#103765"],
            glass: ["#78d6f7", "#3888b8", "#1d5278"], fresh: ["#8bc8ec", "#538cb2", "#294b6c"], hot: ["#65e3ff", "#009ce6", "#17569e"],
            monument: ["#d9efff", "#7fa8c9", "#365674"], root: ["#2777a8", "#164e78", "#0b2c47"],
            healthGood: ["#4bd29b", "#2a8c66", "#16503a"], healthWarn: ["#f2b755", "#be7c1e", "#6d450c"], healthBad: ["#f27676", "#b84545", "#692222"],
            weatherWarn: "#e8a849", cliffFill: "#e0a53c24", cliffStroke: "#e0a53cbb",
        }),
        light: Object.freeze({
            cyber: false,
            paper: "#f3f5f8", ink: "#14181f", edge: "#899bad", gridColor: "#dae1ea", slab: "#d0dbe6", litSlab: "#dde8f5", cbd: "#d2e9ff", base: "#ecf1f8", shadow: "#0b172a44", accent: "#17569e",
            rock: ["#738599", "#45566c", "#253344"], legacy: ["#aabacb", "#76899f", "#4e6074"], blue: ["#51aef4", "#216ab4", "#103765"],
            glass: ["#cfefff", "#7db8dd", "#467fa5"], fresh: ["#e4f4ff", "#7ba6c7", "#436e93"], hot: ["#65e3ff", "#009ce6", "#17569e"],
            monument: ["#ffffff", "#a8c7e0", "#55799c"], root: ["#3b82b8", "#235c8d", "#153b5e"],
            healthGood: ["#34a979", "#217a56", "#134b35"], healthWarn: ["#e3a033", "#b47412", "#6d4408"], healthBad: ["#e05d5d", "#ad3636", "#661b1b"],
            weatherWarn: "#c97b14", cliffFill: "#d98a1c1f", cliffStroke: "#b87914bb",
        }),
    }),
    cyber: Object.freeze({
        dark: Object.freeze({
            cyber: true,
            paper: "#050712", ink: "#e4f6ff", edge: "#4a5e94", gridColor: "#142246", slab: "#141e3c", litSlab: "#1d2c5a", cbd: "#1b245c", base: "#0b1126", shadow: "#02040d88", accent: "#29e3ff",
            bgGlow: ["#0f1b46", "#050712"], bgNebula: "rgba(139, 92, 246, 0.16)",
            rock: ["#6c7ca6", "#374469", "#151d36"], legacy: ["#7c78a6", "#4a4673", "#221e42"],
            blue: ["#38f2ff", "#5c4df2", "#1e1a66"], glass: ["#8bf7ff", "#2ec8e6", "#1b3a6b"],
            fresh: ["#8ec8e8", "#3e588c", "#1b284d"], hot: ["#a8ffff", "#00e5ff", "#6b38fb"],
            monument: ["#f2e9ff", "#b58cff", "#4c2c96"], root: ["#a56eff", "#6531c9", "#2c1266"],
            healthGood: ["#2ef2b1", "#169c74", "#0a4d3c"], healthWarn: ["#ffbe3d", "#c47d14", "#663c06"], healthBad: ["#ff4d8d", "#b5225b", "#590e2d"],
            weatherWarn: "#ff9e42", cliffFill: "#a855f724", cliffStroke: "#c084fccc",
        }),
        light: Object.freeze({
            cyber: true,
            paper: "#edf2fc", ink: "#12162b", edge: "#7b8bb8", gridColor: "#ced9f2", slab: "#d4def5", litSlab: "#c8d7fa", cbd: "#d8d4ff", base: "#e4ecfc", shadow: "#14103838", accent: "#0284c7",
            bgGlow: ["#f5f8ff", "#e4ecfc"], bgNebula: "rgba(124, 58, 237, 0.09)",
            rock: ["#6b7796", "#424c6b", "#242b42"], legacy: ["#8d87b0", "#625c85", "#3d375c"],
            blue: ["#22d3ee", "#4f46e5", "#261f7a"], glass: ["#a5f3fc", "#38bdf8", "#3730a3"],
            fresh: ["#c7e8ff", "#6d88c4", "#3b4e82"], hot: ["#38e8ff", "#0284c7", "#6d28d9"],
            monument: ["#ffffff", "#a78bfa", "#5b21b6"], root: ["#8b5cf6", "#5b21b6", "#311068"],
            healthGood: ["#10b981", "#059669", "#065f46"], healthWarn: ["#f59e0b", "#d97706", "#78350f"], healthBad: ["#f43f5e", "#be123c", "#6f0b25"],
            weatherWarn: "#d97706", cliffFill: "#7c3aed1a", cliffStroke: "#7c3aedbb",
        }),
    }),
});

export function resolveMapPalette(theme, isDark) {
    return MAP_PALETTES[normalizeTheme(theme)][isDark ? "dark" : "light"];
}

export const FX_PARTICLE_PALETTES = Object.freeze({
    default: Object.freeze({
        again: ["#e0a53c", "#d67a6b", "#c98a1b", "#e8b88a"],
        hard: ["#e0a53c", "#f0b84c", "#c89b54", "#ffe09a"],
        good: ["#3fa877", "#5cc495", "#ffd166", "#78e08f"],
        easy: ["#48dbfb", "#70e6ff", "#ffd166", "#a29bfe", "#fff2a6"],
        rescue: ["#1dd1a1", "#5cc495", "#ffd166", "#fff2a6"],
        milestone: ["#ffd166", "#f6b93b", "#fff2a6", "#ff9f43", "#78e08f"],
        burn: ["#ffd166", "#f6b93b", "#fff2a6", "#ff9f43", "#78e08f"],
        star: ["#ffd166", "#fff2a6", "#f6b93b", "#ff9f43", "#5cc495"],
        stamp: ["#5cc495", "#1dd1a1", "#ffd166", "#78e08f"],
        up: ["#ffd166", "#ff9f43", "#ff6b6b", "#1dd1a1", "#48dbfb"],
        down: ["#8b97a6", "#6b7785", "#9a8074", "#7d6b6b"],
    }),
    cyber: Object.freeze({
        again: ["#ff4d8d", "#ff7aa8", "#c026d3", "#a77bff"],
        hard: ["#ffbe3d", "#ff9e42", "#a77bff", "#e6f7ff"],
        good: ["#29e3ff", "#2ef2b1", "#a77bff", "#e6f7ff"],
        easy: ["#29e3ff", "#78f5ff", "#a77bff", "#e6f7ff", "#2ef2b1"],
        rescue: ["#2ef2b1", "#29e3ff", "#a77bff", "#e6f7ff"],
        milestone: ["#29e3ff", "#a77bff", "#e6f7ff", "#2ef2b1", "#ffbe3d"],
        burn: ["#a77bff", "#29e3ff", "#e6f7ff", "#c084fc", "#2ef2b1"],
        star: ["#e6f7ff", "#29e3ff", "#a77bff", "#2ef2b1", "#ffbe3d"],
        stamp: ["#29e3ff", "#2ef2b1", "#a77bff", "#e6f7ff"],
        up: ["#29e3ff", "#a77bff", "#2ef2b1", "#e6f7ff", "#ff4d8d"],
        down: ["#4a5e94", "#6b7280", "#7c3aed", "#374151"],
    }),
});

export function resolveFxPalette(theme, kind, up = true, gold = false) {
    const set = FX_PARTICLE_PALETTES[normalizeTheme(theme)];
    return set[kind] || (gold ? set.milestone : up ? set.up : set.down);
}

export function resolveSparkColor(theme, { ease = 3, isBig = false, isStar = false } = {}) {
    if (normalizeTheme(theme) === "cyber") {
        if (isStar || isBig) return "#a77bff";
        if (ease === 1) return "#ff4d8d";
        if (ease === 4) return "#29e3ff";
        return "#2ef2b1";
    }
    if (isStar || isBig) return "#ffd166";
    if (ease === 1) return "#e0a53c";
    if (ease === 4) return "#48dbfb";
    return "#5cc495";
}
