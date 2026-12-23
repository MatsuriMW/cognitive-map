import { Menu } from "obsidian";
import { AudioFX } from "./audio-fx.js";
import { AUDIO_PRESETS, fxVol, isSoundEnabled, normalizeVolume, resolveSoundPack } from "../core/audio-policy.js";
import { FX_PACKS, normalizeFxPack } from "../core/gamify.js";
import { t } from "../i18n/i18n.js";

const PENDING_TIMERS = new Set();

function packMenuLabel(pk) {
    if (pk === "paper") return t("fxPackPaper");
    if (pk === "chime") return t("fxPackChime");
    return t("fxPackMarimba");
}

function presetMenuLabel(v) {
    if (v === 15) return t("soundPreset15");
    if (v === 25) return t("soundPreset25");
    if (v === 45) return t("soundPreset45");
    return t("soundPreset70");
}

export function stopPendingSounds() {
    for (const id of PENDING_TIMERS) clearTimeout(id);
    PENDING_TIMERS.clear();
    AudioFX.clearPreview();
}

export function playSoundCue(plugin, cue, opts = {}) {
    if (!plugin || plugin._unloaded || !cue || cue === "none" || !isSoundEnabled(plugin.settings)) return false;
    const run = () => {
        if (plugin._unloaded || !isSoundEnabled(plugin.settings) || opts.guard?.() === false) return false;
        const vol = fxVol(plugin.settings);
        if (!vol) return false;
        const pack = resolveSoundPack(plugin.settings, !!plugin.isPlayMode?.(), opts);
        if (cue === "up" || cue === "easy") {
            AudioFX[cue](vol, opts.shift || 0, pack, opts.tier || 0);
        } else if (cue === "flowUp") {
            AudioFX.flowUp(vol, opts.tier ?? 1, pack);
        } else if (typeof AudioFX[cue] === "function") {
            AudioFX[cue](vol, pack);
        } else {
            return false;
        }
        return true;
    };
    const delayMs = Number(opts.delayMs) || 0;
    if (delayMs > 0) {
        const id = setTimeout(() => {
            PENDING_TIMERS.delete(id);
            run();
        }, delayMs);
        PENDING_TIMERS.add(id);
        return true;
    }
    return run();
}

export function openSoundMenu(plugin, evt) {
    if (!plugin) return;
    const s = plugin.settings || {};
    const on = isSoundEnabled(s);
    const curVol = normalizeVolume(s.fxVolume);
    const menu = new Menu();

    menu.addItem((item) => {
        item.setTitle(t(on ? "soundMuteAction" : "soundUnmuteAction"))
            .setIcon(on ? "volume-x" : "volume-2")
            .onClick(() => plugin.toggleSound?.({ notice: false }));
    });
    menu.addSeparator();
    for (const v of AUDIO_PRESETS) {
        menu.addItem((item) => {
            item.setTitle(presetMenuLabel(v))
                .setChecked(on && curVol === v)
                .onClick(async () => {
                    await plugin.setSoundVolume?.(v);
                    playSoundCue(plugin, "up", { shift: 0, tier: 0 });
                });
        });
    }
    if (s.gamifyEnabled) {
        menu.addSeparator();
        const curPack = normalizeFxPack(s.fxPack);
        for (const pk of FX_PACKS) {
            menu.addItem((item) => {
                item.setTitle(packMenuLabel(pk))
                    .setChecked(curPack === pk)
                    .onClick(async () => {
                        s.fxPack = pk;
                        await plugin.saveSettings?.();
                        playSoundCue(plugin, "up", { shift: 0, tier: 0, forcePlay: true });
                    });
            });
        }
    }
    menu.addSeparator();
    menu.addItem((item) => {
        item.setTitle(t("soundOpenSettings"))
            .setIcon("sliders-horizontal")
            .onClick(() => plugin.openSettings?.("play"));
    });
    menu.showAtMouseEvent(evt);
}
