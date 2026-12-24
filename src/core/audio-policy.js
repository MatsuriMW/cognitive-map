import { DEFAULTS } from "./constants.js";
import { normalizeFxPack } from "./gamify.js";

export const AUDIO_MASTER_GAIN = 0.55;
export const AUDIO_PRESETS = [15, 25, 45, 70];

export function normalizeVolume(raw, fallback = DEFAULTS.fxVolume) {
    const fb = Number.isFinite(Number(fallback)) ? Math.round(Math.max(0, Math.min(100, Number(fallback)))) : DEFAULTS.fxVolume;
    if (raw === "" || raw == null) return fb;
    const v = Number(raw);
    if (!Number.isFinite(v)) return fb;
    return Math.round(Math.max(0, Math.min(100, v)));
}

export function fxVol(s) {
    if (s?.fxSound === false) return 0;
    const n = normalizeVolume(s?.fxVolume) / 100;
    return Math.pow(n, 1.5);
}

export function isSoundEnabled(s) {
    return !!(s?.fxSound !== false && normalizeVolume(s?.fxVolume) > 0);
}

export function resolveSoundPack(s, isPlayMode, { forcePlay = false, pack = "" } = {}) {
    if (pack) return pack;
    return (forcePlay || isPlayMode) ? normalizeFxPack(s?.fxPack) : "classic";
}

export function toggleSoundState(s) {
    const curVol = normalizeVolume(s?.fxVolume);
    if (isSoundEnabled(s)) return { fxSound: false, fxVolume: curVol };
    return { fxSound: true, fxVolume: curVol > 0 ? curVol : DEFAULTS.fxVolume };
}

export function setVolumeState(_s, nextVol) {
    const v = normalizeVolume(nextVol, 0);
    return { fxVolume: v, fxSound: v > 0 };
}
