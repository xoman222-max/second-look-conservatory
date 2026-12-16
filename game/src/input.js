// input.js — pointer guesses on either panel, the magnifier lens that
// follows the cursor, and the keyboard reticle (arrows + Enter, H/M/P).

import { PANEL_W, PANEL_H } from "./props.js";
import { LENS_SPECTRA } from "./scenes-data.js";

export class Input {
  constructor({ leftCanvas, rightCanvas, lensCanvas, stage, onGuess, onKey }) {
    this.canvases = { left: leftCanvas, right: rightCanvas };
    this.lens = lensCanvas;
    this.stage = stage;
    this.onGuess = onGuess;
    this.onKey = onKey;
    this.lensOn = false;
    this.lensSpectrum = 0;      // index into LENS_SPECTRA; L cycles it
    this.signature = null;      // the forger's signature slip {x, y}
    this.signatureLens = -1;    // spectrum under which it glints
    this.reticle = null;        // { side, x, y } in panel coordinates
    this.pointer = null;        // last pointer spot, for the lens
    this.bindPointer(leftCanvas, "left");
    this.bindPointer(rightCanvas, "right");
    window.addEventListener("keydown", (e) => this.handleKey(e));
  }

  toPanel(canvas, clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * PANEL_W,
      y: ((clientY - rect.top) / rect.height) * PANEL_H,
      rect,
    };
  }

  bindPointer(canvas, side) {
    canvas.addEventListener("pointerdown", (e) => {
      const p = this.toPanel(canvas, e.clientX, e.clientY);
      this.reticle = { side, x: p.x, y: p.y };
      this.onGuess(side, p.x, p.y);
    });
    canvas.addEventListener("pointermove", (e) => {
      const p = this.toPanel(canvas, e.clientX, e.clientY);
      this.pointer = { side, x: p.x, y: p.y, clientX: e.clientX, clientY: e.clientY };
      this.updateLens();
    });
    canvas.addEventListener("pointerleave", () => {
      this.pointer = null;
      this.lens.style.display = "none";
    });
  }

  setLens(on) {
    this.lensOn = on;
    if (!on) this.lens.style.display = "none";
    else this.updateLens();
  }

  // Cycle Moonlight → Amber → Violet. Returns the new spectrum.
  cycleSpectrum() {
    this.lensSpectrum = (this.lensSpectrum + 1) % LENS_SPECTRA.length;
    if (!this.lensOn) this.setLens(true);
    else this.updateLens();
    return LENS_SPECTRA[this.lensSpectrum];
  }

  // The lens is a 2.2x copy of the panel pixels under the cursor,
  // rings and all — drawn from the live canvas each move.
  updateLens() {
    if (!this.lensOn || !this.pointer) { this.lens.style.display = "none"; return; }
    const { side, x, y } = this.pointer;
    const source = this.canvases[side];
    const stageRect = this.stage.getBoundingClientRect();
    const size = 220, zoom = 2.2, half = size / zoom / 2;
    this.lens.style.display = "block";
    this.lens.style.left = `${this.pointer.clientX - stageRect.left - size / 2}px`;
    this.lens.style.top = `${this.pointer.clientY - stageRect.top - size / 2}px`;
    const ctx = this.lens.getContext("2d");
    const spectrum = LENS_SPECTRA[this.lensSpectrum];
    ctx.clearRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(source, x - half, y - half, half * 2, half * 2, 0, 0, size, size);
    // Spectrum tint: each forger's signature slip glints only under
    // their own spectrum, as a gold sparkle inside the lens.
    ctx.fillStyle = spectrum.tint;
    ctx.fillRect(0, 0, size, size);
    if (this.signature && this.lensSpectrum === this.signatureLens) {
      const sx = ((this.signature.x - (x - half)) / (half * 2)) * size;
      const sy = ((this.signature.y - (y - half)) / (half * 2)) * size;
      if (sx > -20 && sx < size + 20 && sy > -20 && sy < size + 20) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = "#ffe27a";
        ctx.shadowColor = "#ffd166";
        ctx.shadowBlur = 14;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const r = i % 2 ? 7 : 19;
          ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = spectrum.ring;
    ctx.fillText(`${spectrum.name} lens · L cycles`, size / 2, size - 30);
    ctx.strokeStyle = spectrum.ring;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(size / 2 - 14, size / 2); ctx.lineTo(size / 2 + 14, size / 2);
    ctx.moveTo(size / 2, size / 2 - 14); ctx.lineTo(size / 2, size / 2 + 14);
    ctx.stroke();
  }

  handleKey(e) {
    const key = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key))
      e.preventDefault();
    if (key.startsWith("arrow")) {
      if (!this.reticle) this.reticle = { side: "right", x: PANEL_W / 2, y: PANEL_H / 2 };
      const step = e.shiftKey ? 42 : 14;
      if (key === "arrowleft") this.reticle.x -= step;
      if (key === "arrowright") this.reticle.x += step;
      if (key === "arrowup") this.reticle.y -= step;
      if (key === "arrowdown") this.reticle.y += step;
      // Crossing an edge hops the reticle to the other picture.
      if (this.reticle.x < 0 && this.reticle.side === "right") {
        this.reticle.side = "left"; this.reticle.x += PANEL_W;
      } else if (this.reticle.x > PANEL_W && this.reticle.side === "left") {
        this.reticle.side = "right"; this.reticle.x -= PANEL_W;
      }
      this.reticle.x = Math.max(8, Math.min(PANEL_W - 8, this.reticle.x));
      this.reticle.y = Math.max(8, Math.min(PANEL_H - 8, this.reticle.y));
      this.canvases[this.reticle.side].focus({ preventScroll: true });
      return;
    }
    if (key === "enter" || key === " ") {
      if (this.reticle) this.onGuess(this.reticle.side, this.reticle.x, this.reticle.y);
      else this.onKey("confirm");
      return;
    }
    if (key === "tab") {
      // Tab flips the reticle between pictures instead of leaving the game.
      if (this.reticle) {
        e.preventDefault();
        this.reticle.side = this.reticle.side === "left" ? "right" : "left";
        this.canvases[this.reticle.side].focus({ preventScroll: true });
      }
      return;
    }
    this.onKey(key);
  }
}
