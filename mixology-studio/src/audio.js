/* ==================== PROCEDURAL WEB AUDIO FOLEY ==================== */
(function (global) {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.noiseBuf = null;
      this.pourNode = null;
      this.pourGain = null;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.noiseBuf = this._makeNoiseBuffer(2.0);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _makeNoiseBuffer(seconds) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * seconds);
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buf;
    }

    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled) this.stopPour();
      return this.enabled;
    }

    startPour(isSoda, isViscous) {
      const ctx = this.ensure();
      if (!ctx) return;
      this.stopPour();
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = isSoda ? 2600 : isViscous ? 650 : 1250;
      filter.Q.value = isSoda ? 1.1 : 2.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(isSoda ? 0.065 : isViscous ? 0.022 : 0.042, ctx.currentTime + 0.14);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();

      this.pourNode = { src, filter };
      this.pourGain = gain;
    }

    updatePourPitch(fillRatio) {
      if (!this.pourNode || !this.ctx) return;
      const base = 950 + fillRatio * 750;
      this.pourNode.filter.frequency.setTargetAtTime(base, this.ctx.currentTime, 0.08);
    }

    stopPour() {
      if (this.pourGain && this.ctx) {
        try {
          const now = this.ctx.currentTime;
          this.pourGain.gain.cancelScheduledValues(now);
          this.pourGain.gain.setTargetAtTime(0.0001, now, 0.05);
          const node = this.pourNode;
          setTimeout(() => {
            try {
              node && node.src.stop();
            } catch (e) {}
          }, 180);
        } catch (e) {}
      }
      this.pourNode = null;
      this.pourGain = null;
    }

    playDrip(pitchScale = 1) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(620 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(1480 * pitchScale, now + 0.065);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.05, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    }

    playIceClink(intensity = 1) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const freqs = [2450, 3890, 5210];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * (0.94 + Math.random() * 0.12), now);
        const amp = (0.032 / (idx + 1)) * intensity;
        gain.gain.setValueAtTime(amp, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09 + idx * 0.03);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
      });
    }

    playStirClink() {
      this.playIceClink(0.32);
    }

    playShakeHit() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 3400 + Math.random() * 900;
      filter.Q.value = 1.6;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.1);
    }

    playMuddle() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(68, now + 0.09);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    }

    playFinishChime() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      [880, 1318.5, 1760].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.0001, now + i * 0.07);
        gain.gain.linearRampToValueAtTime(0.03, now + i * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.6);
      });
    }
  }

  global.MixAudio = new SoundEngine();
})(window);
