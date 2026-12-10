/* ==========================================================================
   DISCORD CHECKPOINT // BALANCED 8x8 BAYER DARK-PETROL VIGNETTE DITHER
   Evenly distributed, subtle dark-mode halftone stipple around the edges
   with a deep obsidian center and zero corner clumping/saturation.
   ========================================================================== */

(function () {
  const BAYER_8X8 = [
    [0, 32, 8, 40, 2, 34, 10, 42],
    [48, 16, 56, 24, 50, 18, 58, 26],
    [12, 44, 4, 36, 14, 46, 6, 38],
    [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41],
    [51, 19, 59, 27, 49, 17, 57, 25],
    [15, 47, 7, 39, 13, 45, 5, 37],
    [63, 31, 55, 23, 61, 29, 53, 21]
  ];

  class CheckpointCanvas {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext('2d');

      this.ditherCanvas = document.createElement('canvas');
      this.ditherCtx = this.ditherCanvas.getContext('2d');
      this.pixelScale = 2;

      this.goldMix = 0;
      this.targetGoldMix = 0;
      this.slideSeed = 0;
      this.targetSeed = 0;

      this.particles = [];
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.time = 0;

      this.resize = this.resize.bind(this);
      this.tick = this.tick.bind(this);

      window.addEventListener('resize', this.resize, { passive: true });
      this.resize();
      requestAnimationFrame(this.tick);
    }

    resize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      this.cols = Math.max(120, Math.ceil(this.width / this.pixelScale));
      this.rows = Math.max(80, Math.ceil(this.height / this.pixelScale));
      this.ditherCanvas.width = this.cols;
      this.ditherCanvas.height = this.rows;
      this.imgData = this.ditherCtx.createImageData(this.cols, this.rows);
    }

    setChapter(index, isMedalOpen = false) {
      this.targetSeed = index * 0.7;
      this.targetGoldMix = isMedalOpen ? 1 : 0;
    }

    burst(x, y, count = 22, colors = ['#5CE1E6', '#67F2FA', '#1F9EB0', '#F3F8FA']) {
      if (this.reducedMotion || !this.canvas) return;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.42;
        const speed = 1.9 + Math.random() * 4.4;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 3 + Math.floor(Math.random() * 4),
          color: colors[i % colors.length],
          alpha: 1,
          decay: 0.018 + Math.random() * 0.014
        });
      }
    }

    renderDitherField() {
      const data = this.imgData.data;
      const cols = this.cols;
      const rows = this.rows;
      const t = this.time;
      const seed = this.slideSeed;

      let ptr = 0;
      for (let y = 0; y < rows; y++) {
        const ny = (y / rows) * 2 - 1;
        const bayerRow = BAYER_8X8[y & 7];

        for (let x = 0; x < cols; x++) {
          const nx = (x / cols) * 2 - 1;
          const threshold = (bayerRow[x & 7] + 0.5) / 64;

          // Symmetric elliptical distance from center (wide dark center, soft balanced perimeter)
          const dist = Math.hypot(nx * 0.92, ny * 1.0);
          const edgeRamp = Math.max(0, (dist - 0.34) / 1.05);

          // Gentle symmetric cloud modulation (no corner bias, no clumping)
          const wave =
            Math.sin(nx * 2.4 + t * 0.35 + seed) *
            Math.cos(ny * 2.1 - t * 0.28 + seed * 0.5) *
            0.075;

          // Hard-clamped <= 0.46 so pixels NEVER merge into a solid teal block
          const intensity = Math.min(
            0.46,
            Math.max(0, Math.pow(edgeRamp, 1.35) * 0.38 + wave + 0.018)
          );

          // Base deep void (#03080B)
          let r = 3;
          let g = 8;
          let b = 11;

          if (intensity > threshold) {
            // Subtle dark-petrol cyan stipple dot (matches official reference brightness)
            const lift = Math.min(1, intensity * 2.1);
            const gm = this.goldMix * 0.35;
            r = Math.round(7 + lift * (15 + gm * 110));
            g = Math.round(28 + lift * (76 + gm * 28));
            b = Math.round(35 + lift * (92 - gm * 45));
          }

          data[ptr++] = r;
          data[ptr++] = g;
          data[ptr++] = b;
          data[ptr++] = 255;
        }
      }

      this.ditherCtx.putImageData(this.imgData, 0, 0);
      this.ctx.imageSmoothingEnabled = false;
      this.ctx.drawImage(this.ditherCanvas, 0, 0, this.width, this.height);
    }

    renderParticles() {
      if (!this.particles.length) return;
      const ctx = this.ctx;
      ctx.save();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.1;
        p.vx *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
      }
      ctx.restore();
    }

    tick() {
      if (!this.reducedMotion) {
        this.time += 0.016;
      }
      this.slideSeed += (this.targetSeed - this.slideSeed) * 0.06;
      this.goldMix += (this.targetGoldMix - this.goldMix) * 0.05;

      this.renderDitherField();
      this.renderParticles();

      requestAnimationFrame(this.tick);
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    window.checkpointCanvas = new CheckpointCanvas('checkpoint-canvas');
  });
})();
