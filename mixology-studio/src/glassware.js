/* ==================== UNIFIED GLASSWARE, INTEGRATED 3D BAR SPOON & SHAKER ==================== */
(function (global) {
  'use strict';

  const { clamp, lerp, rgbaStr } = global.MixFluid;
  const { makeBrassGrad, makeSteelGrad, drawBarSpoonGeometry } = global.MixBarware;

  // ==================== GLASS GEOMETRY MODEL ====================
  class GlassGeometry {
    constructor(type, cx, counterBaseY, scale = 1, hasSaltRim = false) {
      this.type = type; // 'rocks' | 'highball' | 'coupe' | 'martini' | 'mixing' | 'shaker'
      this.cx = cx;
      this.baseY = counterBaseY;
      this.scale = scale;
      this.hasSaltRim = hasSaltRim;
      this._computeDimensions();
    }

    _computeDimensions() {
      const s = this.scale;
      if (this.type === 'highball') {
        this.topHalfW = 46 * s;
        this.botHalfW = 39 * s;
        this.height = 196 * s;
        this.baseThick = 16 * s;
        this.stemH = 0;
        this.rimY = this.baseY - this.height;
        this.bottomY = this.baseY - this.baseThick;
      } else if (this.type === 'coupe') {
        this.topHalfW = 72 * s;
        this.botHalfW = 24 * s;
        this.bowlH = 82 * s;
        this.stemH = 98 * s;
        this.height = this.bowlH + this.stemH;
        this.baseThick = 8 * s;
        this.rimY = this.baseY - this.height;
        this.bottomY = this.rimY + this.bowlH - 4 * s;
      } else if (this.type === 'martini') {
        this.topHalfW = 74 * s;
        this.botHalfW = 4 * s;
        this.bowlH = 92 * s;
        this.stemH = 94 * s;
        this.height = this.bowlH + this.stemH;
        this.baseThick = 7 * s;
        this.rimY = this.baseY - this.height;
        this.bottomY = this.rimY + this.bowlH;
      } else if (this.type === 'mixing') {
        this.topHalfW = 54 * s;
        this.botHalfW = 47 * s;
        this.height = 186 * s;
        this.baseThick = 15 * s;
        this.stemH = 0;
        this.rimY = this.baseY - this.height;
        this.bottomY = this.baseY - this.baseThick;
      } else if (this.type === 'shaker') {
        this.topHalfW = 56 * s;
        this.botHalfW = 42 * s;
        this.height = 178 * s;
        this.baseThick = 10 * s;
        this.stemH = 0;
        this.rimY = this.baseY - this.height;
        this.bottomY = this.baseY - this.baseThick;
      } else {
        // 'rocks' (Old Fashioned crystal tumbler)
        this.topHalfW = 60 * s;
        this.botHalfW = 52 * s;
        this.height = 148 * s;
        this.baseThick = 22 * s;
        this.stemH = 0;
        this.rimY = this.baseY - this.height;
        this.bottomY = this.baseY - this.baseThick;
      }
      this.liquidZoneH = this.bottomY - (this.rimY + 10 * s);
    }

    // Exact interior half-width at vertical coordinate y!
    innerHalfWAtY(y) {
      const topY = this.rimY;
      const botY = this.bottomY;
      const u = clamp((y - topY) / Math.max(1, botY - topY), 0, 1); // 0 = rim, 1 = bottom
      const wall = 3.6 * this.scale;

      if (this.type === 'coupe') {
        // Rounded wide saucer curve
        const curve = Math.sqrt(Math.max(0.06, 1 - Math.pow(u, 2.25)));
        return Math.max(8 * this.scale, this.topHalfW * curve - wall);
      }
      if (this.type === 'martini') {
        // Sharp linear V-cone
        return Math.max(2 * this.scale, lerp(this.topHalfW, this.botHalfW, u) - wall);
      }
      return Math.max(10 * this.scale, lerp(this.topHalfW, this.botHalfW, u) - wall);
    }

    // Mean liquid level Y (before wave displacement)
    getLiquidBaseY(fillRatio) {
      const f = clamp(fillRatio, 0, 0.96);
      if (this.type === 'martini') {
        // Conical volume maps non-linearly to height (V ~ h^3 => h ~ V^(1/2.1))
        const hFrac = Math.pow(f, 0.56);
        return lerp(this.bottomY - 4 * this.scale, this.rimY + 14 * this.scale, hFrac);
      }
      if (this.type === 'coupe') {
        const hFrac = Math.pow(f, 0.72);
        return lerp(this.bottomY - 3 * this.scale, this.rimY + 12 * this.scale, hFrac);
      }
      return lerp(this.bottomY - 2 * this.scale, this.rimY + 14 * this.scale, f);
    }

    // Exact pixel Y of live wavy liquid surface at normalized horizontal coordinate normX in [0..1]
    getSurfaceYAt(fluidSim, normX) {
      const baseY = this.getLiquidBaseY(fluidSim.fill);
      if (fluidSim.fill <= 0.006) return this.bottomY;
      return baseY + fluidSim.getWaveOffset(normX) * this.scale;
    }

    // Trace interior clip path of the glass bowl
    traceInteriorPath(ctx) {
      const cx = this.cx;
      const topY = this.rimY;
      const botY = this.bottomY;
      const wall = 3.2 * this.scale;

      ctx.beginPath();
      if (this.type === 'coupe') {
        const tw = this.topHalfW - wall;
        ctx.moveTo(cx - tw, topY);
        ctx.bezierCurveTo(cx - tw, topY + this.bowlH * 0.76, cx - tw * 0.42, botY, cx, botY);
        ctx.bezierCurveTo(cx + tw * 0.42, botY, cx + tw, topY + this.bowlH * 0.76, cx + tw, topY);
        ctx.closePath();
      } else if (this.type === 'martini') {
        const tw = this.topHalfW - wall;
        ctx.moveTo(cx - tw, topY);
        ctx.lineTo(cx, botY);
        ctx.lineTo(cx + tw, topY);
        ctx.closePath();
      } else {
        const tw = this.topHalfW - wall;
        const bw = this.botHalfW - wall;
        ctx.moveTo(cx - tw, topY);
        ctx.lineTo(cx - bw, botY - 4 * this.scale);
        ctx.quadraticCurveTo(cx - bw, botY + 2 * this.scale, cx, botY + 3 * this.scale);
        ctx.quadraticCurveTo(cx + bw, botY + 2 * this.scale, cx + bw, botY - 4 * this.scale);
        ctx.lineTo(cx + tw, topY);
        ctx.closePath();
      }
    }
  }

  // ==================== INTEGRATED 3D BAR SPOON STIR CONTROLLER ====================
  class StirController {
    constructor() {
      this.reset();
    }

    reset() {
      this.active = false;
      this.done = false;
      this.phase = 'idle'; // 'idle' | 'enter' | 'stir' | 'exit'
      this.enterT = 0;
      this.exitT = 0;
      this.angle = 0.4; // orbital angle theta
      this.omega = 0; // angular velocity rad/s
      this.totalAngle = 0;
      this.targetAngle = Math.PI * 2 * 5.2;
      this.isAutoHold = false;
      this.dragBoost = 0;
      this.clinkAccum = 0;
      this.exitDrops = [];
      this.exitDropsSpawned = false;
    }

    start(targetRotations = 5.2) {
      this.reset();
      this.active = true;
      this.phase = 'enter';
      this.targetAngle = Math.PI * 2 * targetRotations;
      this.angle = -Math.PI * 0.35;
    }

    // Called from pointer drag on canvas to accelerate stirring smoothly!
    addDragImpulse(deltaSpeed) {
      if (!this.active || this.phase === 'exit') return;
      this.dragBoost = clamp(this.dragBoost + Math.abs(deltaSpeed) * 0.045, 0, 10.5);
    }

    getProgress() {
      if (!this.active) return this.done ? 1 : 0;
      if (this.phase === 'exit') return 1;
      return clamp(this.totalAngle / Math.max(1, this.targetAngle), 0, 1);
    }

    // Compute exact 3D spoon geometry in glass world coordinates!
    getSpoonPose(glassGeom, fluidSim) {
      const s = glassGeom.scale;
      const cx = glassGeom.cx;
      const rimY = glassGeom.rimY;
      const surfBaseY = glassGeom.getLiquidBaseY(Math.max(0.35, fluidSim.fill));
      const bowlDepthY = lerp(surfBaseY, glassGeom.bottomY - 14 * s, 0.68);
      const innerR = Math.max(14 * s, glassGeom.innerHalfWAtY(bowlDepthY) - 9 * s);

      // Orbit along inner glass wall!
      const cosA = Math.cos(this.angle);
      const sinA = Math.sin(this.angle); // < 0 = BACK half of glass, >= 0 = FRONT half!
      let bowlX = cx + cosA * innerR;
      let bowlY = bowlDepthY + sinA * 5.5 * s;

      // Handle leans gently through upper rim opposite side, teardrop protruding clearly out above rim!
      const rimPivotR = Math.max(10 * s, (glassGeom.topHalfW - 12 * s) * 0.36);
      let topX = cx - cosA * rimPivotR + cosA * 10 * s;
      let topY = rimY - 96 * s + sinA * 4 * s;

      // Vertical entry / exit lift!
      let liftOffset = 0;
      let alpha = 1;
      if (this.phase === 'enter') {
        const u = clamp(this.enterT, 0, 1);
        const ease = 1 - Math.pow(1 - u, 3);
        liftOffset = lerp(-155 * s, 0, ease);
        alpha = clamp(u * 2.2, 0, 1);
      } else if (this.phase === 'exit') {
        const u = clamp(this.exitT, 0, 1);
        const liftEase = u < 0.55 ? (u / 0.55) * 0.62 : 0.62 + Math.pow((u - 0.55) / 0.45, 2) * 0.38;
        liftOffset = lerp(0, -175 * s, liftEase);
        alpha = u > 0.7 ? clamp(1 - (u - 0.7) / 0.3, 0, 1) : 1;
      }

      bowlY += liftOffset;
      topY += liftOffset;

      return {
        bowlX,
        bowlY,
        topX,
        topY,
        depthZ: sinA, // negative = back of glass, positive = front of glass!
        alpha,
      };
    }

    update(dt, glassGeom, fluidSim, soundEngine, autoDrive = false) {
      if (!this.active || this.done) return;

      if (this.phase === 'enter') {
        this.enterT += dt / 0.48;
        if (this.enterT >= 0.75 && this.enterT - dt / 0.48 < 0.75) {
          // Spoon enters liquid surface -> entry ripple!
          fluidSim.applyRipple(0.5 + 0.35 * Math.cos(this.angle), 38, null, false);
          if (soundEngine) soundEngine.playStirClink();
        }
        if (this.enterT >= 1) {
          this.enterT = 1;
          this.phase = 'stir';
        }
        return;
      }

      if (this.phase === 'stir') {
        // Compute desired angular velocity (base gentle stir if held/auto, or accelerated by user drag!)
        const baseDrive = autoDrive || this.isAutoHold ? 6.8 : 0;
        const targetOmega = clamp(baseDrive + this.dragBoost, 0, 13.5);
        this.dragBoost = Math.max(0, this.dragBoost - dt * 6.5);
        this.omega = lerp(this.omega, targetOmega, Math.min(1, dt * 8.0));

        const dAngle = this.omega * dt;
        this.angle += dAngle;
        this.totalAngle += dAngle;

        // Couple directly into FluidSim vortex, wake, and color fusion!
        fluidSim.stirOmega = this.omega;
        fluidSim.spoonPhase = this.angle;
        const progress = clamp(this.totalAngle / this.targetAngle, 0, 1);
        fluidSim.mixProgress = Math.max(fluidSim.mixProgress, Math.pow(progress, 0.85));

        // Subtle periodic ice clink while stirring briskly
        if (this.omega > 2.2) {
          this.clinkAccum += dAngle;
          if (this.clinkAccum > Math.PI * 1.45) {
            this.clinkAccum = 0;
            if (soundEngine) soundEngine.playStirClink();
          }
        }

        if (this.totalAngle >= this.targetAngle) {
          this.phase = 'exit';
          this.exitT = 0;
          fluidSim.mixProgress = 1;
        }
        return;
      }

      if (this.phase === 'exit') {
        this.omega = lerp(this.omega, 0, Math.min(1, dt * 7));
        fluidSim.stirOmega = this.omega;
        this.angle += this.omega * dt;
        this.exitT += dt / 0.92;

        const pose = this.getSpoonPose(glassGeom, fluidSim);
        const normX = clamp(0.5 + (pose.bowlX - glassGeom.cx) / (glassGeom.topHalfW * 2), 0.18, 0.82);
        const surfY = glassGeom.getSurfaceYAt(fluidSim, normX);

        // As spoon bowl lifts out through the liquid surface, spawn 3 glistening liquid drops that fall back!
        if (!this.exitDropsSpawned && pose.bowlY < surfY - 8) {
          this.exitDropsSpawned = true;
          const c = fluidSim.getBlendedColor();
          for (let i = 0; i < 3; i++) {
            this.exitDrops.push({
              x: pose.bowlX + (i - 1) * 2.5,
              y: pose.bowlY + 4 - i * 10,
              vy: 25 + i * 20,
              delay: i * 0.09,
              r: 2.7 - i * 0.35,
              color: c.color,
              alpha: clamp(c.alpha + 0.14, 0.65, 0.95),
              hit: false,
            });
          }
        }

        // Update exit droplets dripping back into the glass!
        for (let i = this.exitDrops.length - 1; i >= 0; i--) {
          const d = this.exitDrops[i];
          if (d.delay > 0) {
            d.delay -= dt;
            d.x = pose.bowlX;
            d.y = pose.bowlY + 5;
            continue;
          }
          d.vy += 820 * dt;
          d.y += d.vy * dt;
          if (d.y >= surfY) {
            fluidSim.applyRipple(normX, 34, d.color, true);
            if (soundEngine) soundEngine.playDrip(1.15);
            this.exitDrops.splice(i, 1);
          }
        }

        if (this.exitT >= 1 && this.exitDrops.length === 0) {
          this.done = true;
          this.active = false;
          fluidSim.stirOmega = 0;
        }
      }
    }

    // Draw the bar spoon in either BACK pass (depthZ < 0) or FRONT pass (depthZ >= 0)
    // Submerged segment is accurately dyed by the live cocktail liquid color!
    drawPass(ctx, glassGeom, fluidSim, isFrontPass) {
      if (!this.active) return;
      const pose = this.getSpoonPose(glassGeom, fluidSim);
      const isCurrentlyFront = pose.depthZ >= 0;
      if (isCurrentlyFront !== isFrontPass) return;

      const s = glassGeom.scale;
      const surfBaseY = glassGeom.getLiquidBaseY(fluidSim.fill);

      ctx.save();
      ctx.globalAlpha = pose.alpha;

      // 1. Draw full high-detail twisted bar spoon
      drawBarSpoonGeometry(ctx, pose.bowlX, pose.bowlY, pose.topX, pose.topY, true);

      // 2. Dye the submerged portion below the live liquid surface with cocktail tint!
      if (fluidSim.fill > 0.02 && pose.bowlY > surfBaseY - 4) {
        const blended = fluidSim.getBlendedColor();
        // Clean localized liquid-dye glaze along the submerged spoon segment
        ctx.save();
        ctx.beginPath();
        ctx.rect(glassGeom.cx - glassGeom.topHalfW - 4, surfBaseY - 2, glassGeom.topHalfW * 2 + 8, glassGeom.bottomY - surfBaseY + 24);
        ctx.clip();

        const dyeAlpha = isFrontPass ? blended.alpha * 0.32 : blended.alpha * 0.62;
        ctx.strokeStyle = rgbaStr(blended.color, dyeAlpha);
        ctx.lineWidth = 5.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pose.bowlX, pose.bowlY);
        ctx.lineTo(pose.topX, pose.topY);
        ctx.stroke();

        ctx.fillStyle = rgbaStr(blended.color, dyeAlpha * 1.1);
        ctx.beginPath();
        ctx.ellipse(pose.bowlX, pose.bowlY, 10.5, 6.2, Math.atan2(pose.topY - pose.bowlY, pose.topX - pose.bowlX), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 3. Curved meniscus collar & wake ripple right where the spoon shaft pierces the liquid surface!
        const frac = clamp((surfBaseY - pose.bowlY) / Math.max(1, pose.topY - pose.bowlY), 0, 1);
        const entryX = lerp(pose.bowlX, pose.topX, frac);
        const normEntryX = clamp(0.5 + (entryX - glassGeom.cx) / (glassGeom.topHalfW * 2), 0.1, 0.9);
        const entryY = glassGeom.getSurfaceYAt(fluidSim, normEntryX);

        ctx.strokeStyle = 'rgba(255, 250, 236, 0.56)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(entryX, entryY + 0.5, 7.5 * s + Math.abs(this.omega) * 0.5, 2.4 * s, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Trailing wake arc behind moving spoon
        if (Math.abs(this.omega) > 1.2) {
          const trailDir = Math.sin(this.angle) >= 0 ? 1 : -1;
          ctx.strokeStyle = 'rgba(255, 248, 232, 0.34)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.arc(entryX + trailDir * 6, entryY + 1, 9 * s, 0.2, Math.PI - 0.2);
          ctx.stroke();
        }
      }

      // 4. Draw exit liquid droplets falling back from spoon bowl!
      if (this.exitDrops.length > 0 && isFrontPass) {
        for (const d of this.exitDrops) {
          if (d.delay > 0) continue;
          ctx.fillStyle = rgbaStr(d.color, d.alpha);
          ctx.beginPath();
          ctx.ellipse(d.x, d.y, d.r * 0.85, d.r * 1.45, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    }
  }

  // ==================== INTERACTIVE SHAKER CONTROLLER ====================
  class ShakeController {
    constructor() {
      this.reset();
    }

    reset() {
      this.active = false;
      this.done = false;
      this.phase = 'idle'; // 'cap' | 'shake' | 'settle'
      this.capT = 0;
      this.settleT = 0;
      this.shakePhase = 0;
      this.shakeSpeed = 0;
      this.dragBoost = 0;
      this.totalShakes = 0;
      this.targetShakes = 10;
      this.isAutoHold = false;
      this.frostLevel = 0;
      this.lastPeakSign = 1;
    }

    start(targetShakes = 10) {
      this.reset();
      this.active = true;
      this.phase = 'cap';
      this.targetShakes = targetShakes;
    }

    addDragImpulse(deltaSpeed) {
      if (!this.active || this.phase === 'settle') return;
      this.dragBoost = clamp(this.dragBoost + Math.abs(deltaSpeed) * 0.06, 0, 14);
    }

    getProgress() {
      if (!this.active) return this.done ? 1 : 0;
      if (this.phase === 'settle') return 1;
      return clamp(this.totalShakes / Math.max(1, this.targetShakes), 0, 1);
    }

    update(dt, fluidSim, soundEngine, autoDrive = false) {
      if (!this.active || this.done) return;

      if (this.phase === 'cap') {
        this.capT += dt / 0.45;
        if (this.capT >= 1) {
          this.capT = 1;
          this.phase = 'shake';
          if (soundEngine) soundEngine.playIceClink(0.7);
        }
        return;
      }

      if (this.phase === 'shake') {
        const base = autoDrive || this.isAutoHold ? 11.5 : 0;
        const target = clamp(base + this.dragBoost, 0, 19);
        this.dragBoost = Math.max(0, this.dragBoost - dt * 9.0);
        this.shakeSpeed = lerp(this.shakeSpeed, target, Math.min(1, dt * 10));

        const prevSin = Math.sin(this.shakePhase);
        this.shakePhase += this.shakeSpeed * dt;
        const curSin = Math.sin(this.shakePhase);

        if (this.shakeSpeed > 1.5) {
          this.totalShakes += (this.shakeSpeed * dt) / Math.PI;
          this.frostLevel = clamp(this.totalShakes / this.targetShakes, 0, 1);
          fluidSim.mixProgress = this.frostLevel;
          fluidSim.applySlosh(curSin, this.shakeSpeed * 5.2);

          // Rhythmic crisp ice-against-steel hit on stroke reversals!
          if ((prevSin >= 0 && curSin < 0) || (prevSin <= 0 && curSin > 0)) {
            if (soundEngine) soundEngine.playShakeHit();
          }
        }

        if (this.totalShakes >= this.targetShakes) {
          this.phase = 'settle';
          this.settleT = 0;
          fluidSim.mixProgress = 1;
        }
        return;
      }

      if (this.phase === 'settle') {
        this.shakeSpeed = lerp(this.shakeSpeed, 0, Math.min(1, dt * 9));
        this.settleT += dt / 0.42;
        if (this.settleT >= 1) {
          this.done = true;
          this.active = false;
        }
      }
    }

    draw(ctx, glassGeom) {
      if (!this.active) return;
      const s = glassGeom.scale;
      const cx = glassGeom.cx;
      const baseCenterY = glassGeom.baseY - 95 * s;

      // Lift & tilt smoothly into ergonomic diagonal bartender shake posture!
      let liftT = 1;
      if (this.phase === 'cap') {
        liftT = 1 - Math.pow(1 - clamp(this.capT, 0, 1), 3);
      } else if (this.phase === 'settle') {
        liftT = 1 - clamp(this.settleT, 0, 1);
      }

      const amp = (this.phase === 'shake' ? clamp(this.shakeSpeed / 12, 0.15, 1.15) : 0) * 32 * s;
      const osc = Math.sin(this.shakePhase);
      const offX = osc * amp * 0.72;
      const offY = -osc * amp * 0.92 - liftT * 46 * s;
      const rot = lerp(0, -0.58, liftT) + Math.cos(this.shakePhase) * 0.09 * (this.shakeSpeed / 12);

      // Subtle counter shadow underneath lifted shaker
      ctx.save();
      ctx.fillStyle = `rgba(0,0,0,${(0.38 - liftT * 0.18).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(cx + offX * 0.5, glassGeom.baseY + 4 * s, 44 * s * (1 - liftT * 0.15), 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(cx + offX, baseCenterY + offY);
      ctx.rotate(rot);
      ctx.scale(s, s);

      // Motion blur ghost lines when shaking briskly!
      if (this.shakeSpeed > 6) {
        ctx.strokeStyle = 'rgba(244, 214, 166, 0.18)';
        ctx.lineWidth = 2;
        for (let i = -1; i <= 1; i += 2) {
          ctx.beginPath();
          ctx.moveTo(i * 42, -55);
          ctx.lineTo(i * 42, 45);
          ctx.stroke();
        }
      }

      // Main Steel Tin Body
      ctx.beginPath();
      ctx.moveTo(-36, 78);
      ctx.lineTo(-48, -46);
      ctx.lineTo(48, -46);
      ctx.lineTo(36, 78);
      ctx.closePath();
      ctx.fillStyle = makeSteelGrad(ctx, -48, 0, 48, 0);
      ctx.fill();

      // Sealed Upper Cobbler Dome Cap
      const capSlide = this.phase === 'cap' ? lerp(-55, 0, clamp(this.capT * 1.25, 0, 1)) : 0;
      ctx.save();
      ctx.translate(0, capSlide);
      ctx.beginPath();
      ctx.moveTo(-48, -46);
      ctx.quadraticCurveTo(-46, -82, -22, -92);
      ctx.lineTo(22, -92);
      ctx.quadraticCurveTo(46, -82, 48, -46);
      ctx.closePath();
      ctx.fillStyle = makeSteelGrad(ctx, -48, 0, 48, 0);
      ctx.fill();

      // Brass strainer cap & collar seam
      ctx.beginPath();
      ctx.roundRect(-22, -112, 44, 22, [6, 6, 2, 2]);
      ctx.fillStyle = makeBrassGrad(ctx, -22, 0, 22, 0);
      ctx.fill();

      ctx.fillStyle = makeBrassGrad(ctx, -49, 0, 49, 0);
      ctx.fillRect(-49, -49, 98, 7);
      ctx.restore();

      // Chilled frost condensation sheen forming on shaker wall as frostLevel rises!
      if (this.frostLevel > 0.05) {
        ctx.fillStyle = `rgba(224, 240, 250, ${(this.frostLevel * 0.24).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-34, 72);
        ctx.lineTo(-45, -42);
        ctx.lineTo(45, -42);
        ctx.lineTo(34, 72);
        ctx.closePath();
        ctx.fill();
      }

      // Vertical glossy specular highlight
      ctx.fillStyle = 'rgba(255, 252, 245, 0.38)';
      ctx.beginPath();
      ctx.moveTo(-22, 72);
      ctx.lineTo(-30, -42);
      ctx.lineTo(-19, -42);
      ctx.lineTo(-13, 72);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  // ==================== UNIFIED MULTI-PASS GLASS + LIQUID + ICE + SPOON + GARNISH RENDERER ====================
  function drawUnifiedGlassScene(ctx, glassGeom, fluidSim, options = {}) {
    const { stirCtrl, muddleCtrl, garnishCtrl, slideOffsetX = 0, showCondensation = false } = options;
    const s = glassGeom.scale;

    ctx.save();
    if (slideOffsetX !== 0) {
      ctx.translate(slideOffsetX, 0);
    }

    const cx = glassGeom.cx;
    const rimY = glassGeom.rimY;
    const baseY = glassGeom.baseY;

    // PASS 0: Ground Shadow & Colored Caustic Glow on Walnut Counter
    _drawCounterReflection(ctx, glassGeom, fluidSim);

    // PASS 1: Glass Back Wall, Stem/Foot, Heavy Base Interior, & Back Rim Ellipse
    _drawGlassBack(ctx, glassGeom);

    // PASS 1.5: Bottom solids behind ice (Muddled Mint Leaves, Sugar Grains, Sugar Cube)
    _drawBottomSolids(ctx, glassGeom, fluidSim);

    // PASS 2: Back-Half Ice Cubes (depthZ < 0)
    _drawIceHalf(ctx, glassGeom, fluidSim, false);

    // PASS 2.5: Submerged Garnish Stems (Mint sprig stem submerged behind liquid & front crushed ice!)
    if (garnishCtrl && garnishCtrl.garnishType === 'mintSprig') {
      garnishCtrl.drawBack(ctx, glassGeom, fluidSim);
    }

    // PASS 3: BAR SPOON BACK PASS (when depthZ < 0: behind front liquid & behind front ice, dyed by liquid!)
    if (stirCtrl && stirCtrl.active) {
      stirCtrl.drawPass(ctx, glassGeom, fluidSim, false);
    }

    // Muddler inside glass (behind front glass wall!)
    if (muddleCtrl && muddleCtrl.active) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(cx - glassGeom.topHalfW - 40, rimY - 220 * s, glassGeom.topHalfW * 2 + 80, glassGeom.bottomY - (rimY - 220 * s) + 2);
      ctx.clip();
      muddleCtrl.draw(ctx, glassGeom);
      ctx.restore();
    }

    // PASS 4: Translucent Liquid Body (Wave Surface, Stratified Gradient, Swirl Ribbons, Bubbles, Foam Cap, Gloss Sweep)
    _drawLiquidVolume(ctx, glassGeom, fluidSim);

    // PASS 5: Front-Half Ice Cubes (depthZ >= 0) — occluding back-half spoon cleanly!
    _drawIceHalf(ctx, glassGeom, fluidSim, true);

    // PASS 5.5: Garnish Back Layer (sits INSIDE glass, rests on top of ice / submerged in Martini!)
    if (garnishCtrl && garnishCtrl.garnishType !== 'mintSprig') {
      garnishCtrl.drawBack(ctx, glassGeom, fluidSim);
    }

    // PASS 6: BAR SPOON FRONT PASS (when depthZ >= 0: cleanly IN FRONT of ice cubes + surface meniscus collar!)
    if (stirCtrl && stirCtrl.active) {
      stirCtrl.drawPass(ctx, glassGeom, fluidSim, true);
    }

    // PASS 7: Surface Splash Droplets & Front Liquid Meniscus Rim Highlight
    _drawSurfaceHighlightsAndSplashes(ctx, glassGeom, fluidSim);

    // PASS 8: Front Crystal Glass Wall, Dual Specular Reflections, Rim Lip, Salt Rim, & Optional Chill Dew
    _drawGlassFront(ctx, glassGeom, showCondensation);

    // PASS 9: Garnish Front Layer (draping OUTSIDE front glass wall with drop shadow!) + Delivery Tweezers
    if (garnishCtrl) {
      garnishCtrl.drawFront(ctx, glassGeom, fluidSim);
    }

    ctx.restore();
  }

  // ---------- PASS 0: Ground Shadow & Warm Liquid Caustic Reflection on Walnut Bar ----------
  function _drawCounterReflection(ctx, g, fluidSim) {
    const s = g.scale;
    const rx = g.stemH > 0 ? 44 * s : g.botHalfW * 1.16;
    const ry = 10 * s;

    // Deep soft drop shadow under glass base
    ctx.save();
    const sh = ctx.createRadialGradient(g.cx + 3 * s, g.baseY + 4 * s, 4, g.cx + 3 * s, g.baseY + 4 * s, rx * 1.25);
    sh.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    sh.addColorStop(0.65, 'rgba(0, 0, 0, 0.34)');
    sh.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(g.cx + 3 * s, g.baseY + 5 * s, rx * 1.25, ry * 1.25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Colored caustic refraction glow from liquid onto the walnut wood surface!
    if (fluidSim.fill > 0.05 && g.type !== 'shaker') {
      const c = fluidSim.getBlendedColor();
      const caustic = ctx.createRadialGradient(g.cx - 8 * s, g.baseY + 9 * s, 2, g.cx - 6 * s, g.baseY + 9 * s, rx * 0.92);
      caustic.addColorStop(0, rgbaStr(c.color, 0.24 * clamp(fluidSim.fill * 1.4, 0, 1)));
      caustic.addColorStop(1, rgbaStr(c.color, 0));
      ctx.fillStyle = caustic;
      ctx.beginPath();
      ctx.ellipse(g.cx - 6 * s, g.baseY + 9 * s, rx * 0.92, ry * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ---------- PASS 1: Glass Back Wall, Stem & Foot, Heavy Crystal Base ----------
  function _drawGlassBack(ctx, g) {
    const s = g.scale;
    const cx = g.cx;
    const rimY = g.rimY;
    const botY = g.bottomY;

    ctx.save();

    if (g.type === 'shaker') {
      // Open-top stainless steel shaker tin back interior
      ctx.fillStyle = '#242220';
      ctx.beginPath();
      ctx.ellipse(cx, rimY, g.topHalfW, 8.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Stemmed foot & slender stem for Coupe / Martini
    if (g.stemH > 0) {
      const footY = g.baseY;
      // Circular crystal foot
      const footGrad = ctx.createLinearGradient(cx - 42 * s, footY, cx + 42 * s, footY);
      footGrad.addColorStop(0, 'rgba(220, 232, 240, 0.24)');
      footGrad.addColorStop(0.35, 'rgba(255, 252, 246, 0.45)');
      footGrad.addColorStop(0.65, 'rgba(180, 194, 204, 0.18)');
      footGrad.addColorStop(1, 'rgba(230, 240, 246, 0.28)');
      ctx.fillStyle = footGrad;
      ctx.beginPath();
      ctx.ellipse(cx, footY, 42 * s, 7.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.34)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Slender crystal stem
      const stemTop = g.bottomY - 2 * s;
      const stemGrad = ctx.createLinearGradient(cx - 4.5 * s, 0, cx + 4.5 * s, 0);
      stemGrad.addColorStop(0, 'rgba(210, 224, 234, 0.26)');
      stemGrad.addColorStop(0.35, 'rgba(255, 255, 250, 0.56)');
      stemGrad.addColorStop(0.75, 'rgba(160, 174, 184, 0.16)');
      stemGrad.addColorStop(1, 'rgba(235, 244, 250, 0.32)');
      ctx.fillStyle = stemGrad;
      ctx.beginPath();
      ctx.moveTo(cx - 5.2 * s, stemTop);
      ctx.lineTo(cx - 3.6 * s, footY - 4 * s);
      ctx.quadraticCurveTo(cx - 10 * s, footY, cx - 14 * s, footY);
      ctx.lineTo(cx + 14 * s, footY);
      ctx.quadraticCurveTo(cx + 10 * s, footY, cx + 3.6 * s, footY - 4 * s);
      ctx.lineTo(cx + 5.2 * s, stemTop);
      ctx.closePath();
      ctx.fill();
    }

    // Subtle smoked glass interior tint
    g.traceInteriorPath(ctx);
    const backTint = ctx.createLinearGradient(cx - g.topHalfW, 0, cx + g.topHalfW, 0);
    backTint.addColorStop(0, 'rgba(225, 238, 246, 0.14)');
    backTint.addColorStop(0.5, 'rgba(205, 220, 230, 0.045)');
    backTint.addColorStop(1, 'rgba(225, 238, 246, 0.14)');
    ctx.fillStyle = backTint;
    ctx.fill();

    // Heavy weighted crystal base for Rocks / Highball / Mixing Glass
    if (g.stemH === 0) {
      const bw = g.botHalfW;
      ctx.beginPath();
      ctx.moveTo(cx - bw, botY - 2 * s);
      ctx.lineTo(cx - bw + 2 * s, g.baseY - 3 * s);
      ctx.quadraticCurveTo(cx, g.baseY + 5 * s, cx + bw - 2 * s, g.baseY - 3 * s);
      ctx.lineTo(cx + bw, botY - 2 * s);
      ctx.quadraticCurveTo(cx, botY + 4 * s, cx - bw, botY - 2 * s);
      ctx.closePath();

      const baseGrad = ctx.createLinearGradient(cx - bw, botY, cx + bw, g.baseY);
      baseGrad.addColorStop(0, 'rgba(220, 234, 242, 0.28)');
      baseGrad.addColorStop(0.32, 'rgba(255, 252, 245, 0.42)');
      baseGrad.addColorStop(0.65, 'rgba(166, 182, 194, 0.14)');
      baseGrad.addColorStop(1, 'rgba(235, 244, 250, 0.28)');
      ctx.fillStyle = baseGrad;
      ctx.fill();

      // Heavy crystal internal refraction glint
      ctx.strokeStyle = 'rgba(255, 250, 238, 0.34)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx - bw + 7 * s, botY + 3 * s);
      ctx.quadraticCurveTo(cx, botY + 8 * s, cx + bw - 7 * s, botY + 3 * s);
      ctx.stroke();
    }

    // Back half of top rim ellipse
    const rimRy = (g.type === 'martini' || g.type === 'coupe' ? 11.5 : 8.2) * s;
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.26)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(cx, rimY, g.topHalfW, rimRy, 0, Math.PI, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  // ---------- PASS 1.5: Bottom Solids (Mojito Mint, Sugar Grains, Old Fashioned Sugar Cube) ----------
  function _drawBottomSolids(ctx, g, fluidSim) {
    const s = g.scale;
    const cx = g.cx;
    const botY = g.bottomY;

    // Mint leaves (falling or resting at bottom)
    for (const leaf of fluidSim.mintLeaves) {
      const yBase = lerp(botY - 8 * s, g.rimY + 26 * s, leaf.yNorm);
      const halfW = g.innerHalfWAtY(yBase);
      const lx = cx + (leaf.normX * 2 - 1) * (halfW - 10 * s);
      const ly = yBase + leaf.dropOffset * s;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(leaf.angle);
      const sz = 11 * s * leaf.size;
      const grad = ctx.createLinearGradient(0, -sz, 0, sz);
      grad.addColorStop(0, '#52a854');
      grad.addColorStop(1, '#22582c');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, sz * 0.6);
      ctx.bezierCurveTo(-sz * 0.65, 0, -sz * 0.55, -sz * 0.8, 0, -sz);
      ctx.bezierCurveTo(sz * 0.55, -sz * 0.8, sz * 0.65, 0, 0, sz * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(204, 244, 192, 0.35)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, sz * 0.5);
      ctx.lineTo(0, -sz * 0.85);
      ctx.stroke();
      ctx.restore();
    }

    // Fine white sugar crystal grains (Mojito)
    for (const grain of fluidSim.sugarGrains) {
      if (grain.dissolve >= 0.98) continue;
      const yBase = botY - 3 * s - grain.yNorm * 22 * s;
      const halfW = g.innerHalfWAtY(yBase);
      const gx = cx + (grain.normX * 2 - 1) * (halfW - 6 * s);
      const gy = yBase + grain.dropOffset;
      ctx.fillStyle = `rgba(255, 252, 245, ${((1 - grain.dissolve) * 0.88).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(gx, gy, grain.r * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sugar Cube (Old Fashioned) — stains crimson-amber from bitters, then crushes!
    if (fluidSim.sugarCube && fluidSim.sugarCube.crushed < 0.95) {
      const sc = fluidSim.sugarCube;
      const sz = 19 * s * (1 - sc.crushed * 0.45);
      const sy = botY - sz * 0.52 + sc.dropOffset * s;
      ctx.save();
      ctx.globalAlpha = 1 - sc.crushed * 0.85;
      ctx.translate(cx, sy);
      // Base white crystalline cube
      const r = Math.round(lerp(246, 146, sc.bittersLevel));
      const gr = Math.round(lerp(240, 48, sc.bittersLevel));
      const b = Math.round(lerp(228, 22, sc.bittersLevel));
      ctx.fillStyle = `rgb(${r}, ${gr}, ${b})`;
      ctx.beginPath();
      ctx.roundRect(-sz * 0.5, -sz * 0.5, sz, sz, 2.5 * s);
      ctx.fill();

      // Upper crystal highlight facet
      ctx.fillStyle = `rgba(255, 248, 236, ${(0.55 - sc.bittersLevel * 0.25).toFixed(2)})`;
      ctx.fillRect(-sz * 0.45, -sz * 0.45, sz * 0.9, sz * 0.24);
      ctx.restore();
    }
  }

  // ---------- PASS 4: Translucent Wavy Liquid Volume, Internal Ribbons, Bubbles & Foam ----------
  function _drawLiquidVolume(ctx, g, fluidSim) {
    if (fluidSim.fill <= 0.006 || g.type === 'shaker') return;

    const s = g.scale;
    const cx = g.cx;
    const baseY = g.getLiquidBaseY(fluidSim.fill);
    const botY = g.bottomY + 4 * s;
    const topHalfW = g.topHalfW + 8 * s;

    ctx.save();
    // Clip strictly to the interior silhouette of the glass!
    g.traceInteriorPath(ctx);
    ctx.clip();

    // Build exact wavy surface polygon from wave heightfield h[0..N-1]
    const N = fluidSim.N;
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      const wx = cx - topHalfW + u * topHalfW * 2;
      const wy = baseY + fluidSim.getWaveOffset(u) * s;
      if (i === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.lineTo(cx + topHalfW, botY + 12);
    ctx.lineTo(cx - topHalfW, botY + 12);
    ctx.closePath();

    // 1. Stratified or Fused Multi-Layer Color Gradient
    ctx.fillStyle = fluidSim.buildLiquidGradient(ctx, baseY - 8 * s, botY);
    ctx.fill();

    // Clip subsequent internal effects strictly to the live liquid volume!
    ctx.save();
    ctx.clip();

    // 2. Muddle aromatic infusion glow at base
    if (fluidSim.muddleCloud > 0.02) {
      const mg = ctx.createRadialGradient(cx, botY - 8 * s, 2, cx, botY - 8 * s, g.botHalfW * 1.1);
      mg.addColorStop(0, rgbaStr(fluidSim.muddleColor, 0.34 * fluidSim.muddleCloud));
      mg.addColorStop(1, rgbaStr(fluidSim.muddleColor, 0));
      ctx.fillStyle = mg;
      ctx.fillRect(cx - topHalfW, baseY - 20, topHalfW * 2, botY - baseY + 30);
    }

    // 3. Internal Depth Shading (darker side refraction edges + luminous warm translucent center)
    const depthGrad = ctx.createLinearGradient(cx - g.topHalfW, 0, cx + g.topHalfW, 0);
    depthGrad.addColorStop(0, 'rgba(18, 6, 4, 0.34)');
    depthGrad.addColorStop(0.24, 'rgba(255, 240, 210, 0.08)');
    depthGrad.addColorStop(0.55, 'rgba(255, 246, 224, 0.14)');
    depthGrad.addColorStop(0.84, 'rgba(18, 6, 4, 0.12)');
    depthGrad.addColorStop(1, 'rgba(12, 4, 2, 0.38)');
    ctx.fillStyle = depthGrad;
    ctx.fillRect(cx - topHalfW, baseY - 20, topHalfW * 2, botY - baseY + 30);

    // 4. Internal Silk Current Ribbons (accelerate & carry unmixed layer filaments during stirring!)
    const liqH = Math.max(12, botY - baseY);
    const omegaBoost = 1 + Math.abs(fluidSim.stirOmega) * 0.55;
    for (const r of fluidSim.ribbons) {
      const ry = baseY + r.yNorm * liqH;
      const hw = g.innerHalfWAtY(ry);
      const t = fluidSim.time * r.speed * omegaBoost + r.phase;
      const layer = fluidSim.layers[r.layerIdx % Math.max(1, fluidSim.layers.length)];
      const ribColor =
        layer && fluidSim.mixProgress < 0.92
          ? layer.color
          : [255, 248, 232];
      const ribAlpha =
        layer && fluidSim.mixProgress < 0.92
          ? 0.24 * (1 - fluidSim.mixProgress * 0.6)
          : 0.11 + fluidSim.vortexStrength * 0.1;

      ctx.strokeStyle = rgbaStr(ribColor, ribAlpha);
      ctx.lineWidth = r.thickness * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const x1 = cx - hw * 0.85;
      const x2 = cx + hw * 0.85;
      const c1y = ry + Math.sin(t) * liqH * r.amp;
      const c2y = ry + Math.cos(t * 1.25) * liqH * r.amp;
      ctx.moveTo(x1, ry + Math.sin(t - 1) * 4 * s);
      ctx.bezierCurveTo(cx - hw * 0.28, c1y, cx + hw * 0.28, c2y, x2, ry + Math.cos(t + 1) * 4 * s);
      ctx.stroke();
    }

    // 5. Slow Internal Luminous Gloss Sweep
    const sweepX = cx + Math.sin(fluidSim.time * 0.55) * g.topHalfW * 0.62;
    const sweep = ctx.createLinearGradient(sweepX - 24 * s, 0, sweepX + 24 * s, 0);
    sweep.addColorStop(0, 'rgba(255, 248, 230, 0)');
    sweep.addColorStop(0.5, 'rgba(255, 248, 230, 0.11)');
    sweep.addColorStop(1, 'rgba(255, 248, 230, 0)');
    ctx.fillStyle = sweep;
    ctx.fillRect(cx - topHalfW, baseY - 20, topHalfW * 2, botY - baseY + 30);

    // 6. Rising Effervescent Bubbles (intense surge for Mojito soda, subtle sparkle for others)
    for (const b of fluidSim.bubbles) {
      const by = lerp(botY - 6 * s, baseY + 3 * s, b.yNorm);
      const hw = g.innerHalfWAtY(by);
      const bx = cx + (b.normX * 2 - 1) * (hw - 4 * s) + Math.sin(b.wobblePhase) * hw * b.wobbleAmp;
      ctx.fillStyle = `rgba(255, 254, 248, ${b.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx, by, b.r * s, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Silky Egg-White Foam Head (Whiskey Sour) following live wave contour!
    if (fluidSim.foam > 0.02) {
      const foamH = 17 * s * fluidSim.foam;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const u = i / (N - 1);
        const wx = cx - topHalfW + u * topHalfW * 2;
        const wy = baseY + fluidSim.getWaveOffset(u) * s - 2 * s;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      for (let i = N - 1; i >= 0; i--) {
        const u = i / (N - 1);
        const wx = cx - topHalfW + u * topHalfW * 2;
        const wy = baseY + fluidSim.getWaveOffset(u) * s + foamH;
        ctx.lineTo(wx, wy);
      }
      ctx.closePath();

      const foamGrad = ctx.createLinearGradient(0, baseY - 3 * s, 0, baseY + foamH);
      foamGrad.addColorStop(0, 'rgba(253, 248, 236, 0.96)');
      foamGrad.addColorStop(0.65, 'rgba(242, 230, 206, 0.92)');
      foamGrad.addColorStop(1, 'rgba(232, 205, 160, 0.15)');
      ctx.fillStyle = foamGrad;
      ctx.fill();
    }

    ctx.restore(); // end liquid clip

    // 8. Top Elliptical Perspective Liquid Surface Sheen (gives real 3D liquid top!)
    const surfHalfW = g.innerHalfWAtY(baseY);
    const blended = fluidSim.getBlendedColor();
    const topSurfaceColor =
      fluidSim.foam > 0.3
        ? [252, 246, 232]
        : [
            clamp(blended.color[0] + 38, 0, 255),
            clamp(blended.color[1] + 32, 0, 255),
            clamp(blended.color[2] + 24, 0, 255),
          ];

    ctx.fillStyle = rgbaStr(topSurfaceColor, fluidSim.foam > 0.3 ? 0.55 : 0.24);
    ctx.beginPath();
    ctx.ellipse(cx, baseY + fluidSim.getWaveOffset(0.5) * s, surfHalfW, 5.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // end interior clip
  }

  // ---------- PASS 2 & 5: Faceted Refracting Ice Cubes (Split by Back/Front depthZ!) ----------
  function _drawIceHalf(ctx, g, fluidSim, isFrontHalf) {
    if (fluidSim.ice.length === 0 || g.type === 'shaker') return;

    const s = g.scale;
    const cx = g.cx;
    const liqBaseY = g.getLiquidBaseY(Math.max(0.28, fluidSim.fill));
    const blended = fluidSim.getBlendedColor();

    // Filter cubes for this depth half & sort back-to-front
    const subset = fluidSim.ice
      .filter((c) => (isFrontHalf ? c.depthZ >= 0 : c.depthZ < 0))
      .sort((a, b) => a.depthZ - b.depthZ);

    if (subset.length === 0) return;

    ctx.save();
    // Clip cubes to glass interior when landed; allow entering from above rim while falling!
    ctx.beginPath();
    ctx.rect(cx - g.topHalfW - 12, g.rimY - 220 * s, g.topHalfW * 2 + 24, g.bottomY - (g.rimY - 220 * s) + 2 * s);
    ctx.clip();

    for (const cube of subset) {
      const restY =
        cube.style === 'crushed'
          ? lerp(g.bottomY - 12 * s, g.rimY + 24 * s, cube.yNorm)
          : cube.style === 'king'
          ? lerp(liqBaseY + 14 * s, g.bottomY - 30 * s, 0.45)
          : lerp(liqBaseY + 8 * s, g.bottomY - 22 * s, 1 - cube.yNorm * 0.72);

      // Float dynamically with local live wave height when landed!
      const waveBob = cube.landed && fluidSim.fill > 0.1 ? fluidSim.getWaveOffset(cube.normX) * s * 0.72 : 0;
      const cy = Math.min(g.bottomY - 10 * s, restY + waveBob) + cube.dropOffset * s;
      const hw = g.innerHalfWAtY(clamp(cy, g.rimY, g.bottomY));
      const sz = g.topHalfW * 1.45 * cube.size;
      const maxOff = Math.max(4, hw - sz * 0.56);
      const x = cx + (cube.normX * 2 - 1) * maxOff;

      _drawFacetedIceCube(ctx, x, cy, sz, cube.angle, cube.style, blended, fluidSim.fill > 0.08 && cy > liqBaseY - sz * 0.35);
    }

    ctx.restore();
  }

  function _drawFacetedIceCube(ctx, x, y, sz, angle, style, liquidTint, isSubmerged) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    const h = sz * 0.5;
    const r = style === 'crushed' ? sz * 0.14 : sz * 0.16;

    // 1. Soft refractive shadow under cube
    ctx.fillStyle = 'rgba(10, 6, 4, 0.24)';
    ctx.beginPath();
    ctx.roundRect(-h + 2, -h + 3, sz, sz, r);
    ctx.fill();

    // 2. Main crystal translucent ice body tinted subtly by submerged cocktail color!
    const tintR = isSubmerged ? lerp(232, liquidTint.color[0], 0.34) : 232;
    const tintG = isSubmerged ? lerp(244, liquidTint.color[1], 0.34) : 244;
    const tintB = isSubmerged ? lerp(252, liquidTint.color[2], 0.34) : 252;

    const grad = ctx.createLinearGradient(-h, -h, h, h);
    grad.addColorStop(0, `rgba(250, 254, 255, 0.52)`);
    grad.addColorStop(0.45, `rgba(${Math.round(tintR)}, ${Math.round(tintG)}, ${Math.round(tintB)}, 0.26)`);
    grad.addColorStop(1, `rgba(${Math.round(tintR * 0.85)}, ${Math.round(tintG * 0.88)}, ${Math.round(tintB * 0.92)}, 0.42)`);

    ctx.fillStyle = grad;
    if (style === 'crushed') {
      // Sharp crystalline irregular polygon shard
      ctx.beginPath();
      ctx.moveTo(-h * 0.8, -h * 0.65);
      ctx.lineTo(h * 0.5, -h * 0.9);
      ctx.lineTo(h * 0.95, h * 0.15);
      ctx.lineTo(h * 0.2, h * 0.88);
      ctx.lineTo(-h * 0.9, h * 0.45);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.roundRect(-h, -h, sz, sz, r);
      ctx.fill();
    }

    // 3. Internal oblique crystal refraction plane
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(-h * 0.72, -h * 0.72);
    ctx.lineTo(h * 0.38, -h * 0.72);
    ctx.lineTo(-h * 0.2, h * 0.45);
    ctx.lineTo(-h * 0.72, h * 0.15);
    ctx.closePath();
    ctx.fill();

    // 4. Crisp beveled crystal edge highlight (top & left catching overhead bar light!)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.64)';
    ctx.lineWidth = style === 'king' ? 1.7 : 1.25;
    if (style === 'crushed') {
      ctx.beginPath();
      ctx.moveTo(-h * 0.8, -h * 0.65);
      ctx.lineTo(h * 0.5, -h * 0.9);
      ctx.lineTo(h * 0.95, h * 0.15);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(-h, -h, sz, sz, r);
      ctx.stroke();
      // Inner bevel glint
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-h + 4, -h + 4);
      ctx.lineTo(h - 5, -h + 4);
      ctx.moveTo(-h + 4, -h + 4);
      ctx.lineTo(-h + 4, h - 6);
      ctx.stroke();
    }

    ctx.restore();
  }

  // ---------- PASS 7: Crisp Wave Crest Meniscus Highlight & Jumping Splash Droplets ----------
  function _drawSurfaceHighlightsAndSplashes(ctx, g, fluidSim) {
    if (fluidSim.fill <= 0.006 || g.type === 'shaker') return;
    const s = g.scale;
    const cx = g.cx;
    const baseY = g.getLiquidBaseY(fluidSim.fill);
    const topHalfW = g.topHalfW + 8 * s;

    // Bright gleaming liquid meniscus line along live wave crest
    ctx.save();
    g.traceInteriorPath(ctx);
    ctx.clip();
    ctx.strokeStyle = fluidSim.foam > 0.3 ? 'rgba(255, 252, 245, 0.72)' : 'rgba(255, 250, 236, 0.58)';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    for (let i = 0; i < fluidSim.N; i++) {
      const u = i / (fluidSim.N - 1);
      const wx = cx - topHalfW + u * topHalfW * 2;
      const wy = baseY + fluidSim.getWaveOffset(u) * s;
      if (i === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
    ctx.restore();

    // Airborne splash droplets kicked up by pouring / drips / ice
    if (fluidSim.splashes.length > 0) {
      ctx.save();
      const surfHalfW = g.innerHalfWAtY(baseY);
      for (const p of fluidSim.splashes) {
        const px = cx + (p.normX * 2 - 1) * surfHalfW;
        const py = baseY + fluidSim.getWaveOffset(p.normX) * s + p.yOff * s;
        ctx.fillStyle = rgbaStr(p.color, clamp(p.life * 0.85, 0, 1));
        ctx.beginPath();
        ctx.arc(px, py, p.r * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // ---------- PASS 8: Front Glass Reflections, Lip Highlight, Salt Rim & Chill Dew ----------
  function _drawGlassFront(ctx, g, showCondensation) {
    const s = g.scale;
    const cx = g.cx;
    const rimY = g.rimY;
    const botY = g.bottomY;

    ctx.save();

    if (g.type === 'shaker') {
      // Open stainless shaker tin outer front shell!
      ctx.beginPath();
      ctx.moveTo(cx - g.topHalfW, rimY);
      ctx.lineTo(cx - g.botHalfW, g.baseY - 4 * s);
      ctx.quadraticCurveTo(cx, g.baseY + 4 * s, cx + g.botHalfW, g.baseY - 4 * s);
      ctx.lineTo(cx + g.topHalfW, rimY);
      ctx.closePath();
      ctx.fillStyle = makeSteelGrad(ctx, cx - g.topHalfW, 0, cx + g.topHalfW, 0);
      ctx.fill();

      // Brass upper collar band
      ctx.fillStyle = makeBrassGrad(ctx, cx - g.topHalfW, 0, cx + g.topHalfW, 0);
      ctx.fillRect(cx - g.topHalfW + 1, rimY + 6 * s, g.topHalfW * 2 - 2, 5.5 * s);

      // Front steel lip rim
      ctx.strokeStyle = '#efeae0';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(cx, rimY, g.topHalfW, 8.5 * s, 0, 0, Math.PI);
      ctx.stroke();

      // Vertical brushed steel reflection
      ctx.fillStyle = 'rgba(255, 252, 245, 0.32)';
      ctx.beginPath();
      ctx.moveTo(cx - g.topHalfW * 0.56, rimY + 14 * s);
      ctx.lineTo(cx - g.botHalfW * 0.52, g.baseY - 12 * s);
      ctx.lineTo(cx - g.botHalfW * 0.34, g.baseY - 12 * s);
      ctx.lineTo(cx - g.topHalfW * 0.38, rimY + 14 * s);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      return;
    }

    // Diamond Yarai cut-crystal pattern for Mixing Glass
    if (g.type === 'mixing') {
      ctx.save();
      g.traceInteriorPath(ctx);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255, 252, 244, 0.14)';
      ctx.lineWidth = 0.9;
      for (let y = rimY + 28 * s; y < botY - 8 * s; y += 18 * s) {
        for (let x = cx - g.topHalfW; x < cx + g.topHalfW; x += 18 * s) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 18 * s, y + 18 * s);
          ctx.moveTo(x + 18 * s, y);
          ctx.lineTo(x, y + 18 * s);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Crisp outer glass wall outlines
    ctx.strokeStyle = 'rgba(255, 250, 242, 0.42)';
    ctx.lineWidth = 1.6 * s;
    if (g.type === 'coupe') {
      ctx.beginPath();
      ctx.moveTo(cx - g.topHalfW, rimY);
      ctx.bezierCurveTo(cx - g.topHalfW, rimY + g.bowlH * 0.78, cx - g.topHalfW * 0.42, botY + 2 * s, cx, botY + 2 * s);
      ctx.bezierCurveTo(cx + g.topHalfW * 0.42, botY + 2 * s, cx + g.topHalfW, rimY + g.bowlH * 0.78, cx + g.topHalfW, rimY);
      ctx.stroke();
    } else if (g.type === 'martini') {
      ctx.beginPath();
      ctx.moveTo(cx - g.topHalfW, rimY);
      ctx.lineTo(cx, botY + 2 * s);
      ctx.lineTo(cx + g.topHalfW, rimY);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - g.topHalfW, rimY);
      ctx.lineTo(cx - g.botHalfW, g.baseY - 4 * s);
      ctx.quadraticCurveTo(cx, g.baseY + 5 * s, cx + g.botHalfW, g.baseY - 4 * s);
      ctx.lineTo(cx + g.topHalfW, rimY);
      ctx.stroke();
    }

    // Dual Vertical Crystal Specular Highlights (left broad warm glint + right razor rim line!)
    ctx.save();
    if (g.type === 'martini') {
      ctx.strokeStyle = 'rgba(255, 252, 244, 0.36)';
      ctx.lineWidth = 4.2 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - g.topHalfW * 0.74, rimY + 12 * s);
      ctx.lineTo(cx - 10 * s, botY - 12 * s);
      ctx.stroke();
    } else if (g.type === 'coupe') {
      ctx.strokeStyle = 'rgba(255, 252, 244, 0.34)';
      ctx.lineWidth = 4.5 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - g.topHalfW * 0.76, rimY + 14 * s);
      ctx.quadraticCurveTo(cx - g.topHalfW * 0.72, botY - 12 * s, cx - g.topHalfW * 0.36, botY - 6 * s);
      ctx.stroke();
    } else {
      const hGrad = ctx.createLinearGradient(0, rimY, 0, botY);
      hGrad.addColorStop(0, 'rgba(255, 252, 244, 0.38)');
      hGrad.addColorStop(0.55, 'rgba(255, 248, 232, 0.18)');
      hGrad.addColorStop(1, 'rgba(255, 252, 244, 0.32)');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.moveTo(cx - g.topHalfW * 0.78, rimY + 8 * s);
      ctx.lineTo(cx - g.botHalfW * 0.76, botY - 6 * s);
      ctx.lineTo(cx - g.botHalfW * 0.56, botY - 6 * s);
      ctx.lineTo(cx - g.topHalfW * 0.58, rimY + 8 * s);
      ctx.closePath();
      ctx.fill();

      // Secondary slender right rim reflection
      ctx.strokeStyle = 'rgba(255, 248, 234, 0.28)';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(cx + g.topHalfW * 0.78, rimY + 12 * s);
      ctx.lineTo(cx + g.botHalfW * 0.76, botY - 10 * s);
      ctx.stroke();
    }
    ctx.restore();

    // Front half of top crystal rim ellipse
    const rimRy = (g.type === 'martini' || g.type === 'coupe' ? 11.5 : 8.2) * s;
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.62)';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.ellipse(cx, rimY, g.topHalfW, rimRy, 0, 0, Math.PI);
    ctx.stroke();

    // PRE-APPLIED SEA SALT RIM on Margarita Coupe (crisp sparkling frosted crystals hugging rim!)
    if (g.hasSaltRim) {
      ctx.save();
      for (let i = 0; i < 64; i++) {
        const a = (i / 64) * Math.PI * 2;
        const jitterR = Math.sin(i * 11.3) * 2.2 * s;
        const sx = cx + Math.cos(a) * (g.topHalfW + jitterR * 0.45);
        const sy = rimY + Math.sin(a) * rimRy + Math.abs(Math.cos(i * 5.7)) * 3.8 * s;
        const isFront = Math.sin(a) >= -0.15;
        ctx.fillStyle = isFront ? 'rgba(252, 250, 244, 0.92)' : 'rgba(232, 228, 218, 0.55)';
        const cr = (1.3 + (i % 3) * 0.55) * s;
        ctx.beginPath();
        ctx.arc(sx, sy, cr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Subtle delicate condensation micro-beads on chilled finished cocktail glass
    if (showCondensation && g.type !== 'shaker') {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
      const drops = [
        [-0.45, 0.34, 1.5],
        [-0.22, 0.56, 1.2],
        [0.36, 0.42, 1.6],
        [0.52, 0.65, 1.3],
        [-0.58, 0.68, 1.1],
        [0.14, 0.72, 1.4],
      ];
      for (const [nx, ny, r] of drops) {
        const dy = lerp(rimY + 18 * s, botY - 12 * s, ny);
        const dx = cx + nx * g.innerHalfWAtY(dy);
        ctx.beginPath();
        ctx.ellipse(dx, dy, r * s, r * 1.35 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  global.MixGlassware = {
    GlassGeometry,
    StirController,
    ShakeController,
    drawUnifiedGlassScene,
  };
})(window);
