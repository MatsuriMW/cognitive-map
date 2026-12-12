import { clamp } from "./fsrs.js";
import { PILLAR_BASE_HEIGHT } from "./pool-audit.js";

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

export function drawFoundations(cv, time) {
    if (!cv.map.tutoredCount && !cv.pulses.length) return;
    const ctx = cv.ctx;
    for (const c of cv.order) {
        if (!(c.depth > 0)) continue;
        const d = cv.foundationDepthAt(c, time);
        if (!(d > 0)) continue;
        const topCenter = cv.project(c.x, c.y, 0), botCenter = cv.project(c.x, c.y, -d);
        const r = c.size * topCenter.k * 0.55;
        if (topCenter.x < -r || topCenter.x > cv.width + r || botCenter.y < -r || topCenter.y > cv.height + r) continue;
        const inFilter = !cv.filter || cv.filter.has(c);
        const muted = (c !== cv.selected || (c === cv.activeWalk && !inFilter)) && c !== cv.hovered && !inFilter;
        const top = cv.rect(c.x, c.y, c.size * 0.86, c.size * 0.86, 0);
        const bot = cv.rect(c.x, c.y, c.size * 0.68, c.size * 0.68, -d);
        ctx.save();
        ctx.globalAlpha = muted ? 0.14 : cv.xray ? 0.92 : cv.alphaMode ? 0.9 : 0.85;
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

export function drawPillar(cv, c, time) {
    const { x, y, size, height } = c, ctx = cv.ctx;
    const inFilter = !cv.filter || cv.filter.has(c);
    const selected = (c === cv.selected && (inFilter || c !== cv.activeWalk)) || (c === cv.activeWalk && inFilter);
    const hovered = c === cv.hovered;
    const muted = !selected && !hovered && !inFilter;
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
    const isDormant = height === PILLAR_BASE_HEIGHT && !c.helped && !c.tutorCount && !selected && !hovered;
    const shortGlass = active && !c.burned && c.shortTerm && !selected && !hovered;
    const colors = c.burned ? cv.monument : (selected || hovered) ? cv.hot
        : shortGlass ? (cv.glass || cv.blue)
        : active ? cv.blue
        : ready ? cv.fresh : c.category === "anki_legacy" ? cv.legacy : cv.rock;

    ctx.save();
    if (muted) ctx.globalAlpha = 0.13;
    else if (cv.alphaMode && isDormant) ctx.globalAlpha = 0.11;
    else if (shortGlass) ctx.globalAlpha = 0.8;

    if (c === cv.activeWalk && inFilter) {
        ctx.strokeStyle = cv.accent;
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(bottom.x, bottom.y, Math.max(8, r * 1.45), Math.max(4, r * 0.78), 0, 0, 7); ctx.stroke();
    }
    if (c.helped > 0) {
        ctx.strokeStyle = cv.hot[0] + "99";
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.ellipse(bottom.x, bottom.y, Math.max(7, r * 1.48), Math.max(3.8, r * 0.8), 0, 0, 7); ctx.stroke();
    }
    if (c.depth > 0) cv.path(cv.rect(x, y, size * 1.16, size * 1.16, 0.4), cv.root[2], cv.accent + "88");
    if ((active || c.braced || c.burned) && !(cv.alphaMode && isDormant)) {
        cv.path(cv.rect(x + size / 6, y + size / 8, size * 1.25, size * 1.18, 0), cv.shadow);
    }
    if (c.braced || c.category === "overgrown_or_dupid") drawPrism(cv, x, y, size * 1.24, size * 1.24, 0, 2.4, cv.rock, { roofStroke: cv.ink + "66" });

    const roofStroke = selected || hovered || hollow || (ready && r > 6) || c.stage >= 2
        ? (c.stage >= 3 ? cv.hot[0] : colors[2]) : shortGlass ? cv.accent + "aa" : null;
    const tag = String(c.it?.typeTag || "").toLowerCase();
    let roofQuad;
    if (!hollow && tag === "#ct/contrast" && (active || r > 4.5)) {
        const dirs = cv.sa >= 0 ? [-1, 1] : [1, -1];
        for (const dir of dirs) {
            roofQuad = drawPrism(cv, x + dir * size * 0.24, y, size * 0.42, size * 0.86, 0, h, colors, { braced: c.braced, roofStroke });
        }
        roofQuad = cv.rect(x, y, size, size, h);
    } else if (!hollow && tag === "#ct/correction" && h > 8) {
        const splitZ = h * 0.52;
        drawPrism(cv, x, y, size, size, 0, splitZ, colors, { braced: c.braced, roofStroke: cv.ink + "55" });
        roofQuad = drawPrism(cv, x, y, size * 0.78, size * 0.78, splitZ, h, colors, { braced: c.braced, roofStroke });
    } else {
        roofQuad = drawPrism(cv, x, y, size, size, 0, h, colors, {
            braced: c.braced,
            roofFill: hollow ? cv.slab : colors[0],
            roofStroke,
        });
    }
    if (shortGlass && h > 9) {
        for (let z = 8; z < h - 2; z += 8) cv.path(cv.rect(x, y, size, size, z), null, cv.accent + "44");
    }

    if (c.burned || c.stage >= 3) {
        const cap = cv.rect(x, y, size * 0.62, size * 0.62, h + (c.burned ? 2.6 : 1.6));
        cv.path(cap, c.burned ? cv.monument[0] : cv.hot[0], cv.accent);
    }
    if (c.helped > 0) drawStarMark(ctx, top.x, top.y - 7, clamp(r * 0.45, 4.5, 6.5), cv.hot[0]);

    const predObj = c === cv.activeWalk && inFilter && cv.predictions?.[cv.hint];
    const pred = typeof predObj === "number" ? predObj : predObj?.h;
    if ((height - h > 0.5 && h === c.solid) || pred) {
        const z = pred || height, golden = !pred && c.recall >= 0.7;
        const wColor = pred ? cv.accent : golden ? cv.hot[0] : cv.edge;
        const roof = cv.rect(x, y, size, size, z);
        ctx.save();
        ctx.lineWidth = pred || golden ? 1.25 : 0.9;
        ctx.setLineDash([2, 2]);
        cv.path(roof, null, wColor);
        roof.forEach((p, i) => cv.path([p, roofQuad[i]], null, wColor, false));
        ctx.restore();
    }
    ctx.restore();
}
