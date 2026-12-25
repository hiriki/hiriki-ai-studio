/* ==================== TWEEZERS GARNISH DELIVERY & 2-LAYER SPATIAL PLACEMENT ==================== */
(function (global) {
  'use strict';

  const { clamp, lerp } = global.MixFluid;
  const { makeBrassGrad } = global.MixBarware;

  class GarnishController {
    constructor() {
      this.reset();
    }

    reset() {
      this.garnishType = null;
      this.phase = 'none'; // 'none' | 'deliver' | 'settled'
      this.elapsed = 0;
      this.duration = 2.05;
      this.rippleFired = false;
      this.mistParticles = [];
    }

    start(garnishType) {
      this.reset();
      this.garnishType = garnishType;
      this.phase = 'deliver';
    }

    setInstant(garnishType) {
      this.reset();
      this.garnishType = garnishType;
      this.phase = 'settled';
      this.elapsed = this.duration;
    }

    isTweezersActive() {
      return this.phase === 'deliver';
    }

    isDone() {
      return this.phase === 'settled';
    }

    update(dt, fluidSim, soundEngine) {
      // Update citrus mist puffs even after settle
      for (let i = this.mistParticles.length - 1; i >= 0; i--) {
        const m = this.mistParticles[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.life -= dt * 1.45;
        if (m.life <= 0) this.mistParticles.splice(i, 1);
      }

      if (this.phase !== 'deliver') return;

      this.elapsed += dt;
      const t = clamp(this.elapsed / this.duration, 0, 1);

      // Citrus oil mist expression moment before tucking peel!
      const isCitrusPeel =
        this.garnishType === 'orangePeel' ||
        this.garnishType === 'orangeSpiral' ||
        this.garnishType === 'orangeCherry' ||
        this.garnishType === 'lemonBitters';

      if (isCitrusPeel && t > 0.24 && t < 0.42 && Math.random() < 0.65) {
        this.mistParticles.push({
          x: (Math.random() - 0.5) * 14,
          y: -18 + (Math.random() - 0.5) * 8,
          vx: -28 - Math.random() * 44,
          vy: 10 + (Math.random() - 0.5) * 20,
          r: 1.0 + Math.random() * 1.6,
          life: 1,
          color: this.garnishType === 'lemonBitters' ? 'rgba(255, 240, 155,' : 'rgba(255, 198, 118,',
        });
      }

      // Contact moment (t = 0.58): garnish touches rim / ice / liquid -> trigger contact ripple!
      if (!this.rippleFired && t >= 0.58) {
        this.rippleFired = true;
        const impactX =
          this.garnishType === 'olivePick'
            ? 0.54
            : this.garnishType === 'mintSprig'
            ? 0.64
            : this.garnishType === 'orangeCherry'
            ? 0.48
            : 0.72;
        fluidSim.applyRipple(impactX, this.garnishType === 'olivePick' ? 46 : 34, null, false);
        if (soundEngine) soundEngine.playDrip(1.25);
      }

      if (t >= 1) {
        this.phase = 'settled';
      }
    }

    // Compute live garnish vertical descent & gentle elastic settling bounce
    _getMotionState() {
      if (this.phase === 'settled') {
        return { visible: true, dropY: 0, dropX: 0, rotExtra: 0, tweezersVis: false, prongsOpen: 1, twAlpha: 0 };
      }
      if (this.phase !== 'deliver') {
        return { visible: false, dropY: -120, dropX: 40, rotExtra: 0, tweezersVis: false, prongsOpen: 0, twAlpha: 0 };
      }

      const t = clamp(this.elapsed / this.duration, 0, 1);

      // Phase A (0.00 - 0.58): Tweezers carry garnish from above-right down to seat position
      // Phase B (0.58 - 0.72): Garnish settles with gentle spring micro-bounce; tweezers open prongs
      // Phase C (0.72 - 1.00): Tweezers withdraw smoothly upward & right; garnish stays seated
      let dropY = 0;
      let dropX = 0;
      let rotExtra = 0;
      if (t < 0.58) {
        const u = t / 0.58;
        const ease = 1 - Math.pow(1 - u, 3);
        dropY = lerp(-128, 0, ease);
        dropX = lerp(52, 0, ease);
        rotExtra = lerp(-0.22, 0, ease);
      } else if (t < 0.74) {
        const u = (t - 0.58) / 0.16;
        // Subtle tactile settling bounce
        dropY = Math.sin(u * Math.PI) * 3.2 * (1 - u);
        rotExtra = Math.sin(u * Math.PI) * 0.03;
      }

      let prongsOpen = 0;
      let twLiftX = 0;
      let twLiftY = 0;
      let twAlpha = 1;
      if (t < 0.12) {
        twAlpha = t / 0.12;
      } else if (t >= 0.6 && t < 0.74) {
        prongsOpen = (t - 0.6) / 0.14;
      } else if (t >= 0.74) {
        prongsOpen = 1;
        const u = (t - 0.74) / 0.26;
        const easeIn = u * u;
        twLiftX = lerp(0, 96, easeIn);
        twLiftY = lerp(0, -118, easeIn);
        twAlpha = clamp(1 - u * 1.15, 0, 1);
      }

      return {
        visible: true,
        dropY,
        dropX,
        rotExtra,
        tweezersVis: twAlpha > 0.01,
        prongsOpen,
        twLiftX,
        twLiftY,
        twAlpha,
      };
    }

    // ==================== BACK LAYER (INSIDE GLASS / BEHIND FRONT RIM & FRONT ICE) ====================
    drawBack(ctx, glassGeom, fluidSim) {
      if (!this.garnishType || this.phase === 'none') return;
      const m = this._getMotionState();
      if (!m.visible) return;

      const anchor = this._getAnchor(glassGeom, fluidSim);
      ctx.save();
      ctx.translate(anchor.x + m.dropX, anchor.y + m.dropY);
      ctx.rotate(m.rotExtra);

      switch (this.garnishType) {
        case 'orangePeel':
          this._drawOrangePeelBack(ctx);
          break;
        case 'orangeSpiral':
          this._drawOrangeSpiralBack(ctx);
          break;
        case 'mintSprig':
          this._drawMintSprigBack(ctx);
          break;
        case 'limeWheel':
          this._drawLimeWheelBack(ctx);
          break;
        case 'orangeCherry':
          this._drawOrangeCherryBack(ctx, glassGeom, fluidSim, anchor);
          break;
        case 'olivePick':
          this._drawOlivePickBack(ctx, glassGeom, fluidSim, anchor);
          break;
        case 'lemonBitters':
          this._drawLemonBittersBack(ctx, glassGeom, fluidSim, anchor);
          break;
      }

      ctx.restore();
    }

    // ==================== FRONT LAYER (OVER FRONT RIM WITH REALISTIC CAST SHADOW + TWEEZERS) ====================
    drawFront(ctx, glassGeom, fluidSim) {
      if (!this.garnishType || this.phase === 'none') return;
      const m = this._getMotionState();
      if (!m.visible) return;

      const anchor = this._getAnchor(glassGeom, fluidSim);

      // Subtle citrus oil mist spray
      if (this.mistParticles.length > 0) {
        ctx.save();
        ctx.translate(anchor.x, anchor.y);
        for (const p of this.mistParticles) {
          ctx.fillStyle = `${p.color}${(p.life * 0.55).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.translate(anchor.x + m.dropX, anchor.y + m.dropY);
      ctx.rotate(m.rotExtra);

      switch (this.garnishType) {
        case 'orangePeel':
          this._drawOrangePeelFront(ctx);
          break;
        case 'orangeSpiral':
          this._drawOrangeSpiralFront(ctx);
          break;
        case 'mintSprig':
          this._drawMintSprigFront(ctx);
          break;
        case 'limeWheel':
          this._drawLimeWheelFront(ctx);
          break;
        case 'orangeCherry':
          this._drawOrangeCherryFront(ctx);
          break;
        case 'olivePick':
          this._drawOlivePickFront(ctx);
          break;
        case 'lemonBitters':
          this._drawLemonBittersFront(ctx);
          break;
      }

      ctx.restore();

      // Draw Precision Brass Tweezers delivering & releasing the garnish!
      if (m.tweezersVis) {
        const gripX = anchor.x + anchor.gripOffX + m.dropX + m.twLiftX;
        const gripY = anchor.y + anchor.gripOffY + m.dropY + m.twLiftY;
        this._drawDeliveryTweezers(ctx, gripX, gripY, m.prongsOpen, m.twAlpha);
      }
    }

    _getAnchor(glassGeom, fluidSim) {
      const rightRimX = glassGeom.cx + glassGeom.topHalfW * 0.88;
      const rimY = glassGeom.rimY;
      const surfY = glassGeom.getSurfaceYAt(fluidSim, 0.5);

      switch (this.garnishType) {
        case 'orangePeel':
          return { x: rightRimX - 3, y: rimY + 4, gripOffX: 4, gripOffY: -8 };
        case 'orangeSpiral':
          return { x: rightRimX - 4, y: rimY + 4, gripOffX: 5, gripOffY: -12 };
        case 'mintSprig':
          return { x: glassGeom.cx + glassGeom.topHalfW * 0.44, y: rimY + 5, gripOffX: 2, gripOffY: -22 };
        case 'limeWheel':
          return { x: rightRimX + 1, y: rimY + 2, gripOffX: 8, gripOffY: -16 };
        case 'orangeCherry':
          return { x: rightRimX - 3, y: rimY + 4, gripOffX: -18, gripOffY: -4 };
        case 'olivePick':
          return { x: rightRimX - 4, y: rimY + 2, gripOffX: 10, gripOffY: -14, surfY };
        case 'lemonBitters':
          return { x: rightRimX - 4, y: rimY + 4, gripOffX: 4, gripOffY: -8, surfY };
        default:
          return { x: rightRimX, y: rimY, gripOffX: 0, gripOffY: -12 };
      }
    }

    // ---------- 1. ORANGE PEEL (Negroni) ----------
    // Back layer: inner curved peel dipping inside the glass lip, resting against ice!
    _drawOrangePeelBack(ctx) {
      ctx.save();
      // Soft shadow cast inside onto ice
      ctx.fillStyle = 'rgba(20, 6, 2, 0.32)';
      ctx.beginPath();
      ctx.moveTo(-2, 4);
      ctx.quadraticCurveTo(-24, 16, -34, 38);
      ctx.quadraticCurveTo(-18, 42, -8, 22);
      ctx.closePath();
      ctx.fill();

      // Inner pale citrus pith facing inside the glass
      const pithGrad = ctx.createLinearGradient(-32, 34, 0, 2);
      pithGrad.addColorStop(0, '#c88032');
      pithGrad.addColorStop(0.45, '#f2cfa0');
      pithGrad.addColorStop(1, '#e8a246');
      ctx.fillStyle = pithGrad;
      ctx.beginPath();
      ctx.moveTo(2, -1);
      ctx.bezierCurveTo(-12, -2, -26, 12, -32, 33);
      ctx.quadraticCurveTo(-24, 38, -16, 30);
      ctx.bezierCurveTo(-12, 16, -6, 6, 2, 5);
      ctx.closePath();
      ctx.fill();

      // Outer orange rind peeking on inner curve edge
      ctx.strokeStyle = '#df6814';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(1, -1);
      ctx.bezierCurveTo(-12, -2, -26, 12, -32, 33);
      ctx.stroke();
      ctx.restore();
    }

    // Front layer: folds snugly over glass rim, drapes down outside front glass wall with drop shadow!
    _drawOrangePeelFront(ctx) {
      ctx.save();
      // Cast drop shadow onto outer glass surface!
      ctx.fillStyle = 'rgba(8, 3, 1, 0.44)';
      ctx.beginPath();
      ctx.moveTo(1, 3);
      ctx.bezierCurveTo(14, 10, 17, 26, 12, 42);
      ctx.quadraticCurveTo(4, 43, 0, 34);
      ctx.bezierCurveTo(4, 22, 3, 12, -3, 6);
      ctx.closePath();
      ctx.fill();

      // Outer bright textured orange zest draping over front lip
      const peelGrad = ctx.createLinearGradient(-2, -6, 14, 38);
      peelGrad.addColorStop(0, '#ff9824');
      peelGrad.addColorStop(0.35, '#e86e10');
      peelGrad.addColorStop(0.8, '#c24e08');
      peelGrad.addColorStop(1, '#923505');
      ctx.fillStyle = peelGrad;
      ctx.beginPath();
      ctx.moveTo(-4, 1);
      ctx.quadraticCurveTo(2, -6, 8, -1);
      ctx.bezierCurveTo(16, 7, 17, 24, 11, 38);
      ctx.quadraticCurveTo(4, 41, 1, 33);
      ctx.bezierCurveTo(6, 21, 5, 10, -2, 4);
      ctx.closePath();
      ctx.fill();

      // Citrus oil dimples & glossy ridge highlight
      ctx.fillStyle = 'rgba(255, 226, 174, 0.36)';
      ctx.beginPath();
      ctx.ellipse(6, 7, 2.2, 6.5, -0.22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(120, 38, 4, 0.35)';
      const pores = [
        [6, 16],
        [9, 22],
        [6, 28],
        [10, 12],
        [8, 32],
      ];
      for (const [px, py] of pores) {
        ctx.beginPath();
        ctx.arc(px, py, 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // ---------- 2. TWISTED ORANGE SPIRAL (Christmas Negroni) ----------
    _drawOrangeSpiralBack(ctx) {
      ctx.save();
      // Lower coil dipping inside the rim against the ruby ice
      ctx.strokeStyle = '#d96612';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.bezierCurveTo(-18, 6, -24, 24, -12, 34);
      ctx.stroke();

      ctx.strokeStyle = '#f2cc98';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-3, 4);
      ctx.bezierCurveTo(-16, 8, -21, 22, -12, 31);
      ctx.stroke();
      ctx.restore();
    }

    _drawOrangeSpiralFront(ctx) {
      ctx.save();
      // Drop shadow on outer glass
      ctx.strokeStyle = 'rgba(10, 3, 1, 0.44)';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(2, 2);
      ctx.bezierCurveTo(16, 4, 18, 18, 6, 24);
      ctx.bezierCurveTo(-4, 29, 14, 38, 8, 48);
      ctx.stroke();

      // Sculptural festive orange corkscrew ribbon curling up & over the rim!
      const grad = ctx.createLinearGradient(-4, -22, 16, 46);
      grad.addColorStop(0, '#ffa22e');
      grad.addColorStop(0.5, '#e26a12');
      grad.addColorStop(1, '#a64008');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 6.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -18);
      ctx.bezierCurveTo(14, -22, 12, -6, 0, -2);
      ctx.bezierCurveTo(15, 3, 16, 17, 5, 23);
      ctx.bezierCurveTo(-4, 28, 13, 37, 7, 46);
      ctx.stroke();

      // Pale pith inner ribbon edge catching warm light
      ctx.strokeStyle = 'rgba(255, 224, 172, 0.6)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-2, -16);
      ctx.bezierCurveTo(11, -19, 10, -7, 1, -3);
      ctx.bezierCurveTo(13, 2, 13, 15, 4, 21);
      ctx.stroke();
      ctx.restore();
    }

    // ---------- 3. MINT SPRIG (Mojito) ----------
    // Back layer: lower stem & submerged mint leaves tucked deep into crushed ice!
    _drawMintSprigBack(ctx) {
      ctx.save();
      // Submerged green stem dipping down into liquid & crushed ice
      ctx.strokeStyle = '#2d6c36';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-5, 24, -10, 56);
      ctx.stroke();

      // Lower submerged leaves (will be occluded behind front crushed ice & glass!)
      this._drawMintLeaf(ctx, -6, 18, -0.8, 12, '#286432', '#448c48');
      this._drawMintLeaf(ctx, -1, 28, 0.7, 11, '#265c2e', '#3d8242');
      this._drawMintLeaf(ctx, -9, 38, -0.5, 10, '#225229', '#38763c');
      ctx.restore();
    }

    // Front layer: lush aromatic crown arching out above the glass rim!
    _drawMintSprigFront(ctx) {
      ctx.save();
      // Cast shadow onto rim edge
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(4, 2, 14, 4, 0.1, 0, Math.PI * 2);
      ctx.fill();

      // Upper stem
      ctx.strokeStyle = '#3b8244';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(3, -14, 5, -28);
      ctx.stroke();

      // Lush radiant mint leaves
      this._drawMintLeaf(ctx, 1, -4, -1.1, 15, '#2b6e35', '#52a854');
      this._drawMintLeaf(ctx, 4, -7, 0.95, 16, '#276631', '#4ea050');
      this._drawMintLeaf(ctx, 2, -16, -0.75, 14, '#327b3c', '#62b862');
      this._drawMintLeaf(ctx, 6, -18, 0.65, 13, '#2f7539', '#5cb05c');
      this._drawMintLeaf(ctx, 5, -26, -0.1, 11, '#3b8c45', '#76cc72');
      ctx.restore();
    }

    _drawMintLeaf(ctx, x, y, angle, size, darkC, lightC) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const g = ctx.createLinearGradient(0, 0, 0, -size * 1.4);
      g.addColorStop(0, darkC);
      g.addColorStop(1, lightC);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-size * 0.62, -size * 0.35, -size * 0.52, -size * 1.15, 0, -size * 1.45);
      ctx.bezierCurveTo(size * 0.52, -size * 1.15, size * 0.62, -size * 0.35, 0, 0);
      ctx.closePath();
      ctx.fill();

      // Central vein + subtle lateral veins
      ctx.strokeStyle = 'rgba(205, 246, 192, 0.35)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, -size * 1.25);
      ctx.moveTo(0, -size * 0.45);
      ctx.lineTo(-size * 0.28, -size * 0.68);
      ctx.moveTo(0, -size * 0.45);
      ctx.lineTo(size * 0.28, -size * 0.68);
      ctx.moveTo(0, -size * 0.8);
      ctx.lineTo(-size * 0.22, -size * 1.0);
      ctx.moveTo(0, -size * 0.8);
      ctx.lineTo(size * 0.22, -size * 1.0);
      ctx.stroke();
      ctx.restore();
    }

    // ---------- 4. LIME WHEEL (Margarita) ----------
    // Back half inside the salted coupe rim
    _drawLimeWheelBack(ctx) {
      ctx.save();
      ctx.rotate(0.32);
      ctx.beginPath();
      ctx.rect(-32, -32, 32, 64); // clip left/inner half behind rim!
      ctx.clip();
      this._drawFullLimeWheel(ctx, 22, 0.88);
      ctx.restore();
    }

    // Front half gripping outside the rim with shadow on coupe bowl!
    _drawLimeWheelFront(ctx) {
      ctx.save();
      // Drop shadow onto outer coupe rim
      ctx.fillStyle = 'rgba(6, 4, 2, 0.38)';
      ctx.beginPath();
      ctx.ellipse(5, 10, 10, 14, 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(0.32);
      ctx.beginPath();
      ctx.rect(-2, -32, 34, 64); // outer half straddling front rim!
      ctx.clip();
      this._drawFullLimeWheel(ctx, 22, 1.0);
      ctx.restore();
    }

    _drawFullLimeWheel(ctx, R, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      // Outer deep green rind
      ctx.fillStyle = '#2d722e';
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fill();
      // White pith ring
      ctx.fillStyle = '#ebf0d8';
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.86, 0, Math.PI * 2);
      ctx.fill();
      // Translucent chartreuse pulp
      const pGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 0.8);
      pGrad.addColorStop(0, '#dff4a6');
      pGrad.addColorStop(1, '#92c954');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.79, 0, Math.PI * 2);
      ctx.fill();

      // Radial pulp wedges
      ctx.strokeStyle = 'rgba(244, 250, 224, 0.82)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78);
        ctx.stroke();
      }

      // Wet highlight
      ctx.fillStyle = 'rgba(255, 255, 240, 0.25)';
      ctx.beginPath();
      ctx.arc(-4, -5, R * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // ---------- 5. ORANGE PEEL + MARASCHINO CHERRY ON ICE (Old Fashioned) ----------
    _drawOrangeCherryBack(ctx, glassGeom, fluidSim, anchor) {
      // Inner orange peel tucked inside glass
      this._drawOrangePeelBack(ctx);

      // Glossy dark maraschino cherry resting squarely on the king ice cube!
      const relX = glassGeom.cx - anchor.x - 4;
      const surfY = glassGeom.getSurfaceYAt(fluidSim, 0.48);
      const relY = surfY - anchor.y - 6;

      ctx.save();
      ctx.translate(relX, relY);

      // Contact shadow cast onto the translucent ice surface
      ctx.fillStyle = 'rgba(18, 4, 2, 0.5)';
      ctx.beginPath();
      ctx.ellipse(2, 8.5, 11.5, 4.2, 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Slender curved cherry stem
      ctx.strokeStyle = '#5c2818';
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(1, -8);
      ctx.quadraticCurveTo(9, -22, 17, -25);
      ctx.stroke();

      // Plump deep-burgundy Luxardo/Maraschino cherry body
      const cGrad = ctx.createRadialGradient(-3.5, -3.5, 1.5, 0, 0, 11.5);
      cGrad.addColorStop(0, '#b82528');
      cGrad.addColorStop(0.55, '#6e0d12');
      cGrad.addColorStop(1, '#320407');
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 10.2, 0, Math.PI * 2);
      ctx.fill();

      // Crisp specular highlight on glossy cherry skin
      ctx.fillStyle = 'rgba(255, 232, 224, 0.72)';
      ctx.beginPath();
      ctx.ellipse(-3.8, -3.8, 3.2, 1.8, -0.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawOrangeCherryFront(ctx) {
      this._drawOrangePeelFront(ctx);
    }

    // ---------- 6. DIAGONAL OLIVE PICK HALF-SUBMERGED IN MARTINI (Dry Martini) ----------
    _drawOlivePickBack(ctx, glassGeom, fluidSim, anchor) {
      // Pick angles from top-right rim (0, 0) diagonally down-left into the Martini V-bowl!
      const surfRelY = (anchor.surfY || glassGeom.rimY + 34) - anchor.y;
      ctx.save();

      // Skewer shaft inside the glass (from rim down into clear gin)
      ctx.strokeStyle = makeBrassGrad(ctx, -64, 58, 0, 0);
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-64, 56);
      ctx.stroke();

      // Bottom olive HALF-SUBMERGED in crystal-clear gin!
      const o1x = -46;
      const o1y = 40;
      this._drawOlive(ctx, o1x, o1y, -0.72, 1.0);

      // Subtle liquid tint glaze over the submerged lower portion of the bottom olive
      if (surfRelY < o1y + 10) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(-80, surfRelY, 100, 60);
        ctx.clip();
        ctx.fillStyle = 'rgba(218, 236, 234, 0.24)';
        ctx.beginPath();
        ctx.ellipse(o1x, o1y, 11.5, 8.5, -0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Delicate liquid meniscus ring hugging where the olive/pick pierces the gin surface!
        const pierceX = lerp(0, -64, clamp(surfRelY / 56, 0.1, 0.92));
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(pierceX, surfRelY + 0.5, 11, 2.8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Upper olive perched right near the surface
      this._drawOlive(ctx, -27, 23.5, -0.72, 1.0);

      ctx.restore();
    }

    // Front layer: brass cocktail pick upper shaft & ornate finial resting squarely on the Martini rim!
    _drawOlivePickFront(ctx) {
      ctx.save();
      // Cast shadow on rim lip
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      ctx.ellipse(2, 3, 5.5, 2.4, -0.4, 0, Math.PI * 2);
      ctx.fill();

      // Upper skewer protruding past the rim to top-right
      ctx.strokeStyle = makeBrassGrad(ctx, -2, 2, 22, -20);
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, 2);
      ctx.lineTo(22, -19);
      ctx.stroke();

      // Ornate brass spherical finial ring at top of pick
      ctx.fillStyle = makeBrassGrad(ctx, 18, -24, 28, -14);
      ctx.beginPath();
      ctx.arc(23.5, -20.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 250, 232, 0.75)';
      ctx.beginPath();
      ctx.arc(22.2, -21.8, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawOlive(ctx, x, y, angle, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(scale, scale);

      const g = ctx.createRadialGradient(-3, -3, 1.5, 0, 0, 12);
      g.addColorStop(0, '#96ab4e');
      g.addColorStop(0.55, '#687b2d');
      g.addColorStop(1, '#3d4a18');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11.2, 8.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Red pimento center visible at end
      ctx.fillStyle = '#c43424';
      ctx.beginPath();
      ctx.ellipse(7.5, 0, 2.8, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Glossy wet specular sheen
      ctx.fillStyle = 'rgba(244, 252, 218, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-2.5, -3.5, 4.4, 1.6, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // ---------- 7. LEMON TWIST + ANGOSTURA BITTERS DROPS ON FOAM (Whiskey Sour) ----------
    _drawLemonBittersBack(ctx, glassGeom, fluidSim, anchor) {
      // Inner pale curve of lemon twist
      ctx.save();
      ctx.fillStyle = '#f2e8b8';
      ctx.beginPath();
      ctx.moveTo(2, -1);
      ctx.bezierCurveTo(-12, -2, -22, 10, -26, 26);
      ctx.quadraticCurveTo(-18, 29, -12, 22);
      ctx.bezierCurveTo(-9, 12, -5, 5, 2, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3 crisp ruby Angostura bitters drops dotted gracefully on the silky foam surface!
      const foamY = glassGeom.getSurfaceYAt(fluidSim, 0.45) - anchor.y - 3;
      const centerRelX = glassGeom.cx - anchor.x;
      ctx.save();
      const dots = [
        { x: centerRelX - 18, y: foamY + 1, r: 3.1 },
        { x: centerRelX - 4, y: foamY - 1, r: 3.5 },
        { x: centerRelX + 10, y: foamY + 1.5, r: 2.8 },
      ];
      for (const d of dots) {
        ctx.fillStyle = 'rgba(138, 28, 16, 0.88)';
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, d.r * 1.2, d.r * 0.62, 0.15, 0, Math.PI * 2);
        ctx.fill();
        // Delicate feathered tail pull
        ctx.strokeStyle = 'rgba(154, 38, 22, 0.62)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(d.x + d.r, d.y);
        ctx.quadraticCurveTo(d.x + d.r + 4, d.y - 1.5, d.x + d.r + 6, d.y + 0.5);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawLemonBittersFront(ctx) {
      ctx.save();
      // Drop shadow on outer glass
      ctx.fillStyle = 'rgba(8, 3, 1, 0.38)';
      ctx.beginPath();
      ctx.moveTo(1, 3);
      ctx.bezierCurveTo(13, 9, 15, 24, 10, 36);
      ctx.quadraticCurveTo(3, 37, 0, 29);
      ctx.closePath();
      ctx.fill();

      // Sunlit yellow lemon zest draped over front lip
      const grad = ctx.createLinearGradient(-2, -6, 12, 34);
      grad.addColorStop(0, '#ffe85c');
      grad.addColorStop(0.5, '#e6be26');
      grad.addColorStop(1, '#b58d12');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-4, 1);
      ctx.quadraticCurveTo(2, -5, 8, -1);
      ctx.bezierCurveTo(15, 6, 15, 21, 9, 34);
      ctx.quadraticCurveTo(3, 36, 1, 29);
      ctx.bezierCurveTo(5, 19, 4, 9, -2, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 224, 0.45)';
      ctx.beginPath();
      ctx.ellipse(5, 7, 1.9, 5.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // ---------- PRECISION BRASS TWEEZERS ANIMATION ----------
    _drawDeliveryTweezers(ctx, tipX, tipY, openAmt, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(tipX, tipY);
      ctx.rotate(-0.62); // Entering gracefully from upper right!

      const spread = 1.6 + openAmt * 7.5;
      const grad = makeBrassGrad(ctx, 0, -10, 120, 10);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Upper prong from tip (0, -spread) back to joined handle (115, 0)
      ctx.beginPath();
      ctx.moveTo(0, -spread);
      ctx.quadraticCurveTo(48, -spread * 0.7 - 5, 118, -2);
      ctx.arc(118, 0, 2, -Math.PI * 0.5, Math.PI * 0.5, false);
      ctx.quadraticCurveTo(48, spread * 0.7 + 5, 0, spread);
      ctx.stroke();

      // Specular metallic ridge
      ctx.strokeStyle = 'rgba(255, 248, 226, 0.58)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(8, -spread - 0.8);
      ctx.quadraticCurveTo(52, -spread * 0.65 - 4.5, 108, -2.5);
      ctx.stroke();

      ctx.restore();
    }
  }

  global.MixGarnish = {
    GarnishController,
  };
})(window);
