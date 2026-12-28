/* ==================== PHYSICAL-MODELING WEB AUDIO COCKTAIL FOLEY ==================== */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  // Authentic inharmonic modal frequency ratios per real bar vessel
  const GLASS_MODES = {
    rocks: { f0: 1180, ratios: [1.0, 1.49, 2.31, 3.16], decay: 0.21, woodiness: 0.35 },
    highball: { f0: 1380, ratios: [1.0, 1.44, 2.24, 3.08], decay: 0.24, woodiness: 0.25 },
    coupe: { f0: 1820, ratios: [1.0, 1.54, 2.42, 3.41], decay: 0.32, woodiness: 0.12 },
    martini: { f0: 1940, ratios: [1.0, 1.57, 2.48, 3.52], decay: 0.34, woodiness: 0.1 },
    flute: { f0: 2120, ratios: [1.0, 1.52, 2.46, 3.58], decay: 0.36, woodiness: 0.08 },
    hurricane: { f0: 1320, ratios: [1.0, 1.47, 2.28, 3.14], decay: 0.25, woodiness: 0.22 },
    mule: { f0: 960, ratios: [1.0, 1.56, 2.18, 2.94], decay: 0.12, woodiness: 0.42 },
    irish: { f0: 1460, ratios: [1.0, 1.48, 2.32, 3.18], decay: 0.26, woodiness: 0.24 },
    mixing: { f0: 1290, ratios: [1.0, 1.46, 2.27, 3.12], decay: 0.23, woodiness: 0.3 },
    shaker: { f0: 840, ratios: [1.0, 1.58, 2.13, 2.89, 3.74], decay: 0.085, woodiness: 0.5 },
  };

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.enabled = true;
      this.master = null;
      this.dryBus = null;
      this.wetBus = null;
      this.whiteBuf = null;
      this.pinkBuf = null;
      this.crackleBuf = null;

      // Active continuous sound rigs
      this.pourRig = null;
      this.stirRig = null;
      this.sugarRig = null;
      this.sodaFizzRig = null;
    }

    ensure() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this._initGraph();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    _initGraph() {
      const ctx = this.ctx;
      // Warm master chain: gentle compressor -> warm high-shelf roll-off -> output
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;

      const warmth = ctx.createBiquadFilter();
      warmth.type = 'highshelf';
      warmth.frequency.value = 7200;
      warmth.gain.value = -2.5;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.58;

      masterGain.connect(warmth);
      warmth.connect(comp);
      comp.connect(ctx.destination);
      this.master = masterGain;

      // Dry + intimate wooden bar-room early-reflection reverb bus
      this.dryBus = ctx.createGain();
      this.dryBus.gain.value = 0.88;
      this.dryBus.connect(this.master);

      this.wetBus = ctx.createGain();
      this.wetBus.gain.value = 0.24;
      const convolver = ctx.createConvolver();
      convolver.buffer = this._makeBarRoomIR(0.46);
      this.wetBus.connect(convolver);
      convolver.connect(this.master);

      // Pre-generate acoustic noise textures (white, pink, micro-effervescent crackle)
      this.whiteBuf = this._makeWhiteNoise(2.4);
      this.pinkBuf = this._makePinkNoise(2.8);
      this.crackleBuf = this._makeEffervescentCrackle(2.5);
    }

    // Synthesize warm intimate late-night wood/stone room Impulse Response (0.46s)
    _makeBarRoomIR(durationSec) {
      const ctx = this.ctx;
      const sr = ctx.sampleRate;
      const len = Math.floor(sr * durationSec);
      const buf = ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let lp = 0;
        // Distinct early reflections (countertop bounce at 3.5ms, backbar at 11ms, ceiling at 22ms)
        const taps = [
          [0.0035, 0.42],
          [0.011, 0.28],
          [0.019, 0.19],
          [0.031, 0.13],
        ];
        for (const [t, g] of taps) {
          const idx = Math.floor(t * sr) + (ch === 1 ? 14 : 0);
          if (idx < len) d[idx] += g * (Math.random() > 0.5 ? 1 : -1);
        }
        // Soft exponentially decaying warm room tail
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const env = Math.exp(-t * 8.8) * Math.min(1, t / 0.008);
          const n = (Math.random() * 2 - 1) * env * 0.26;
          // 1-pole low-pass so high frequencies damp warmly like wood & velvet
          lp = lp * 0.62 + n * 0.38;
          d[i] += lp;
        }
      }
      return buf;
    }

    _makeWhiteNoise(seconds) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * seconds);
      const buf = this.ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    }

    // True Voss-McCartney / Paul Kellet pink noise (-3 dB/octave, organic water/air texture)
    _makePinkNoise(seconds) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * seconds);
      const buf = this.ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.96900 * b2 + w * 0.1538520;
        b3 = 0.86650 * b3 + w * 0.3104856;
        b4 = 0.55000 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.0168980;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
      return buf;
    }

    // Real discrete CO2 soda micro-bubble pops (~85 crisp individual snaps/sec, NOT dense static hiss!)
    _makeEffervescentCrackle(seconds) {
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * seconds);
      const buf = this.ctx.createBuffer(1, len, sr);
      const d = buf.getChannelData(0);
      let cooldown = 0;
      for (let i = 0; i < len; i++) {
        if (cooldown > 0) {
          cooldown--;
          continue;
        }
        // ~80-95 crisp micro-bubble pops per second (distinct airy sparkle, zero static hiss!)
        if (Math.random() < 0.0024) {
          const amp = (0.35 + Math.random() * 0.65) * (Math.random() < 0.5 ? 1 : -1);
          const popLen = 16 + Math.floor(Math.random() * 20); // 0.36-0.82ms crisp sparkling bubble burst
          const freqRad = 0.42 + Math.random() * 0.58;
          for (let k = 0; k < popLen && i + k < len; k++) {
            const env = Math.exp(-k / (popLen * 0.36));
            d[i + k] += amp * env * Math.sin(k * freqRad + 0.5);
          }
          // Minimum spacing ~2.5-6ms keeps every bubble pop discrete and sparkling!
          cooldown = 110 + Math.floor(Math.random() * 170);
        }
      }
      return buf;
    }

    _connectOut(node, wetScale = 1.0) {
      node.connect(this.dryBus);
      if (wetScale > 0) {
        if (wetScale === 1.0) {
          node.connect(this.wetBus);
        } else {
          const g = this.ctx.createGain();
          g.gain.value = wetScale;
          node.connect(g);
          g.connect(this.wetBus);
        }
      }
    }

    toggle() {
      this.enabled = !this.enabled;
      if (!this.enabled) this.stopAllContinuous();
      return this.enabled;
    }

    stopAllContinuous() {
      this.stopPour();
      this.stopStir();
      this.stopSugarPour();
      this.stopSodaFizz();
    }

    // ==================== 1. ZERO-HISS PHYSICAL LIQUID POURING (VAN DEN DOEL MINNAERT BUBBLE CLUSTERS) ====================
    startPour(optsOrSoda, legacyViscous) {
      const ctx = this.ensure();
      if (!ctx) return;
      this.stopPour();

      const opts =
        typeof optsOrSoda === 'object' && optsOrSoda !== null
          ? optsOrSoda
          : { isSoda: !!optsOrSoda, isViscous: !!legacyViscous };

      const isSoda = !!opts.isSoda;
      const isViscous = !!opts.isViscous;
      const isCitrus = !!opts.isCitrus;
      const glassType = opts.glassType || 'rocks';
      const isShaker = glassType === 'shaker';
      const now = ctx.currentTime;

      // Dedicated hand-squeezed citrus foley (completely distinct from bottle pouring!)
      if (isCitrus) {
        this._startCitrusSqueeze(isShaker);
        return;
      }

      // Dedicated pour bus: ALL Minnaert bubbles route through a rising Helmholtz glass-cavity formant!
      // NO broadband mid/high noise is injected at all -> eliminates "沙沙声" completely!
      const pourInput = ctx.createGain();
      pourInput.gain.setValueAtTime(0.0001, now);
      pourInput.gain.linearRampToValueAtTime(1.0, now + 0.08);

      // Gentle low-pass smoothing to keep bubbles velvety & intimate (never booming or harsh)
      const smoothLP = ctx.createBiquadFilter();
      smoothLP.type = 'lowpass';
      smoothLP.frequency.value = isViscous ? 1200 : isSoda ? 3600 : 2500;
      smoothLP.Q.value = 0.65;

      // Subtle rising Helmholtz glass cavity resonance peaking filter (+4 dB warm, not loud!)
      const cavityPeak = ctx.createBiquadFilter();
      cavityPeak.type = 'peaking';
      cavityPeak.frequency.value = isShaker ? 420 : isViscous ? 360 : 520;
      cavityPeak.Q.value = 2.6;
      cavityPeak.gain.value = isShaker ? 3.2 : 4.0;

      // Gentle upper harmonic warmth
      const cavityPeak2 = ctx.createBiquadFilter();
      cavityPeak2.type = 'peaking';
      cavityPeak2.frequency.value = isShaker ? 860 : 1080;
      cavityPeak2.Q.value = 2.2;
      cavityPeak2.gain.value = 1.8;

      pourInput.connect(smoothLP);
      smoothLP.connect(cavityPeak);
      cavityPeak.connect(cavityPeak2);
      this._connectOut(cavityPeak2, 0.78);

      // Crisp discrete CO2 sparkling bubble pops for Soda Water (sparse snaps, ZERO continuous hiss!)
      let fizzSrc = null;
      let fizzGain = null;
      if (isSoda) {
        fizzSrc = ctx.createBufferSource();
        fizzSrc.buffer = this.crackleBuf;
        fizzSrc.loop = true;
        const fizzBP = ctx.createBiquadFilter();
        fizzBP.type = 'bandpass';
        fizzBP.frequency.value = 5200;
        fizzBP.Q.value = 0.85;
        fizzGain = ctx.createGain();
        fizzGain.gain.setValueAtTime(0.0001, now);
        fizzGain.gain.linearRampToValueAtTime(0.42, now + 0.14);
        fizzSrc.connect(fizzBP);
        fizzBP.connect(fizzGain);
        this._connectOut(fizzGain, 0.45);
        fizzSrc.start(now, Math.random() * 1.2);
      }

      const rig = {
        pourInput,
        cavityPeak,
        cavityPeak2,
        fizzSrc,
        fizzGain,
        isSoda,
        isViscous,
        isCitrus,
        isShaker,
        fillRatio: opts.fillRatio || 0,
        flowIntensity: 0.78,
        stopped: false,
        timer: null,
        lastScheduleTime: now,
      };
      this.pourRig = rig;

      // Sample-accurate lookahead scheduler (distinct lively liquid bubbles at gentle bar volume)
      const batchSec = 0.045;
      const scheduleBatch = () => {
        if (rig.stopped || !this.ctx || !this.enabled) return;
        const tNow = this.ctx.currentTime;
        const startT = Math.max(tNow + 0.004, rig.lastScheduleTime);
        rig.lastScheduleTime = startT + batchSec;

        const intensity = clamp(rig.flowIntensity, 0.12, 1.0);
        const fRatio = clamp(rig.fillRatio, 0, 0.96);

        // Distinct articulate bubbling rate (~65-95 bubbles/sec so individual water bubbles stay clear!)
        const rate = rig.isViscous
          ? 1.9
          : rig.isCitrus
          ? 2.6
          : rig.isSoda
          ? 4.4
          : 3.3;
        const count = Math.max(1, Math.round(rate * intensity * (0.75 + Math.random() * 0.5)));

        // Base glass-cavity pitch climbs smoothly as liquid fills the glass
        const cavityShift = 1.0 + Math.pow(fRatio, 1.35) * (rig.isShaker ? 0.95 : 1.35);

        for (let i = 0; i < count; i++) {
          const offset = Math.random() * batchSec;
          const tBubble = startT + offset;

          let rMin = 1.25;
          let rMax = 6.0;
          if (rig.isViscous) {
            rMin = 3.4;
            rMax = 8.4;
          } else if (rig.isSoda) {
            rMin = 0.8;
            rMax = 4.0;
          } else if (rig.isCitrus) {
            rMin = 1.5;
            rMax = 5.0;
          }

          const u = Math.random();
          const radiusMm = rMin * Math.pow(rMax / rMin, u);

          const rawF0 = (2550 / radiusMm) * (0.86 + Math.random() * 0.28);
          const f0 = clamp(rawF0 * (0.72 + cavityShift * 0.34), 195, rig.isSoda ? 4000 : 2500);
          const decaySec = clamp(0.011 + radiusMm * 0.007, 0.012, 0.056);
          const riseRatio = rig.isViscous ? 1.12 + Math.random() * 0.1 : 1.22 + Math.random() * 0.24;

          const sizeWeight = Math.pow(radiusMm / rMax, 0.5);
          const baseAmp = rig.isViscous ? 0.036 : rig.isCitrus ? 0.038 : rig.isSoda ? 0.038 : 0.044;
          const amp = baseAmp * intensity * (0.38 + sizeWeight * 0.62) * (0.62 + Math.random() * 0.5);

          this._spawnPourBubble(rig.pourInput, tBubble, f0, decaySec, amp, riseRatio);
        }

        // Gentle warm hollow glugs (~6-8/sec)
        if (Math.random() < (rig.isViscous ? 0.45 : 0.38) * intensity) {
          const tGlug = startT + Math.random() * batchSec;
          const glugF = (210 + fRatio * 340) * (0.85 + Math.random() * 0.3);
          this._spawnPourBubble(rig.pourInput, tGlug, glugF, 0.048, 0.046 * intensity, 1.26);
        }

        rig.timer = setTimeout(scheduleBatch, 35);
      };

      scheduleBatch();
    }

    // Sample-accurate single liquid Minnaert bubble routed into the glass cavity bus
    _spawnPourBubble(destNode, tStart, f0, decaySec, amp, riseRatio) {
      const ctx = this.ctx;
      if (!ctx || !this.enabled) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, tStart);
      osc.frequency.exponentialRampToValueAtTime(clamp(f0 * riseRatio, 180, 6800), tStart + decaySec);

      // Soft rounded liquid attack (2.5ms) + pure exponential decay (no clicks, no harshness!)
      gain.gain.setValueAtTime(0.0001, tStart);
      gain.gain.linearRampToValueAtTime(amp, tStart + 0.0028);
      gain.gain.exponentialRampToValueAtTime(0.0001, tStart + decaySec + 0.004);

      osc.connect(gain);
      gain.connect(destNode);
      osc.start(tStart);
      osc.stop(tStart + decaySec + 0.01);
    }

    // Standalone Minnaert bubble (used for ice plunge splashes)
    _spawnMinnaertBubble(f0, durationSec, amp, riseRatio = 1.48) {
      const ctx = this.ctx;
      if (!ctx || !this.enabled) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(clamp(f0, 140, 5200), now);
      osc.frequency.exponentialRampToValueAtTime(clamp(f0 * riseRatio, 180, 6800), now + durationSec);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(amp, now + 0.0028);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.006);

      osc.connect(gain);
      this._connectOut(gain, 0.65);
      osc.start(now);
      osc.stop(now + durationSec + 0.012);
    }

    // Dedicated Hand-Squeezed Fresh Citrus Foley:
    // 3 rhythmic juicy pulp-vesicle squishes + bright thin juice droplet patter (NO hollow bottle pour!)
    _startCitrusSqueeze(isShaker) {
      const ctx = this.ctx;
      if (!ctx || !this.enabled) return;
      const now = ctx.currentTime;

      const pourInput = ctx.createGain();
      pourInput.gain.setValueAtTime(1.0, now);
      this._connectOut(pourInput, 0.7);

      const rig = {
        pourInput,
        isCitrus: true,
        isSoda: false,
        stopped: false,
        timers: [],
      };
      this.pourRig = rig;

      // Trigger 3 rhythmic hand squeezes matching the visual citrus compression (0ms, 390ms, 780ms)
      const squeezeOffsetsMs = [0, 395, 790];
      squeezeOffsetsMs.forEach((delayMs, idx) => {
        const tid = setTimeout(() => {
          if (rig.stopped || !this.ctx || !this.enabled) return;
          const t0 = this.ctx.currentTime;
          const strength = idx === 1 ? 1.0 : idx === 0 ? 0.92 : 0.78;

          // 1. Wet juicy fruit-flesh squish formant sweep ("滋唧"果肉挤压声)
          const sqSrc = this.ctx.createBufferSource();
          sqSrc.buffer = this.pinkBuf;
          const sqBp = this.ctx.createBiquadFilter();
          sqBp.type = 'bandpass';
          sqBp.Q.value = 5.4; // wet narrow pulpy resonance
          sqBp.frequency.setValueAtTime(580 + idx * 45, t0);
          sqBp.frequency.exponentialRampToValueAtTime(1540 + idx * 80, t0 + 0.075);
          sqBp.frequency.exponentialRampToValueAtTime(760, t0 + 0.19);

          const sqGain = this.ctx.createGain();
          sqGain.gain.setValueAtTime(0.0001, t0);
          sqGain.gain.linearRampToValueAtTime(0.24 * strength, t0 + 0.032);
          sqGain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.21);

          sqSrc.connect(sqBp);
          sqBp.connect(sqGain);
          sqGain.connect(pourInput);
          sqSrc.start(t0, Math.random() * 1.4);
          sqSrc.stop(t0 + 0.23);

          // 2. Tiny bursting citrus juice-vesicle micro-snaps during peak grip pressure
          const snapCount = 6;
          for (let s = 0; s < snapCount; s++) {
            const st = 0.015 + s * 0.022 + Math.random() * 0.012;
            this._playNoiseBurst(2600 + Math.random() * 2100, 3.6, 0.011, 0.056 * strength, 0.35, st);
          }

          // 3. Bright thin falling citrus juice droplet patter ("滴答-滴答") — high, crisp, zero bottle glugs!
          const dropCount = idx === 2 ? 5 : 7;
          for (let d = 0; d < dropCount; d++) {
            const dt = 0.045 + d * 0.038 + Math.random() * 0.018;
            const f0 = (isShaker ? 1050 : 1320) + Math.random() * 980;
            const decay = 0.013 + Math.random() * 0.008;
            const amp = (0.068 - d * 0.004) * strength * (0.7 + Math.random() * 0.4);
            this._spawnPourBubble(pourInput, t0 + dt, f0, decay, amp, 1.46 + Math.random() * 0.24);
          }
        }, delayMs);
        rig.timers.push(tid);
      });
    }

    updatePourPitch(fillRatio, flowIntensity = 0.85) {
      const rig = this.pourRig;
      if (!rig || !this.ctx || rig.isCitrus) return;
      const f = clamp(fillRatio, 0, 0.96);
      rig.fillRatio = f;
      rig.flowIntensity = flowIntensity;

      const now = this.ctx.currentTime;
      // Smoothly lift glass Helmholtz cavity formant as liquid fills up
      const cav1 = rig.isViscous
        ? 340 + f * 280
        : rig.isShaker
        ? 390 + Math.pow(f, 1.45) * 620
        : 480 + Math.pow(f, 1.55) * 980;
      rig.cavityPeak.frequency.setTargetAtTime(cav1, now, 0.06);
      rig.cavityPeak2.frequency.setTargetAtTime(cav1 * 2.08, now, 0.06);
    }

    stopPour() {
      const rig = this.pourRig;
      if (!rig || !this.ctx) return;
      rig.stopped = true;
      if (rig.timer) clearTimeout(rig.timer);
      if (rig.timers) rig.timers.forEach((id) => clearTimeout(id));

      const now = this.ctx.currentTime;
      try {
        rig.pourInput.gain.cancelScheduledValues(now);
        rig.pourInput.gain.setTargetAtTime(0.0001, now, 0.045);
        if (rig.fizzGain) {
          rig.fizzGain.gain.cancelScheduledValues(now);
          rig.fizzGain.gain.setTargetAtTime(0.0001, now, 0.12);
          const fSrc = rig.fizzSrc;
          setTimeout(() => {
            try { fSrc && fSrc.stop(); } catch (e) {}
          }, 320);
        }
      } catch (e) {}

      // For soda water, leave a crisp delicate 3.8s sparkling CO2 bubble shimmer!
      if (rig.isSoda) {
        this._triggerSodaAfterFizz();
      }
      this.pourRig = null;
    }

    _triggerSodaAfterFizz() {
      const ctx = this.ctx;
      if (!ctx || !this.enabled) return;
      this.stopSodaFizz();
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.crackleBuf;
      src.loop = true;
      src.playbackRate.value = 0.82;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 5600;
      bp.Q.value = 0.9;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.32, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

      src.connect(bp);
      bp.connect(g);
      this._connectOut(g, 0.35);
      src.start(now, Math.random());
      src.stop(now + 3.9);
      this.sodaFizzRig = { src, g };
    }

    stopSodaFizz() {
      if (this.sodaFizzRig) {
        try { this.sodaFizzRig.src.stop(); } catch (e) {}
        this.sodaFizzRig = null;
      }
    }

    // ==================== 2. REALISTIC DROPLET PLIP (MINNAERT IMPULSE) ====================
    playDrip(pitchScale = 1, intensity = 1) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Tiny 3ms surface-breaking water contact tick
      this._playNoiseBurst(1800 * pitchScale, 2.2, 0.009, 0.022 * intensity, 0.35);

      // Authentic brief upward Minnaert cavity pinch chirp ("plip!") 3ms later
      const f0 = (780 + Math.random() * 240) * pitchScale;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f0, now + 0.003);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.72, now + 0.029);

      gain.gain.setValueAtTime(0.0001, now + 0.003);
      gain.gain.linearRampToValueAtTime(0.068 * intensity, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

      osc.connect(gain);
      this._connectOut(gain, 0.9);
      osc.start(now + 0.003);
      osc.stop(now + 0.042);
    }

    // ==================== 3. CRYSTAL GLASS + ICE CLINK & SPLASH ====================
    playIceClink(intensity = 1, style = 'cubes', glassType = 'rocks', hasLiquid = true) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;

      if (style === 'crushed') {
        // Cascading crisp granular crushed-ice crunch (6-8 tiny brittle shards!)
        const shards = 6;
        for (let i = 0; i < shards; i++) {
          const delay = i * 0.016 + Math.random() * 0.012;
          this._playNoiseBurst(3800 + Math.random() * 3400, 1.8, 0.018, 0.042 * intensity, 0.45, delay);
          if (i % 2 === 0) {
            this._ringVesselModes(glassType, 0.14 * intensity, delay, 0.35);
          }
        }
        return;
      }

      // Layer 1: Brittle sharp ice-contact transient (3-7ms)
      this._playNoiseBurst(style === 'king' ? 2800 : 4600, 2.0, 0.014, 0.085 * intensity, 0.6);

      // Layer 2: Authentic inharmonic crystal glass modal ring (damped slightly if liquid is inside)
      const damping = hasLiquid ? 0.58 : 1.0;
      const glassAmp = (style === 'king' ? 0.55 : 0.42) * intensity;
      this._ringVesselModes(glassType, glassAmp, 0, damping);

      // Layer 3: Liquid plunge splash when ice drops into cocktail
      if (hasLiquid) {
        const plungeBase = style === 'king' ? 240 : 380;
        this._spawnMinnaertBubble(plungeBase, 0.046, 0.055 * intensity, 1.48);
        setTimeout(() => {
          if (!this.enabled) return;
          this._spawnMinnaertBubble(plungeBase * 1.75 + Math.random() * 140, 0.032, 0.035 * intensity, 1.62);
        }, 38);
      }

      // Layer 4: Secondary micro-bounce settle clink (ice bobbing against glass wall!)
      if (intensity > 0.5) {
        const bounceDelay = 0.075 + Math.random() * 0.045;
        this._playNoiseBurst(5200, 2.4, 0.01, 0.035 * intensity, 0.4, bounceDelay);
        this._ringVesselModes(glassType, glassAmp * 0.36, bounceDelay, damping * 0.7);
      }
    }

    // Ring physical inharmonic modal frequencies of a real glass / steel tin
    _ringVesselModes(glassType, intensity, delaySec = 0, decayScale = 1.0) {
      const ctx = this.ctx;
      if (!ctx || !this.enabled) return;
      const spec = GLASS_MODES[glassType] || GLASS_MODES.rocks;
      const t0 = ctx.currentTime + delaySec;
      const detune = 0.96 + Math.random() * 0.08;

      spec.ratios.forEach((ratio, idx) => {
        const freq = spec.f0 * ratio * detune;
        // Upper overtones decay much faster than the fundamental!
        const modeDecay = Math.max(0.018, (spec.decay * decayScale) / Math.pow(idx + 1, 1.55));
        const amp = (0.048 / Math.pow(idx + 1, 1.35)) * intensity;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t0);

        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(amp, t0 + 0.0018);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + modeDecay);

        osc.connect(gain);
        this._connectOut(gain, 0.95);
        osc.start(t0);
        osc.stop(t0 + modeDecay + 0.015);

        // Subtle physical modal doublet (+6Hz beat) on fundamental for realistic crystal shimmer
        if (idx === 0 && glassType !== 'shaker' && amp > 0.008) {
          const osc2 = ctx.createOscillator();
          const gain2 = ctx.createGain();
          osc2.type = 'sine';
          osc2.frequency.setValueAtTime(freq + 6.5, t0);
          gain2.gain.setValueAtTime(0.0001, t0);
          gain2.gain.linearRampToValueAtTime(amp * 0.42, t0 + 0.002);
          gain2.gain.exponentialRampToValueAtTime(0.0001, t0 + modeDecay * 0.85);
          osc2.connect(gain2);
          this._connectOut(gain2, 0.95);
          osc2.start(t0);
          osc2.stop(t0 + modeDecay + 0.01);
        }
      });
    }

    // ==================== 4. CONTINUOUS VELOCITY-DRIVEN BAR SPOON STIRRING (ZERO HISS) ====================
    startStir(glassType = 'rocks') {
      const ctx = this.ensure();
      if (!ctx) return;
      this.stopStir();
      const now = ctx.currentTime;

      // Deep muffled swirling liquid mass (< 320Hz ONLY — zero high-frequency hiss!)
      const swirlSrc = ctx.createBufferSource();
      swirlSrc.buffer = this.pinkBuf;
      swirlSrc.loop = true;
      swirlSrc.playbackRate.value = 0.65;

      const swirlFilter = ctx.createBiquadFilter();
      swirlFilter.type = 'lowpass';
      swirlFilter.frequency.value = 280;
      swirlFilter.Q.value = 1.4;

      const swirlGain = ctx.createGain();
      swirlGain.gain.setValueAtTime(0.0001, now);

      swirlSrc.connect(swirlFilter);
      swirlFilter.connect(swirlGain);
      this._connectOut(swirlGain, 0.55);
      swirlSrc.start(now, Math.random());

      const rig = {
        glassType,
        swirlSrc,
        swirlFilter,
        swirlGain,
        omega: 0,
        stopped: false,
        bubbleTimer: null,
      };
      this.stirRig = rig;

      // Gentle swirling micro-bubbles as ice tumbles in the vortex
      const stirBubbleTick = () => {
        if (rig.stopped || !this.ctx || !this.enabled) return;
        const speedNorm = clamp(Math.abs(rig.omega) / 10, 0, 1.1);
        if (speedNorm > 0.22 && Math.random() < speedNorm * 0.7) {
          const f = 320 + Math.random() * 520 + speedNorm * 240;
          this._spawnMinnaertBubble(f, 0.024 + Math.random() * 0.018, 0.016 * speedNorm, 1.24);
        }
        rig.bubbleTimer = setTimeout(stirBubbleTick, 65 + Math.random() * 75);
      };
      rig.bubbleTimer = setTimeout(stirBubbleTick, 80);
    }

    updateStir(omega, phase) {
      const rig = this.stirRig;
      if (!rig || !this.ctx) return;
      rig.omega = omega;
      const now = this.ctx.currentTime;
      const speedNorm = clamp(Math.abs(omega) / 10, 0, 1.15);
      const pulse = 0.72 + 0.28 * Math.sin(phase * 2);

      rig.swirlFilter.frequency.setTargetAtTime(190 + speedNorm * 165 + Math.sin(phase) * 35, now, 0.06);
      rig.swirlGain.gain.setTargetAtTime(speedNorm * 0.036 * pulse, now, 0.07);
    }

    // Ultra-delicate damped ice-against-spoon/glass micro-tink while stirring
    playStirClink(glassType = 'rocks') {
      const ctx = this.ensure();
      if (!ctx) return;
      const type = (this.stirRig && this.stirRig.glassType) || glassType;
      this._playNoiseBurst(5600 + Math.random() * 1400, 3.2, 0.007, 0.026, 0.45);
      this._ringVesselModes(type, 0.24, 0, 0.38);
    }

    stopStir() {
      const rig = this.stirRig;
      if (!rig || !this.ctx) return;
      rig.stopped = true;
      if (rig.bubbleTimer) clearTimeout(rig.bubbleTimer);
      const now = this.ctx.currentTime;
      try {
        rig.swirlGain.gain.cancelScheduledValues(now);
        rig.swirlGain.gain.setTargetAtTime(0.0001, now, 0.05);
        setTimeout(() => {
          try { rig.swirlSrc.stop(); } catch (e) {}
        }, 220);
      } catch (e) {}
      this.stirRig = null;
    }

    // ==================== 5. REALISTIC BOSTON SHAKER RATTLE (UP/DOWN STROKE ALTERNATION) ====================
    playShakeHit(isUpstroke = true, speedNorm = 0.85) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const vel = clamp(speedNorm, 0.4, 1.25);

      // Part 1: Liquid-and-ice slosh swoosh sweeping across the tin (45ms)
      const swooshSrc = ctx.createBufferSource();
      swooshSrc.buffer = this.pinkBuf;
      const swBp = ctx.createBiquadFilter();
      swBp.type = 'bandpass';
      swBp.Q.value = 1.4;
      const startF = isUpstroke ? 820 : 640;
      const endF = isUpstroke ? 2500 : 1850;
      swBp.frequency.setValueAtTime(startF, now);
      swBp.frequency.exponentialRampToValueAtTime(endF, now + 0.048);

      const swGain = ctx.createGain();
      swGain.gain.setValueAtTime(0.0001, now);
      swGain.gain.linearRampToValueAtTime(0.095 * vel, now + 0.018);
      swGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
      swooshSrc.connect(swBp);
      swBp.connect(swGain);
      this._connectOut(swGain, 0.55);
      swooshSrc.start(now, Math.random() * 1.5);
      swooshSrc.stop(now + 0.075);

      // Part 2: Staggered cluster of 4 brittle ice cubes slamming the stainless tin end!
      const impactBase = 0.022;
      const offsets = [0, 0.009, 0.019, 0.032];
      offsets.forEach((off, idx) => {
        const amp = (idx === 0 ? 0.085 : 0.052 - idx * 0.008) * vel;
        const f = (isUpstroke ? 4600 : 3700) + Math.random() * 2200;
        this._playNoiseBurst(f, 1.7, 0.016, amp, 0.5, impactBase + off);
      });

      // Part 3: Damped hollow stainless-steel tin body thud & short metallic ring
      this._ringVesselModes('shaker', (isUpstroke ? 0.34 : 0.28) * vel, impactBase, isUpstroke ? 0.85 : 0.72);
      // Low mass thump of the ice pack hitting the steel cap/bottom
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(isUpstroke ? 240 : 185, now + impactBase);
      thud.frequency.exponentialRampToValueAtTime(88, now + impactBase + 0.038);
      thudGain.gain.setValueAtTime(0.0001, now + impactBase);
      thudGain.gain.linearRampToValueAtTime(0.07 * vel, now + impactBase + 0.004);
      thudGain.gain.exponentialRampToValueAtTime(0.0001, now + impactBase + 0.045);
      thud.connect(thudGain);
      this._connectOut(thudGain, 0.35);
      thud.start(now + impactBase);
      thud.stop(now + impactBase + 0.05);
    }

    // ==================== 6. MUDDLING, GRANULAR SUGAR, MINT & CITRUS MIST ====================
    playMuddle(hasSugar = true) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Dull walnut-wood press thump against glass bottom (low filtered noise + soft body resonance)
      this._playNoiseBurst(220, 1.5, 0.06, 0.12, 0.35);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, now);
      osc.frequency.exponentialRampToValueAtTime(62, now + 0.055);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
      osc.connect(g);
      this._connectOut(g, 0.3);
      osc.start(now);
      osc.stop(now + 0.075);

      // Gritty sugar crystal crunch under wood press!
      if (hasSugar) {
        for (let i = 0; i < 4; i++) {
          this._playNoiseBurst(3400 + Math.random() * 2800, 1.9, 0.022, 0.038, 0.25, 0.01 + i * 0.016);
        }
      }
    }

    // Fine sugar sprinkling onto dry glass bottom
    startSugarPour() {
      const ctx = this.ensure();
      if (!ctx) return;
      this.stopSugarPour();
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.crackleBuf;
      src.loop = true;
      src.playbackRate.value = 1.25;

      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 6400;
      hp.Q.value = 0.8;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.1);

      src.connect(hp);
      hp.connect(gain);
      this._connectOut(gain, 0.35);
      src.start(now, Math.random());
      this.sugarRig = { src, gain };
    }

    stopSugarPour() {
      const rig = this.sugarRig;
      if (!rig || !this.ctx) return;
      const now = this.ctx.currentTime;
      try {
        rig.gain.gain.cancelScheduledValues(now);
        rig.gain.gain.setTargetAtTime(0.0001, now, 0.04);
        setTimeout(() => {
          try { rig.src.stop(); } catch (e) {}
        }, 160);
      } catch (e) {}
      this.sugarRig = null;
    }

    // Soft papery fresh mint leaf rustle
    playMintDrop() {
      const ctx = this.ensure();
      if (!ctx) return;
      for (let i = 0; i < 4; i++) {
        this._playNoiseBurst(2200 + Math.random() * 1400, 1.6, 0.045, 0.024, 0.3, i * 0.09);
      }
    }

    // Delicate airy citrus peel oil mist spritz ("tsss")!
    playCitrusMist() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.whiteBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 7400;
      hp.Q.value = 1.1;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.042, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
      src.connect(hp);
      hp.connect(gain);
      this._connectOut(gain, 0.3);
      src.start(now, Math.random());
      src.stop(now + 0.11);
    }

    // Realistic garnish contact sound tailored to each garnish type
    playGarnishPlace(garnishType, glassType = 'rocks') {
      const ctx = this.ensure();
      if (!ctx) return;
      if (garnishType === 'olivePick') {
        this.playDrip(1.08, 0.72);
        this._ringVesselModes(glassType, 0.18, 0.03, 0.6);
      } else if (garnishType === 'mintSprig') {
        this._playNoiseBurst(3200, 1.8, 0.03, 0.028, 0.35);
      } else if (garnishType === 'orangeCherry') {
        this._playNoiseBurst(4200, 2.2, 0.012, 0.032, 0.4);
        this._ringVesselModes(glassType, 0.16, 0, 0.45);
      } else {
        // Citrus peel or lime wheel tucking gently onto crystal rim
        this._playNoiseBurst(2600, 2.0, 0.015, 0.026, 0.35);
        this._ringVesselModes(glassType, 0.12, 0, 0.5);
      }
    }

    // Chilled serving glass gliding smoothly across walnut wood counter
    playGlassSlide() {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.pinkBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(520, now);
      bp.frequency.exponentialRampToValueAtTime(340, now + 0.36);
      bp.Q.value = 2.6;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.048, now + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      src.connect(bp);
      bp.connect(g);
      this._connectOut(g, 0.45);
      src.start(now, Math.random());
      src.stop(now + 0.42);
    }

    // Classy finished-drink acoustic signature: crystal glass settling gently onto walnut bar!
    // (Replaces synthetic electronic 3-note chime!)
    playFinishChime(glassType = 'rocks') {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Soft resonant dark-walnut countertop tap
      const wood = ctx.createOscillator();
      const woodG = ctx.createGain();
      wood.type = 'sine';
      wood.frequency.setValueAtTime(145, now);
      wood.frequency.exponentialRampToValueAtTime(72, now + 0.048);
      woodG.gain.setValueAtTime(0.0001, now);
      woodG.gain.linearRampToValueAtTime(0.09, now + 0.004);
      woodG.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
      wood.connect(woodG);
      this._connectOut(woodG, 0.65);
      wood.start(now);
      wood.stop(now + 0.075);

      // Subtle crystal touch shimmer right on settle
      this._playNoiseBurst(3400, 2.4, 0.012, 0.025, 0.5);
      this._ringVesselModes(glassType, 0.28, 0.006, 0.72);
    }

    // Internal helper: filtered transient noise burst
    _playNoiseBurst(freq, Q, durSec, amp, wetScale = 0.5, delaySec = 0) {
      const ctx = this.ctx;
      if (!ctx || !this.enabled) return;
      const t0 = ctx.currentTime + delaySec;
      const src = ctx.createBufferSource();
      src.buffer = this.whiteBuf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = clamp(freq, 80, 11000);
      bp.Q.value = Q;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(amp, t0 + Math.min(0.003, durSec * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);

      src.connect(bp);
      bp.connect(g);
      this._connectOut(g, wetScale);
      src.start(t0, Math.random() * 1.4);
      src.stop(t0 + durSec + 0.01);
    }
  }

  global.MixAudio = new SoundEngine();
})(window);
