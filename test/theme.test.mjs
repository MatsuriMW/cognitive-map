import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DEFAULTS } from "../src/core/constants.js";
import { initI18n, t } from "../src/i18n/i18n.js";
import { PoolMapCanvas } from "../src/ui/pool-map-canvas.js";
import { applyMapTheme } from "../src/ui/pool-map-hud.js";
import { nextTheme, normalizeTheme, resolveFxPalette, resolveMapPalette, resolveSparkColor } from "../src/core/theme.js";
import { renderViewHeader, syncThemeButton } from "../src/ui/view-header.js";

function makeFakeEl(tag = "div") {
    const el = {
        tagName: tag.toUpperCase(),
        children: [],
        className: "",
        textContent: "",
        hidden: false,
        attrs: {},
        createDiv(opts) { return this.createEl("div", opts); },
        createSpan(opts) { return this.createEl("span", opts); },
        createEl(childTag, opts) {
            const spec = typeof opts === "string" ? { cls: opts } : (opts || {});
            const child = makeFakeEl(childTag);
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
        addEventListener() {},
        empty() { this.children.length = 0; return this; },
    };
    return el;
}

test("theme registry normalizes, cycles, and exposes distinct Void Matrix cyber palettes", () => {
    assert.equal(DEFAULTS.uiTheme, "default");
    assert.equal(normalizeTheme("unknown"), "default");
    assert.equal(normalizeTheme("cyber"), "cyber");
    assert.equal(nextTheme("default"), "cyber");
    assert.equal(nextTheme("cyber"), "default");

    const defDark = resolveMapPalette("default", true);
    const cybDark = resolveMapPalette("cyber", true);
    const cybLight = resolveMapPalette("cyber", false);
    assert.equal(defDark.cyber, false);
    assert.equal(cybDark.cyber, true);
    assert.ok(Array.isArray(cybDark.bgGlow) && cybDark.bgGlow.length === 2);
    assert.notEqual(cybDark.paper, defDark.paper);
    assert.notEqual(cybDark.accent, defDark.accent);
    assert.notEqual(cybDark.root[0], defDark.root[0]);
    assert.equal(cybLight.cyber, true);

    assert.notDeepEqual(resolveFxPalette("cyber", "good"), resolveFxPalette("default", "good"));
    assert.equal(resolveSparkColor("default", { isStar: true }), "#ffd166");
    assert.equal(resolveSparkColor("cyber", { isStar: true }), "#a77bff");
    assert.equal(resolveSparkColor("cyber", { ease: 1 }), "#ff4d8d");
    assert.equal(resolveSparkColor("cyber", { ease: 4 }), "#29e3ff");
    assert.equal(resolveSparkColor("cyber", { ease: 3 }), "#2ef2b1");
});

test("PoolMapCanvas.setTheme switches palettes cleanly and clears bgGlow when returning to default", () => {
    let invalidations = 0;
    const ctx = {
        lineWidth: 1,
        fillStyle: "",
        strokeStyle: "",
        globalAlpha: 1,
        setTransform() {},
        setLineDash() {},
        fillRect() {},
        createRadialGradient: () => ({ addColorStop() {} }),
        beginPath() {},
        closePath() {},
        moveTo() {},
        lineTo() {},
        ellipse() {},
        arc() {},
        roundRect() {},
        fill() {},
        stroke() {},
        fillText() {},
        measureText: () => ({ width: 10 }),
        save() {},
        restore() {},
    };
    const cv = Object.assign(Object.create(PoolMapCanvas.prototype), {
        el: { width: 400, height: 300, clientWidth: 400, clientHeight: 300, closest: () => ({}) },
        ctx,
        win: { devicePixelRatio: 1 },
        map: { w: 100, h: 100, cards: [], districts: [], empty: [] },
        hits: [],
        districtHits: [],
        courtHits: [],
        emptyHits: [],
        rail: [],
        rulerHits: [],
        trail: [],
        pulses: [],
        order: [],
        sorted: null,
        angle: -0.48,
        zoom: 1,
        panX: 0,
        panY: 0,
        tx: 0,
        ty: 0,
        pivot: { x: 0, y: 0 },
        uiTheme: "default",
        _palDirty: true,
        _pal: null,
        _camSig: "",
        refreshTheme() { this._palDirty = true; invalidations++; },
        grid() {},
        floor() {},
    });

    cv.draw(0);
    assert.equal(cv.cyber, false);
    assert.equal(cv.paper, resolveMapPalette("default", true).paper);

    cv.setTheme("cyber");
    assert.equal(invalidations, 1);
    cv.draw(16);
    assert.equal(cv.cyber, true);
    assert.ok(cv.bgGlow);
    assert.equal(cv.paper, resolveMapPalette("cyber", true).paper);

    cv.setTheme("default");
    assert.equal(invalidations, 2);
    cv.draw(32);
    assert.equal(cv.cyber, false);
    assert.equal(cv.bgGlow, null);
    assert.equal(cv.paper, resolveMapPalette("default", true).paper);
});

test("applyMapTheme and sidebar theme button stay synced across theme switches", () => {
    initI18n(() => "en");
    const settings = { ...DEFAULTS, uiTheme: "default" };
    let mapThemeSet = "";
    let navSynced = 0;
    const mapView = {
        plugin: { settings },
        contentEl: makeFakeEl("div"),
        themeBtn: makeFakeEl("button"),
        canvas: { setTheme(th) { mapThemeSet = th; } },
        mapNav: { sync() { navSynced++; } },
    };
    applyMapTheme(mapView);
    assert.equal(mapView.contentEl.attrs["data-cw-theme"], "default");
    assert.equal(mapView.themeBtn.attrs["aria-pressed"], "false");
    assert.equal(mapThemeSet, "default");

    settings.uiTheme = "cyber";
    applyMapTheme(mapView);
    assert.equal(mapView.contentEl.attrs["data-cw-theme"], "cyber");
    assert.equal(mapView.themeBtn.attrs["aria-pressed"], "true");
    assert.equal(mapView.themeBtn.attrs["aria-label"], t("themeTip", { name: t("themeCyber") }));
    assert.equal(mapThemeSet, "cyber");
    assert.equal(navSynced, 2);

    const view = {
        plugin: { settings: { ...DEFAULTS, uiTheme: "default" }, tracker: { paused: false }, toggleUiTheme() { this.settings.uiTheme = nextTheme(this.settings.uiTheme); syncThemeButton(view); } },
        activeMode: "main",
        contentEl: makeFakeEl("div"),
        focus: { focused: false, enter() {}, exit() {} },
        history: [],
    };
    renderViewHeader(view, makeFakeEl("div"), "2026-12-21");
    assert.equal(view.themeBtn.hasClass("is-active"), false);
    view.themeBtn.onclick();
    assert.equal(view.themeBtn.hasClass("is-active"), true);
    assert.equal(view.themeBtn.attrs["aria-pressed"], "true");

    const css = fs.readFileSync(path.resolve("styles.css"), "utf8");
    assert.ok(css.includes('.cw-view[data-cw-theme="cyber"]'));
    assert.ok(css.includes('.view-content.cw-map[data-cw-theme="cyber"]'));
    assert.ok(css.includes('.theme-dark .view-content.cw-map[data-cw-theme="cyber"]'));
});
