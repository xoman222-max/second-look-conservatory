// render-scene.js — paints a whole panel: moonlit glasshouse backdrop,
// shelves, floor, then the props, then found-rings / hint / reticle.
// Decor is seeded from the scene alone, so both panels share it exactly;
// only the props differ (see props.js mutatedProps / leftProps).

import { makeRng, shade, withAlpha } from "./rng.js";
import { drawProp } from "./draw-props.js";
import { PANEL_W, PANEL_H, SHELVES, FLOOR_Y } from "./props.js";

function windowPath(ctx, shape, x, y, w, h) {
  ctx.beginPath();
  if (shape === "round") {
    ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) / 2, 0, Math.PI * 2);
  } else if (shape === "tall") {
    ctx.roundRect(x, y, w, h, [w / 2, w / 2, 8, 8]);
  } else if (shape === "bay") {
    ctx.moveTo(x + w * 0.18, y + h); ctx.lineTo(x + w * 0.18, y + h * 0.3);
    ctx.quadraticCurveTo(x + w / 2, y - h * 0.12, x + w * 0.82, y + h * 0.3);
    ctx.lineTo(x + w * 0.82, y + h); ctx.closePath();
  } else { // arch
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    ctx.lineTo(x + w, y + h); ctx.closePath();
  }
}

function paintWindow(ctx, scene, rng, x, y, w, h) {
  const pal = scene.palette;
  windowPath(ctx, scene.windows, x, y, w, h);
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, pal.sky1); g.addColorStop(1, pal.sky2);
  ctx.fillStyle = g; ctx.fill();
  ctx.save();
  windowPath(ctx, scene.windows, x, y, w, h); ctx.clip();
  // stars
  for (let i = 0; i < 26; i++) {
    const sx = x + rng.next() * w, sy = y + rng.next() * h * 0.75;
    ctx.globalAlpha = rng.range(0.35, 1);
    ctx.fillStyle = "#fff6d8";
    ctx.beginPath(); ctx.arc(sx, sy, rng.range(0.8, 2.1), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // distant hills + pine silhouettes
  ctx.fillStyle = "rgba(16,34,40,0.55)";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  for (let i = 0; i <= 4; i++)
    ctx.quadraticCurveTo(x + (w / 4) * i + w / 8, y + h * rng.range(0.62, 0.82),
                         x + (w / 4) * (i + 1), y + h * 0.86);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(10,26,30,0.8)";
  for (let i = 0; i < 5; i++) {
    const tx = x + rng.range(0.06, 0.94) * w, th = rng.range(26, 48);
    ctx.beginPath();
    ctx.moveTo(tx, y + h - th); ctx.lineTo(tx - th * 0.24, y + h);
    ctx.lineTo(tx + th * 0.24, y + h); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // frame + mullions
  windowPath(ctx, scene.windows, x, y, w, h);
  ctx.lineWidth = 7; ctx.strokeStyle = pal.trim; ctx.stroke();
  ctx.lineWidth = 3.4; ctx.strokeStyle = withAlpha(pal.trim, 0.85);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4);
  ctx.moveTo(x + 5, y + h * 0.48); ctx.lineTo(x + w - 5, y + h * 0.48);
  ctx.stroke();
}

function paintBackdrop(ctx, scene) {
  const pal = scene.palette;
  const rng = makeRng(scene.seed + "-decor");
  // wall
  const wall = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  wall.addColorStop(0, pal.wall); wall.addColorStop(1, pal.wall2);
  ctx.fillStyle = wall; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  // damask dots on the wall
  ctx.fillStyle = "rgba(255,244,214,0.07)";
  for (let yy = 18; yy < 400; yy += 34)
    for (let xx = 16 + ((yy / 34) % 2) * 17; xx < PANEL_W; xx += 34) {
      ctx.beginPath(); ctx.arc(xx, yy, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  // three windows + one moon shared across the middle window
  const wins = [[36, 26, 158, 196], [221, 14, 158, 208], [406, 26, 158, 196]];
  for (const [x, y, w, h] of wins) paintWindow(ctx, scene, rng, x, y, w, h);
  const moonG = ctx.createRadialGradient(330, 66, 4, 330, 66, 62);
  moonG.addColorStop(0, "rgba(255,243,196,0.95)"); moonG.addColorStop(0.35, "rgba(255,243,196,0.35)");
  moonG.addColorStop(1, "rgba(255,243,196,0)");
  ctx.fillStyle = moonG;
  ctx.beginPath(); ctx.arc(330, 66, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fdf3c9";
  ctx.beginPath(); ctx.arc(330, 66, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(214,196,140,0.7)";
  for (const [cx, cy, r] of [[320, 58, 5], [340, 76, 4], [334, 52, 3]]) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  }
  // top beam the hanging props dangle from
  ctx.fillStyle = "#3d2b1a"; ctx.fillRect(0, 0, PANEL_W, 16);
  ctx.fillStyle = "rgba(255,224,138,0.35)"; ctx.fillRect(0, 14, PANEL_W, 2.4);
  // string lights swooping between the windows
  for (const [x0, x1, sag] of [[10, 300, 44], [300, 590, 44]]) {
    ctx.strokeStyle = "rgba(24,18,10,0.75)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, 18);
    ctx.quadraticCurveTo((x0 + x1) / 2, 18 + sag * 2, x1, 18); ctx.stroke();
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      const bx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const by = (1 - t) * (1 - t) * 18 + 2 * (1 - t) * t * (18 + sag * 2) + t * t * 18;
      const bulb = ["#ffd166", "#ef6f8f", "#7fe3b1", "#8fd0f2"][i % 4];
      const bg = ctx.createRadialGradient(bx, by + 7, 1, bx, by + 7, 17);
      bg.addColorStop(0, withAlpha(bulb, 0.85)); bg.addColorStop(1, withAlpha(bulb, 0));
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(bx, by + 7, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = bulb;
      ctx.beginPath(); ctx.arc(bx, by + 7, 4.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // framed botanical prints in the gaps
  for (const [fx, fy] of [[196, 118], [382, 118], [196, 268], [382, 268]]) {
    ctx.fillStyle = "#2c2013"; ctx.fillRect(fx - 21, fy - 27, 42, 54);
    ctx.fillStyle = "#e9dcbc"; ctx.fillRect(fx - 16, fy - 22, 32, 44);
    ctx.strokeStyle = "#4f7d4a"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(fx, fy + 16);
    ctx.quadraticCurveTo(fx + 3, fy, fx, fy - 14); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const ly = fy + 10 - i * 8, side = i % 2 ? 1 : -1;
      ctx.fillStyle = i % 2 ? "#67a86b" : pal.accent;
      ctx.beginPath();
      ctx.ellipse(fx + side * 7, ly, 7.5, 3.6, side * -0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // climbing vines down both edges
  for (const edgeX of [12, PANEL_W - 12]) {
    const vrng = makeRng(scene.seed + "-vine" + edgeX);
    ctx.strokeStyle = "rgba(46,94,52,0.9)"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(edgeX, 0);
    for (let yy = 0; yy <= 360; yy += 45)
      ctx.quadraticCurveTo(edgeX + vrng.range(-13, 13), yy + 22, edgeX + vrng.range(-7, 7), yy + 45);
    ctx.stroke();
    for (let i = 0; i < 15; i++) {
      const ly = 18 + i * 25, lx = edgeX + vrng.range(-11, 11);
      ctx.fillStyle = i % 3 ? "#4f9d5d" : "#7fb069";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 10, 5, vrng.range(0, 3), 0, Math.PI * 2); ctx.fill();
    }
  }
  // floor: planks + a patterned rug
  ctx.fillStyle = pal.floor; ctx.fillRect(0, FLOOR_Y - 6, PANEL_W, PANEL_H - FLOOR_Y + 6);
  ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 2;
  for (let xx = 0; xx <= PANEL_W; xx += 60) {
    ctx.beginPath(); ctx.moveTo(xx, FLOOR_Y - 6); ctx.lineTo(xx - 14, PANEL_H); ctx.stroke();
  }
  ctx.fillStyle = withAlpha(pal.accent, 0.5);
  ctx.beginPath(); ctx.ellipse(300, 444, 238, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = withAlpha(pal.trim, 0.85); ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(300, 444, 212, 11, 0, 0, Math.PI * 2); ctx.stroke();
  // shelves with brackets and a warm under-glow
  for (const shelf of SHELVES) {
    const glow = ctx.createLinearGradient(0, shelf.y, 0, shelf.y + 30);
    glow.addColorStop(0, "rgba(255,214,120,0.20)"); glow.addColorStop(1, "rgba(255,214,120,0)");
    ctx.fillStyle = glow; ctx.fillRect(shelf.x0, shelf.y + 8, shelf.x1 - shelf.x0, 30);
    ctx.fillStyle = "#4a3421";
    ctx.fillRect(shelf.x0 - 8, shelf.y, shelf.x1 - shelf.x0 + 16, 11);
    ctx.fillStyle = "#6b4a2c";
    ctx.fillRect(shelf.x0 - 8, shelf.y, shelf.x1 - shelf.x0 + 16, 4);
    ctx.fillStyle = "rgba(255,224,138,0.5)";
    ctx.fillRect(shelf.x0 - 8, shelf.y + 9.4, shelf.x1 - shelf.x0 + 16, 1.8);
    for (const bx of [shelf.x0 + 26, 300, shelf.x1 - 26]) {
      ctx.fillStyle = "#33241a";
      ctx.beginPath();
      ctx.moveTo(bx - 9, shelf.y + 11); ctx.lineTo(bx + 9, shelf.y + 11);
      ctx.lineTo(bx, shelf.y + 30); ctx.closePath(); ctx.fill();
    }
  }
  // soft vignette to seat the scene
  const vig = ctx.createRadialGradient(300, 215, 240, 300, 225, 470);
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(4,10,8,0.42)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function paintPanel(ctx, built, props) {
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  paintBackdrop(ctx, built.scene);
  const ordered = props.slice().sort((a, b) => a.y - b.y);
  for (const p of ordered) drawProp(ctx, p);
}

// Found markers: a bold double ring + tick, drawn identically on both
// panels so a screenshot reads at a glance even shrunk to 320px.
export function paintFoundRings(ctx, diffs, foundIds, pulse) {
  for (const d of diffs) {
    if (!foundIds.has(d.id)) continue;
    const r = d.r + 7 + Math.sin(pulse * 4 + d.id) * 1.6;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.lineWidth = 7; ctx.strokeStyle = "rgba(10,24,16,0.85)"; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.lineWidth = 4.4; ctx.strokeStyle = "#7fe3b1"; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, r - 5.5, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(255,246,216,0.95)"; ctx.stroke();
    // tick badge at the ring's shoulder
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2);
    ctx.fillStyle = "#1e7d4f"; ctx.fill();
    ctx.lineWidth = 2.6; ctx.strokeStyle = "#fff6d8"; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 5, by); ctx.lineTo(bx - 1.4, by + 4); ctx.lineTo(bx + 5.4, by - 4.4);
    ctx.lineWidth = 3; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round"; ctx.stroke();
  }
}

// A hint is a generous dashed golden circle around one unfound difference.
export function paintHintRing(ctx, diff, pulse) {
  if (!diff) return;
  const r = diff.r + 30 + Math.sin(pulse * 5) * 5;
  ctx.save();
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -pulse * 26;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.lineWidth = 8; ctx.strokeStyle = "rgba(58,39,3,0.8)"; ctx.stroke();
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.lineWidth = 4.6; ctx.strokeStyle = "#ffd166"; ctx.stroke();
  ctx.restore();
}

// Keyboard reticle: corner brackets + centre dot.
export function paintReticle(ctx, pos, pulse) {
  if (!pos) return;
  const r = 30 + Math.sin(pulse * 6) * 2.4, arm = 15;
  ctx.lineWidth = 4.6; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round";
  ctx.shadowColor = "rgba(0,0,0,0.7)"; ctx.shadowBlur = 5;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    ctx.beginPath();
    ctx.moveTo(pos.x + sx * r, pos.y + sy * r - sy * arm);
    ctx.lineTo(pos.x + sx * r, pos.y + sy * r);
    ctx.lineTo(pos.x + sx * r - sx * arm, pos.y + sy * r);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.arc(pos.x, pos.y, 4, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd166"; ctx.fill();
}

// A brief red X where a wrong guess landed.
export function paintMissMark(ctx, miss, now) {
  if (!miss) return;
  const age = now - miss.at;
  if (age > 0.65) return;
  const a = 1 - age / 0.65, r = 17;
  ctx.save(); ctx.globalAlpha = a;
  ctx.lineWidth = 6; ctx.strokeStyle = "#ef476f"; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(miss.x - r, miss.y - r); ctx.lineTo(miss.x + r, miss.y + r);
  ctx.moveTo(miss.x + r, miss.y - r); ctx.lineTo(miss.x - r, miss.y + r);
  ctx.stroke(); ctx.restore();
}

export { shade };
