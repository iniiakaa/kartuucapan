/* ==========================================================================
   DISCORD CHECKPOINT // OFFICIAL BGM + CUSTOM MP3 SFX ENGINE
   - BGM: ./Checkpoint%202.mp3
   - Select / Forward / Interact: ./selectionbutton.mp3
   - Back / Close / Reset: ./backbutton.mp3
   - Medal Reveal ("YOU GOT A MEDAL!"): ./trophy.mp3
   ========================================================================== */

(function () {
  class CheckpointAudio {
    constructor() {
      this.muted = false;
      this.bgm = null;
      this.targetVolume = 0.36;
      this.fadeTimer = null;
      this.duckTimer = null;

      this.pools = {
        select: [],
        back: [],
        trophy: []
      };
      this.poolIdx = {
        select: 0,
        back: 0,
        trophy: 0
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.init());
      } else {
        this.init();
      }
    }

    init() {
      this.bgm = document.getElementById('checkpoint-bgm');
      if (!this.bgm) {
        this.bgm = new Audio('./Checkpoint%202.mp3');
        this.bgm.loop = true;
        this.bgm.preload = 'auto';
      }
      this.bgm.volume = 0.01;

      this.buildPool('select', './selectionbutton.mp3', 4, 0.88);
      this.buildPool('back', './backbutton.mp3', 3, 0.88);
      this.buildPool('trophy', './trophy.mp3', 2, 0.98);
    }

    buildPool(key, src, size, volume) {
      const list = [];
      for (let i = 0; i < size; i++) {
        const a = new Audio(src);
        a.preload = 'auto';
        a.volume = volume;
        list.push(a);
      }
      this.pools[key] = list;
    }

    playFromPool(key) {
      if (this.muted) return;
      const pool = this.pools[key];
      if (!pool || !pool.length) return;

      const idx = this.poolIdx[key] % pool.length;
      this.poolIdx[key] = (idx + 1) % pool.length;

      const clip = pool[idx];
      try {
        clip.currentTime = 0;
      } catch (_) {}
      const p = clip.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {});
      }
    }

    startFromGate() {
      this.muted = false;
      if (!this.bgm) this.init();
      this.playSelect();

      if (this.bgm) {
        this.bgm.muted = false;
        this.bgm.volume = 0.12;
        const p = this.bgm.play();
        if (p && typeof p.then === 'function') {
          p.then(() => this.fadeInBgm()).catch(() => {});
        } else {
          this.fadeInBgm();
        }
      }
    }

    playBgm() {
      if (this.muted || !this.bgm) return;
      const playPromise = this.bgm.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => this.fadeInBgm()).catch(() => {});
      } else {
        this.fadeInBgm();
      }
    }

    fadeInBgm() {
      if (!this.bgm) return;
      if (this.fadeTimer) clearInterval(this.fadeTimer);
      let vol = Math.max(0.08, this.bgm.volume || 0.08);
      if (vol >= this.targetVolume) {
        this.bgm.volume = this.targetVolume;
        return;
      }
      this.bgm.volume = vol;
      this.fadeTimer = setInterval(() => {
        if (!this.bgm || this.muted || this.bgm.paused) {
          clearInterval(this.fadeTimer);
          return;
        }
        vol = Math.min(this.targetVolume, vol + 0.04);
        this.bgm.volume = vol;
        if (vol >= this.targetVolume) {
          clearInterval(this.fadeTimer);
        }
      }, 40);
    }

    duckBgmBriefly(duckVol = 0.2, holdMs = 2400) {
      if (!this.bgm || this.muted || this.bgm.paused) return;
      if (this.fadeTimer) clearInterval(this.fadeTimer);
      if (this.duckTimer) clearTimeout(this.duckTimer);
      this.bgm.volume = duckVol;
      this.duckTimer = setTimeout(() => {
        if (!this.muted && this.bgm && !this.bgm.paused) {
          this.fadeInBgm();
        }
      }, holdMs);
    }

    toggleMute() {
      if (!this.muted && this.bgm && this.bgm.paused) {
        this.playBgm();
        this.playSelect();
        return false;
      }

      this.muted = !this.muted;
      if (this.muted) {
        if (this.fadeTimer) clearInterval(this.fadeTimer);
        if (this.duckTimer) clearTimeout(this.duckTimer);
        if (this.bgm) this.bgm.pause();
      } else {
        this.playSelect();
        if (this.bgm) {
          this.bgm.volume = 0.1;
          this.playBgm();
        }
      }
      return this.muted;
    }

    // Semantic SFX Triggers
    playSelect() {
      this.playFromPool('select');
    }

    playBack() {
      this.playFromPool('back');
    }

    playTrophy() {
      this.duckBgmBriefly(0.15, 2400);
      this.playFromPool('trophy');
    }

    // Aliases mapped cleanly to the 3 official MP3 SFX files
    playStep(forward = true) {
      if (forward) {
        this.playSelect();
      } else {
        this.playBack();
      }
    }

    playPop() {
      this.playSelect();
    }

    playBuff() {
      this.playSelect();
    }

    playHeart() {
      this.playSelect();
    }

    playBoxTap() {
      this.playSelect();
    }

    playMedalFanfare() {
      this.playTrophy();
    }

    playClink() {
      this.playSelect();
    }
  }

  window.checkpointAudio = new CheckpointAudio();
})();
