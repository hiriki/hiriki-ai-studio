/* ==================== LIVE ANIMATED MINI-CANVAS FOR MENU COCKTAIL CARDS ==================== */
(function (global) {
  'use strict';

  const { FluidSim } = global.MixFluid;
  const { GlassGeometry, drawUnifiedGlassScene } = global.MixGlassware;
  const { GarnishController } = global.MixGarnish;

  class MenuCardAnimator {
    constructor() {
      this.instances = [];
      this.rafId = null;
      this.lastTs = 0;
      this.running = false;
    }

    mount(cocktails) {
      this.unmount();
      for (const c of cocktails) {
        const canvas = document.querySelector(`canvas[data-card-id="${c.id}"]`);
        if (!canvas) continue;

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
        if (c.iceStyle && c.glassType !== 'coupe' && c.glassType !== 'martini') {
          sim.addIce(c.iceStyle, true);
        }
        if (c.id === 'mojito') {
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

        this.instances.push({
          cocktail: c,
          canvas,
          ctx: canvas.getContext('2d'),
          sim,
          garnish,
          hoverImpulse: 0,
        });
      }

      if (this.instances.length > 0 && !this.running) {
        this.running = true;
        this.lastTs = performance.now();
        this._loop(this.lastTs);
      }
    }

    nudge(cocktailId) {
      const inst = this.instances.find((x) => x.cocktail.id === cocktailId);
      if (inst) {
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

    _loop(ts) {
      if (!this.running) return;
      const dt = Math.min(0.033, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const inst of this.instances) {
        const rect = inst.canvas.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) continue;

        const targetW = Math.round(rect.width * dpr);
        const targetH = Math.round(rect.height * dpr);
        if (inst.canvas.width !== targetW || inst.canvas.height !== targetH) {
          inst.canvas.width = targetW;
          inst.canvas.height = targetH;
        }

        inst.sim.step(dt, null);
        inst.garnish.update(dt, inst.sim, null);

        const ctx = inst.ctx;
        ctx.save();
        ctx.scale(dpr, dpr);
        const W = rect.width;
        const H = rect.height;
        ctx.clearRect(0, 0, W, H);

        // Subtle warm counter surface strip at bottom of card
        const counterY = H * 0.78;
        ctx.fillStyle = 'rgba(218, 174, 118, 0.14)';
        ctx.fillRect(0, counterY, W, 1);

        const scale =
          inst.cocktail.glassType === 'highball'
            ? 0.72
            : inst.cocktail.glassType === 'coupe' || inst.cocktail.glassType === 'martini'
            ? 0.76
            : 0.84;

        const glassGeom = new GlassGeometry(
          inst.cocktail.glassType,
          W * 0.5,
          H * 0.88,
          scale,
          !!inst.cocktail.hasSaltRim
        );

        drawUnifiedGlassScene(ctx, glassGeom, inst.sim, {
          garnishCtrl: inst.garnish,
          showCondensation: true,
        });

        ctx.restore();
      }

      this.rafId = requestAnimationFrame((t) => this._loop(t));
    }
  }

  global.MixMenuCards = new MenuCardAnimator();
})(window);
