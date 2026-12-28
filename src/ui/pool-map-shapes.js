import { reducedMotion } from "./dom.js";
import { clamp } from "../core/fsrs.js";
import { PILLAR_BASE_HEIGHT } from "../core/pool-audit.js";
import { canonicalBridgeId } from "../core/pool-topology.js";
import { MAP_PALETTES } from "../core/theme.js";

export const PALETTES = MAP_PALETTES.default;

export function drawStarMark(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.36;
        const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawPrism(cv, cx, cy, w, d, z0, z1, colors, opts = {}) {
    const a = cv.rect(cx, cy, w, d, z0), b = cv.rect(cx, cy, w, d, z1);
    for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        if ((b[j].x - b[i].x) * (a[i].y - b[i].y) >= (b[j].y - b[i].y) * (a[i].x - b[i].x)) continue;
        cv.path([a[i], a[j], b[j], b[i]], colors[b[i].y < b[j].y ? 1 : 2]);
        if (opts.braced) {
            cv.path([a[i], b[j]], null, cv.ink, false);
            cv.path([a[j], b[i]], null, cv.ink, false);
        }
    }
    cv.path(b, opts.roofFill || colors[0], opts.roofStroke || null);
    return b;
}

export function collectBridgeNeighbors(target, map, { verifiedBridges = null, metricOf = null, limit = 12 } = {}) {
    if (!target?.links?.length || !map) return [];
    const byCard = new Map();
    const visit = (k, a) => {
        if (!a || a === target || a.draft) return;
        if (a.district === target.district && a.court === target.court) return;
        if (metricOf?.(a)?.hidden) return;
        let entry = byCard.get(a);
        if (!entry) {
            const bid = target.noteKey && a.noteKey ? canonicalBridgeId(target.noteKey, a.noteKey) : "";
            entry = { card: a, linkKeys: new Set(), verified: !!(bid && verifiedBridges?.has(bid)), crossDistrict: a.district !== target.district };
            byCard.set(a, entry);
        }
        entry.linkKeys.add(k);
    };
    if (map.linkIndex) {
        const megaLimit = Math.max(35, Math.round((map.cards?.length || 0) * 0.025));
        for (const k of target.links) {
            const bucket = map.linkIndex.get(k);
            if (!bucket || bucket.length > megaLimit) continue;
            for (const a of bucket) visit(k, a);
        }
    } else if (map.cards) {
        for (const a of map.cards) {
            for (const k of target.links) if (a.links?.includes(k)) visit(k, a);
        }
    }
    const items = [...byCard.values()].map(entry => ({
        ...entry,
        sharedLinks: [...entry.linkKeys].map(k => map.linkNames?.get(k) || k),
    }));
    items.sort((a, b) =>
        (Number(b.verified) - Number(a.verified))
        || (Number(b.crossDistrict) - Number(a.crossDistrict))
        || ((b.card.record?.s || 0) - (a.card.record?.s || 0))
        || String(a.card.uid).localeCompare(String(b.card.uid)));
    return limit > 0 ? items.slice(0, limit) : items;
}

export function drawGrid(cv) {
    const { w, h } = cv.map, ctx = cv.ctx, step = w / 20, m = 18 * step;
    ctx.save();
    ctx.globalAlpha = cv.cyber ? (cv.alphaMode ? 0.3 : 0.62) : (cv.alphaMode ? 0.25 : 0.45);
    ctx.strokeStyle = cv.gridColor;
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    for (let i = -18; i <= 18; i++) {
        const u = i * step;
        const a = cv.project(u, -m), b = cv.project(u, m);
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
        const c = cv.project(-m, u), d = cv.project(m, u);
        ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y);
    }
    ctx.stroke();
    ctx.globalAlpha = cv.alphaMode ? 0.45 : 0.9;
    ctx.lineWidth = 0.9;
    cv.path(cv.rect(0, 0, w, h, 0), null, (cv.cyber ? cv.accent : cv.edge) + "66");
    ctx.restore();
}

export function drawFloor(cv) {
    const { w, h, districts, empty } = cv.map, ctx = cv.ctx, xrayActive = cv.xray || cv._legendXray;
    ctx.save();
    for (const d of districts) {
        const x = d.x + d.w / 2, y = d.y + d.h / 2, gap = Math.min(3.5, d.w / 8, d.h / 8);
        const dLive = (d.active || 0) + (d.helpedHits || 0) + (d.tutored || 0) > 0;
        const filterHas = cv.filteredDistricts ? cv.filteredDistricts.has(d) : (!cv.filter || d.cards.some(c => cv.filter.has(c)));
        const baseAlpha = !filterHas ? 0.14
            : cv.boundaryMode && d.boundaryZone === "neutral" ? 0.28
            : xrayActive ? (cv.alphaMode && !dLive ? 0.14 : 0.24)
            : cv.alphaMode ? (dLive ? 0.62 : 0.24) : 0.78;
        ctx.globalAlpha = baseAlpha;
        const topRect = cv.rect(x, y, d.w - gap, d.h - gap, 0);
        cv.path(cv.rect(x, y, d.w - gap, d.h - gap, -3), cv.edge);
        cv.path(topRect, cv.base);
        for (const r of d.courts) {
            const g = Math.min(3.4, r.w / 6, r.h / 6);
            const alphaHits = cv.timeState?.courtAlpha ? (cv.timeState.courtAlpha.get(r) || 0) : r.alphaHits;
            const fill = alphaHits > 0 ? cv.cbd : r.active > 0 ? cv.litSlab : cv.slab;
            const hotCourt = r === cv.focusedCourt || r === cv.hoveredCourt;
            const stroke = hotCourt ? cv.accent : alphaHits > 0 ? (cv.alphaMode ? cv.accent + "88" : cv.accent + "55") : null;
            if (cv.alphaMode && filterHas) {
                ctx.globalAlpha = alphaHits > 0 ? 0.95 : r.active > 0 ? 0.78 : 0.18;
            }
            const rectPts = cv.rect(r.x + r.w / 2, r.y + r.h / 2, r.w - g, r.h - g, 0);
            if (hotCourt) {
                ctx.save();
                ctx.lineWidth = r === cv.focusedCourt ? 1.6 : 1.1;
                cv.path(rectPts, fill, stroke);
                ctx.restore();
            } else cv.path(rectPts, fill, stroke);
        }
        ctx.globalAlpha = !filterHas ? 0.22 : cv.boundaryMode && d.boundaryZone === "neutral" ? 0.42 : xrayActive ? 0.72 : (cv.alphaMode && !dLive ? 0.35 : 1);
        cv.path(topRect, null, cv.edge);
        if (cv.boundaryMode && filterHas) {
            if (d.boundaryZone === "cliff" || d.boundaryZone === "novice_cliff") {
                ctx.save(); ctx.setLineDash([4, 3]); ctx.lineWidth = d.boundaryZone === "novice_cliff" ? 1.9 : 1.6;
                cv.path(topRect, cv.cliffFill, cv.cliffStroke);
                if (d.boundaryZone === "novice_cliff" && d.w > 10 && d.h > 10) {
                    ctx.lineWidth = 1.1;
                    cv.path(cv.rect(x, y, d.w - gap - 5, d.h - gap - 5, 0), null, cv.cliffStroke);
                }
                ctx.restore();
            } else if (d.boundaryZone === "watchtower" || d.boundaryZone === "sovereign") {
                ctx.save(); ctx.lineWidth = d.boundaryZone === "watchtower" || d.sovereignPolicy === "redline" ? 1.6 : 1.1;
                cv.path(topRect, null, cv.accent + (d.sovereignPolicy === "redline" ? "cc" : d.boundaryZone === "watchtower" ? "aa" : "55")); ctx.restore();
            }
        }
    }
    ctx.restore();
    cv.emptyHits = [];
    if (!empty.length) return;
    ctx.save();
    const n = empty.length, side = Math.min(w / Math.max(1, n), 24);
    for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * side, y = -h / 2 - side * 0.8, sz = side * 0.8;
        const lit = cv.spotlights?.has(String(empty[i] || "").toLowerCase());
        const hot = cv.hoveredEmpty?.name === empty[i];
        ctx.setLineDash(lit ? [] : [3, 3]); ctx.lineWidth = lit ? 1.5 : 1;
        cv.path(cv.rect(x, y, sz, sz, 0), (hot || lit) ? cv.cbd : cv.base, (hot || lit) ? cv.hot[0] : cv.accent);
        const p = cv.project(x, y, 0);
        cv.emptyHits.push({ name: empty[i], x: p.x, y: p.y, r: Math.max(10, sz * p.k * 0.68), lit });
    }
    ctx.restore();
}

export function drawFoundations(cv, time) {
    const showShallow = cv.xray || cv._legendXray || cv.shallowHighlight || cv._legendShallow || cv.selected?.topology?.shallowTower || cv.hovered?.topology?.shallowTower;
    if (!cv.map.tutoredCount && !cv.pulses.length && !showShallow) return;
    const ctx = cv.ctx;
    const list = (!cv.map.tutoredCount && !cv.pulses.length && !cv.xray && !cv._legendXray && !cv.shallowHighlight && !cv._legendShallow)
        ? (cv.selected && cv.hovered && cv.selected !== cv.hovered ? [cv.selected, cv.hovered] : [cv.selected || cv.hovered])
        : cv.order;
    for (const c of list) {
        if (!c) continue;
        const m = cv.metricOf ? cv.metricOf(c) : c;
        if (m.hidden) continue;
        const inLegend = !cv.legendHighlight || cv.legendHighlight.has(c);
        const shallow = !(c.depth > 0) && c.topology?.shallowTower > 0 && (cv.xray || cv.shallowHighlight || cv._legendShallow || c === cv.selected || c === cv.hovered);
        if (shallow) {
            const topCenter = cv.project(c.x, c.y, 0), botCenter = cv.project(c.x, c.y, -12);
            const r = c.size * topCenter.k * 0.55;
            if (topCenter.x < -r || topCenter.x > cv.width + r || botCenter.y < -r || topCenter.y > cv.height + r) continue;
            const top = cv.rect(c.x, c.y, c.size * 0.86, c.size * 0.86, 0);
            const bot = cv.rect(c.x, c.y, c.size * 0.68, c.size * 0.68, -12);
            const stroke = c.topology.shallowTower >= 2 ? cv.accent + "88" : cv.edge + "88";
            ctx.save();
            if (!inLegend) ctx.globalAlpha = 0.14;
            ctx.setLineDash([2.5, 2.5]);
            ctx.lineWidth = 1;
            cv.path(bot, null, stroke);
            for (let i = 0; i < 4; i++) cv.path([top[i], bot[i]], null, stroke, false);
            ctx.restore();
            continue;
        }
        if (!(c.depth > 0)) continue;
        const d = cv.foundationDepthAt(c, time);
        if (!(d > 0)) continue;
        const topCenter = cv.project(c.x, c.y, 0), botCenter = cv.project(c.x, c.y, -d);
        const r = c.size * topCenter.k * 0.55;
        if (topCenter.x < -r || topCenter.x > cv.width + r || botCenter.y < -r || topCenter.y > cv.height + r) continue;
        const inFilter = !cv.filter || cv.filter.has(c);
        const muted = (c !== cv.selected || (c === cv.activeWalk && !inFilter)) && c !== cv.hovered && (!inFilter || !inLegend);
        const top = cv.rect(c.x, c.y, c.size * 0.86, c.size * 0.86, 0);
        const bot = cv.rect(c.x, c.y, c.size * 0.68, c.size * 0.68, -d);
        ctx.save();
        ctx.globalAlpha = muted ? 0.14 : (cv._legendXray && inLegend) ? 0.95 : cv.xray ? 0.92 : cv.alphaMode ? 0.9 : 0.85;
        cv.path(bot, cv.root[2], cv.accent + "66");
        for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            if ((top[j].x - top[i].x) * (bot[i].y - top[i].y) >= (top[j].y - top[i].y) * (bot[i].x - top[i].x)) continue;
            cv.path([top[i], top[j], bot[j], bot[i]], cv.root[top[i].y < top[j].y ? 1 : 2]);
        }
        for (let z = 10; z < d - 1; z += 10) {
            const wRib = c.size * (0.86 - 0.18 * (z / d));
            cv.path(cv.rect(c.x, c.y, wRib, wRib, -z), null, cv.accent + "55");
        }
        ctx.restore();
    }
}

export function drawGhostPreview(cv, time) {
    const gp = cv.ghostPreview;
    if (!gp) return false;
    const now = time || 0;
    if (gp._start == null) gp._start = now;
    const settled = reducedMotion() || now - gp._start >= 1400;
    const ctx = cv.ctx, pulse = settled ? 0.78 : 0.55 + 0.35 * Math.sin(now * 0.005);
    const a = cv.rect(gp.x, gp.y, gp.size, gp.size, 0), b = cv.rect(gp.x, gp.y, gp.size, gp.size, gp.height || 11);
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.setLineDash([3, 2]);
    ctx.lineWidth = 1.4;
    cv.path(a, cv.accent + "28", cv.hot[0]);
    for (let i = 0; i < 4; i++) cv.path([a[i], b[i]], null, cv.hot[0], false);
    cv.path(b, cv.accent + "18", cv.hot[0]);
    ctx.restore();
    return !settled;
}

export function drawPillar(cv, c, time) {
    const m = cv.metricOf ? cv.metricOf(c) : c;
    if (m.hidden) return;
    const { x, y, size } = c, height = m.height, ctx = cv.ctx;
    const inFilter = !cv.filter || cv.filter.has(c), inLegend = !cv.legendHighlight || cv.legendHighlight.has(c);
    const bridgeHot = c === cv.bridgeFocus;
    const multiSel = Boolean(cv.multiSelectedSet?.has(c));
    const selected = multiSel || (c === cv.selected && (inFilter || c !== cv.activeWalk)) || (c === cv.activeWalk && inFilter);
    const hovered = c === cv.hovered;
    const muted = !selected && !hovered && !bridgeHot && (!inFilter || !inLegend);
    const h = c.draft ? height : cv.pillarHeightAt(c, time);
    const top = cv.project(x, y, h), bottom = cv.project(x, y);
    const r = size * top.k * 0.52;
    if (top.x < -r || top.x > cv.width + r || top.y > cv.height + r || bottom.y < -r) return;
    if (inFilter) cv.hits.push({ c, top, bottom, r });

    if (c.draft) {
        const a = cv.rect(x, y, size, size, 0), b = cv.rect(x, y, size, size, h);
        const stroke = (selected || hovered) ? cv.hot[0] : cv.accent;
        ctx.save();
        if (muted) ctx.globalAlpha = 0.2;
        ctx.setLineDash([3, 3]);
        cv.path(a, cv.accent + "1c", stroke);
        for (let i = 0; i < 4; i++) cv.path([a[i], b[i]], null, stroke, false);
        cv.path(b, null, stroke);
        cv.path([b[0], b[2]], null, stroke + "66", false);
        ctx.restore();
        if (c.alphaBoost) drawStarMark(ctx, top.x, top.y - 6, Math.max(3.8, Math.min(5.5, r * 0.42)), cv.hot[0]);
        return;
    }

    const active = height > PILLAR_BASE_HEIGHT, ready = c.category === "outline_ready";
    const hollow = c.category === "fleeting_pseudo" || c.category === "empty_shell";
    const isDormant = height === PILLAR_BASE_HEIGHT && !m.helped && !c.tutorCount && !selected && !hovered;
    const shortGlass = active && !m.burned && m.shortTerm && !selected && !hovered && !bridgeHot;
    const healthPal = !cv.healthMode ? null
        : (c.category === "active_fsrs" || ready) ? (cv.healthGood || cv.blue)
        : (c.category === "overgrown_or_dupid" || c.category === "elliptical_stem") ? (cv.healthWarn || cv.rock)
        : c.category === "anki_legacy" ? cv.legacy : (cv.healthBad || cv.rock);
    const colors = m.burned ? cv.monument : (selected || hovered || bridgeHot) ? cv.hot
        : healthPal ? healthPal
        : shortGlass ? (cv.glass || cv.blue)
        : active ? cv.blue
        : ready ? cv.fresh : c.category === "anki_legacy" ? cv.legacy : cv.rock;

    ctx.save();
    if (muted) ctx.globalAlpha = 0.13;
    else if (cv.alphaMode && isDormant) ctx.globalAlpha = 0.11;
    else if (shortGlass) ctx.globalAlpha = 0.8;

    if (c.topology?.isHub && inFilter) {
        ctx.strokeStyle = cv.accent + "66";
        ctx.lineWidth = 0.9;
        for (const mult of [1.28, 1.46]) cv.path(cv.rect(x, y, size * mult, size * mult, 0.1), null, cv.accent + "55");
    }
    if (c === cv.activeWalk && inFilter) {
        ctx.strokeStyle = cv.accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(bottom.x, bottom.y, Math.max(8, r * 1.45), Math.max(4, r * 0.78), 0, 0, 7); ctx.stroke();
    }
    if (bridgeHot) {
        ctx.strokeStyle = cv.hot[0];
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(bottom.x, bottom.y, Math.max(8, r * 1.52), Math.max(4, r * 0.82), 0, 0, 7); ctx.stroke();
    }
    if (multiSel) {
        ctx.strokeStyle = cv.hot[0];
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(bottom.x, bottom.y, Math.max(9, r * 1.62), Math.max(4.8, r * 0.88), 0, 0, 7); ctx.stroke();
        ctx.strokeStyle = cv.accent;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(bottom.x, bottom.y, Math.max(6.5, r * 1.28), Math.max(3.5, r * 0.68), 0, 0, 7); ctx.stroke();
    }
    if (m.helped > 0) {
        ctx.strokeStyle = cv.hot[0] + "99";
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(bottom.x, bottom.y, Math.max(7, r * 1.48), Math.max(3.8, r * 0.8), 0, 0, 7); ctx.stroke();
    }
    if (c.depth > 0) cv.path(cv.rect(x, y, size * 1.16, size * 1.16, 0.4), cv.root[2], cv.accent + "88");
    if ((active || m.braced || m.burned) && !(cv.alphaMode && isDormant)) {
        cv.path(cv.rect(x + size / 6, y + size / 8, size * 1.25, size * 1.18, 0), cv.shadow);
    }
    if (m.braced || c.category === "overgrown_or_dupid") drawPrism(cv, x, y, size * 1.24, size * 1.24, 0, 2.4, cv.rock, { roofStroke: cv.ink + "66" });

    const roofStroke = selected || hovered || hollow || (ready && r > 6) || m.stage >= 2
        ? (m.stage >= 3 ? cv.hot[0] : colors[2]) : shortGlass ? cv.accent + "aa" : (active && !m.burned && !cv.healthMode) ? cv.hot[0] + "88" : null;
    const tag = String(c.it?.typeTag || "").toLowerCase();
    let roofQuad;
    if (!hollow && tag === "#ct/contrast" && (active || r > 4.5)) {
        const dirs = cv.sa >= 0 ? [-1, 1] : [1, -1];
        for (const dir of dirs) {
            roofQuad = drawPrism(cv, x + dir * size * 0.24, y, size * 0.42, size * 0.86, 0, h, colors, { braced: m.braced, roofStroke });
        }
        roofQuad = cv.rect(x, y, size, size, h);
    } else if (!hollow && tag === "#ct/correction" && h > 8) {
        const splitZ = h * 0.52;
        drawPrism(cv, x, y, size, size, 0, splitZ, colors, { braced: m.braced, roofStroke: cv.ink + "55" });
        roofQuad = drawPrism(cv, x, y, size * 0.78, size * 0.78, splitZ, h, colors, { braced: m.braced, roofStroke });
    } else {
        roofQuad = drawPrism(cv, x, y, size, size, 0, h, colors, {
            braced: m.braced,
            roofFill: hollow ? cv.slab : colors[0],
            roofStroke,
        });
    }
    if (shortGlass && h > 9) {
        for (let z = 8; z < h - 2; z += 8) cv.path(cv.rect(x, y, size, size, z), null, cv.accent + "44");
    }

    if (!hollow && tag === "#ct/check" && active) {
        drawPrism(cv, x, y, size * 1.12, size * 1.12, h, h + 2.0, colors, { roofStroke: cv.hot[0] });
        drawPrism(cv, x, y, size * 0.34, size * 0.34, h + 2.0, h + 4.4, cv.hot, { roofStroke: cv.accent });
    }
    if (m.burned || m.stage >= 3) {
        const lift = !hollow && tag === "#ct/check" && active ? 4.4 : 0;
        const cap = cv.rect(x, y, size * 0.62, size * 0.62, h + lift + (m.burned ? 2.6 : 1.6));
        cv.path(cap, m.burned ? cv.monument[0] : cv.hot[0], cv.accent);
    }
    if (m.helped > 0) drawStarMark(ctx, top.x, top.y - 7, clamp(r * 0.45, 4.5, 6.5), cv.hot[0]);

    const predObj = c === cv.activeWalk && inFilter && cv.predictions?.[cv.hint];
    const pred = typeof predObj === "number" ? predObj : predObj?.h;
    if ((height - h > 0.5 && h === m.solid) || pred) {
        const z = pred || height, decay = !pred && m.recall < 0.85;
        const wColor = pred ? cv.accent : decay ? (cv.weatherWarn || cv.cliffStroke || cv.edge) : m.recall >= 0.7 ? cv.hot[0] : cv.edge;
        const roof = cv.rect(x, y, size, size, z);
        ctx.save();
        ctx.lineWidth = pred || decay ? 1.35 : 0.9;
        ctx.setLineDash([2, 2]);
        cv.path(roof, null, wColor);
        roof.forEach((p, i) => cv.path([p, roofQuad[i]], null, wColor, false));
        ctx.restore();
    }
    ctx.restore();
}
