// draw-props.js — one small painter per object kind.
// Every painter draws centred on (0,0) inside a box of radius p.s;
// render-scene.js translates/scales/rotates before calling. Patterns
// (p.variant: 0 plain, 1 dots, 2 stripes) and labels (p.label) are
// honoured here, which is what makes those difference kinds visible.

import { makeRng, shade, withAlpha } from "./rng.js";

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, w, stroke) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = w; ctx.strokeStyle = stroke; ctx.lineCap = "round"; ctx.stroke();
}
function shadow(ctx, p) {
  ellipse(ctx, 0, p.s * 0.94, p.s * 0.78, p.s * 0.16, 0, "rgba(0,0,0,0.28)");
}
// Dots or stripes clipped to a rectangle-ish body area.
function pattern(ctx, p, x, y, w, h) {
  if (p.variant === 0) return;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.clip();
  if (p.variant === 1) {
    ctx.fillStyle = "rgba(255,248,225,0.85)";
    const step = p.s * 0.42;
    for (let yy = y + step * 0.5; yy < y + h; yy += step)
      for (let xx = x + step * 0.5; xx < x + w; xx += step) {
        ctx.beginPath(); ctx.arc(xx, yy, p.s * 0.09, 0, Math.PI * 2); ctx.fill();
      }
  } else {
    ctx.fillStyle = "rgba(255,248,225,0.75)";
    const step = p.s * 0.36;
    for (let yy = y + step * 0.4; yy < y + h; yy += step)
      ctx.fillRect(x, yy, w, p.s * 0.13);
  }
  ctx.restore();
}
function labelTag(ctx, p, x, y, w) {
  rr(ctx, x - w / 2, y - p.s * 0.24, w, p.s * 0.48, 4, "#f7ecd2");
  ctx.strokeStyle = "rgba(90,64,32,0.7)"; ctx.lineWidth = 1.4;
  ctx.strokeRect(x - w / 2, y - p.s * 0.24, w, p.s * 0.48);
  ctx.fillStyle = "#4a3421";
  ctx.font = `bold ${Math.round(p.s * 0.42)}px Georgia, serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(p.label, x, y + 1);
}
function leaves(ctx, p, n, spread, len, colour) {
  const rng = makeRng(p.seed);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i / (n - 1) - 0.5) * spread + rng.range(-0.08, 0.08);
    const L = len * rng.range(0.8, 1.12);
    const tipX = Math.cos(a) * L, tipY = Math.sin(a) * L;
    line(ctx, 0, p.s * 0.3, tipX, tipY, 2.4, shade(colour, -34));
    ellipse(ctx, tipX * 0.82, tipY * 0.82, L * 0.3, L * 0.13, a, i % 2 ? colour : shade(colour, 26));
    ellipse(ctx, tipX * 0.6, tipY * 0.6, L * 0.22, L * 0.1, a + 0.5, shade(colour, 12));
  }
}
function blooms(ctx, p, n, colour, cy) {
  const rng = makeRng(p.seed + 7);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (n === 1 ? 0 : (i / (n - 1) - 0.5) * 1.9);
    const L = p.s * rng.range(0.72, 0.95);
    const x = Math.cos(a) * L, y = cy + Math.sin(a) * L * 0.8;
    line(ctx, 0, p.s * 0.45, x, y, 2.6, "#3f6b3a");
    for (let k = 0; k < 5; k++) {
      const pa = (k / 5) * Math.PI * 2 + i;
      ellipse(ctx, x + Math.cos(pa) * p.s * 0.17, y + Math.sin(pa) * p.s * 0.17,
              p.s * 0.17, p.s * 0.11, pa, k % 2 ? colour : shade(colour, 34));
    }
    circle(ctx, x, y, p.s * 0.12, "#f7d154");
  }
}
function potBody(ctx, p, colour) {
  ctx.beginPath();
  ctx.moveTo(-p.s * 0.62, p.s * 0.18); ctx.lineTo(p.s * 0.62, p.s * 0.18);
  ctx.lineTo(p.s * 0.46, p.s * 0.95); ctx.lineTo(-p.s * 0.46, p.s * 0.95);
  ctx.closePath(); ctx.fillStyle = colour; ctx.fill();
  rr(ctx, -p.s * 0.7, p.s * 0.02, p.s * 1.4, p.s * 0.24, 4, shade(colour, -26));
  pattern(ctx, p, -p.s * 0.55, p.s * 0.3, p.s * 1.1, p.s * 0.6);
}

const PAINTERS = {
  fern(ctx, p) { shadow(ctx, p); leaves(ctx, p, 4 + p.count, 2.3, p.s * 1.05, "#4f9d5d"); potBody(ctx, p, p.color); },
  pot(ctx, p) {
    shadow(ctx, p); leaves(ctx, p, 6, 1.7, p.s * 0.8, "#67a86b"); potBody(ctx, p, p.color);
    circle(ctx, -p.s * 0.3, -p.s * 0.55, p.s * 0.13, p.color2);
    circle(ctx, p.s * 0.34, -p.s * 0.42, p.s * 0.11, p.color2);
  },
  citrus(ctx, p) {
    shadow(ctx, p); leaves(ctx, p, 8, 2.1, p.s * 0.92, "#3e7d44");
    const rng = makeRng(p.seed + 3);
    for (let i = 0; i < p.count + 2; i++) {
      const x = rng.range(-0.62, 0.62) * p.s, y = rng.range(-0.78, -0.05) * p.s;
      circle(ctx, x, y, p.s * 0.17, "#f28c2e"); circle(ctx, x - p.s * 0.05, y - p.s * 0.06, p.s * 0.06, "#ffb35c");
    }
    potBody(ctx, p, p.color);
  },
  flower(ctx, p) { shadow(ctx, p); blooms(ctx, p, p.count, p.color, -p.s * 0.05); potBody(ctx, p, p.color2); },
  orchid(ctx, p) {
    shadow(ctx, p);
    const rng = makeRng(p.seed + 5);
    line(ctx, 0, p.s * 0.3, p.s * 0.3, -p.s * 0.95, 3, "#3f6b3a");
    for (let i = 0; i < p.count; i++) {
      const t = i / Math.max(1, p.count - 1);
      const x = p.s * (0.3 * t) + (i % 2 ? p.s * 0.3 : -p.s * 0.08);
      const y = -p.s * (0.25 + t * 0.72);
      for (let k = 0; k < 3; k++)
        ellipse(ctx, x + (k - 1) * p.s * 0.2, y + Math.abs(k - 1) * p.s * 0.08,
                p.s * 0.22, p.s * 0.13, (k - 1) * 0.7, k === 1 ? shade(p.color, 30) : p.color);
      circle(ctx, x, y + p.s * 0.05, p.s * 0.09, "#8e2a5c");
      void rng;
    }
    leaves(ctx, p, 4, 1.4, p.s * 0.55, "#4f8d5d"); potBody(ctx, p, p.color2);
  },
  rose(ctx, p) { shadow(ctx, p); blooms(ctx, p, p.count, "#d63a5e", -p.s * 0.02); leaves(ctx, p, 5, 1.8, p.s * 0.6, "#3e7d44"); potBody(ctx, p, p.color); },
  vase(ctx, p) {
    shadow(ctx, p); blooms(ctx, p, 4, p.color2, -p.s * 0.3);
    ctx.beginPath();
    ctx.moveTo(-p.s * 0.26, -p.s * 0.28); ctx.quadraticCurveTo(-p.s * 0.66, p.s * 0.25, -p.s * 0.42, p.s * 0.92);
    ctx.lineTo(p.s * 0.42, p.s * 0.92); ctx.quadraticCurveTo(p.s * 0.66, p.s * 0.25, p.s * 0.26, -p.s * 0.28);
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    pattern(ctx, p, -p.s * 0.5, -p.s * 0.1, p.s, p.s * 0.95);
    rr(ctx, -p.s * 0.32, -p.s * 0.4, p.s * 0.64, p.s * 0.16, 4, shade(p.color, -30));
  },
  lantern(ctx, p) {
    line(ctx, 0, -p.s * 1.5, 0, -p.s * 0.78, 2.4, "rgba(20,16,8,0.8)");
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, p.s * 1.5);
    g.addColorStop(0, "rgba(255,214,120,0.55)"); g.addColorStop(1, "rgba(255,214,120,0)");
    circle(ctx, 0, 0, p.s * 1.5, g);
    rr(ctx, -p.s * 0.5, -p.s * 0.72, p.s, p.s * 1.44, p.s * 0.34, withAlpha(p.color, 0.92));
    rr(ctx, -p.s * 0.36, -p.s * 0.56, p.s * 0.72, p.s * 1.12, p.s * 0.26, "#ffe9b0");
    circle(ctx, 0, 0, p.s * 0.2, "#fff6d8");
    rr(ctx, -p.s * 0.58, -p.s * 0.86, p.s * 1.16, p.s * 0.2, 4, "#3a2c1c");
    rr(ctx, -p.s * 0.58, p.s * 0.66, p.s * 1.16, p.s * 0.2, 4, "#3a2c1c");
    line(ctx, -p.s * 0.5, -p.s * 0.66, -p.s * 0.5, p.s * 0.66, 3, "#3a2c1c");
    line(ctx, p.s * 0.5, -p.s * 0.66, p.s * 0.5, p.s * 0.66, 3, "#3a2c1c");
  },
  candle(ctx, p) {
    shadow(ctx, p);
    for (let i = 0; i < p.count - 1; i++) {
      const x = (i - (p.count - 2) / 2) * p.s * 0.44;
      const h = p.s * (0.75 + ((i * 37 + p.seed) % 40) / 90);
      rr(ctx, x - p.s * 0.15, p.s * 0.92 - h, p.s * 0.3, h, 4, i % 2 ? "#f3e5c8" : p.color);
      const fy = p.s * 0.92 - h - p.s * 0.2;
      const g = ctx.createRadialGradient(x, fy, 1, x, fy, p.s * 0.55);
      g.addColorStop(0, "rgba(255,190,80,0.8)"); g.addColorStop(1, "rgba(255,190,80,0)");
      circle(ctx, x, fy, p.s * 0.55, g);
      ellipse(ctx, x, fy, p.s * 0.1, p.s * 0.2, 0, "#ffb84d");
      ellipse(ctx, x, fy + p.s * 0.05, p.s * 0.05, p.s * 0.11, 0, "#fff3c4");
    }
    rr(ctx, -p.s * 0.78, p.s * 0.86, p.s * 1.56, p.s * 0.14, 4, "#8a6a34");
  },
  jar(ctx, p) {
    shadow(ctx, p);
    rr(ctx, -p.s * 0.52, -p.s * 0.62, p.s * 1.04, p.s * 1.54, p.s * 0.2, withAlpha(p.color, 0.88));
    const rng = makeRng(p.seed + 9);
    for (let i = 0; i < 9; i++)
      circle(ctx, rng.range(-0.36, 0.36) * p.s, rng.range(-0.1, 0.72) * p.s, p.s * 0.13,
             i % 2 ? p.color2 : shade(p.color, 44));
    pattern(ctx, p, -p.s * 0.52, -p.s * 0.62, p.s * 1.04, p.s * 0.5);
    rr(ctx, -p.s * 0.58, -p.s * 0.84, p.s * 1.16, p.s * 0.26, 5, "#7a5a30");
    labelTag(ctx, p, 0, p.s * 0.32, p.s * 0.78);
    rr(ctx, -p.s * 0.4, -p.s * 0.5, p.s * 0.14, p.s * 1.2, 6, "rgba(255,255,255,0.35)");
  },
  bottle(ctx, p) {
    shadow(ctx, p);
    ctx.beginPath();
    ctx.moveTo(-p.s * 0.18, -p.s * 0.95); ctx.lineTo(p.s * 0.18, -p.s * 0.95);
    ctx.lineTo(p.s * 0.2, -p.s * 0.42); ctx.quadraticCurveTo(p.s * 0.55, -p.s * 0.12, p.s * 0.52, p.s * 0.3);
    ctx.lineTo(p.s * 0.52, p.s * 0.92); ctx.lineTo(-p.s * 0.52, p.s * 0.92);
    ctx.lineTo(-p.s * 0.52, p.s * 0.3); ctx.quadraticCurveTo(-p.s * 0.55, -p.s * 0.12, -p.s * 0.2, -p.s * 0.42);
    ctx.closePath(); ctx.fillStyle = withAlpha(p.color, 0.92); ctx.fill();
    rr(ctx, -p.s * 0.16, -p.s * 1.08, p.s * 0.32, p.s * 0.22, 3, "#a87c48");
    labelTag(ctx, p, 0, p.s * 0.45, p.s * 0.72);
    rr(ctx, -p.s * 0.4, -p.s * 0.2, p.s * 0.13, p.s * 0.95, 6, "rgba(255,255,255,0.4)");
    circle(ctx, p.s * 0.22, p.s * 0.68, p.s * 0.07, "rgba(255,255,255,0.55)");
    circle(ctx, -p.s * 0.18, p.s * 0.78, p.s * 0.05, "rgba(255,255,255,0.55)");
  },
  book(ctx, p) {
    shadow(ctx, p);
    for (let i = 0; i < 3; i++) {
      const y = p.s * (0.62 - i * 0.34), w = p.s * (1.5 - i * 0.16);
      const col = [p.color, p.color2, shade(p.color, -36)][i];
      rr(ctx, -w / 2, y, w, p.s * 0.32, 4, col);
      rr(ctx, -w / 2 + 5, y + 4, w - 10, p.s * 0.32 - 8, 3, "rgba(247,236,210,0.92)");
      rr(ctx, -w / 2, y, p.s * 0.22, p.s * 0.32, 4, shade(col, -30));
    }
    pattern(ctx, p, -p.s * 0.59, -p.s * 0.06, p.s * 1.18, p.s * 0.32);
    labelTag(ctx, p, p.s * 0.18, p.s * 0.1, p.s * 0.62);
    line(ctx, p.s * 0.42, -p.s * 0.06, p.s * 0.42, p.s * 0.42, 4, "#c94f6d");
  },
  scroll(ctx, p) {
    shadow(ctx, p);
    rr(ctx, -p.s * 0.78, -p.s * 0.66, p.s * 1.56, p.s * 1.32, 8, "#efe0bc");
    ctx.strokeStyle = "rgba(122,90,48,0.65)"; ctx.lineWidth = 2;
    ctx.strokeRect(-p.s * 0.78, -p.s * 0.66, p.s * 1.56, p.s * 1.32);
    const rng = makeRng(p.seed + 11);
    ctx.strokeStyle = "rgba(70,110,140,0.8)"; ctx.lineWidth = 2.2; ctx.beginPath();
    ctx.moveTo(-p.s * 0.62, p.s * 0.4);
    for (let i = 1; i <= 5; i++)
      ctx.quadraticCurveTo(-p.s * 0.62 + i * p.s * 0.25, rng.range(-0.45, 0.3) * p.s,
                           -p.s * 0.62 + i * p.s * 0.25, rng.range(-0.3, 0.45) * p.s);
    ctx.stroke();
    circle(ctx, p.s * 0.42, -p.s * 0.34, p.s * 0.16, "none");
    ctx.beginPath(); ctx.arc(p.s * 0.42, -p.s * 0.34, p.s * 0.16, 0, Math.PI * 2);
    ctx.strokeStyle = "#c94f6d"; ctx.lineWidth = 2.6; ctx.stroke();
    line(ctx, -p.s * 0.6, p.s * 0.52, p.s * 0.1, p.s * 0.52, 2, "rgba(90,64,32,0.6)");
    labelTag(ctx, p, -p.s * 0.38, -p.s * 0.4, p.s * 0.56);
    rr(ctx, -p.s * 0.86, -p.s * 0.74, p.s * 0.16, p.s * 1.48, 6, "#8a6a34");
    rr(ctx, p.s * 0.7, -p.s * 0.74, p.s * 0.16, p.s * 1.48, 6, "#8a6a34");
  },
  teapot(ctx, p) {
    shadow(ctx, p);
    ellipse(ctx, 0, p.s * 0.32, p.s * 0.72, p.s * 0.58, 0, p.color);
    pattern(ctx, p, -p.s * 0.66, -p.s * 0.1, p.s * 1.32, p.s * 0.85);
    ctx.beginPath();
    ctx.moveTo(p.s * 0.58, p.s * 0.1); ctx.quadraticCurveTo(p.s * 1.05, -p.s * 0.28, p.s * 0.98, -p.s * 0.52);
    ctx.quadraticCurveTo(p.s * 0.72, -p.s * 0.3, p.s * 0.5, -p.s * 0.05);
    ctx.closePath(); ctx.fillStyle = shade(p.color, -18); ctx.fill();
    ctx.beginPath(); ctx.arc(-p.s * 0.72, p.s * 0.3, p.s * 0.34, Math.PI * 0.55, Math.PI * 1.55);
    ctx.lineWidth = p.s * 0.13; ctx.strokeStyle = shade(p.color, -30); ctx.stroke();
    ellipse(ctx, 0, -p.s * 0.24, p.s * 0.42, p.s * 0.16, 0, shade(p.color, -26));
    circle(ctx, 0, -p.s * 0.42, p.s * 0.13, p.color2);
    ellipse(ctx, -p.s * 0.3, p.s * 0.08, p.s * 0.2, p.s * 0.3, 0.4, "rgba(255,255,255,0.3)");
  },
  mushroom(ctx, p) {
    shadow(ctx, p);
    const spots = [[-0.42, 0.62, 0.62], [0.05, 0.42, 0.85], [0.52, 0.7, 0.5], [-0.05, 0.78, 0.42], [0.72, 0.86, 0.34]];
    for (let i = 0; i < Math.min(p.count, spots.length); i++) {
      const [fx, fy, fs] = spots[i];
      const x = fx * p.s, base = p.s * 0.95, h = p.s * fs;
      rr(ctx, x - p.s * 0.13 * fs, base - h * 0.62, p.s * 0.26 * fs, h * 0.62, 6, "#f0e2c8");
      ctx.beginPath();
      ctx.arc(x, base - h * 0.58, p.s * 0.42 * fs, Math.PI, 0);
      ctx.quadraticCurveTo(x, base - h * 0.34, x - p.s * 0.42 * fs, base - h * 0.58);
      ctx.fillStyle = i % 2 ? p.color2 : p.color; ctx.fill();
      circle(ctx, x - p.s * 0.16 * fs, base - h * 0.82, p.s * 0.07 * fs, "rgba(255,248,225,0.9)");
      circle(ctx, x + p.s * 0.14 * fs, base - h * 0.72, p.s * 0.055 * fs, "rgba(255,248,225,0.9)");
      void fy;
    }
    ellipse(ctx, 0, p.s * 0.96, p.s * 0.85, p.s * 0.12, 0, "#4a6b3f");
  },
  key(ctx, p) {
    shadow(ctx, p);
    ctx.save(); ctx.rotate(-0.5);
    ctx.beginPath(); ctx.arc(-p.s * 0.42, 0, p.s * 0.36, 0, Math.PI * 2);
    ctx.lineWidth = p.s * 0.17; ctx.strokeStyle = p.color; ctx.stroke();
    circle(ctx, -p.s * 0.42, 0, p.s * 0.13, "#e8c96a");
    line(ctx, -p.s * 0.08, 0, p.s * 0.82, 0, p.s * 0.16, p.color);
    line(ctx, p.s * 0.52, 0, p.s * 0.52, p.s * 0.34, p.s * 0.15, shade(p.color, -34));
    line(ctx, p.s * 0.8, 0, p.s * 0.8, p.s * 0.44, p.s * 0.15, shade(p.color, -34));
    ctx.restore();
  },
  butterfly(ctx, p) {
    const flap = 0.82;
    for (const side of [-1, 1]) {
      ellipse(ctx, side * p.s * 0.42, -p.s * 0.3, p.s * 0.46, p.s * 0.3, side * -0.55 * flap, p.color);
      ellipse(ctx, side * p.s * 0.38, p.s * 0.3, p.s * 0.38, p.s * 0.26, side * 0.6 * flap, p.color2);
      circle(ctx, side * p.s * 0.5, -p.s * 0.36, p.s * 0.11, "rgba(255,248,225,0.9)");
      circle(ctx, side * p.s * 0.42, p.s * 0.3, p.s * 0.08, "rgba(40,30,50,0.55)");
      line(ctx, 0, -p.s * 0.62, side * p.s * 0.34, -p.s * 0.98, 2.2, "#33283f");
      circle(ctx, side * p.s * 0.36, -p.s * 1.0, p.s * 0.07, p.color);
    }
    ellipse(ctx, 0, 0, p.s * 0.13, p.s * 0.55, 0, "#33283f");
    circle(ctx, 0, -p.s * 0.62, p.s * 0.16, "#33283f");
  },
  gem(ctx, p) {
    shadow(ctx, p);
    const pts = [[-0.62, -0.3], [-0.3, -0.72], [0.3, -0.72], [0.62, -0.3], [0, 0.85]];
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x * p.s, y * p.s) : ctx.moveTo(x * p.s, y * p.s));
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-p.s * 0.62, -p.s * 0.3); ctx.lineTo(p.s * 0.62, -p.s * 0.3);
    ctx.lineTo(p.s * 0.3, -p.s * 0.72); ctx.lineTo(-p.s * 0.3, -p.s * 0.72);
    ctx.closePath(); ctx.fillStyle = shade(p.color, 46); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-p.s * 0.62, -p.s * 0.3); ctx.lineTo(0, p.s * 0.85); ctx.lineTo(-p.s * 0.05, -p.s * 0.3);
    ctx.closePath(); ctx.fillStyle = shade(p.color, -34); ctx.fill();
    line(ctx, -p.s * 0.3, -p.s * 0.72, -p.s * 0.05, -p.s * 0.3, 2, "rgba(255,255,255,0.65)");
    line(ctx, p.s * 0.3, -p.s * 0.72, p.s * 0.28, -p.s * 0.3, 2, "rgba(255,255,255,0.65)");
    circle(ctx, -p.s * 0.34, -p.s * 0.52, p.s * 0.07, "rgba(255,255,255,0.9)");
  },
  hat(ctx, p) {
    shadow(ctx, p);
    ellipse(ctx, 0, p.s * 0.55, p.s * 0.95, p.s * 0.24, 0, p.color);
    pattern(ctx, p, -p.s * 0.95, p.s * 0.36, p.s * 1.9, p.s * 0.36);
    ctx.beginPath();
    ctx.moveTo(-p.s * 0.52, p.s * 0.52); ctx.quadraticCurveTo(-p.s * 0.5, -p.s * 0.72, 0, -p.s * 0.78);
    ctx.quadraticCurveTo(p.s * 0.5, -p.s * 0.72, p.s * 0.52, p.s * 0.52);
    ctx.closePath(); ctx.fillStyle = shade(p.color, 14); ctx.fill();
    rr(ctx, -p.s * 0.53, p.s * 0.28, p.s * 1.06, p.s * 0.24, 4, p.color2);
    circle(ctx, p.s * 0.4, p.s * 0.4, p.s * 0.13, "#f7d154");
    ellipse(ctx, -p.s * 0.22, -p.s * 0.3, p.s * 0.14, p.s * 0.34, 0.25, "rgba(255,255,255,0.28)");
  },
  globe(ctx, p) {
    shadow(ctx, p);
    line(ctx, 0, p.s * 0.55, 0, p.s * 0.85, p.s * 0.14, "#7a5a30");
    ellipse(ctx, 0, p.s * 0.92, p.s * 0.55, p.s * 0.13, 0, "#7a5a30");
    circle(ctx, 0, -p.s * 0.12, p.s * 0.72, "#7fb2c9");
    ctx.save();
    ctx.beginPath(); ctx.arc(0, -p.s * 0.12, p.s * 0.72, 0, Math.PI * 2); ctx.clip();
    const rng = makeRng(p.seed + 13);
    for (let i = 0; i < 6; i++)
      ellipse(ctx, rng.range(-0.55, 0.55) * p.s, -p.s * 0.12 + rng.range(-0.5, 0.5) * p.s,
              rng.range(0.16, 0.3) * p.s, rng.range(0.1, 0.2) * p.s, rng.range(0, 3), i % 2 ? "#7fb069" : "#a8bf6a");
    ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 1.6;
    for (const fy of [-0.45, -0.12, 0.22]) {
      ctx.beginPath(); ctx.ellipse(0, fy * p.s, p.s * 0.72, p.s * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, -p.s * 0.12, p.s * 0.8, Math.PI * 0.15, Math.PI * 1.25);
    ctx.lineWidth = p.s * 0.07; ctx.strokeStyle = "#c9a45c"; ctx.stroke();
    circle(ctx, -p.s * 0.28, -p.s * 0.44, p.s * 0.1, "rgba(255,255,255,0.75)");
  },
  compass(ctx, p) {
    shadow(ctx, p);
    circle(ctx, 0, 0, p.s * 0.78, "#c9a45c");
    circle(ctx, 0, 0, p.s * 0.66, "#f7ecd2");
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, Math.cos(a) * p.s * 0.52, Math.sin(a) * p.s * 0.52,
           Math.cos(a) * p.s * 0.62, Math.sin(a) * p.s * 0.62, 2.4, "#7a5a30");
    }
    ctx.save(); ctx.rotate(0.6 + (p.seed % 10) / 22);
    ctx.beginPath();
    ctx.moveTo(0, -p.s * 0.55); ctx.lineTo(p.s * 0.13, 0); ctx.lineTo(-p.s * 0.13, 0);
    ctx.closePath(); ctx.fillStyle = "#c94f6d"; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, p.s * 0.55); ctx.lineTo(p.s * 0.13, 0); ctx.lineTo(-p.s * 0.13, 0);
    ctx.closePath(); ctx.fillStyle = "#46639e"; ctx.fill();
    ctx.restore();
    circle(ctx, 0, 0, p.s * 0.1, "#7a5a30");
    labelTag(ctx, p, 0, p.s * 0.88, p.s * 0.6);
  },
  telescope(ctx, p) {
    shadow(ctx, p);
    line(ctx, -p.s * 0.1, p.s * 0.25, -p.s * 0.62, p.s * 0.95, p.s * 0.1, "#6b4a2c");
    line(ctx, p.s * 0.15, p.s * 0.25, p.s * 0.66, p.s * 0.95, p.s * 0.1, "#6b4a2c");
    line(ctx, 0, p.s * 0.3, p.s * 0.02, p.s * 0.95, p.s * 0.09, "#54391f");
    ctx.save(); ctx.rotate(-0.52);
    rr(ctx, -p.s * 0.95, -p.s * 0.2, p.s * 1.55, p.s * 0.4, p.s * 0.14, p.color);
    rr(ctx, p.s * 0.45, -p.s * 0.26, p.s * 0.42, p.s * 0.52, p.s * 0.12, shade(p.color, -30));
    rr(ctx, -p.s * 0.45, -p.s * 0.23, p.s * 0.14, p.s * 0.46, 3, "#c9a45c");
    rr(ctx, p.s * 0.12, -p.s * 0.23, p.s * 0.14, p.s * 0.46, 3, "#c9a45c");
    ellipse(ctx, p.s * 0.88, 0, p.s * 0.07, p.s * 0.22, 0, "#bfe3f2");
    ctx.restore();
    circle(ctx, 0, p.s * 0.22, p.s * 0.13, "#c9a45c");
  },
  clock(ctx, p) {
    shadow(ctx, p);
    rr(ctx, -p.s * 0.62, -p.s * 0.88, p.s * 1.24, p.s * 1.8, p.s * 0.3, p.color);
    pattern(ctx, p, -p.s * 0.62, p.s * 0.42, p.s * 1.24, p.s * 0.5);
    circle(ctx, 0, -p.s * 0.3, p.s * 0.46, "#f7ecd2");
    ctx.beginPath(); ctx.arc(0, -p.s * 0.3, p.s * 0.46, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = "#7a5a30"; ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, Math.cos(a) * p.s * 0.37, -p.s * 0.3 + Math.sin(a) * p.s * 0.37, 2, "#7a5a30");
    }
    line(ctx, 0, -p.s * 0.3, p.s * 0.2, -p.s * 0.52, 4, "#33283f");
    line(ctx, 0, -p.s * 0.3, -p.s * 0.3, -p.s * 0.16, 4, "#33283f");
    circle(ctx, 0, -p.s * 0.3, p.s * 0.06, "#c94f6d");
    line(ctx, 0, p.s * 0.22, p.s * 0.14, p.s * 0.58, 3, "#c9a45c");
    circle(ctx, p.s * 0.16, p.s * 0.66, p.s * 0.13, "#e8c96a");
    labelTag(ctx, p, 0, p.s * 0.86, p.s * 0.6);
  },
  umbrella(ctx, p) {
    shadow(ctx, p);
    ctx.beginPath();
    ctx.arc(0, p.s * 0.05, p.s * 0.92, Math.PI, 0);
    for (let i = 0; i < 4; i++) {
      const x = p.s * 0.92 - i * p.s * 0.46;
      ctx.quadraticCurveTo(x - p.s * 0.23, -p.s * 0.16, x - p.s * 0.46, p.s * 0.05);
    }
    ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
    pattern(ctx, p, -p.s * 0.92, -p.s * 0.88, p.s * 1.84, p.s * 0.9);
    for (const fx of [-0.46, 0, 0.46])
      line(ctx, 0, -p.s * 0.88, fx * p.s, p.s * 0.02, 2.2, shade(p.color, -44));
    line(ctx, 0, -p.s * 0.88, 0, -p.s * 1.08, 3.4, "#7a5a30");
    line(ctx, 0, p.s * 0.05, 0, p.s * 0.78, 4, "#7a5a30");
    ctx.beginPath(); ctx.arc(p.s * 0.16, p.s * 0.78, p.s * 0.16, Math.PI, Math.PI * 2.05);
    ctx.lineWidth = 4; ctx.strokeStyle = "#7a5a30"; ctx.stroke();
  },
  fishbowl(ctx, p) {
    shadow(ctx, p);
    circle(ctx, 0, p.s * 0.08, p.s * 0.78, "rgba(168,216,234,0.5)");
    ctx.save();
    ctx.beginPath(); ctx.arc(0, p.s * 0.08, p.s * 0.78, 0, Math.PI * 2); ctx.clip();
    ellipse(ctx, 0, p.s * 0.82, p.s * 0.8, p.s * 0.3, 0, "#d8c49a");
    for (let i = 0; i < 4; i++)
      ellipse(ctx, -p.s * 0.5 + i * p.s * 0.33, p.s * 0.66, p.s * 0.07, p.s * 0.3, (i - 1.5) * 0.24, "#4f9d5d");
    ellipse(ctx, -p.s * 0.18, p.s * 0.02, p.s * 0.34, p.s * 0.17, -0.12, p.color);
    ctx.beginPath();
    ctx.moveTo(p.s * 0.14, p.s * 0.02); ctx.lineTo(p.s * 0.44, -p.s * 0.2); ctx.lineTo(p.s * 0.44, p.s * 0.24);
    ctx.closePath(); ctx.fillStyle = shade(p.color, -26); ctx.fill();
    circle(ctx, -p.s * 0.38, -p.s * 0.04, p.s * 0.05, "#1d2a3c");
    circle(ctx, -p.s * 0.52, -p.s * 0.3, p.s * 0.06, "rgba(255,255,255,0.8)");
    circle(ctx, -p.s * 0.42, -p.s * 0.48, p.s * 0.045, "rgba(255,255,255,0.8)");
    pattern(ctx, p, -p.s * 0.78, p.s * 0.5, p.s * 1.56, p.s * 0.36);
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, p.s * 0.08, p.s * 0.78, 0, Math.PI * 2);
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(220,240,250,0.9)"; ctx.stroke();
    ellipse(ctx, 0, -p.s * 0.68, p.s * 0.44, p.s * 0.1, 0, "rgba(220,240,250,0.85)");
    ellipse(ctx, -p.s * 0.42, -p.s * 0.28, p.s * 0.12, p.s * 0.3, 0.5, "rgba(255,255,255,0.4)");
  },
  boot(ctx, p) {
    shadow(ctx, p);
    ctx.beginPath();
    ctx.moveTo(-p.s * 0.42, -p.s * 0.85); ctx.lineTo(p.s * 0.3, -p.s * 0.85);
    ctx.lineTo(p.s * 0.3, p.s * 0.42); ctx.quadraticCurveTo(p.s * 0.88, p.s * 0.55, p.s * 0.9, p.s * 0.88);
    ctx.lineTo(-p.s * 0.42, p.s * 0.88); ctx.closePath();
    ctx.fillStyle = p.color; ctx.fill();
    pattern(ctx, p, -p.s * 0.42, -p.s * 0.85, p.s * 0.72, p.s * 1.3);
    rr(ctx, -p.s * 0.5, -p.s * 0.98, p.s * 0.88, p.s * 0.2, 4, shade(p.color, -30));
    rr(ctx, -p.s * 0.48, p.s * 0.8, p.s * 1.44, p.s * 0.16, 4, "#4a3421");
    ellipse(ctx, -p.s * 0.2, -p.s * 0.3, p.s * 0.1, p.s * 0.4, 0.1, "rgba(255,255,255,0.3)");
    circle(ctx, p.s * 0.62, p.s * 0.62, p.s * 0.09, p.color2);
  },
  shell(ctx, p) {
    shadow(ctx, p);
    ctx.beginPath();
    ctx.moveTo(0, p.s * 0.72);
    ctx.quadraticCurveTo(-p.s * 0.95, p.s * 0.1, -p.s * 0.72, -p.s * 0.62);
    ctx.quadraticCurveTo(0, -p.s * 1.0, p.s * 0.72, -p.s * 0.62);
    ctx.quadraticCurveTo(p.s * 0.95, p.s * 0.1, 0, p.s * 0.72);
    ctx.fillStyle = p.color; ctx.fill();
    for (let i = -3; i <= 3; i++)
      line(ctx, 0, p.s * 0.66, i * p.s * 0.24, -p.s * (0.72 - Math.abs(i) * 0.09), 2.6, shade(p.color, -40));
    ctx.beginPath(); ctx.arc(0, p.s * 0.1, p.s * 0.52, Math.PI * 1.08, Math.PI * 1.92);
    ctx.lineWidth = 3; ctx.strokeStyle = "rgba(255,248,225,0.75)"; ctx.stroke();
    circle(ctx, 0, p.s * 0.66, p.s * 0.13, shade(p.color, -52));
  },
  bird(ctx, p) {
    shadow(ctx, p);
    line(ctx, -p.s * 0.7, p.s * 0.72, p.s * 0.72, p.s * 0.6, 5, "#7a5a30");
    ellipse(ctx, -p.s * 0.42, p.s * 0.28, p.s * 0.5, p.s * 0.16, 0.65, shade(p.color, -36)); // tail
    ellipse(ctx, 0, p.s * 0.05, p.s * 0.52, p.s * 0.62, -0.25, p.color);                    // body
    ellipse(ctx, p.s * 0.14, p.s * 0.22, p.s * 0.34, p.s * 0.42, -0.25, shade(p.color, 52)); // belly
    ellipse(ctx, -p.s * 0.16, p.s * 0.02, p.s * 0.3, p.s * 0.44, 0.5, p.color2);            // wing
    circle(ctx, p.s * 0.34, -p.s * 0.52, p.s * 0.34, p.color);                              // head
    ellipse(ctx, p.s * 0.3, -p.s * 0.86, p.s * 0.09, p.s * 0.24, 0.35, p.color2);           // crest
    ellipse(ctx, p.s * 0.46, -p.s * 0.82, p.s * 0.08, p.s * 0.2, 0.75, p.color2);
    ctx.beginPath();
    ctx.moveTo(p.s * 0.62, -p.s * 0.56); ctx.lineTo(p.s * 0.94, -p.s * 0.44); ctx.lineTo(p.s * 0.6, -p.s * 0.36);
    ctx.closePath(); ctx.fillStyle = "#f2a65a"; ctx.fill();
    circle(ctx, p.s * 0.44, -p.s * 0.58, p.s * 0.07, "#1d2a3c");
    circle(ctx, p.s * 0.47, -p.s * 0.61, p.s * 0.025, "#ffffff");
    line(ctx, -p.s * 0.05, p.s * 0.62, -p.s * 0.05, p.s * 0.72, 3, "#f2a65a");
    line(ctx, p.s * 0.2, p.s * 0.6, p.s * 0.2, p.s * 0.7, 3, "#f2a65a");
  },
};

export function drawProp(ctx, p) {
  const painter = PAINTERS[p.kind] || PAINTERS.pot;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rot || 0);
  ctx.scale(p.flip || 1, 1);
  painter(ctx, p);
  ctx.restore();
}
export const PROP_KINDS = Object.keys(PAINTERS);
