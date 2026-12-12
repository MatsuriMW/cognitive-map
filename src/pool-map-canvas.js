import { reducedMotion } from "./dom.js";
import { clamp } from "./fsrs.js";
import { t } from "./i18n.js";
import { drawOverlays, drawRuler } from "./pool-map-overlays.js";
import { drawFoundations, drawPillar } from "./pool-map-shapes.js";

const tilt = 33 * Math.PI / 180, sin = Math.sin(tilt), cos = Math.cos(tilt), distance = 1120;
const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const CENTER_X = 0.51, CENTER_Y = 0.435;
const PALETTES = {
    dark: Object.freeze({
        paper: "#0b0f14", ink: "#dce8f5", edge: "#526379", gridColor: "#202d3b", slab: "#314256", litSlab: "#354b65", cbd: "#194366", base: "#172332", shadow: "#0b172a44", accent: "#38ccf8",
        rock: ["#8496aa", "#4f627b", "#172433"], legacy: ["#8295ab", "#536479", "#26384a"], blue: ["#51aef4", "#216ab4", "#103765"],
        glass: ["#78d6f7", "#3888b8", "#1d5278"], fresh: ["#8bc8ec", "#538cb2", "#294b6c"], hot: ["#65e3ff", "#009ce6", "#17569e"],
        monument: ["#d9efff", "#7fa8c9", "#365674"], root: ["#2777a8", "#164e78", "#0b2c47"],
    }),
    light: Object.freeze({
        paper: "#f3f5f8", ink: "#14181f", edge: "#899bad", gridColor: "#dae1ea", slab: "#d0dbe6", litSlab: "#dde8f5", cbd: "#d2e9ff", base: "#ecf1f8", shadow: "#0b172a44", accent: "#17569e",
        rock: ["#738599", "#45566c", "#253344"], legacy: ["#aabacb", "#76899f", "#4e6074"], blue: ["#51aef4", "#216ab4", "#103765"],
        glass: ["#cfefff", "#7db8dd", "#467fa5"], fresh: ["#e4f4ff", "#7ba6c7", "#436e93"], hot: ["#65e3ff", "#009ce6", "#17569e"],
        monument: ["#ffffff", "#a8c7e0", "#55799c"], root: ["#3b82b8", "#235c8d", "#153b5e"],
    }),
};

export class PoolMapCanvas {
    constructor(host, onPick, onHover, onDistrict) {
        this.el = host.createEl("canvas", { attr: { "aria-label": t("mapHelp"), tabindex: "0" } });
        this.ctx = this.el.getContext("2d");
        this.win = host.ownerDocument.defaultView;
        this.onPick = onPick;
        this.onHover = onHover;
        this.onDistrict = onDistrict;
        this.pointers = new Map(); this.hits = []; this.districtHits = []; this.emptyHits = []; this.rail = []; this.trail = []; this.pulses = [];
        this.playMode = true; this.flowTier = 0; this.xray = false; this.alphaMode = false; this.follow = false;
        this.hoveredDistrict = this.hoveredEmpty = this.focusedDistrict = this.cameraAnim = null;
        this.reset(); this.bind();
        this.resize = new this.win.ResizeObserver(() => this.invalidate());
        this.resize.observe(host);
    }

    dispose() { this.resize.disconnect(); this.win.cancelAnimationFrame(this.frame); this.el.removeEventListener("wheel", this._onWheel); this.el.remove(); }

    reset() {
        this.cameraAnim = this.focusedDistrict = null;
        this.angle = -0.48; this.zoom = 1;
        this.tx = this.ty = this.panX = this.panY = 0;
        this.pivot = { x: 0, y: 0 };
        this.invalidate();
    }

    saveCamera() { return { angle: this.angle, zoom: this.zoom, tx: this.tx, ty: this.ty, panX: this.panX, panY: this.panY, pivot: { x: this.pivot.x, y: this.pivot.y } }; }

    restoreCamera(cam) {
        if (!cam) return;
        this.cameraAnim = null;
        Object.assign(this, { angle: cam.angle ?? -0.48, zoom: cam.zoom ?? 1, tx: cam.tx ?? 0, ty: cam.ty ?? 0, panX: cam.panX ?? 0, panY: cam.panY ?? 0, pivot: cam.pivot ? { x: cam.pivot.x, y: cam.pivot.y } : { x: 0, y: 0 } });
        this.invalidate();
    }

    invalidate() { if (!this.frame) this.frame = this.win.requestAnimationFrame(time => { this.frame = null; if (this.map) this.draw(time); }); }
    addPulse(pulse) { this.pulses.push({ ...pulse, start: pulse.start ?? this.win.performance.now() }); this.invalidate(); }

    // Rotate in camera space around a ground point. Moving the pivot alone never moves the scene.
    rotate(by) {
        const { x, y } = this.pivot, a = this.angle, b = a + by;
        this.tx += x * (Math.cos(a) - Math.cos(b)) - y * (Math.sin(a) - Math.sin(b));
        this.ty += x * (Math.sin(a) - Math.sin(b)) + y * (Math.cos(a) - Math.cos(b));
        this.angle = b;
        this.invalidate();
    }

    updateCenter() {
        this.cx = this.width * CENTER_X + this.panX;
        this.cy = this.height * CENTER_Y + this.panY;
    }

    baseScale(w = this.width, h = this.height) {
        return Math.min((w - Math.min(90, w * 0.1)) / (this.map.w * 1.29), h / (this.map.w * 0.83 + 60));
    }

    magnify(factor, x = this.width / 2, y = this.height / 2, { clearFocus = true } = {}) {
        if (!this.width || !this.height) return;
        this.cameraAnim = null;
        if (clearFocus) this.focusedDistrict = null;
        this.updateCenter();
        const z = clamp(this.zoom * factor, 0.45, 9);
        this.panX += (x - this.cx) * (1 - z / this.zoom);
        this.panY += (y - this.cy) * (1 - z / this.zoom);
        this.zoom = z;
        this.invalidate();
    }

    focus(c, movePivot = true) {
        if (!c || !this.scale) return;
        this.cameraAnim = null;
        this.updateCenter();
        const p = this.project(c.x, c.y, c.height);
        if (movePivot) this.pivot = { x: c.x, y: c.y };
        else if (p.x >= 12 && p.x <= this.width - 12 && p.y >= 12 && p.y <= this.height - 12) return;
        this.panX += this.width / 2 - p.x;
        this.panY += this.height / 2 - p.y;
        this.invalidate();
    }

    animateTo(wx, wy, wz, targetZoom) {
        this.pivot = { x: wx, y: wy };
        const width = this.el?.clientWidth || this.width, height = this.el?.clientHeight || this.height;
        if (!width || !height) { this.zoom = targetZoom; this.invalidate(); return; }
        this.width = width; this.height = height;
        const targetScale = this.baseScale(width, height) * targetZoom;
        const ca = Math.cos(this.angle), sa = Math.sin(this.angle);
        const u = ca * wx - sa * wy + this.tx, v = sa * wx + ca * wy + this.ty;
        const k = targetScale * distance / Math.max(120, distance - v * cos - wz * sin);
        const targetPanX = width / 2 - width * CENTER_X - u * k;
        const targetPanY = height / 2 - height * CENTER_Y - (v * sin - wz * cos) * k;
        if (reducedMotion()) {
            this.cameraAnim = null;
            this.zoom = targetZoom; this.panX = targetPanX; this.panY = targetPanY;
            this.invalidate();
            return;
        }
        this.cameraAnim = {
            start: this.win.performance.now(), dur: 320,
            from: { zoom: this.zoom, panX: this.panX, panY: this.panY },
            to: { zoom: targetZoom, panX: targetPanX, panY: targetPanY },
        };
        this.invalidate();
    }

    focusDistrict(d, allowToggle = true) {
        if (!d || !this.map) return;
        const toggleBack = allowToggle && this.focusedDistrict === d;
        this.focusedDistrict = toggleBack ? null : d;
        const wx = toggleBack ? 0 : d.x + d.w / 2, wy = toggleBack ? 0 : d.y + d.h / 2;
        const span = Math.max(d.w, d.h * 1.45);
        const targetZoom = toggleBack ? 1 : clamp(this.map.w / Math.max(48, span) * 0.76, 1.35, 6.5);
        this.animateTo(wx, wy, 0, targetZoom);
    }

    focusBounds(districts) {
        if (!districts?.length || !this.map) { this.reset(); return; }
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const d of districts) {
            x0 = Math.min(x0, d.x); y0 = Math.min(y0, d.y);
            x1 = Math.max(x1, d.x + d.w); y1 = Math.max(y1, d.y + d.h);
        }
        this.focusedDistrict = null;
        const span = Math.max(x1 - x0, (y1 - y0) * 1.45);
        const targetZoom = clamp(this.map.w / Math.max(48, span) * 0.78, 1.15, 6.5);
        this.animateTo((x0 + x1) / 2, (y0 + y1) / 2, 0, targetZoom);
    }

    focusCardClose(c) {
        if (!c || !this.map) return;
        const targetZoom = clamp(this.zoom >= 2.8 ? this.zoom : 3.4, 2.6, 6.5);
        this.animateTo(c.x, c.y, (c.height || 0) * 0.35, targetZoom);
    }

    project(x, y, z = 0) {
        const u = this.ca * x - this.sa * y + this.tx, v = this.sa * x + this.ca * y + this.ty;
        const k = this.scale * distance / Math.max(120, distance - v * cos - z * sin);
        return { x: this.cx + u * k, y: this.cy + (v * sin - z * cos) * k, k };
    }

    ground(x, y) {
        const h = (y - this.cy) / this.scale;
        const v = h * distance / Math.max(40, distance * sin + h * cos);
        const u = (x - this.cx) * (distance - v * cos) / distance / this.scale - this.tx;
        const { w, h: height } = this.map;
        return {
            x: clamp(this.ca * u + this.sa * (v - this.ty), -w / 2, w / 2),
            y: clamp(this.ca * (v - this.ty) - this.sa * u, -height / 2, height / 2),
        };
    }

    pick(x, y) {
        let nearest, best = 7;
        for (let i = this.hits.length - 1; i >= 0; i--) {
            const { c, top, bottom, r } = this.hits[i];
            const s = clamp((y - top.y) / (bottom.y - top.y || 1), 0, 1);
            const d = Math.hypot(x - top.x - s * (bottom.x - top.x), (y - top.y - s * (bottom.y - top.y)) / sin);
            if (d <= r) return c;
            if (d < best) { nearest = c; best = d; }
        }
        return nearest;
    }

    bind() {
        const el = this.el, pts = this.pointers;
        const point = e => {
            const r = el.getBoundingClientRect();
            return { x: e.clientX - r.left, y: e.clientY - r.top };
        };
        const span = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        const railAt = p => this.rail.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
        const distAt = p => this.districtHits.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
        const emptyAt = p => this.emptyHits.find(b => Math.hypot(p.x - b.x, p.y - b.y) <= b.r);
        this._onWheel = e => {
            e.preventDefault();
            if (this.follow) { this.follow = false; this.onFollowChange?.(false); }
            const p = point(e);
            this.magnify(Math.exp(-e.deltaY * 0.002), p.x, p.y);
        };
        el.addEventListener("wheel", this._onWheel, { passive: false });
        el.onpointerdown = e => {
            if (!this.scale || e.button !== 0) return;
            try { el.setPointerCapture(e.pointerId); } catch { /* ignore unsupported capture */ }
            const p = point(e);
            pts.set(e.pointerId, p);
            this.origin = p;
            this.drag = pts.size > 1;
            this.moveAxis = span(p, this.project(this.pivot.x, this.pivot.y)) < 10;
        };
        el.onpointermove = e => {
            const p = point(e), last = pts.get(e.pointerId);
            if (!last) {
                if (e.pointerType === "touch" || pts.size) return;
                const rail = railAt(p), dist = rail ? null : distAt(p);
                const emptySlot = rail || dist ? null : emptyAt(p);
                const c = rail || dist || emptySlot ? null : this.pick(p.x, p.y);
                el.style.cursor = rail || dist || emptySlot || c ? "pointer" : "grab";
                const nextHint = rail?.ease ?? null, nextDist = dist?.d ?? null, nextEmpty = emptySlot ?? null, nextHover = c ?? null;
                let dirty = false;
                if (this.hint !== nextHint) { this.hint = nextHint; dirty = true; }
                if (this.hoveredDistrict !== nextDist) { this.hoveredDistrict = nextDist; dirty = true; }
                if (this.hoveredEmpty !== nextEmpty) { this.hoveredEmpty = nextEmpty; dirty = true; }
                if (this.hovered !== nextHover) {
                    this.hovered = nextHover;
                    this.onHover?.(this.hovered);
                    dirty = true;
                }
                if (dirty) this.invalidate();
                return;
            }
            if (!this.drag && span(this.origin, p) < 4) return;
            this.drag = true;
            this.cameraAnim = null;
            if (this.follow) { this.follow = false; this.onFollowChange?.(false); }
            pts.set(e.pointerId, p);
            if (pts.size === 2) {
                const other = [...pts.values()].find(x => x !== p);
                this.magnify(span(other, p) / Math.max(1, span(other, last)), (p.x + other.x) / 2, (p.y + other.y) / 2);
            } else if (this.moveAxis) this.pivot = this.ground(p.x, p.y);
            else if (e.shiftKey) { this.focusedDistrict = null; this.panX += p.x - last.x; this.panY += p.y - last.y; }
            else this.rotate((p.x - last.x) * 0.009);
            this.invalidate();
        };
        el.onpointerleave = () => {
            this.hovered = this.hint = this.hoveredDistrict = this.hoveredEmpty = null;
            this.onHover?.(null);
            this.invalidate();
        };
        el.onpointerup = e => {
            if (!pts.delete(e.pointerId)) return;
            const p = point(e);
            if (!this.drag) {
                const rail = railAt(p), dist = rail ? null : distAt(p);
                const emptySlot = rail || dist ? null : emptyAt(p);
                const c = rail || dist || emptySlot ? null : this.pick(p.x, p.y);
                if (e.altKey) this.pivot = c ? { x: c.x, y: c.y } : this.ground(p.x, p.y);
                else if (rail) this.hint = this.hint === rail.ease ? null : rail.ease;
                else if (dist) { this.focusDistrict(dist.d, true); this.onDistrict?.(this.focusedDistrict); }
                else if (emptySlot) this.onEmptyClick?.(emptySlot.name);
                else this.onPick?.(c || null);
            }
            if (!pts.size) this.drag = false;
            this.invalidate();
        };
        el.onpointercancel = el.onlostpointercapture = e => {
            if (pts.delete(e.pointerId) && !pts.size) { this.drag = false; this.invalidate(); }
        };
        el.ondblclick = e => {
            const p = point(e), c = this.pick(p.x, p.y);
            this.pivot = c ? { x: c.x, y: c.y } : this.ground(p.x, p.y);
            this.invalidate();
        };
    }

    path(points, fill, stroke, close = true) {
        const ctx = this.ctx;
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
        if (close) ctx.closePath();
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
    }

    rect(x, y, w, h, z) {
        return corners.map(([i, j]) => this.project(x + i * w / 2, y + j * h / 2, z));
    }

    grid() {
        const { w } = this.map, ctx = this.ctx, step = w / 20, m = 18 * step;
        ctx.save();
        if (this.alphaMode) ctx.globalAlpha = 0.4;
        ctx.strokeStyle = this.gridColor;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        for (let i = -18; i <= 18; i++) {
            const u = i * step;
            const a = this.project(u, -m), b = this.project(u, m);
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            const c = this.project(-m, u), d = this.project(m, u);
            ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y);
        }
        ctx.stroke();
        ctx.restore();
    }

    foundationDepthAt(c, time) {
        if (!this.pulses.length) return c.depth || 0;
        for (let i = this.pulses.length - 1; i >= 0; i--) {
            const p = this.pulses[i];
            if (p.card === c && p.fromDepth != null) {
                const f = clamp((time - p.start) / 650, 0, 1);
                if (f < 1) return c.depth + (p.fromDepth - c.depth) * Math.cos(f * 8) * Math.exp(-5 * f);
            }
        }
        return c.depth || 0;
    }

    pillarHeightAt(c, time) {
        if (!this.pulses.length) return c.solid;
        for (let i = this.pulses.length - 1; i >= 0; i--) {
            const p = this.pulses[i];
            if (p.card === c && p.from != null) {
                const f = clamp((time - p.start) / 650, 0, 1);
                if (f < 1) return c.height + (p.from - c.height) * Math.cos(f * 8) * Math.exp(-5 * f);
            }
        }
        return c.solid;
    }

    floor() {
        const { w, h, districts, empty } = this.map, ctx = this.ctx;
        ctx.save();
        for (const d of districts) {
            const x = d.x + d.w / 2, y = d.y + d.h / 2;
            const gap = Math.min(3.5, d.w / 8, d.h / 8);
            const dLive = (d.active || 0) + (d.helpedHits || 0) + (d.tutored || 0) > 0;
            const filterHas = this.filteredDistricts ? this.filteredDistricts.has(d) : (!this.filter || d.cards.some(c => this.filter.has(c)));
            const baseAlpha = !filterHas ? 0.14 : this.xray ? (this.alphaMode && !dLive ? 0.14 : 0.24)
                : this.alphaMode ? (dLive ? 0.62 : 0.24) : 0.78;
            ctx.globalAlpha = baseAlpha;
            this.path(this.rect(x, y, d.w - gap, d.h - gap, -3), this.edge);
            this.path(this.rect(x, y, d.w - gap, d.h - gap, 0), this.base);
            for (const r of d.courts) {
                const g = Math.min(3.4, r.w / 6, r.h / 6);
                const fill = r.alphaHits > 0 ? this.cbd : r.active > 0 ? this.litSlab : this.slab;
                const stroke = r.alphaHits > 0 ? (this.alphaMode ? this.accent + "88" : this.accent + "55") : null;
                if (this.alphaMode && filterHas) {
                    ctx.globalAlpha = r.alphaHits > 0 ? 0.95 : r.active > 0 ? 0.78 : 0.18;
                }
                this.path(this.rect(r.x + r.w / 2, r.y + r.h / 2, r.w - g, r.h - g, 0), fill, stroke);
            }
            ctx.globalAlpha = !filterHas ? 0.22 : this.xray ? 0.72 : (this.alphaMode && !dLive ? 0.35 : 1);
            this.path(this.rect(x, y, d.w - gap, d.h - gap, 0), null, this.edge);
        }
        ctx.restore();
        this.emptyHits = [];
        if (!empty.length) return;
        ctx.save();
        ctx.setLineDash([3, 3]);
        const n = empty.length, side = Math.min(w / Math.max(1, n), 24);
        for (let i = 0; i < n; i++) {
            const x = (i - (n - 1) / 2) * side, y = -h / 2 - side * 0.8, sz = side * 0.8;
            const hot = this.hoveredEmpty?.name === empty[i];
            this.path(this.rect(x, y, sz, sz, 0), hot ? this.cbd : this.base, hot ? this.hot[0] : this.accent);
            const p = this.project(x, y, 0);
            this.emptyHits.push({ name: empty[i], x: p.x, y: p.y, r: Math.max(10, sz * p.k * 0.68) });
        }
        ctx.restore();
    }

    draw(time) {
        const el = this.el, ctx = this.ctx, ratio = this.win.devicePixelRatio || 1;
        const w = this.width = el.clientWidth, h = this.height = el.clientHeight;
        if (!w || !h) return;
        if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
            el.width = Math.round(w * ratio); el.height = Math.round(h * ratio);
        }
        let camMoving = false;
        if (this.cameraAnim) {
            const { start, dur, from, to } = this.cameraAnim;
            const t0 = clamp((time - start) / dur, 0, 1), ease = 1 - Math.pow(1 - t0, 3);
            this.zoom = from.zoom + (to.zoom - from.zoom) * ease;
            this.panX = from.panX + (to.panX - from.panX) * ease;
            this.panY = from.panY + (to.panY - from.panY) * ease;
            if (t0 >= 1) this.cameraAnim = null;
            else camMoving = true;
        }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        const pal = el.closest(".theme-dark") ? PALETTES.dark : PALETTES.light;
        if (this._pal !== pal) { this._pal = pal; Object.assign(this, pal); }
        ctx.fillStyle = this.paper; ctx.fillRect(0, 0, w, h);
        this.scale = this.baseScale(w, h) * this.zoom;
        this.updateCenter();
        this.ca = Math.cos(this.angle); this.sa = Math.sin(this.angle);
        if (this.sorted !== this.map || this.sortedAngle !== this.angle) {
            this.sorted = this.map; this.sortedAngle = this.angle;
            for (const c of this.map.cards) c._z = c.x * this.sa + c.y * this.ca;
            this.order = this.map.cards.slice().sort((a, b) => a._z - b._z);
        }
        this.hits.length = 0;
        this.grid();
        drawFoundations(this, time);
        this.floor();
        for (const c of this.order) drawPillar(this, c, time);
        const anim = drawOverlays(this, time);
        drawRuler(this);
        if (anim || camMoving) this.invalidate();
    }
}
