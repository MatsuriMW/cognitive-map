import { clamp } from "../core/fsrs.js";
import { PILLAR_BASE_HEIGHT, pillarHeight, tutorFoundationDepth } from "../core/pool-audit.js";
import { stageLabel } from "./gamify-ui.js";
import { t } from "../i18n/i18n.js";
import { drawMultiSelectArcs, drawMultiSelectBadges } from "./pool-map-selection-bar.js";
import { collectBridgeNeighbors, drawStarMark } from "./pool-map-shapes.js";

const RULER_DAY_TICKS = [0, 1, 7, 30, 180].map((d) => [d, d ? pillarHeight({ s: d, reps: 1 }) : 0]);
const RULER_DEPTH_TICKS = [1, 3, 6].map((n) => [n, tutorFoundationDepth(n)]);

function drawPulses(cv, time) {
    if (!cv.pulses.length) return false;
    const ctx = cv.ctx, keep = [];
    for (const p of cv.pulses) {
        const dur = p.kind === "milestone" || p.kind === "burn" || p.kind === "bridge" ? 1100 : 750;
        const f = clamp((time - p.start) / dur, 0, 1);
        if (f >= 1) continue;
        keep.push(p);
        const c = p.card;
        if (!c) continue;
        const bottom = cv.project(c.x, c.y, 0), top = cv.project(c.x, c.y, c.height);
        ctx.save();
        ctx.globalAlpha = 1 - f * 0.85;
        if (p.kind === "milestone") {
            ctx.strokeStyle = cv.accent;
            ctx.lineWidth = 1.6;
            for (const delay of [0, 0.25]) {
                const g = clamp((f - delay) / (1 - delay), 0, 1);
                if (g > 0) {
                    ctx.globalAlpha = (1 - g) * 0.9;
                    ctx.beginPath();
                    ctx.ellipse(bottom.x, bottom.y, 44 * g, 23 * g, 0, 0, 7);
                    ctx.stroke();
                }
            }
            const grad = ctx.createLinearGradient(top.x, top.y, top.x, top.y - 46);
            grad.addColorStop(0, cv.accent + "cc");
            grad.addColorStop(1, cv.accent + "00");
            ctx.globalAlpha = (1 - f) * 0.85;
            ctx.strokeStyle = grad;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(top.x, top.y);
            ctx.lineTo(top.x, top.y - 46 * (0.4 + 0.6 * f));
            ctx.stroke();
        } else if (p.kind === "rescue") {
            ctx.strokeStyle = cv.hot[0];
            ctx.lineWidth = 1.5;
            for (const s of [1, 0.68]) {
                ctx.beginPath();
                ctx.ellipse(bottom.x, bottom.y, 38 * f * s, 20 * f * s, 0, 0, 7);
                ctx.stroke();
            }
        } else if (p.kind === "burn") {
            ctx.strokeStyle = cv.monument[0];
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(bottom.x, bottom.y, 42 * f, 22 * f, 0, 0, 7);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(top.x, top.y, 12 * (0.5 + f * 0.8), 0, 7);
            ctx.stroke();
        } else if (p.kind === "star") {
            drawStarMark(ctx, top.x, top.y - 10 - 20 * f, 6 * (1 - f * 0.3), cv.hot[0]);
            ctx.strokeStyle = cv.hot[0];
            ctx.lineWidth = 1.2;
            for (let i = 0; i < 6; i++) {
                const a = i * Math.PI / 3;
                ctx.beginPath();
                ctx.moveTo(top.x + Math.cos(a) * (6 + 10 * f), top.y - 10 + Math.sin(a) * (6 + 10 * f));
                ctx.lineTo(top.x + Math.cos(a) * (12 + 18 * f), top.y - 10 + Math.sin(a) * (12 + 18 * f));
                ctx.stroke();
            }
        } else if (p.kind === "checkin") {
            ctx.strokeStyle = cv.edge;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.ellipse(bottom.x, bottom.y, 26 * f, 14 * f, 0, 0, 7);
            ctx.stroke();
        } else if (p.kind === "dig") {
            const tip = cv.project(c.x, c.y, -(c.depth || 0)), top0 = cv.project(c.x, c.y, 0);
            ctx.strokeStyle = cv.accent;
            ctx.lineWidth = 1.5;
            for (const s of [1, 0.62]) {
                ctx.beginPath();
                ctx.ellipse(tip.x, tip.y, 34 * f * s, 18 * f * s, 0, 0, 7);
                ctx.stroke();
            }
            ctx.beginPath();
            ctx.moveTo(top0.x, top0.y);
            ctx.lineTo(tip.x, tip.y);
            ctx.stroke();
            if (p.label) {
                ctx.globalAlpha = 1 - f * 0.75;
                ctx.fillStyle = cv.accent;
                ctx.font = "600 11px system-ui";
                ctx.textAlign = "center";
                ctx.fillText("↓ " + p.label, tip.x, tip.y + 14 + 10 * f);
            }
            ctx.restore();
            continue;
        } else if (p.kind === "bridge") {
            ctx.strokeStyle = cv.hot[0];
            ctx.lineWidth = 1.6;
            for (const s of [1, 0.65]) {
                ctx.beginPath();
                ctx.ellipse(bottom.x, bottom.y, 40 * f * s, 21 * f * s, 0, 0, 7);
                ctx.stroke();
            }
            const r = 5 + 9 * f;
            ctx.beginPath();
            ctx.moveTo(top.x, top.y - r); ctx.lineTo(top.x + r, top.y);
            ctx.lineTo(top.x, top.y + r); ctx.lineTo(top.x - r, top.y);
            ctx.closePath(); ctx.stroke();
        } else if (p.kind === "solidify") {
            ctx.strokeStyle = cv.hot[0];
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            ctx.ellipse(bottom.x, bottom.y, 38 * f, 20 * f, 0, 0, 7);
            ctx.stroke();
        } else {
            ctx.strokeStyle = cv.accent;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.ellipse(bottom.x, bottom.y, 36 * f, 19 * f, 0, 0, 7);
            ctx.stroke();
        }
        const label = p.label || (p.from != null && Math.round(c.height - p.from) !== 0
            ? ((c.height - p.from > 0 ? "+" : "") + Math.round(c.height - p.from)) : "");
        if (label) {
            ctx.globalAlpha = 1 - f * 0.75;
            ctx.fillStyle = p.kind === "checkin" ? cv.edge : p.kind === "burn" ? cv.monument[0] : cv.accent;
            ctx.font = "600 11px system-ui";
            ctx.textAlign = "left";
            ctx.fillText(label, top.x + 8, top.y - 14 - 18 * f);
        }
        ctx.restore();
    }
    cv.pulses = keep;
    return keep.length > 0;
}

export function drawOverlays(cv, time) {
    const ctx = cv.ctx;
    ctx.save();
    const inF = c => c && (!cv.filter || cv.filter.has(c)) && !(cv.metricOf?.(c)?.hidden);
    const activeVis = inF(cv.activeWalk) ? cv.activeWalk : null;
    const selectedVis = inF(cv.selected) ? cv.selected : null;
    const target = cv.hovered || selectedVis || activeVis;
    cv.districtHits = [];
    cv.courtHits = [];
    const roof = a => cv.project(a.x, a.y, cv.metricOf ? cv.metricOf(a).height : a.height);
    const arc = (a, b, color) => {
        const p = roof(a), q = roof(b), lift = Math.min(95, Math.abs(p.x - q.x) / 3 + 18);
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo((p.x + q.x) / 2, Math.min(p.y, q.y) - lift, q.x, q.y);
        ctx.stroke();
    };
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    if (target?.duplicate) {
        const group = cv.map.duplicates.find(g => g[0].id === target.id);
        if (group) for (const a of group) if (a !== target) arc(target, a, cv.ink + "99");
    }
    if (cv.trail.length && activeVis && cv.trail.at(-1) !== activeVis) arc(cv.trail.at(-1), activeVis, cv.accent);
    ctx.setLineDash([]);
    if (cv.trail.length > 1) {
        const trailRoofs = cv.trail.map(roof);
        cv.path(cv.trail.map(a => cv.project(a.x, a.y)), null, cv.edge, false);
        ctx.save();
        ctx.lineWidth = cv.playMode ? 1.1 + (cv.flowTier || 0) * 0.35 : 1;
        if (cv.playMode && (cv.flowTier || 0) >= 2) { ctx.shadowColor = cv.accent; ctx.shadowBlur = 4 + cv.flowTier * 2; }
        cv.path(trailRoofs, null, cv.accent, false);
        ctx.restore();
        ctx.fillStyle = cv.accent;
        for (const p of trailRoofs) {
            ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 7); ctx.fill();
        }
    }
    let anim = false;
    if (cv.goalCelebrate) {
        const rawF = (time - cv.goalCelebrate.start) / 1400;
        if (rawF >= 1 || !cv.trail.length) cv.goalCelebrate = null;
        else {
            anim = true;
            const f = clamp(rawF, 0, 1);
            const idx = f * (cv.trail.length - 1), lo = Math.floor(idx), hi = Math.min(cv.trail.length - 1, lo + 1);
            const p0 = roof(cv.trail[lo]), p1 = roof(cv.trail[hi]), t0 = idx - lo;
            const sx = p0.x + (p1.x - p0.x) * t0, sy = p0.y + (p1.y - p0.y) * t0;
            ctx.save();
            ctx.strokeStyle = cv.hot[0];
            ctx.fillStyle = cv.hot[0];
            ctx.beginPath(); ctx.arc(sx, sy, 5, 0, 7); ctx.fill();
            ctx.globalAlpha = 0.6;
            ctx.beginPath(); ctx.arc(sx, sy, 12, 0, 7); ctx.stroke();
            ctx.restore();
        }
    }
    if (cv.ghostPreview?.bridgeTargets?.length) {
        const gp = cv.ghostPreview;
        const gRoof = cv.project(gp.x, gp.y, gp.height || 11);
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.25;
        for (const a of gp.bridgeTargets) {
            const q = roof(a), lift = Math.min(95, Math.abs(gRoof.x - q.x) / 3 + 18);
            ctx.strokeStyle = cv.hot[0] + "99";
            ctx.beginPath();
            ctx.moveTo(gRoof.x, gRoof.y);
            ctx.quadraticCurveTo((gRoof.x + q.x) / 2, Math.min(gRoof.y, q.y) - lift, q.x, q.y);
            ctx.stroke();
        }
        ctx.restore();
    }
    const bridgeLabels = [];
    if (target?.links.length) {
        const neighbors = collectBridgeNeighbors(target, cv.map, {
            verifiedBridges: cv.verifiedBridges, metricOf: cv.metricOf ? a => cv.metricOf(a) : null, limit: 12,
        });
        const targetRoof = roof(target), focus = cv.bridgeFocus;
        for (let i = 0; i < neighbors.length; i++) {
            const { card: a, sharedLinks, verified } = neighbors[i];
            const isFocus = focus === a;
            const q = roof(a), lift = Math.min(95, Math.abs(targetRoof.x - q.x) / 3 + 18);
            const cx = (targetRoof.x + q.x) / 2, cy0 = Math.min(targetRoof.y, q.y) - lift;
            const mx = (targetRoof.x + q.x) / 2, my = 0.25 * targetRoof.y + 0.5 * cy0 + 0.25 * q.y;
            ctx.save();
            if (focus && !isFocus) ctx.globalAlpha = 0.25;
            if (isFocus || verified) {
                ctx.setLineDash([]);
                ctx.lineWidth = isFocus ? 2.4 : 1.7;
                ctx.strokeStyle = cv.hot[0];
                ctx.beginPath();
                ctx.moveTo(targetRoof.x, targetRoof.y);
                ctx.quadraticCurveTo(cx, cy0, q.x, q.y);
                ctx.stroke();
                ctx.fillStyle = cv.hot[0];
                ctx.beginPath();
                ctx.moveTo(mx, my - 3.5); ctx.lineTo(mx + 3.5, my); ctx.lineTo(mx, my + 3.5); ctx.lineTo(mx - 3.5, my);
                ctx.closePath(); ctx.fill();
            } else {
                ctx.strokeStyle = cv.accent + "77";
                ctx.beginPath();
                ctx.moveTo(targetRoof.x, targetRoof.y);
                ctx.quadraticCurveTo(cx, cy0, q.x, q.y);
                ctx.stroke();
            }
            ctx.fillStyle = isFocus || verified ? cv.hot[0] : cv.accent;
            ctx.beginPath(); ctx.arc(q.x, q.y, isFocus ? 4 : 2.2, 0, 7); ctx.fill();
            ctx.restore();
            if ((isFocus || (i < 2 && cv.zoom >= 0.9 && !cv.drag)) && sharedLinks[0]) {
                bridgeLabels.push({ x: mx, y: my - 11, text: `[[${sharedLinks[0]}]]`, hot: isFocus || verified });
            }
        }
    }
    drawMultiSelectArcs(cv, roof);
    if (target?.depth > 0 && !cv.xray) {
        const d = cv.foundationDepthAt ? cv.foundationDepthAt(target, time) : target.depth;
        const top = cv.rect(target.x, target.y, target.size * 0.86, target.size * 0.86, 0);
        const bot = cv.rect(target.x, target.y, target.size * 0.68, target.size * 0.68, -d);
        ctx.save();
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 2]);
        cv.path(bot, cv.root[1] + "aa", cv.accent);
        for (let i = 0; i < 4; i++) cv.path([top[i], bot[i]], null, cv.accent, false);
        cv.path(top, null, cv.accent);
        ctx.restore();
    }
    if (drawPulses(cv, time)) anim = true;

    ctx.font = "500 11px system-ui";
    ctx.textAlign = "center";
    const labels = [];
    const label = (p, text, primary, stroke = null) => {
        const w = (cv.measureLabel ? cv.measureLabel(text) : ctx.measureText(text).width) + 16;
        const x = clamp(p.x, w / 2 + 3, cv.width - w / 2 - 3);
        const y = clamp(p.y, 13, cv.height - 13);
        if (p.x < 0 || p.x > cv.width || p.y > cv.height || p.y < 0) return null;
        if (labels.some(l => Math.abs(l.y - y) < 23 && Math.abs(l.x - x) < (l.w + w) / 2 + 5)) return null;
        labels.push({ x, y, w });
        ctx.fillStyle = primary ? cv.accent : cv.paper + "ed";
        ctx.beginPath(); ctx.roundRect(x - w / 2, y - 10, w, 20, 4); ctx.fill();
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke(); }
        ctx.fillStyle = primary ? cv.paper : cv.ink;
        ctx.fillText(text, x, y + 4);
        return { x: x - w / 2, y: y - 10, w, h: 20 };
    };
    const short = s => s.length > 16 ? s.slice(0, 15) + "…" : s;
    const labelCard = (c) => {
        const p = roof(c), x = p.x + (p.x < cv.width / 2 ? 48 : -48), y = p.y < 72 ? p.y + 49 : p.y - 49;
        ctx.beginPath(); ctx.moveTo(p.x, p.y);
        ctx.bezierCurveTo(p.x, (p.y + y) / 2, x, (p.y + y) / 2, x, y);
        ctx.strokeStyle = cv.accent; ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fillStyle = cv.accent; ctx.fill();
        const tag = c.draft ? ` · ${t("mapDraftCat")}`
            : (c.stage >= 1 && c.height > PILLAR_BASE_HEIGHT ? ` · ${stageLabel(c.stage)}` : "") + (c.tutorCount > 0 ? ` · ${t("mapAssetsTutored", { n: c.tutorCount })}` : "");
        label({ x, y }, short(c.court) + tag, true);
    };
    if (cv.hovered && cv.hoverCardActive) {
        const p = roof(cv.hovered);
        ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fillStyle = cv.accent; ctx.fill();
        const pin = selectedVis || activeVis;
        if (pin && pin !== cv.hovered) labelCard(pin);
    } else if (target) labelCard(target);
    const labelDists = [...cv.map.districts].sort((a, b) =>
        (Number(b === cv.focusedDistrict || b === cv.hoveredDistrict) - Number(a === cv.focusedDistrict || a === cv.hoveredDistrict))
        || (Number((b.active || 0) > 0) - Number((a.active || 0) > 0))
        || (b.count - a.count));
    for (const d of labelDists) {
        const distHidden = cv.filteredDistricts ? !cv.filteredDistricts.has(d) : (cv.filter && !d.cards.some(a => cv.filter.has(a)));
        if (distHidden) continue;
        const small = d.w * d.h * cv.scale ** 2 < 2900;
        if (small && !(d.active > 0) && d !== cv.focusedDistrict && d !== cv.hoveredDistrict) continue;
        const lm = d.landmark && (!cv.filter || cv.filter.has(d.landmark)) && !(cv.metricOf?.(d.landmark)?.hidden) ? d.landmark : null;
        if (lm) {
            const lmBase = cv.project(lm.x, lm.y, lm.height), lmTip = cv.project(lm.x, lm.y, lm.height + 15);
            ctx.save();
            ctx.strokeStyle = cv.accent;
            ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(lmBase.x, lmBase.y); ctx.lineTo(lmTip.x, lmTip.y); ctx.stroke();
            ctx.fillStyle = cv.hot[0];
            ctx.beginPath();
            ctx.moveTo(lmTip.x, lmTip.y - 4); ctx.lineTo(lmTip.x + 3.2, lmTip.y);
            ctx.lineTo(lmTip.x, lmTip.y + 4); ctx.lineTo(lmTip.x - 3.2, lmTip.y);
            ctx.closePath(); ctx.fill();
            ctx.restore();
        }
        const cx = d.x + d.w / 2, cy = d.y + d.h / 2;
        const pinBase = cv.project(cx, cy, 0), pinTip = cv.project(cx, cy, 14);
        const formal = d.count - (d.drafts || 0);
        const zoneMark = cv.boundaryMode
            ? (d.boundaryZone === "novice_cliff" ? " ⚑⚠" : d.boundaryZone === "cliff" ? " ⚠"
                : d.boundaryZone === "watchtower" ? ` 🗼×${d.watchtowers || 0}`
                : d.boundaryZone === "sovereign" ? (d.sovereignPolicy === "redline" ? " 🛡⚑" : " 🛡") : "")
            : "";
        const stat = (d.active ? `${d.active}/${formal}` : String(formal)) + (d.helpedHits ? ` ★${d.helpedHits}` : "") + (d.drafts ? ` +${d.drafts}` : "") + zoneMark;
        const hotDist = d === cv.hoveredDistrict || d === cv.focusedDistrict;
        const box = small ? null : label({ x: pinTip.x, y: pinTip.y - 12 }, "◇ " + short(d.name) + "  " + stat, hotDist && d === cv.focusedDistrict, hotDist ? cv.accent : null);
        if (box) {
            ctx.save();
            ctx.strokeStyle = hotDist ? cv.accent : cv.edge;
            ctx.lineWidth = hotDist ? 1.3 : 0.9;
            ctx.beginPath(); ctx.moveTo(pinBase.x, pinBase.y); ctx.lineTo(pinTip.x, pinTip.y); ctx.stroke();
            ctx.restore();
            cv.districtHits.push({ d, ...box });
        } else if (d.active > 0 && pinTip.x >= 0 && pinTip.x <= cv.width && pinTip.y >= 0 && pinTip.y <= cv.height) {
            ctx.save();
            ctx.fillStyle = cv.hot[0]; ctx.strokeStyle = cv.accent; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(pinTip.x, pinTip.y, 3.5, 0, 7); ctx.fill(); ctx.stroke();
            ctx.restore();
        }
        if (!small && cv.zoom > 1.55 && !cv.drag) for (const r of d.courts) {
            if (r.w * r.h * cv.scale ** 2 > 11000 && r.name !== d.name) {
                const hotCourt = r === cv.hoveredCourt || r === cv.focusedCourt;
                const cbox = label(cv.project(r.x + r.w / 2, r.y + r.h / 2, 7), short(r.name), r === cv.focusedCourt, hotCourt ? cv.accent : null);
                if (cbox) cv.courtHits.push({ d, r, ...cbox });
            }
        }
    }
    for (const bl of bridgeLabels) label({ x: bl.x, y: bl.y }, short(bl.text), false, bl.hot ? cv.hot[0] : cv.accent + "88");
    drawMultiSelectBadges(cv, roof, label);
    if (cv.hoveredEmpty) {
        const pref = cv.hoveredEmpty.lit ? "🔦 " : "□ ";
        label({ x: cv.hoveredEmpty.x, y: cv.hoveredEmpty.y - 18 }, pref + short(cv.hoveredEmpty.name) + " · " + t(cv.hoveredEmpty.lit ? "mapSpotlightActive" : "mapEmptySlot"), false, cv.accent);
    }
    for (const e of cv.emptyHits || []) {
        if (e.lit && e !== cv.hoveredEmpty) label({ x: e.x, y: e.y - 16 }, "🔦 " + short(e.name), false, cv.accent);
    }
    const pv = cv.project(cv.pivot.x, cv.pivot.y);
    ctx.strokeStyle = cv.accent;
    ctx.beginPath(); ctx.ellipse(pv.x, pv.y, 10, 6, 0, 0, 7); ctx.stroke();
    if (cv.drag) {
        cv.path([pv, { x: pv.x, y: pv.y - 75 }], null, cv.accent, false);
        label({ x: pv.x, y: pv.y - 81 }, Math.round(cv.angle * 180 / Math.PI) + "°", true);
    }
    ctx.restore();
    return anim;
}

export function drawRuler(cv) {
    const ctx = cv.ctx;
    cv.rail = [];
    cv.rulerHits = [];
    if (cv.height < 220 || cv.width < 400) return;
    ctx.save();
    const inF = c => c && (!cv.filter || cv.filter.has(c)) && !(cv.metricOf?.(c)?.hidden);
    const activeVis = inF(cv.activeWalk) ? cv.activeWalk : null, selectedVis = inF(cv.selected) ? cv.selected : null;
    const showPred = Boolean(cv.predictions && activeVis);
    const hasDepth = cv.xray || (cv.map.tutoredCount != null ? cv.map.tutoredCount > 0 : cv.map.cards.some(c => c.depth > 0));
    const y = hasDepth ? Math.min(cv.height * 0.56, cv.height - 96) : cv.height / 2 + 78;
    const k = 2.55, maxDown = hasDepth ? Math.min(88, Math.max(40, cv.height - y - 16)) : 0;
    ctx.font = "10px system-ui"; ctx.textAlign = "right";
    ctx.fillStyle = cv.paper + "cc";
    ctx.beginPath(); ctx.roundRect(4, y - 196, showPred ? 132 : 50, 211 + maxDown, 6); ctx.fill();
    cv.path([{ x: 46, y: y + maxDown }, { x: 46, y: y - 181 }], null, cv.edge, false);
    for (const [days, h0] of RULER_DAY_TICKS) {
        const v = y - h0 * k;
        const hotR = cv.hoveredRuler === days || cv.activeRulerDays === days;
        cv.rulerHits.push({ days, x: 4, y: v - 9, w: 46, h: 18 });
        if (hotR) {
            ctx.fillStyle = cv.accent;
            ctx.beginPath(); ctx.roundRect(6, v - 8, 30, 15, 4); ctx.fill();
        }
        cv.path([{ x: hotR ? 36 : 38, y: v }, { x: hotR ? 52 : 49, y: v }], null, hotR ? cv.accent : cv.ink, false);
        ctx.fillStyle = hotR ? cv.paper : cv.ink; ctx.fillText(days + "d", 34, v + 3);
    }
    const active = cv.hovered || selectedVis || activeVis;
    const activeM = active && cv.metricOf ? cv.metricOf(active) : active;
    if (active && !active.draft && activeM.height > PILLAR_BASE_HEIGHT) {
        const av = y - activeM.height * k;
        ctx.fillStyle = cv.accent;
        ctx.beginPath(); ctx.arc(46, av, 3.2, 0, 7); ctx.fill();
        if (!showPred && activeM.record?.s) {
            const ds = activeM.record.s < 1 ? "<1d" : Math.round(activeM.record.s) + "d";
            ctx.save(); ctx.textAlign = "left"; ctx.fillStyle = cv.accent; ctx.fillText(ds, 53, av + 3); ctx.restore();
        }
    }
    if (hasDepth && maxDown > 24) {
        const kDown = maxDown / 46;
        for (const [n, d0] of RULER_DEPTH_TICKS) {
            const v = y + d0 * kDown;
            cv.path([{ x: 38, y: v }, { x: 49, y: v }], null, cv.accent, false);
            ctx.fillStyle = cv.accent; ctx.fillText("↓" + n, 34, v + 3);
        }
        if (active?.depth > 0) {
            const v = y + active.depth * kDown;
            ctx.fillStyle = cv.accent;
            ctx.beginPath(); ctx.arc(46, v, 3.5, 0, 7); ctx.fill();
        }
    }
    if (!showPred) { ctx.restore(); return; }
    ctx.textAlign = "center";
    let last = y + 13;
    if (cv._predRef !== cv.predictions) {
        const norm = ([ease, val]) => [ease, typeof val === "number" ? { h: val, ivl: 0, label: String(ease) } : val];
        cv._predRef = cv.predictions;
        cv._predEntries = Object.entries(cv.predictions).map(norm).sort((a, b) => a[1].h - b[1].h);
    }
    const entries = cv._predEntries;
    for (const [ease, pred] of entries) {
        const v = y - pred.h * k;
        last = Math.min(last - 22, Math.max(v, y - 182 + (entries.length - cv.rail.length - 1) * 22));
        const px = 56, pw = 74, ph = 18;
        cv.path([{ x: 46, y: v }, { x: px, y: last }], null, cv.accent, false);
        cv.rail.push({ x: px, y: last - ph / 2, w: pw, h: ph, ease: +ease });
        ctx.fillStyle = cv.hint === +ease ? cv.accent : cv.ink;
        ctx.beginPath(); ctx.roundRect(px, last - ph / 2, pw, ph, 5); ctx.fill();
        const dayStr = pred.ivl > 0 ? ` · ${pred.ivl < 1 ? "<1d" : Math.round(pred.ivl) + "d"}` : "";
        ctx.fillStyle = cv.paper; ctx.fillText(`${ease} ${pred.label}${dayStr}`, px + pw / 2, last + 3.5);
    }
    ctx.restore();
}
