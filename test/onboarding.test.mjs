import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS } from "../src/core/constants.js";
import { initI18n, t } from "../src/i18n/i18n.js";
import { buildStarterNoteContent, createStarterNote, renderMapEmptyState, renderZeroCardActions, starterNotePath } from "../src/ui/onboarding.js";
import { handleViewKey } from "../src/ui/ui-shared.js";
import { renderViewHeader, syncSoundButton, toggleWalkGuide } from "../src/ui/view-header.js";

function makeFakeEl(tag = "div") {
    const listeners = new Map();
    const el = {
        tagName: tag.toUpperCase(),
        children: [],
        parentElement: null,
        className: "",
        textContent: "",
        hidden: false,
        disabled: false,
        attrs: {},
        createDiv(opts) { return this.createEl("div", opts); },
        createSpan(opts) { return this.createEl("span", opts); },
        createEl(childTag, opts) {
            const spec = typeof opts === "string" ? { cls: opts } : (opts || {});
            const child = makeFakeEl(childTag);
            child.parentElement = this;
            if (spec.cls) child.className = spec.cls;
            if (spec.text != null) child.textContent = String(spec.text);
            if (spec.attr) child.attrs = { ...spec.attr };
            this.children.push(child);
            return child;
        },
        addClass(...cs) {
            const set = new Set(this.className.split(/\s+/).filter(Boolean));
            for (const c of cs) if (c) set.add(c);
            this.className = [...set].join(" ");
            return this;
        },
        removeClass(...cs) {
            const rm = new Set(cs);
            this.className = this.className.split(/\s+/).filter((c) => c && !rm.has(c)).join(" ");
            return this;
        },
        toggleClass(c, on) { return on ? this.addClass(c) : this.removeClass(c); },
        hasClass(c) { return this.className.split(/\s+/).includes(c); },
        setAttr(k, v) { this.attrs[k] = v; },
        setAttribute(k, v) { this.attrs[k] = v; },
        setText(v) { this.textContent = String(v); },
        addEventListener(type, fn) {
            if (!listeners.has(type)) listeners.set(type, []);
            listeners.get(type).push(fn);
        },
        dispatch(type, evt) {
            for (const fn of listeners.get(type) || []) fn(evt);
        },
        empty() {
            this.children.length = 0;
            return this;
        },
        querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
        querySelectorAll(sel) {
            const out = [];
            const walk = (n) => {
                for (const ch of n.children) {
                    const classes = sel.split(".").filter(Boolean);
                    if (classes.every((c) => ch.hasClass(c))) out.push(ch);
                    walk(ch);
                }
            };
            walk(this);
            return out;
        },
        findByText(txt) {
            if (this.textContent === txt) return this;
            for (const c of this.children) {
                const hit = c.findByText?.(txt);
                if (hit) return hit;
            }
            return null;
        },
    };
    return el;
}

test("buildStarterNoteContent generates clean bilingual sample cards", () => {
    for (const code of ["zh", "en"]) {
        const md = buildStarterNoteContent(code);
        assert.ok(md.includes("#card"), `${code} starter note includes #card`);
        assert.ok(/==[^=\n]+==/.test(md), `${code} starter note includes cloze`);
        assert.ok(!/马自立|chenchen|second-brain/i.test(md), "no personal terms leaked");
    }
    assert.ok(starterNotePath("zh").endsWith(".md"));
    assert.ok(starterNotePath("en").endsWith(".md"));
});

test("createStarterNote creates once, notifies pool/map, and reopens on second call", async () => {
    initI18n(() => "en");
    const files = new Map();
    const notifies = [];
    const opened = [];
    const plugin = {
        notify(kind, opts) { notifies.push({ kind, opts }); },
        app: {
            vault: {
                getAbstractFileByPath: (p) => files.get(p) || null,
                create: async (p, content) => {
                    const f = { path: p, content };
                    files.set(p, f);
                    return f;
                },
            },
            workspace: {
                getLeavesOfType: () => [],
                getLeaf: () => ({ openFile: async (f) => { opened.push(f.path); } }),
            },
        },
    };
    const r1 = await createStarterNote(plugin);
    assert.equal(r1.ok, true);
    assert.equal(r1.existed, false);
    assert.equal(files.size, 1);
    assert.deepEqual(notifies, [{ kind: "pool", opts: { renderViews: true, reloadMap: true } }]);

    const r2 = await createStarterNote(plugin);
    assert.equal(r2.ok, true);
    assert.equal(r2.existed, true);
    assert.equal(files.size, 1);
    assert.deepEqual(opened, [r1.path]);
});

test("renderViewHeader wires mute toggle, sound button sync, and quick guide drawer", () => {
    initI18n(() => "en");
    let toggles = 0;
    const settings = { ...DEFAULTS, fxSound: true, fxVolume: 25 };
    const plugin = {
        settings,
        tracker: { paused: false },
        openMap() {},
        openSettings() {},
        toggleSound() { toggles++; settings.fxSound = !settings.fxSound; syncSoundButton(view); },
    };
    const view = {
        plugin,
        activeMode: "main",
        contentEl: makeFakeEl("div"),
        focus: { focused: false, enter() {}, exit() {} },
        history: [],
        guideOpen: false,
    };
    const top = makeFakeEl("div");
    renderViewHeader(view, top, "2026-12-21");

    assert.ok(view.soundBtn);
    assert.equal(view.soundBtn.hasClass("is-muted"), false);
    assert.equal(view.soundBtn.attrs["aria-label"], t("soundTipOn", { v: 25 }));
    view.soundBtn.onclick();
    assert.equal(toggles, 1);
    assert.equal(view.soundBtn.hasClass("is-muted"), true);
    assert.equal(view.soundBtn.attrs["aria-label"], t("soundTipOff"));

    assert.equal(view.guideHost.hidden, true);
    view.guideBtn.onclick();
    assert.equal(view.guideHost.hidden, false);
    assert.ok(view.guideHost.findByText(t("walkGuideSettingsBtn")));
    assert.ok(view.guideHost.findByText(t("starterCreateBtn")));
    toggleWalkGuide(view, false);
    assert.equal(view.guideHost.hidden, true);
});

test("handleViewKey M toggles sound outside inputs and ignores inputs", () => {
    class FakeView {}
    let toggles = 0;
    const view = Object.assign(new FakeView(), {
        activeMode: "main",
        contentEl: makeFakeEl("div"),
        plugin: { toggleSound: () => { toggles++; } },
        app: { workspace: { getActiveViewOfType: () => view } },
    });
    const mk = (key, target) => ({ key, metaKey: false, ctrlKey: false, altKey: false, isComposing: false, defaultPrevented: false, target, preventDefault() {} });
    handleViewKey(view, mk("m", { closest: () => null }), FakeView);
    assert.equal(toggles, 1);
    handleViewKey(view, mk("M", { closest: () => ({}) }), FakeView);
    assert.equal(toggles, 1, "M inside textarea/input must not toggle sound");
});

test("renderZeroCardActions and renderMapEmptyState expose starter note actions", () => {
    initI18n(() => "en");
    const box = makeFakeEl("div");
    renderZeroCardActions({ app: { vault: {} }, plugin: { openSettings() {} } }, box);
    assert.ok(box.findByText(t("starterCreateBtn")));
    assert.ok(box.findByText(t("walkGuideSettingsBtn")));

    const el = makeFakeEl("div");
    renderMapEmptyState({ plugin: { openView() {} }, loadMap() {} }, el);
    assert.ok(el.findByText(t("starterCreateBtn")));
    assert.ok(el.findByText(t("open")));
});
