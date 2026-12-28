/* ==================== REAL-TIME FLUID, WAVE, STRATA & ICE PHYSICS ==================== */
(function (global) {
  'use strict';

  const WAVE_N = 48;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rgbaStr(rgb, a) {
    return `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamp(a, 0, 1).toFixed(3)})`;
  }

  class FluidSim {
    constructor() {
      this.reset();
    }

    reset() {
      this.N = WAVE_N;
      this.h = new Float32Array(this.N); // surface wave displacement (px)
      this.v = new Float32Array(this.N); // surface vertical velocity
      this.time = 0;

      // Spring-driven liquid fill ratio [0..1]
      this.targetFill = 0;
      this.fill = 0;
      this.fillVel = 0;

      // Stratified layers [{ volume, color:[r,g,b], alpha }]
      this.layers = [];
      this.mixProgress = 0; // 0 = distinct strata, 1 = completely fused
      this.targetColorOverride = null;

      // Stirring / vortex coupling
      this.vortexStrength = 0; // 0..1 smoothed
      this.stirOmega = 0; // rad/s
      this.spoonPhase = 0; // rad

      // Egg-white foam head (Whiskey Sour)
      this.foamTarget = 0; // 0..1 thickness factor
      this.foam = 0;

      // Soda fizz intensity
      this.fizzLevel = 0;

      // Internal particles
      this.bubbles = [];
      this.splashes = [];
      this.ribbons = [];
      this.ice = [];

      // Bottom solids (Mojito mint/sugar, Old Fashioned sugar cube)
      this.mintLeaves = [];
      this.sugarGrains = [];
      this.sugarCube = null; // { y, vy, landed, bittersLevel, crushed }
      this.muddleCloud = 0; // mint/sugar infusion glow
      this.muddleColor = [148, 56, 20];

      // Ambient silk current ribbons
      for (let i = 0; i < 6; i++) {
        this.ribbons.push({
          phase: (i / 6) * Math.PI * 2,
          yNorm: 0.18 + (i / 6) * 0.68,
          speed: 0.45 + (i % 3) * 0.22,
          amp: 0.14 + (i % 2) * 0.08,
          thickness: 1.5 + (i % 3) * 0.9,
          layerIdx: i % 3,
        });
      }
    }

    // Add incremental liquid volume during a pour
    addLiquid(dVol, color, alpha, isSoda) {
      if (dVol <= 0) return;
      const last = this.layers[this.layers.length - 1];
      const sameColor =
        last &&
        Math.abs(last.color[0] - color[0]) < 4 &&
        Math.abs(last.color[1] - color[1]) < 4 &&
        Math.abs(last.color[2] - color[2]) < 4;

      if (sameColor) {
        last.volume += dVol;
      } else {
        this.layers.push({
          volume: dVol,
          color: [color[0], color[1], color[2]],
          alpha: alpha != null ? alpha : 0.78,
        });
      }

      this.targetFill = clamp(this.targetFill + dVol, 0, 0.94);

      if (isSoda) {
        this.fizzLevel = clamp(this.fizzLevel + dVol * 2.8, 0, 1.0);
        // Burst of energetic CO2 bubbles surging down and rising
        const count = Math.random() < 0.7 ? 3 : 2;
        for (let i = 0; i < count; i++) {
          this.spawnBubble(0.5 + (Math.random() - 0.5) * 0.28, 0.72 + Math.random() * 0.22, true);
        }
      } else if (Math.random() < 0.35) {
        this.spawnBubble(0.5 + (Math.random() - 0.5) * 0.22, 0.78 + Math.random() * 0.15, false);
      }
    }

    // Set pre-blended cocktail (used when straining from shaker/mixing glass into serving glass)
    setPreblendedColor(color, alpha) {
      this.targetColorOverride = { color: [...color], alpha };
    }

    getBlendedColor() {
      if (this.targetColorOverride && this.layers.length === 0) {
        return this.targetColorOverride;
      }
      if (this.layers.length === 0) {
        return { color: [220, 226, 232], alpha: 0.3 };
      }
      let totalV = 0;
      let totalPigment = 0;
      let r = 0,
        g = 0,
        b = 0,
        a = 0;
      for (const l of this.layers) {
        totalV += l.volume;
        // Weight RGB by optical pigment opacity^2 so clear spirits (Gin/Rum) don't dilute Campari into milky pink!
        const pW = l.volume * (0.08 + l.alpha * l.alpha * l.alpha);
        totalPigment += pW;
        r += l.color[0] * pW;
        g += l.color[1] * pW;
        b += l.color[2] * pW;
        a += l.alpha * l.volume;
      }
      if (totalV <= 0.0001 || totalPigment <= 0.0001) return { color: [220, 226, 232], alpha: 0.3 };
      const blended = {
        color: [r / totalPigment, g / totalPigment, b / totalPigment],
        alpha: clamp(a / totalV + 0.08, 0.36, 0.92),
      };
      if (this.targetColorOverride) {
        const t = clamp(this.mixProgress, 0, 1);
        return {
          color: [
            lerp(blended.color[0], this.targetColorOverride.color[0], t),
            lerp(blended.color[1], this.targetColorOverride.color[1], t),
            lerp(blended.color[2], this.targetColorOverride.color[2], t),
          ],
          alpha: lerp(blended.alpha, this.targetColorOverride.alpha, t),
        };
      }
      return blended;
    }

    // Build Canvas vertical gradient stops from bottom (1.0) to top (0.0)
    // Layers stack in order poured: layer[0] at bottom, layer[last] floating at top!
    buildLiquidGradient(ctx, topY, bottomY) {
      const grad = ctx.createLinearGradient(0, topY, 0, bottomY);
      const blended = this.getBlendedColor();
      const mix = clamp(this.mixProgress, 0, 1);

      if (this.layers.length <= 1 || mix > 0.96) {
        const c = blended.color;
        const topC = [clamp(c[0] + 22, 0, 255), clamp(c[1] + 18, 0, 255), clamp(c[2] + 14, 0, 255)];
        const botC = [clamp(c[0] * 0.72, 0, 255), clamp(c[1] * 0.7, 0, 255), clamp(c[2] * 0.72, 0, 255)];
        grad.addColorStop(0, rgbaStr(topC, blended.alpha * 0.9));
        grad.addColorStop(0.52, rgbaStr(c, blended.alpha));
        grad.addColorStop(1, rgbaStr(botC, clamp(blended.alpha + 0.1, 0, 0.96)));
        return grad;
      }

      let totalVol = 0;
      for (const l of this.layers) totalVol += l.volume;
      if (totalVol <= 0.0001) {
        grad.addColorStop(0, rgbaStr(blended.color, blended.alpha));
        grad.addColorStop(1, rgbaStr(blended.color, blended.alpha));
        return grad;
      }

      // Compute gradient stops from top (0) to bottom (1):
      // Last poured layer is at the top (0.0), first poured layer is at the bottom (1.0)
      const stops = [];
      let accumFromBottom = 0;
      for (let i = 0; i < this.layers.length; i++) {
        const l = this.layers[i];
        const frac = l.volume / totalVol;
        const botPos = 1 - accumFromBottom;
        const topPos = clamp(1 - (accumFromBottom + frac), 0, 1);
        accumFromBottom += frac;

        const c = [
          lerp(l.color[0], blended.color[0], mix),
          lerp(l.color[1], blended.color[1], mix),
          lerp(l.color[2], blended.color[2], mix),
        ];
        const a = lerp(l.alpha, blended.alpha, mix);

        const pad = Math.min(frac * 0.22, 0.045 + mix * 0.08);
        stops.push({ pos: clamp(topPos + pad, 0, 1), color: c, alpha: a });
        stops.push({ pos: clamp(botPos - pad, 0, 1), color: c, alpha: a });
      }

      stops.sort((a, b) => a.pos - b.pos);
      // Ensure 0 and 1 endpoints
      if (stops.length > 0) {
        const first = stops[0];
        const last = stops[stops.length - 1];
        grad.addColorStop(0, rgbaStr(first.color, first.alpha * 0.94));
        for (const s of stops) {
          grad.addColorStop(clamp(s.pos, 0.001, 0.999), rgbaStr(s.color, s.alpha));
        }
        const deepBot = [last.color[0] * 0.78, last.color[1] * 0.76, last.color[2] * 0.78];
        grad.addColorStop(1, rgbaStr(deepBot, clamp(last.alpha + 0.08, 0, 0.96)));
      }
      return grad;
    }

    // Apply continuous downward depression + ripple wave during pouring
    applyPourImpact(normX, force, color) {
      const idxF = clamp(normX, 0.08, 0.92) * (this.N - 1);
      for (let i = 0; i < this.N; i++) {
        const d = Math.abs(i - idxF);
        if (d < 5.5) {
          const w = Math.exp(-(d * d) / 5.2);
          this.v[i] += force * w;
        }
      }
      // Micro splash droplets popping up from the impact crown
      if (Math.random() < 0.45) {
        const side = (Math.random() - 0.5) * 2;
        this.splashes.push({
          normX: normX + side * 0.03,
          yOff: -1,
          vx: side * (22 + Math.random() * 38),
          vy: -(34 + Math.random() * 48),
          r: 1.1 + Math.random() * 1.8,
          life: 1,
          color: color || this.getBlendedColor().color,
        });
      }
    }

    // Discrete ripple (residual drop hit, garnish contact, ice splash, bitters dash)
    applyRipple(normX, strength, color, spawnSplash = true) {
      const idxF = clamp(normX, 0.05, 0.95) * (this.N - 1);
      for (let i = 0; i < this.N; i++) {
        const d = Math.abs(i - idxF);
        if (d < 7) {
          const w = Math.cos((d / 7) * Math.PI * 0.5);
          this.v[i] += strength * w * w;
        }
      }
      if (spawnSplash) {
        const count = strength > 95 ? 5 : 2;
        for (let k = 0; k < count; k++) {
          const dir = (Math.random() - 0.5) * 2;
          this.splashes.push({
            normX: clamp(normX + dir * 0.02, 0.08, 0.92),
            yOff: -1,
            vx: dir * (18 + Math.random() * 44),
            vy: -(24 + Math.random() * (strength * 0.42)),
            r: 1.0 + Math.random() * 1.9,
            life: 1,
            color: color || this.getBlendedColor().color,
          });
        }
      }
    }

    // Dramatic sloshing impulse during shaking
    applySlosh(dirX, intensity) {
      for (let i = 0; i < this.N; i++) {
        const u = (i / (this.N - 1)) * 2 - 1; // -1..1
        this.v[i] += u * dirX * intensity + (Math.random() - 0.5) * intensity * 0.35;
      }
    }

    spawnBubble(normX, yNorm, energetic = false) {
      if (this.bubbles.length > 135) return;
      this.bubbles.push({
        normX: clamp(normX, 0.06, 0.94),
        yNorm: clamp(yNorm, 0.05, 0.98), // 0 = bottom, 1 = surface
        vy: energetic ? 0.32 + Math.random() * 0.52 : 0.1 + Math.random() * 0.2,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleAmp: 0.008 + Math.random() * 0.018,
        r: energetic ? 1.1 + Math.random() * 2.1 : 0.9 + Math.random() * 1.5,
        alpha: energetic ? 0.48 + Math.random() * 0.38 : 0.25 + Math.random() * 0.3,
      });
    }

    // Spawn falling ice cubes into the glass (physically stacked bottom-up, never floating in mid-air!)
    addIce(style, instant = false) {
      this.ice = [];
      if (style === 'king') {
        this.ice.push({
          style: 'king',
          orbitAngle: 0.4,
          orbitRadius: 0.06,
          normX: 0.5,
          stackRow: 0,
          submergeDepth: 0.35,
          dropOffset: instant ? 0 : -190,
          dropVy: 0,
          landed: instant,
          size: 0.56,
          angle: 0.04,
          baseAngle: 0.04,
          depthZ: 0.1,
          seed: 1.7,
        });
      } else if (style === 'large') {
        // Bottom 2 cubes rest side-by-side on glass floor; 3rd cube rests snugly right on top of them!
        const configs = [
          { a: 0.35, r: 0.24, row: 0, sub: 0.55, s: 0.31, ang: -0.09 },
          { a: 2.85, r: 0.24, row: 0, sub: 0.48, s: 0.3, ang: 0.11 },
          { a: 1.55, r: 0.12, row: 1, sub: 0.22, s: 0.3, ang: 0.06 },
        ];
        configs.forEach((c, idx) => {
          this.ice.push({
            style: 'large',
            orbitAngle: c.a,
            orbitRadius: c.r,
            normX: 0.5 + Math.cos(c.a) * c.r,
            stackRow: c.row,
            submergeDepth: c.sub,
            dropOffset: instant ? 0 : -145 - idx * 62,
            dropVy: 0,
            landed: instant,
            size: c.s,
            angle: c.ang,
            baseAngle: c.ang,
            depthZ: Math.sin(c.a),
            seed: idx * 2.3 + 0.8,
          });
        });
      } else if (style === 'crushed') {
        // Dense bottom-up mounded crushed-ice bed (66 varied crystalline chips, zero gaps, organic domed crown)
        const rows = 12;
        const cols = 6;
        let idx = 0;
        for (let row = 0; row < rows; row++) {
          // Top 2 rows taper gently inward to form a natural domed snow-ice crest
          const trimCols = row === rows - 1 ? 2 : row === rows - 2 ? 1 : 0;
          const colStart = trimCols;
          const colEnd = cols - trimCols;
          for (let col = colStart; col < colEnd; col++) {
            const stagger = (row % 2) * 0.065 - 0.032;
            const baseNx = 0.1 + (col / (cols - 1)) * 0.8 + stagger;
            const nx = clamp(baseNx + (Math.random() - 0.5) * 0.055, 0.08, 0.92);
            const a = (idx / 66) * Math.PI * 2 + row * 0.7;
            const r = Math.abs(nx - 0.5) * 0.9;
            this.ice.push({
              style: 'crushed',
              orbitAngle: a,
              orbitRadius: r,
              normX: nx,
              stackRow: row,
              totalRows: rows,
              yJitter: (Math.random() - 0.5) * 0.24,
              yNorm: (row + 0.5) / rows,
              submergeDepth: 0.2,
              dropOffset: instant ? 0 : -90 - idx * 3.8,
              dropVy: 0,
              landed: instant,
              size: 0.165 + Math.random() * 0.055,
              variant: idx % 4,
              sparkle: Math.random() < 0.34,
              angle: (Math.random() - 0.5) * Math.PI * 1.4,
              baseAngle: (Math.random() - 0.5) * Math.PI * 1.4,
              depthZ: Math.sin(a),
              seed: idx * 1.7 + 0.4,
            });
            idx++;
          }
        }
      } else {
        // Standard 4 bar cubes stacked physically: 2 on bottom row, 2 resting directly on top
        const configs = [
          { a: 0.3, r: 0.23, row: 0, sub: 0.65, s: 0.26, ang: -0.1 },
          { a: 2.9, r: 0.23, row: 0, sub: 0.6, s: 0.26, ang: 0.12 },
          { a: 1.1, r: 0.2, row: 1, sub: 0.24, s: 0.25, ang: 0.15 },
          { a: 4.3, r: 0.2, row: 1, sub: 0.28, s: 0.25, ang: -0.14 },
        ];
        configs.forEach((c, i) => {
          this.ice.push({
            style: 'cubes',
            orbitAngle: c.a,
            orbitRadius: c.r,
            normX: 0.5 + Math.cos(c.a) * c.r,
            stackRow: c.row,
            submergeDepth: c.sub,
            dropOffset: instant ? 0 : -135 - i * 46,
            dropVy: 0,
            landed: instant,
            size: c.s,
            angle: c.ang,
            baseAngle: c.ang,
            depthZ: Math.sin(c.a),
            seed: i * 3.1 + 1.2,
          });
        });
      }
    }

    // Spawn fluttering mint leaves (Mojito)
    spawnMintLeaves() {
      this.mintLeaves = [];
      for (let i = 0; i < 8; i++) {
        this.mintLeaves.push({
          normX: 0.24 + (i / 7) * 0.52 + (Math.random() - 0.5) * 0.08,
          yNorm: 0.05 + (i % 3) * 0.04,
          dropOffset: -130 - i * 26,
          swayPhase: Math.random() * Math.PI * 2,
          angle: (Math.random() - 0.5) * 1.4,
          size: 0.85 + Math.random() * 0.3,
          landed: false,
          depthZ: (i % 2 === 0 ? -0.4 : 0.4),
        });
      }
    }

    // Spawn fine sugar particle grain (Mojito)
    addSugarGrain(normX, startOffset) {
      if (this.sugarGrains.length > 90) return;
      this.sugarGrains.push({
        normX: clamp(normX, 0.16, 0.84),
        yNorm: 0.02 + Math.random() * 0.05,
        dropOffset: startOffset,
        vy: 90 + Math.random() * 70,
        r: 1.0 + Math.random() * 1.2,
        dissolve: 0,
        landed: false,
      });
    }

    // Spawn sugar cube (Old Fashioned)
    spawnSugarCube() {
      this.sugarCube = {
        normX: 0.5,
        dropOffset: -180,
        vy: 0,
        landed: false,
        bittersLevel: 0,
        crushed: 0,
      };
    }

    // Query wave surface vertical offset (in px) at normalized X in [0..1]
    getWaveOffset(normX) {
      const f = clamp(normX, 0, 1) * (this.N - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(this.N - 1, i0 + 1);
      const frac = f - i0;
      const baseWave = lerp(this.h[i0], this.h[i1], frac);

      // Parabolic centrifugal stirring vortex (Canvas +Y = down, -Y = up):
      // Center dips DOWNWARD (+Y = LOW), both glass walls climb UPWARD (-Y = HIGH)!
      const r = normX * 2 - 1; // -1 at left wall, 0 at center, +1 at right wall
      const vortex = this.vortexStrength * (14.5 * Math.pow(Math.max(0, 1 - r * r), 1.25) - 11.0 * r * r);

      return baseWave + vortex;
    }

    getWaveSlope(normX) {
      const eps = 0.04;
      const yL = this.getWaveOffset(clamp(normX - eps, 0, 1));
      const yR = this.getWaveOffset(clamp(normX + eps, 0, 1));
      return (yR - yL) / (eps * 160);
    }

    // Advance simulation by dt (seconds, clamped to prevent background throttling jumps)
    step(rawDt, soundEngine, glassType = 'rocks') {
      const dt = Math.min(rawDt, 0.033);
      this.time += dt;

      // 1. Spring-inertia liquid level
      const fillForce = (this.targetFill - this.fill) * 68 - this.fillVel * 11.5;
      this.fillVel += fillForce * dt;
      this.fill = clamp(this.fill + this.fillVel * dt, 0, 0.96);

      // Smooth foam build
      this.foam = lerp(this.foam, this.foamTarget, Math.min(1, dt * 4.2));

      // Smooth vortex decay or sustain based on stirOmega
      const desiredVortex = clamp(Math.abs(this.stirOmega) / 9.0, 0, 1);
      this.vortexStrength = lerp(this.vortexStrength, desiredVortex, Math.min(1, dt * 5.0));

      // 2. Sub-stepped 1D shallow-water spring-wave PDE
      const subSteps = 2;
      const subDt = dt / subSteps;
      const kSpring = 155;
      const damping = 3.1;
      const spread = 240;

      for (let s = 0; s < subSteps; s++) {
        // Gentle ambient micro-swell when liquid is present (never static!)
        if (this.fill > 0.015) {
          const t = this.time;
          for (let i = 0; i < this.N; i++) {
            const u = i / (this.N - 1);
            const ambient =
              Math.sin(t * 2.1 + u * 6.2) * 3.8 +
              Math.sin(t * 3.3 - u * 9.5) * 2.1;
            const left = i > 0 ? this.h[i - 1] : this.h[i];
            const right = i < this.N - 1 ? this.h[i + 1] : this.h[i];
            const lap = left + right - 2 * this.h[i];
            const acc = -kSpring * this.h[i] - damping * this.v[i] + spread * lap + ambient;
            this.v[i] += acc * subDt;
          }

          // Stirring wake depression directly following the spoon's X position
          if (Math.abs(this.stirOmega) > 0.35) {
            const spoonNormX = 0.5 + 0.37 * Math.cos(this.spoonPhase);
            const sIdx = clamp(spoonNormX, 0.06, 0.94) * (this.N - 1);
            const wakeDir = -Math.sign(Math.sin(this.spoonPhase) || 1);
            const wakeStrength = clamp(Math.abs(this.stirOmega) * 8.5, 0, 85);
            for (let i = 0; i < this.N; i++) {
              const d = i - sIdx;
              if (Math.abs(d) < 4.5) {
                const w = Math.exp(-(d * d) / 4.0);
                this.v[i] += (Math.sin(this.time * 14 + d) * 0.4 + 0.6 * wakeDir) * wakeStrength * w * subDt * 6;
              }
            }
          }

          for (let i = 0; i < this.N; i++) {
            this.h[i] = clamp(this.h[i] + this.v[i] * subDt, -18, 18);
          }
        }
      }

      // 3. Ambient bubbles (soda water keeps fizzing continuously, regular drinks keep subtle micro-bubbles)
      if (this.fill > 0.08) {
        if (this.fizzLevel > 0.05) {
          this.fizzLevel = Math.max(0.28, this.fizzLevel - dt * 0.04);
          if (Math.random() < this.fizzLevel * 0.85) {
            this.spawnBubble(0.1 + Math.random() * 0.8, 0.04 + Math.random() * 0.25, true);
          }
        } else if (Math.random() < 0.09) {
          this.spawnBubble(0.12 + Math.random() * 0.76, 0.05 + Math.random() * 0.3, false);
        }
      }

      // Update bubbles
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.yNorm += b.vy * dt;
        b.wobblePhase += dt * (4.5 + Math.abs(this.stirOmega) * 0.8);
        if (Math.abs(this.stirOmega) > 0.2) {
          // Swirl bubbles horizontally with spoon current
          b.normX += Math.cos(b.wobblePhase) * this.stirOmega * 0.015 * dt;
          b.normX = clamp(b.normX, 0.06, 0.94);
        }
        if (b.yNorm >= 0.99) {
          this.bubbles.splice(i, 1);
        }
      }

      // Update splash droplets
      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const p = this.splashes[i];
        p.vy += 320 * dt;
        p.normX += (p.vx * dt) / 140;
        p.yOff += p.vy * dt;
        p.life -= dt * 2.2;
        if (p.life <= 0 || p.yOff > 6) {
          this.splashes.splice(i, 1);
        }
      }

      // 4. Update Ice Cubes (falling + buoyancy + stirring orbital motion!)
      let crushedClinkBudget = 0;
      for (let i = 0; i < this.ice.length; i++) {
        const cube = this.ice[i];
        if (!cube.landed) {
          cube.dropVy += 880 * dt;
          cube.dropOffset += cube.dropVy * dt;
          if (cube.dropOffset >= 0) {
            cube.dropOffset = 0;
            cube.landed = true;
            this.applyRipple(cube.normX, cube.style === 'king' ? 145 : cube.style === 'crushed' ? 42 : 95, null, true);
            if (soundEngine) {
              if (cube.style === 'crushed') {
                if (i % 5 === 0 && crushedClinkBudget < 1) {
                  crushedClinkBudget++;
                  soundEngine.playIceClink(0.75, 'crushed', glassType, this.fill > 0.04);
                }
              } else {
                soundEngine.playIceClink(cube.style === 'king' ? 1.05 : 0.85, cube.style, glassType, this.fill > 0.04);
              }
            }
          }
        } else {
          // Orbit synchronously with spoon during stirring!
          if (Math.abs(this.stirOmega) > 0.05) {
            const orbitFactor = cube.style === 'king' ? 0.42 : cube.style === 'crushed' ? 0.32 : 0.72;
            cube.orbitAngle += this.stirOmega * orbitFactor * dt;
            const pad = cube.style === 'crushed' ? 0.09 : 0.16;
            cube.normX = clamp(0.5 + Math.cos(cube.orbitAngle) * cube.orbitRadius, pad, 1 - pad);
            cube.depthZ = Math.sin(cube.orbitAngle);
            cube.angle =
              cube.baseAngle +
              Math.sin(cube.orbitAngle * 1.5 + cube.seed) * (cube.style === 'king' ? 0.09 : 0.24);
          } else {
            // Gentle idle float matching local wave tilt
            const slope = this.getWaveSlope(cube.normX);
            const targetAngle = cube.baseAngle + Math.sin(this.time * 1.4 + cube.seed) * 0.05 + slope * 0.45;
            cube.angle = lerp(cube.angle, targetAngle, Math.min(1, dt * 4));
          }
        }
      }

      // 5. Update Mint Leaves
      for (const leaf of this.mintLeaves) {
        if (!leaf.landed) {
          leaf.dropOffset += 115 * dt;
          leaf.swayPhase += dt * 4.2;
          leaf.normX = clamp(leaf.normX + Math.sin(leaf.swayPhase) * 0.08 * dt, 0.15, 0.85);
          leaf.angle += Math.cos(leaf.swayPhase) * 1.1 * dt;
          if (leaf.dropOffset >= 0) {
            leaf.dropOffset = 0;
            leaf.landed = true;
          }
        } else if (Math.abs(this.stirOmega) > 0.3) {
          // Lift mint gently during Mojito stir
          leaf.yNorm = lerp(leaf.yNorm, 0.12 + (leaf.swayPhase % 1) * 0.48, dt * 1.4);
          leaf.swayPhase += dt * this.stirOmega * 0.7;
          leaf.normX = clamp(0.5 + Math.cos(leaf.swayPhase) * 0.28, 0.16, 0.84);
        }
      }

      // 6. Update Sugar Grains
      for (const g of this.sugarGrains) {
        if (!g.landed) {
          g.vy += 420 * dt;
          g.dropOffset += g.vy * dt;
          if (g.dropOffset >= 0) {
            g.dropOffset = 0;
            g.landed = true;
          }
        } else if (this.fill > 0.12) {
          g.dissolve = Math.min(1, g.dissolve + dt * 0.35);
        }
      }

      // 7. Update Sugar Cube
      if (this.sugarCube && !this.sugarCube.landed) {
        this.sugarCube.vy += 760 * dt;
        this.sugarCube.dropOffset += this.sugarCube.vy * dt;
        if (this.sugarCube.dropOffset >= 0) {
          this.sugarCube.dropOffset = 0;
          this.sugarCube.landed = true;
          if (soundEngine) soundEngine.playIceClink(0.28, 'cubes', glassType, false);
        }
      }
    }
  }

  global.MixFluid = {
    FluidSim,
    clamp,
    lerp,
    rgbaStr,
  };
})(window);
