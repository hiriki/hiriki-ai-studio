/* ==================== WINDOWED 60FPS LIVE MINI-CANVAS FOR MENU CAROUSEL (SCALES TO 100+ DRINKS) ==================== */
(function (global) {
  'use strict';

  const { FluidSim } = global.MixFluid;
  const { GlassGeometry, drawUnifiedGlassScene } = global.MixGlassware;
  const { GarnishController } = global.MixGarnish;

  class MenuCardAnimator {
    constructor() {
      this.instances = [];
      this.activeIdx = 0;
      this.rafId = null;
      this.lastTs = 0;
      this.running = false;
    }

    mount(cocktails, initialIdx = 0) {
      this.unmount();
      this.activeIdx = initialIdx;

      cocktails.forEach((c, idx) => {
        const canvas = document.querySelector(`canvas[data-card-id="${c.id}"]`);
        if (!canvas) return;
        this.instances.push({
          idx,
          cocktail: c,
          canvas,
          ctx: canvas.getContext('2d'),
          sim: null,
          garnish: null,
          renderedOnce: false,
        });
      });

      if (this.instances.length > 0 && !this.running) {
        this.running = true;
        this.lastTs = performance.now();
        this._loop(this.lastTs);
      }
    }

    setActiveIndex(idx) {
      this.activeIdx = idx;
    }

    _ensureInit(inst) {
      if (inst.sim) return;
      const c = inst.cocktail;
      const sim = new FluidSim();
      sim.addLiquid(c.cardFill || 0.65, c.finalColor, c.finalAlpha, !!c.cardBubbles);
      sim.fill = c.cardFill || 0.65;
      sim.targetFill = c.cardFill || 0.65;
      sim.mixProgress = 1;
      if (c.hasFoam) {
        sim.foam = 0.92;
        sim.foamTarget = 0.92;
      }
      if (c.cardBubbles) {
        sim.fizzLevel = 0.62;
      }
      const noIceGlass = c.glassType === 'coupe' || c.glassType === 'martini' || c.glassType === 'flute' || c.glassType === 'irish';
      if (c.iceStyle && !noIceGlass) {
        sim.addIce(c.iceStyle, true);
      }
      if (c.id === 'mojito' || c.id === 'mint-julep') {
        sim.spawnMintLeaves();
        for (const l of sim.mintLeaves) {
          l.dropOffset = 0;
          l.landed = true;
          l.yNorm = 0.08 + Math.random() * 0.45;
        }
      }

      const garnish = new GarnishController();
      if (c.garnishType) {
        garnish.setInstant(c.garnishType);
      }

      inst.sim = sim;
      inst.garnish = garnish;
    }

    nudge(cocktailId) {
      const inst = this.instances.find((x) => x.cocktail.id === cocktailId);
      if (inst) {
        this._ensureInit(inst);
        inst.sim.applyRipple(0.45 + Math.random() * 0.15, 28, inst.cocktail.finalColor, false);
      }
    }

    unmount() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.instances = [];
    }

    _drawInstance(inst, dt, dpr) {
      const rect = inst.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (inst.canvas.width !== targetW || inst.canvas.height !== targetH) {
        inst.canvas.width = targetW;
        inst.canvas.height = targetH;
      }

      this._ensureInit(inst);
      inst.sim.step(dt, null);
      inst.garnish.update(dt, inst.sim, null);

      const ctx = inst.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;
      ctx.clearRect(0, 0, W, H);

      const counterY = H * 0.78;
      ctx.fillStyle = 'rgba(218, 174, 118, 0.14)';
      ctx.fillRect(0, counterY, W, 1);

      const gt = inst.cocktail.glassType;
      const scale =
        gt === 'highball' || gt === 'flute' || gt === 'hurricane'
          ? 0.72
          : gt === 'coupe' || gt === 'martini' || gt === 'irish'
          ? 0.76
          : 0.84;

      const glassGeom = new GlassGeometry(gt, W * 0.5, H * 0.88, scale, !!inst.cocktail.hasSaltRim);
      drawUnifiedGlassScene(ctx, glassGeom, inst.sim, {
        garnishCtrl: inst.garnish,
        showCondensation: true,
      });

      ctx.restore();
      inst.renderedOnce = true;
    }

    _loop(ts) {
      if (!this.running) return;
      const dt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Windowed 60fps optimization: animate active slide ± 2 live; pre-render ± 4 once so swipes never flash blank!
      for (const inst of this.instances) {
        const dist = Math.abs(inst.idx - this.activeIdx);
        if (dist <= 2) {
          this._drawInstance(inst, dt, dpr);
        } else if (dist <= 4 && !inst.renderedOnce) {
          this._drawInstance(inst, 0.016, dpr);
        }
      }

      this.rafId = requestAnimationFrame((t) => this._loop(t));
    }
  }

  global.MixMenuCards = new MenuCardAnimator();
})(window);
