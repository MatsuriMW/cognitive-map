import { LIVE_SEL } from "../core/constants.js";
import { mapGamepadAction } from "../core/gamify.js";

export class GamepadController {
    constructor(view, viewType) {
        this.view = view;
        this.viewType = viewType;
        this.raf = null;
        this.prev = new Map();
        this.lastStickDir = 0;
        this.lastActAt = 0;
        this.bound = false;
        this._rafWin = null;
    }

    win() { return this.view.contentEl?.ownerDocument?.defaultView || window; }
    doc() { return this.view.contentEl?.ownerDocument || document; }

    bind() {
        if (this.bound) return;
        this.bound = true;
        const win = this.win(), doc = this.doc();
        this.view.registerDomEvent(win, "gamepadconnected", () => this.sync());
        this.view.registerDomEvent(win, "gamepaddisconnected", () => this.sync());
        this.view.registerDomEvent(doc, "visibilitychange", () => this.sync());
        this.view.registerDomEvent(win, "focus", () => this.sync());
        this.view.registerDomEvent(win, "blur", () => this.sync());
        this.view.registerEvent?.(this.view.app?.workspace?.on?.("active-leaf-change", () => this.sync()));
    }

    pads() {
        try {
            const list = this.win().navigator?.getGamepads?.();
            if (!list) return [];
            const out = [];
            for (let i = 0; i < list.length; i++) {
                const g = list[i];
                if (g && g.connected) out.push(g);
            }
            return out;
        } catch {
            return [];
        }
    }

    canPoll() {
        const v = this.view, doc = this.doc();
        if (!v.plugin.settings.gamepadEnabled || doc.hidden) return false;
        if (v.activeMode === "inbox" || v.activeMode === "tutor") return false;
        if (v.app?.workspace?.getActiveViewOfType?.(this.viewType) !== v) return false;
        if (typeof doc.hasFocus === "function" && !doc.hasFocus()) return false;
        return true;
    }

    sync() {
        this.bind();
        if (!this.canPoll() || !this.pads().length) {
            this.stop();
            return;
        }
        if (this.raf == null) {
            const win = this.win();
            this._rafWin = win;
            this.raf = (win.requestAnimationFrame || requestAnimationFrame)(() => this.tick());
        }
    }

    stop() {
        if (this.raf != null) {
            ((this._rafWin || window).cancelAnimationFrame || cancelAnimationFrame)(this.raf);
            this.raf = null;
            this._rafWin = null;
        }
        this.prev.clear();
        this.lastStickDir = 0;
    }

    dispose() {
        this.stop();
    }

    activeCard() {
        const v = this.view;
        const cur = v.selected?.isConnected && v.selected.matches(LIVE_SEL) ? v.selected : null;
        if (cur) return cur;
        const first = v.contentEl.querySelector(LIVE_SEL);
        if (first) v.select(first, true);
        return first;
    }

    fire(action) {
        if (!action) return;
        const now = (this.win().performance || performance).now();
        if (now - this.lastActAt < 140) return;
        this.lastActAt = now;
        const v = this.view;
        if (action.type === "nav") { v.stepCard(action.dir); return; }
        if (action.type === "back") { v.back(); return; }
        if (action.type === "focus") {
            if (v.focus.focused) v.focus.exit();
            else v.focus.enter();
            return;
        }
        const c = this.activeCard();
        if (!c) return;
        const btn = action.type === "reveal"
            ? c.querySelector(".cw-reveal")
            : c.querySelector(`.cw-ease.is-${action.ease}`);
        if (btn && !btn.disabled) btn.click();
    }

    tick() {
        this.raf = null;
        if (!this.canPoll()) { this.stop(); return; }
        const pads = this.pads();
        if (!pads.length) { this.stop(); return; }

        const v = this.view, p = v.plugin, doc = this.doc(), ae = doc.activeElement;
        const canAct = !(typeof ae?.closest === "function"
            && ae.closest("input, textarea, select, [contenteditable='true']"));

        for (let pi = 0; pi < pads.length; pi++) {
            const pad = pads[pi];
            let prevBtns = this.prev.get(pad.index);
            if (!prevBtns) {
                prevBtns = Array.from({ length: pad.buttons.length }, () => false);
                this.prev.set(pad.index, prevBtns);
            }
            const btns = pad.buttons;
            let opts = null;
            for (let i = 0; i < btns.length; i++) {
                const pressed = !!btns[i]?.pressed;
                if (canAct && pressed && !prevBtns[i]) {
                    if (!opts) {
                        const c = this.activeCard();
                        opts = { revealed: !!c?.cwState?.st?.revealed, simpleRating: !!p.settings.simpleRating };
                    }
                    this.fire(mapGamepadAction(i, opts));
                }
                prevBtns[i] = pressed;
            }
            if (prevBtns.length > btns.length) prevBtns.length = btns.length;

            const ay = Number(pad.axes?.[1]) || 0;
            const dir = ay < -0.6 ? -1 : ay > 0.6 ? 1 : 0;
            if (Math.abs(ay) < 0.35) this.lastStickDir = 0;
            else if (canAct && dir && dir !== this.lastStickDir) {
                this.lastStickDir = dir;
                this.fire({ type: "nav", dir });
            }
        }
        if (this.prev.size > pads.length) {
            for (const k of this.prev.keys()) {
                if (!pads.some((pad) => pad.index === k)) this.prev.delete(k);
            }
        }
        const win = this.win();
        this._rafWin = win;
        this.raf = (win.requestAnimationFrame || requestAnimationFrame)(() => this.tick());
    }
}
