import test from "node:test";
import assert from "node:assert/strict";
import { AudioFX, fxVol } from "../src/ui/audio-fx.js";
import { AUDIO_MASTER_GAIN, isSoundEnabled, normalizeVolume, resolveSoundPack, setVolumeState, toggleSoundState } from "../src/core/audio-policy.js";
import { DEFAULTS } from "../src/core/constants.js";
import { playSoundCue, stopPendingSounds } from "../src/ui/sound-controller.js";

function makeMockAudio() {
    const param = () => {
        const calls = [];
        return {
            value: 0,
            calls,
            setValueAtTime(v, t) { calls.push(["set", v, t]); },
            exponentialRampToValueAtTime(v, t) { calls.push(["exp", v, t]); },
        };
    };
    const node = (kind, extra = {}) => {
        const links = [];
        return {
            kind,
            links,
            connect(target) { links.push(target); },
            ...extra,
        };
    };
    const oscs = [], gains = [], filters = [], sources = [];
    const ac = {
        currentTime: 10,
        sampleRate: 48000,
        createOscillator() {
            const o = node("osc", { type: "sine", frequency: param(), start() {}, stop() {} });
            oscs.push(o);
            return o;
        },
        createGain() {
            const g = node("gain", { gain: param() });
            gains.push(g);
            return g;
        },
        createBiquadFilter() {
            const f = node("filter", { type: "lowpass", Q: { value: 1 }, frequency: param() });
            filters.push(f);
            return f;
        },
        createBuffer(ch, len) {
            const data = new Float32Array(len);
            return { numberOfChannels: ch, length: len, getChannelData: () => data };
        },
        createBufferSource() {
            const s = node("src", { buffer: null, start() {}, stop() {} });
            sources.push(s);
            return s;
        },
    };
    return { ac, oscs, gains, filters, sources, dest: { kind: "dest" } };
}

test("AudioFX.tone routes oscillator through gain envelope node (with and without lowpass filter)", () => {
    const m1 = makeMockAudio();
    AudioFX.tone(m1.ac, m1.dest, 440, 440, 0.2, 0, 0.08, "triangle", 0, 0.002);
    assert.equal(m1.oscs.length, 1);
    assert.equal(m1.gains.length, 1);
    assert.deepEqual(m1.oscs[0].links, [m1.gains[0]]);
    assert.deepEqual(m1.gains[0].links, [m1.dest]);
    assert.equal(m1.gains[0].gain.calls[1][1], 0.08);

    const m2 = makeMockAudio();
    AudioFX.tone(m2.ac, m2.dest, 440, 880, 0.2, 0, 0.05, "triangle", 2200, 0.002);
    assert.equal(m2.filters.length, 1);
    assert.deepEqual(m2.oscs[0].links, [m2.filters[0]]);
    assert.deepEqual(m2.filters[0].links, [m2.gains[0]]);
    assert.deepEqual(m2.gains[0].links, [m2.dest]);
    assert.equal(m2.filters[0].frequency.value, 2200);
});

test("AudioFX.noise routes buffer source through bandpass filter and gain envelope node", () => {
    const m = makeMockAudio();
    AudioFX.noise(m.ac, m.dest, 0.05, 0, 0.06, 900, 2400, 1.2, 0.002);
    assert.equal(m.sources.length, 1);
    assert.equal(m.filters.length, 1);
    assert.equal(m.gains.length, 1);
    assert.deepEqual(m.sources[0].links, [m.filters[0]]);
    assert.deepEqual(m.filters[0].links, [m.gains[0]]);
    assert.deepEqual(m.gains[0].links, [m.dest]);
    assert.equal(m.gains[0].gain.calls[1][1], 0.06);

    const origAudio = AudioFX.audio;
    let called = false;
    AudioFX.audio = () => { called = true; return null; };
    try {
        AudioFX.up(0);
        assert.equal(called, false);
    } finally {
        AudioFX.audio = origAudio;
    }
});

test("fxVol clamps range, uses a perceptual curve, and falls back to DEFAULTS.fxVolume", () => {
    const expectedDefault = Math.pow(DEFAULTS.fxVolume / 100, 1.5);
    assert.equal(fxVol({ fxVolume: 0 }), 0);
    assert.equal(fxVol({ fxVolume: -10 }), 0);
    assert.equal(fxVol({ fxVolume: 100 }), 1);
    assert.equal(fxVol({ fxVolume: 150 }), 1);
    assert.equal(fxVol({ fxVolume: 50 }), Math.pow(0.5, 1.5));
    assert.ok(fxVol({ fxVolume: 50 }) < 0.5);
    assert.equal(fxVol({ fxVolume: 55 }), Math.pow(0.55, 1.5));
    assert.equal(fxVol({}), expectedDefault);
    assert.equal(fxVol({ fxVolume: "" }), expectedDefault);
    assert.equal(fxVol({ fxVolume: null }), expectedDefault);
    assert.equal(fxVol(null), expectedDefault);
});

test("AudioFX.stamp, AudioFX.star, and AudioFX.halfway synthesize tactile cues via audio bus and skip when muted", () => {
    const m = makeMockAudio();
    m.ac.destination = m.dest;
    m.ac.createDynamicsCompressor = () => ({
        threshold: { value: 0 }, knee: { value: 0 }, ratio: { value: 0 }, attack: { value: 0 }, release: { value: 0 },
        connect() {},
    });
    const origAudio = AudioFX.audio;
    AudioFX.audio = () => m.ac;
    try {
        AudioFX.stamp(0, "marimba");
        AudioFX.star(0, "marimba");
        AudioFX.halfway(0, "marimba");
        assert.equal(m.oscs.length, 0, "muted volume produces zero audio nodes");

        AudioFX.stamp(0.5, "paper");
        const afterStamp = m.oscs.length + m.sources.length;
        assert.ok(afterStamp > 0, "stamp synthesizes transient + chord");

        AudioFX.star(0.5, "marimba");
        const afterStar = m.oscs.length + m.sources.length;
        assert.ok(afterStar > afterStamp + 4, "star synthesizes dual arpeggio");

        AudioFX.halfway(0.5, "chime");
        assert.ok(m.oscs.length + m.sources.length > afterStar, "halfway synthesizes 3-step arpeggio");
    } finally {
        AudioFX.audio = origAudio;
    }
});

test("audio policy lowers default volume, enforces fxSound mute, and trims master bus gain", () => {
    assert.equal(DEFAULTS.fxVolume, 25);
    assert.equal(AUDIO_MASTER_GAIN, 0.55);
    assert.equal(normalizeVolume(120), 100);
    assert.equal(normalizeVolume(-5), 0);
    assert.equal(normalizeVolume(""), 25);
    assert.equal(fxVol({ fxSound: false, fxVolume: 80 }), 0);
    assert.equal(isSoundEnabled({ fxSound: false, fxVolume: 80 }), false);
    assert.equal(isSoundEnabled({ fxSound: true, fxVolume: 0 }), false);
    assert.equal(isSoundEnabled({ fxSound: true, fxVolume: 25 }), true);

    assert.deepEqual(toggleSoundState({ fxSound: true, fxVolume: 45 }), { fxSound: false, fxVolume: 45 });
    assert.deepEqual(toggleSoundState({ fxSound: false, fxVolume: 45 }), { fxSound: true, fxVolume: 45 });
    assert.deepEqual(toggleSoundState({ fxSound: true, fxVolume: 0 }), { fxSound: true, fxVolume: 25 });
    assert.deepEqual(setVolumeState({ fxSound: true, fxVolume: 45 }, 0), { fxVolume: 0, fxSound: false });
    assert.deepEqual(setVolumeState({ fxSound: false, fxVolume: 0 }, 30), { fxVolume: 30, fxSound: true });

    assert.equal(resolveSoundPack({ fxPack: "chime" }, false), "classic");
    assert.equal(resolveSoundPack({ fxPack: "chime" }, true), "chime");
    assert.equal(resolveSoundPack({ fxPack: "paper" }, false, { forcePlay: true }), "paper");
    assert.equal(resolveSoundPack({ fxPack: "paper" }, true, { pack: "marimba" }), "marimba");

    const m = makeMockAudio();
    m.ac.destination = m.dest;
    const comps = [];
    m.ac.createDynamicsCompressor = () => {
        const c = {
            threshold: { value: 0 }, knee: { value: 0 }, ratio: { value: 0 }, attack: { value: 0 }, release: { value: 0 },
            links: [], connect(t) { this.links.push(t); },
        };
        comps.push(c);
        return c;
    };
    const bus = AudioFX.bus(m.ac);
    assert.equal(comps.length, 1);
    assert.equal(bus.dry, comps[0]);
    const masterGain = comps[0].links[0];
    assert.equal(masterGain.kind, "gain");
    assert.equal(masterGain.gain.value, AUDIO_MASTER_GAIN);
    assert.deepEqual(masterGain.links, [m.dest]);
});

test("playSoundCue gates disabled sound and stopPendingSounds cancels delayed cues", () => {
    const origAudio = AudioFX.audio;
    const origSetTimeout = globalThis.setTimeout;
    const origClearTimeout = globalThis.clearTimeout;
    const timers = new Map();
    let nextId = 1;
    let played = 0;
    const m = makeMockAudio();
    m.ac.destination = m.dest;
    m.ac.createDynamicsCompressor = () => ({
        threshold: { value: 0 }, knee: { value: 0 }, ratio: { value: 0 }, attack: { value: 0 }, release: { value: 0 },
        connect() {},
    });
    AudioFX.audio = () => { played++; return m.ac; };
    globalThis.setTimeout = (fn, ms) => { const id = nextId++; timers.set(id, { fn, ms }); return id; };
    globalThis.clearTimeout = (id) => { timers.delete(id); };
    try {
        assert.equal(playSoundCue({ settings: { fxSound: false, fxVolume: 50 } }, "up"), false);
        assert.equal(playSoundCue({ settings: { fxSound: true, fxVolume: 0 } }, "up"), false);
        assert.equal(playSoundCue({ _unloaded: true, settings: { fxSound: true, fxVolume: 50 } }, "up"), false);
        assert.equal(played, 0);

        const plugin = { settings: { fxSound: true, fxVolume: 25, fxPack: "marimba" }, isPlayMode: () => true };
        assert.equal(playSoundCue(plugin, "goal", { delayMs: 250 }), true);
        assert.equal(timers.size, 1);
        stopPendingSounds();
        assert.equal(timers.size, 0, "stopPendingSounds cancels pending delayed sound cue");
        assert.equal(played, 0);

        assert.equal(playSoundCue(plugin, "reveal"), true);
        assert.equal(played, 1);
    } finally {
        stopPendingSounds();
        AudioFX.audio = origAudio;
        globalThis.setTimeout = origSetTimeout;
        globalThis.clearTimeout = origClearTimeout;
    }
});
