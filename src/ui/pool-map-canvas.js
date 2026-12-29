import { reducedMotion } from "./dom.js";
import { clamp } from "../core/fsrs.js";
import { t } from "../i18n/i18n.js";
import { drawOverlays, drawRuler } from "./pool-map-overlays.js";
import { drawFloor, drawFoundations, drawGhostPreview, drawGrid, drawPillar } from "./pool-map-shapes.js";
import { normalizeTheme, resolveMapPalette } from "../core/theme.js";

const tilt = 33 * Math.PI / 180, sin = Math.sin(tilt), cos = Math.cos(tilt), distance = 1120;
const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const CENTER_X = 0.51, CENTER_Y = 0.435;

export class PoolMapCanvas {
    constructor(host, onPick, onHover, onDistrict) {
        this.el = host.createEl("canvas", { attr: { "aria-label": t("mapHelp"), tabindex: "0" } });
        this.ctx = this.el.getContext("2d", { alpha: false });
        this.win = host.ownerDocument.defaultView;
        this.onPick = onPick;
        this.onHover = onHover;
        this.onDistrict = onDistrict;
        this.pointers = new Map(); this.hits = []; this.districtHits = []; this.courtHits = []; this.emptyHits = []; this.rail = []; this.rulerHits = []; this.trail = []; this.pulses = [];
        this._textW = new Map(); this._cursor = ""; this._palDirty = true; this._disposed = false; this.uiTheme = "default";
        this.playMode = true; this.flowTier = 0; this.xray = false; this.alphaMode = false; this.follow = false;
        this.timeState = null; this.ghostPreview = null; this.shallowHighlight = false; this.verifiedBridges = null; this.spotlights = new Set(); this.boundaryMode = false; this.healthMode = false;
        this.hoveredDistrict = this.hoveredCourt = this.hoveredEmpty = this.focusedDistrict = this.focusedCourt = this.cameraAnim = null;
        this.legendHighlight = this.bridgeFocus = this.hoveredRuler = this.activeRulerDays = this.multiSelected = this.multiSelectedSet = null;
        this._legendXray = this._legendShallow = this.hoverCardActive = this.bridgePreviewHover = this._selectDown = false;
        this._camSig = "";
        this._spaceHeld = false; this._suppressCtx = false; this.panDrag = false; this._panBtn = 0;
        this.reset(); this.bind();
        this.resize = new this.win.ResizeObserver(() => this.invalidate());
        this.resize.observe(host);
    }

    dispose() {
        this._disposed = true;
        this.resize?.disconnect();
        this.win?.cancelAnimationFrame(this.frame);
        this.frame = null;
        if (this.win?.removeEventListener) {
            this.win.removeEventListener("keydown", this._onKeyDown);
            this.win.removeEventListener("keyup", this._onKeyUp);
            this.win.removeEventListener("blur", this._onBlur);
        }
        if (this.el) {
            this.el.removeEventListener?.("wheel", this._onWheel);
            this.el.removeEventListener?.("contextmenu", this._onCtx);
            this.el.onpointerdown = this.el.onpointermove = this.el.onpointerleave = null;
            this.el.onpointerup = this.el.onpointercancel = this.el.onlostpointercapture = this.el.ondblclick = null;
            this.el.width = 0;
            this.el.height = 0;
            this.el.remove();
        }
        this.pointers?.clear(); this._textW?.clear();
        this.hits = []; this.districtHits = []; this.courtHits = []; this.emptyHits = []; this.rail = []; this.rulerHits = []; this.trail = []; this.pulses = [];
        this.map = this.sorted = this.order = this.filter = this.filteredDistricts = this.timeState = this.ghostPreview = null;
        this.selected = this.hovered = this.activeWalk = this.hoveredDistrict = this.hoveredCourt = this.hoveredEmpty = this.focusedDistrict = this.focusedCourt = this.cameraAnim = null;
        this.predictions = this.verifiedBridges = this.spotlights = this.legendHighlight = this.bridgeFocus = this.hoveredRuler = this.activeRulerDays = this.multiSelected = this.multiSelectedSet = null;
        this.onPick = this.onHover = this.onDistrict = this.onCourt = this.onCameraChange = this.onFollowChange = this.onEmptyClick = this.onRulerHover = this.onRulerClick = this.onContextMenu = this._onWheel = null;
    }

    setTheme(theme) {
        const next = normalizeTheme(theme);
        if (this.uiTheme !== next) { this.uiTheme = next; this.refreshTheme(); }
    }

    refreshTheme() {
        this._palDirty = true;
        this._textW?.clear();
        this.invalidate();
    }

    measureLabel(text) {
        if (!this._textW) return this.ctx.measureText(text).width;
        let w = this._textW.get(text);
        if (w == null) {
            if (this._textW.size >= 512) this._textW.clear();
            w = this.ctx.measureText(text).width;
            this._textW.set(text, w);
        }
        return w;
    }

    reset(animate = false) {
        this.focusedDistrict = this.focusedCourt = null;
        if (animate && !reducedMotion() && this.width && this.height && this.win?.performance) {
            const delta = Math.atan2(Math.sin(-0.48 - this.angle), Math.cos(-0.48 - this.angle));
            this.pivot = { x: 0, y: 0 };
            this.cameraAnim = {
                start: this.win.performance.now(), dur: 340, fullReset: true,
                from: { zoom: this.zoom, panX: this.panX, panY: this.panY, tx: this.tx, ty: this.ty, angle: this.angle },
                to: { zoom: 1, panX: 0, panY: 0, tx: 0, ty: 0, angle: this.angle + delta },
            };
            this.invalidate();
            return;
        }
        this.cameraAnim = null;
        this.angle = -0.48; this.zoom = 1;
        this.tx = this.ty = this.panX = this.panY = 0;
        this.pivot = { x: 0, y: 0 };
        this.invalidate();
    }

    animateAngle(targetAngle) {
        const delta = Math.atan2(Math.sin(targetAngle - this.angle), Math.cos(targetAngle - this.angle));
        if (Math.abs(delta) < 1e-4) return;
        if (reducedMotion() || !this.win?.performance) { this.rotate(delta); return; }
        this.cameraAnim = {
            start: this.win.performance.now(), dur: 280,
            pivotRotate: { x: this.pivot.x, y: this.pivot.y, a0: this.angle, tx0: this.tx, ty0: this.ty, delta },
        };
        this.invalidate();
    }

    saveCamera() { return { angle: this.angle, zoom: this.zoom, tx: this.tx, ty: this.ty, panX: this.panX, panY: this.panY, pivot: { x: this.pivot.x, y: this.pivot.y } }; }

    restoreCamera(cam) {
        if (!cam) return;
        this.cameraAnim = null;
        Object.assign(this, { angle: cam.angle ?? -0.48, zoom: cam.zoom ?? 1, tx: cam.tx ?? 0, ty: cam.ty ?? 0, panX: cam.panX ?? 0, panY: cam.panY ?? 0, pivot: cam.pivot ? { x: cam.pivot.x, y: cam.pivot.y } : { x: 0, y: 0 } });
        this.invalidate();
    }

    invalidate() { if (!this._disposed && !this.frame) this.frame = this.win.requestAnimationFrame(time => { this.frame = null; if (!this._disposed && this.map) this.draw(time); }); }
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
        if (clearFocus) this.focusedDistrict = this.focusedCourt = null;
        this.updateCenter();
        const z = clamp(this.zoom * factor, 0.45, 9);
        this.panX += (x - this.cx) * (1 - z / this.zoom);
        this.panY += (y - this.cy) * (1 - z / this.zoom);
        this.zoom = z;
        this.invalidate();
    }

    focus(c, movePivot = true) {
        if (!c || !this.scale) return;
        this.updateCenter();
        const p = this.project(c.x, c.y, c.height);
        if (!movePivot && p.x >= 28 && p.x <= this.width - 28 && p.y >= 28 && p.y <= this.height - 28) return;
        this.animateTo(c.x, c.y, (c.height || 0) * 0.35, this.zoom, { movePivot });
    }

    animateTo(wx, wy, wz, targetZoom, { movePivot = true } = {}) {
        if (movePivot) this.pivot = { x: wx, y: wy };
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
        const toggleBack = allowToggle && this.focusedDistrict === d && !this.focusedCourt;
        this.focusedDistrict = toggleBack ? null : d;
        this.focusedCourt = null;
        const wx = toggleBack ? 0 : d.x + d.w / 2, wy = toggleBack ? 0 : d.y + d.h / 2;
        const span = Math.max(d.w, d.h * 1.45);
        const targetZoom = toggleBack ? 1 : clamp(this.map.w / Math.max(48, span) * 0.76, 1.35, 6.5);
        this.animateTo(wx, wy, 0, targetZoom);
    }

    focusCourt(d, r, allowToggle = true) {
        if (!r || !this.map) return;
        if (allowToggle && this.focusedCourt === r) { this.focusDistrict(d, false); return; }
        this.focusedDistrict = d || null;
        this.focusedCourt = r;
        const span = Math.max(r.w, r.h * 1.45);
        const targetZoom = clamp(this.map.w / Math.max(32, span) * 0.68, 2.2, 7.5);
        this.animateTo(r.x + r.w / 2, r.y + r.h / 2, 0, targetZoom);
    }

    focusBounds(items) {
        if (!items?.length || !this.map) { this.reset(true); return; }
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const it of items) {
            if (it.w != null) { x0 = Math.min(x0, it.x); y0 = Math.min(y0, it.y); x1 = Math.max(x1, it.x + it.w); y1 = Math.max(y1, it.y + it.h); }
            else { const s = (it.size || 12) * 1.5; x0 = Math.min(x0, it.x - s); y0 = Math.min(y0, it.y - s); x1 = Math.max(x1, it.x + s); y1 = Math.max(y1, it.y + s); }
        }
        this.focusedDistrict = this.focusedCourt = null;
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
            const margin = r + best;
            if (x < top.x - margin && x < bottom.x - margin) continue;
            if (x > top.x + margin && x > bottom.x + margin) continue;
            if (y < top.y - margin || y > bottom.y + margin) continue;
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
        const rulerAt = p => (this.rulerHits || []).find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
        const distAt = p => this.districtHits.find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
        const courtAt = p => (this.courtHits || []).find(b => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
        const emptyAt = p => this.emptyHits.find(b => Math.hypot(p.x - b.x, p.y - b.y) <= b.r);
        this._onWheel = e => {
            e.preventDefault();
            if (this.follow) { this.follow = false; this.onFollowChange?.(false); }
            const p = point(e);
            this.magnify(Math.exp(-e.deltaY * (e.ctrlKey ? 0.008 : 0.002)), p.x, p.y);
        };
        this._onCtx = e => {
            if (this._suppressCtx || (this.panDrag && this._panBtn === 2)) { e.preventDefault(); this._suppressCtx = false; return; }
            if (this.onContextMenu && this.scale) {
                const p = point(e), dist = distAt(p), court = dist ? null : courtAt(p), card = dist || court ? null : this.pick(p.x, p.y);
                this.onContextMenu(e, { dist: dist?.d || null, court: court?.r || null, courtDist: court?.d || null, card: card || null, ground: this.ground(p.x, p.y) });
            }
        };
        this._onKeyDown = e => {
            if (e.code !== "Space" || e.target?.closest?.("input, textarea, select, [contenteditable='true']")) return;
            this._spaceHeld = true;
            if (!this.drag && this._cursor !== "grab") { this._cursor = "grab"; el.style.cursor = "grab"; }
        };
        this._onKeyUp = e => {
            if (e.code === "Space") { this._spaceHeld = false; if (!this.drag) { this._cursor = ""; el.style.cursor = "grab"; } }
        };
        this._onBlur = () => { this._spaceHeld = false; this.panDrag = false; };
        this.win?.addEventListener?.("keydown", this._onKeyDown);
        this.win?.addEventListener?.("keyup", this._onKeyUp);
        this.win?.addEventListener?.("blur", this._onBlur);
        el.addEventListener("wheel", this._onWheel, { passive: false });
        el.addEventListener("contextmenu", this._onCtx);
        el.onpointerdown = e => {
            if (!this.scale || ![0, 1, 2].includes(e.button)) return;
            try { el.setPointerCapture(e.pointerId); } catch { /* ignore unsupported capture */ }
            const p = point(e);
            pts.set(e.pointerId, p);
            this.origin = p;
            this.drag = pts.size > 1;
            this.panDrag = e.button === 1 || e.button === 2 || e.shiftKey || this._spaceHeld;
            this._selectDown = e.button === 0 && (e.shiftKey || e.metaKey || e.ctrlKey) && !!this.pick(p.x, p.y);
            this._panBtn = e.button;
            this.moveAxis = !this.panDrag && span(p, this.project(this.pivot.x, this.pivot.y)) < 10;
        };
        el.onpointermove = e => {
            const p = point(e), last = pts.get(e.pointerId);
            if (!last) {
                if (e.pointerType === "touch" || pts.size) return;
                const rail = railAt(p), ruler = rail ? null : rulerAt(p), dist = rail || ruler ? null : distAt(p);
                const court = rail || ruler || dist ? null : courtAt(p);
                const emptySlot = rail || ruler || dist || court ? null : emptyAt(p);
                const c = rail || ruler || dist || court || emptySlot ? null : this.pick(p.x, p.y);
                const nextCursor = this._spaceHeld ? "grab" : (rail || ruler || dist || court || emptySlot || c ? "pointer" : "grab");
                if (this._cursor !== nextCursor) { this._cursor = nextCursor; el.style.cursor = nextCursor; }
                const nextHint = rail?.ease ?? null, nextRuler = ruler?.days ?? null, nextDist = dist?.d ?? null, nextCourt = court?.r ?? null, nextEmpty = emptySlot ?? null, nextHover = c ?? null;
                let dirty = false, hoverEvt = false;
                if ((this.hint ?? null) !== nextHint) { this.hint = nextHint; dirty = true; }
                if ((this.hoveredRuler ?? null) !== nextRuler) { this.hoveredRuler = nextRuler; this.onRulerHover?.(nextRuler); dirty = true; }
                if ((this.hoveredDistrict ?? null) !== nextDist) { this.hoveredDistrict = nextDist; dirty = hoverEvt = true; }
                if ((this.hoveredCourt ?? null) !== nextCourt) { this.hoveredCourt = nextCourt; dirty = hoverEvt = true; }
                if ((this.hoveredEmpty ?? null) !== nextEmpty) { this.hoveredEmpty = nextEmpty; dirty = true; }
                if ((this.hovered ?? null) !== nextHover) { this.hovered = nextHover; dirty = hoverEvt = true; }
                if (hoverEvt) this.onHover?.(this.hovered);
                if (dirty) this.invalidate();
                return;
            }
            if (!this.drag && span(this.origin, p) < (this._selectDown ? 7 : 4)) return;
            this.drag = true;
            this.cameraAnim = null;
            if (this.follow) { this.follow = false; this.onFollowChange?.(false); }
            pts.set(e.pointerId, p);
            if (pts.size === 2) {
                const other = [...pts.values()].find(x => x !== p);
                const midX = (p.x + other.x) / 2, midY = (p.y + other.y) / 2;
                this.focusedDistrict = this.focusedCourt = null;
                this.panX += midX - (last.x + other.x) / 2;
                this.panY += midY - (last.y + other.y) / 2;
                this.magnify(span(other, p) / Math.max(1, span(other, last)), midX, midY);
            } else if (this.moveAxis) this.pivot = this.ground(p.x, p.y);
            else if (e.shiftKey || this.panDrag || this._spaceHeld) {
                this.focusedDistrict = this.focusedCourt = null;
                this.panX += p.x - last.x; this.panY += p.y - last.y;
                if (this._panBtn === 2) this._suppressCtx = true;
                if (this._cursor !== "grabbing") { this._cursor = "grabbing"; el.style.cursor = "grabbing"; }
            }
            else this.rotate((p.x - last.x) * 0.009);
            this.invalidate();
        };
        el.onpointerleave = () => {
            const hadHover = !!(this.hovered || this.hint || this.hoveredRuler != null || this.hoveredDistrict || this.hoveredCourt || this.hoveredEmpty);
            const emitHover = !!(this.hovered || this.hoveredDistrict || this.hoveredCourt);
            const emitRuler = this.hoveredRuler != null;
            this.hovered = this.hint = this.hoveredRuler = this.hoveredDistrict = this.hoveredCourt = this.hoveredEmpty = null;
            if (emitRuler) this.onRulerHover?.(null);
            if (emitHover) this.onHover?.(null);
            if (hadHover) this.invalidate();
        };
        el.onpointerup = e => {
            if (!pts.delete(e.pointerId)) return;
            const p = point(e);
            if (!this.drag && e.button === 0) {
                const rail = railAt(p), ruler = rail ? null : rulerAt(p), dist = rail || ruler ? null : distAt(p);
                const court = rail || ruler || dist ? null : courtAt(p);
                const emptySlot = rail || ruler || dist || court ? null : emptyAt(p);
                const c = rail || ruler || dist || court || emptySlot ? null : this.pick(p.x, p.y);
                if (e.altKey) this.pivot = c ? { x: c.x, y: c.y } : this.ground(p.x, p.y);
                else if (rail) this.hint = this.hint === rail.ease ? null : rail.ease;
                else if (ruler) this.onRulerClick?.(ruler.days);
                else if (dist) { this.focusDistrict(dist.d, true); this.onDistrict?.(this.focusedDistrict); }
                else if (court) { this.focusCourt(court.d, court.r, true); this.onCourt?.(this.focusedDistrict, this.focusedCourt); }
                else if (emptySlot) this.onEmptyClick?.(emptySlot.name);
                else this.onPick?.(c || null, { shift: !!e.shiftKey, mod: !!(e.metaKey || e.ctrlKey) });
            }
            if (!pts.size) { this.drag = false; this.panDrag = false; this._selectDown = false; }
            this.invalidate();
        };
        el.onpointercancel = el.onlostpointercapture = e => {
            if (pts.delete(e.pointerId) && !pts.size) { this.drag = false; this.panDrag = false; this._selectDown = false; this.invalidate(); }
        };
        el.ondblclick = e => {
            if (e.shiftKey || e.metaKey || e.ctrlKey) return;
            const p = point(e), dist = distAt(p), court = dist ? null : courtAt(p), c = dist || court ? null : this.pick(p.x, p.y);
            if (dist) { this.focusDistrict(dist.d, false); this.onDistrict?.(this.focusedDistrict); }
            else if (court) { this.focusCourt(court.d, court.r, false); this.onCourt?.(this.focusedDistrict, this.focusedCourt); }
            else if (c) { this.focusCardClose(c); this.onPick?.(c); }
            else { const g = this.ground(p.x, p.y); this.animateTo(g.x, g.y, 0, clamp(this.zoom * 1.75, 1.35, 6.5)); }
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

    grid() { drawGrid(this); }
    floor() { drawFloor(this); }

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

    metricOf(c) {
        if (!c || !this.timeState?.cards) return c;
        return this.timeState.cards.get(c.uid) || c;
    }

    pillarHeightAt(c, time) {
        const m = this.metricOf(c);
        if (this.timeState || !this.pulses.length) return m.solid;
        for (let i = this.pulses.length - 1; i >= 0; i--) {
            const p = this.pulses[i];
            if (p.card === c && p.from != null) {
                const f = clamp((time - p.start) / 650, 0, 1);
                if (f < 1) return m.height + (p.from - m.height) * Math.cos(f * 8) * Math.exp(-5 * f);
            }
        }
        return m.solid;
    }

    draw(time) {
        const el = this.el, ctx = this.ctx, ratio = Math.min(this.win.devicePixelRatio || 1, 2);
        const w = this.width = el.clientWidth, h = this.height = el.clientHeight;
        if (!w || !h) return;
        if (el.width !== Math.round(w * ratio) || el.height !== Math.round(h * ratio)) {
            el.width = Math.round(w * ratio); el.height = Math.round(h * ratio);
        }
        let camMoving = false;
        if (this.cameraAnim) {
            const { start, dur, from, to, pivotRotate, fullReset } = this.cameraAnim;
            const t0 = clamp((time - start) / dur, 0, 1), ease = 1 - Math.pow(1 - t0, 3);
            if (pivotRotate) {
                const a = pivotRotate.a0 + pivotRotate.delta * ease;
                this.angle = a;
                this.tx = pivotRotate.tx0 + pivotRotate.x * (Math.cos(pivotRotate.a0) - Math.cos(a)) - pivotRotate.y * (Math.sin(pivotRotate.a0) - Math.sin(a));
                this.ty = pivotRotate.ty0 + pivotRotate.x * (Math.sin(pivotRotate.a0) - Math.sin(a)) + pivotRotate.y * (Math.cos(pivotRotate.a0) - Math.cos(a));
            } else {
                this.zoom = from.zoom + (to.zoom - from.zoom) * ease;
                this.panX = from.panX + (to.panX - from.panX) * ease;
                this.panY = from.panY + (to.panY - from.panY) * ease;
                if (fullReset) {
                    this.tx = from.tx + (to.tx - from.tx) * ease;
                    this.ty = from.ty + (to.ty - from.ty) * ease;
                    this.angle = from.angle + (to.angle - from.angle) * ease;
                }
            }
            if (t0 >= 1) {
                if (fullReset) { this.angle = -0.48; this.zoom = 1; this.tx = this.ty = this.panX = this.panY = 0; }
                this.cameraAnim = null;
            } else camMoving = true;
        }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        if (this._palDirty || !this._pal) {
            const pal = resolveMapPalette(this.uiTheme, !!el.closest?.(".theme-dark"));
            if (this._pal !== pal) { this._pal = pal; this.bgGlow = this.bgNebula = null; this.cyber = false; Object.assign(this, pal); }
            this._palDirty = false;
        }
        ctx.fillStyle = this.paper; ctx.fillRect(0, 0, w, h);
        if (this.bgGlow && typeof ctx.createRadialGradient === "function") {
            const r = Math.max(w, h) * 0.72, g = ctx.createRadialGradient(w * 0.52, h * 0.42, 0, w * 0.52, h * 0.42, r);
            g.addColorStop(0, this.bgGlow[0]); g.addColorStop(1, this.bgGlow[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            if (this.bgNebula) {
                const n = ctx.createRadialGradient(w * 0.16, h * 0.84, 0, w * 0.16, h * 0.84, r * 0.8);
                n.addColorStop(0, this.bgNebula); n.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = n; ctx.fillRect(0, 0, w, h);
            }
        }
        this.scale = this.baseScale(w, h) * this.zoom;
        this.updateCenter();
        this.ca = Math.cos(this.angle); this.sa = Math.sin(this.angle);
        if (this.sorted !== this.map || this.sortedAngle !== this.angle) {
            if (this.sorted !== this.map || !this.order) {
                this.sorted = this.map;
                this.order = this.map.cards.slice();
            }
            this.sortedAngle = this.angle;
            for (const c of this.order) c._z = c.x * this.sa + c.y * this.ca;
            this.order.sort((a, b) => a._z - b._z);
        }
        this.hits.length = 0;
        this.grid();
        drawFoundations(this, time);
        this.floor();
        for (const c of this.order) drawPillar(this, c, time);
        const ghostAnim = this.ghostPreview ? drawGhostPreview(this, time) : false;
        const anim = drawOverlays(this, time) || ghostAnim;
        drawRuler(this);
        const camSig = `${this.angle.toFixed(4)}|${this.zoom.toFixed(3)}|${this.panX.toFixed(1)}|${this.panY.toFixed(1)}|${w}x${h}`;
        if (camSig !== this._camSig) { this._camSig = camSig; this.onCameraChange?.(); }
        if (anim || camMoving) this.invalidate();
    }
}
