/* ==========================================================================
   DISCORD CHECKPOINT // "Checkpoint 2.mp3" BGM + TACTILE WEB AUDIO SFX ENGINE
   Plays ./Checkpoint%202.mp3 seamlessly with smart autoplay/gesture unlock
   and unified mute control alongside subtle Discord UI chimes.
   ========================================================================== */

(function () {
  class CheckpointAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgm = null;
      this.targetVolume = 0.46;
      this.fadeTimer = null;

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => this.initBgm());
      } else {
        this.initBgm();
      }
    }

    initBgm() {
      this.bgm = document.getElementById('checkpoint-bgm');
      if (!this.bgm) {
        this.bgm = new Audio('./Checkpoint%202.mp3');
        this.bgm.loop = true;
        this.bgm.preload = 'auto';
      }
      this.bgm.volume = 0.01;

      // Attempt immediate playback on load
      this.playBgm();

      // Fallback unlock on first user interaction anywhere (excluding sound toggle button itself)
      const unlockOnGesture = (e) => {
        if (e && e.target && e.target.closest && e.target.closest('#sound-toggle-btn')) {
          return;
        }
        if (!this.muted && this.bgm && this.bgm.paused) {
          this.playBgm();
        }
        if (this.bgm && !this.bgm.paused) {
          window.removeEventListener('click', unlockOnGesture);
          window.removeEventListener('keydown', unlockOnGesture);
          window.removeEventListener('touchstart', unlockOnGesture);
        }
      };

      window.addEventListener('click', unlockOnGesture, { passive: true });
      window.addEventListener('keydown', unlockOnGesture, { passive: true });
      window.addEventListener('touchstart', unlockOnGesture, { passive: true });
    }

    playBgm() {
      if (this.muted || !this.bgm) return;
      const playPromise = this.bgm.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            this.fadeInBgm();
          })
          .catch(() => {
            // Autoplay prevented before first gesture; unlockOnGesture will trigger it seamlessly
          });
      } else {
        this.fadeInBgm();
      }
    }

    fadeInBgm() {
      if (!this.bgm) return;
      if (this.fadeTimer) clearInterval(this.fadeTimer);
      let vol = Math.max(0.04, this.bgm.volume || 0.04);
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
        vol = Math.min(this.targetVolume, vol + 0.035);
        this.bgm.volume = vol;
        if (vol >= this.targetVolume) {
          clearInterval(this.fadeTimer);
        }
      }, 45);
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      // If not muted yet, but autoplay blocked BGM so far, clicking the speaker starts BGM!
      if (!this.muted && this.bgm && this.bgm.paused) {
        this.playBgm();
        this.playPop(1.1);
        return false;
      }

      this.muted = !this.muted;
      if (this.muted) {
        if (this.fadeTimer) clearInterval(this.fadeTimer);
        if (this.bgm) this.bgm.pause();
      } else {
        if (this.bgm) {
          this.bgm.volume = 0.08;
          this.playBgm();
        }
        this.playPop(1.1);
      }
      return this.muted;
    }

    tone({ freq = 440, endFreq = null, type = 'sine', duration = 0.12, gain = 0.065, delay = 0 }) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      amp.gain.setValueAtTime(0.0001, now);
      amp.gain.linearRampToValueAtTime(gain, now + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(amp);
      amp.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playStep(forward = true) {
      this.tone({
        freq: forward ? 390 : 330,
        endFreq: forward ? 520 : 270,
        type: 'triangle',
        duration: 0.085,
        gain: 0.045
      });
    }

    playPop(mult = 1) {
      this.tone({
        freq: 460 * mult,
        endFreq: 690 * mult,
        type: 'sine',
        duration: 0.08,
        gain: 0.05
      });
    }

    playBuff() {
      this.tone({ freq: 523.25, type: 'triangle', duration: 0.13, gain: 0.05, delay: 0 });
      this.tone({ freq: 659.25, type: 'triangle', duration: 0.17, gain: 0.055, delay: 0.055 });
    }

    playHeart() {
      this.tone({ freq: 587.33, type: 'sine', duration: 0.13, gain: 0.055, delay: 0 });
      this.tone({ freq: 783.99, type: 'sine', duration: 0.2, gain: 0.06, delay: 0.06 });
    }

    playBoxTap(tapCount) {
      const base = 190 + tapCount * 55;
      this.tone({
        freq: base,
        endFreq: base * 0.65,
        type: 'triangle',
        duration: 0.11,
        gain: 0.08
      });
      this.tone({
        freq: 420 + tapCount * 110,
        endFreq: 560 + tapCount * 120,
        type: 'sine',
        duration: 0.09,
        gain: 0.045,
        delay: 0.03
      });
    }

    playMedalFanfare() {
      const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
      notes.forEach((freq, idx) => {
        this.tone({
          freq,
          type: idx === notes.length - 1 ? 'triangle' : 'sine',
          duration: idx === notes.length - 1 ? 0.45 : 0.2,
          gain: idx === notes.length - 1 ? 0.075 : 0.055,
          delay: idx * 0.068
        });
      });
    }

    playClink() {
      this.tone({ freq: 1318.5, endFreq: 1396.9, type: 'sine', duration: 0.22, gain: 0.05 });
      this.tone({ freq: 1975.5, type: 'sine', duration: 0.28, gain: 0.03, delay: 0.03 });
    }
  }

  window.checkpointAudio = new CheckpointAudio();
})();
