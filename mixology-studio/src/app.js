/* ==================== MAIN INTERACTIVE BAR CONTROLLER & UI ==================== */
(function (global) {
  'use strict';

  const { BAR_TOOLS, CATEGORIES, COCKTAILS, loadFavorites, saveFavorites, loadJournal, saveJournal } = global.MixData;
  const { FluidSim, clamp, lerp } = global.MixFluid;
  const { drawBarEnvironment, drawBarToolsRack } = global.MixBarware;
  const { PourController, MuddleController } = global.MixVessels;
  const { GlassGeometry, StirController, ShakeController, drawUnifiedGlassScene } = global.MixGlassware;
  const { GarnishController } = global.MixGarnish;
  const sound = global.MixAudio;

  // ==================== APP STATE ====================
  const state = {
    view: 'menu', // 'menu' | 'journal' | 'bar'
    menuFilter: 'all', // 'all' | 'fav'
    categoryFilter: 'all', // 'all' | 'unforgettables' | 'contemporary' | 'newEra' | 'seasonal'
    searchQuery: '',
    carouselIdx: 0,
    carouselList: [],
    favorites: loadFavorites(),
    journal: loadJournal(),

    // Active crafting session
    cocktail: null,
    stepIdx: 0,
    stepPhase: 'ready', // 'ready' | 'running' | 'finished'
    autoDemo: false,
    autoDemoDelay: 0,
    rating: 5,

    // Stage physics & controllers
    fluid: new FluidSim(),
    pourCtrl: new PourController(),
    muddleCtrl: new MuddleController(),
    stirCtrl: new StirController(),
    shakeCtrl: new ShakeController(),
    garnishCtrl: new GarnishController(),

    // Current glass vessel shown on center counter
    activeVesselType: 'rocks',
    activeHasSaltRim: false,
    glassSlideT: 1, // 0 -> 1 glide-in transition when swapping to chilled serving glass on strain!
    iceWaitTimer: 0,
    mintWaitTimer: 0,
    sugarCubeWaitTimer: 0,

    // Pointer drag gesture tracking (stirring / shaking)
    pointerDown: false,
    pointerId: null,
    lastPx: 0,
    lastPy: 0,
    lastAngle: 0,
    isActionButtonHeld: false,

    // Main stage loop
    rafId: null,
    lastTs: 0,
    stageTime: 0,
  };

  // ==================== DOM HELPERS ====================
  const $ = (sel) => document.querySelector(sel);

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2200);
  }

  // ==================== NAVIGATION & VIEWS ====================
  function renderHeaderCounts() {
    const allCount = $('#count-all');
    const favCount = $('#count-fav');
    const journalCount = $('#count-journal');
    if (allCount) allCount.textContent = COCKTAILS.length;
    if (favCount) favCount.textContent = state.favorites.length;
    if (journalCount) journalCount.textContent = state.journal.length;
  }

  function switchView(viewName, filter) {
    if (filter) state.menuFilter = filter;
    state.view = viewName;

    const menuView = $('#menu-view');
    const journalView = $('#journal-view');
    const barView = $('#bar-view');
    const siteHeader = $('#site-header');

    menuView.classList.toggle('is-hidden', viewName !== 'menu');
    journalView.classList.toggle('is-hidden', viewName !== 'journal');
    barView.classList.toggle('is-hidden', viewName !== 'bar');
    siteHeader.classList.toggle('is-hidden', viewName === 'bar');

    // Sync nav tab active states
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      const target = btn.dataset.nav;
      const isActive =
        (viewName === 'menu' && state.menuFilter === 'all' && target === 'all') ||
        (viewName === 'menu' && state.menuFilter === 'fav' && target === 'fav') ||
        (viewName === 'journal' && target === 'journal');
      btn.classList.toggle('is-active', isActive);
    });

    if (viewName === 'menu') {
      stopStageLoop();
      sound.stopAllContinuous();
      renderMenuCards(!filter);
    } else if (viewName === 'journal') {
      stopStageLoop();
      sound.stopAllContinuous();
      global.MixMenuCards.unmount();
      renderJournal();
    } else if (viewName === 'bar') {
      global.MixMenuCards.unmount();
      startStageLoop();
    }
    renderHeaderCounts();
  }

  // ==================== MENU CAROUSEL VIEW ====================
  let carouselScrollRaf = null;
  let carouselBound = false;
  let suppressCardClick = false;

  const CATEGORY_SHORT_LABELS = {
    unforgettables: 'IBA 难忘经典',
    contemporary: 'IBA 当代经典',
    newEra: 'IBA 新纪元',
  };

  function getFilteredCocktails() {
    let list =
      state.menuFilter === 'fav'
        ? COCKTAILS.filter((c) => state.favorites.includes(c.id))
        : COCKTAILS;

    if (state.menuFilter !== 'fav' && state.categoryFilter !== 'all') {
      list = list.filter((c) => c.category === state.categoryFilter);
      // Inside a dedicated IBA category, sort A–Z by official English name!
      if (state.categoryFilter !== 'seasonal') {
        list = list.slice().sort((a, b) => a.nameEn.localeCompare(b.nameEn));
      }
    }

    const q = (state.searchQuery || '').trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.nameZh.toLowerCase().includes(q) ||
          c.nameEn.toLowerCase().includes(q) ||
          c.baseSpirit.toLowerCase().includes(q) ||
          c.technique.toLowerCase().includes(q) ||
          c.flavors.some((f) => f.toLowerCase().includes(q)) ||
          c.specs.some((s) => s.name.toLowerCase().includes(q))
      );
    }
    return list;
  }

  function renderCategoryPills() {
    const wrap = $('#category-pills');
    const toolbar = $('#menu-toolbar');
    if (!wrap) return;
    if (toolbar) {
      toolbar.classList.toggle('is-hidden', state.menuFilter === 'fav');
    }
    wrap.innerHTML = CATEGORIES.map((cat) => {
      const count = cat.id === 'all' ? COCKTAILS.length : COCKTAILS.filter((c) => c.category === cat.id).length;
      const active = state.categoryFilter === cat.id;
      return `<button type="button" class="cat-pill ${active ? 'is-active' : ''}" data-cat-id="${cat.id}">${cat.name} <span class="tab-count">${count}</span></button>`;
    }).join('');

    wrap.querySelectorAll('.cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.categoryFilter = btn.dataset.catId;
        renderCategoryPills();
        renderMenuCards(false);
      });
    });
  }

  function renderMenuCards(preserveIndex = false) {
    const track = $('#cocktail-carousel');
    const controls = $('#carousel-controls');
    const prevBtn = $('#carousel-prev');
    const nextBtn = $('#carousel-next');
    renderCategoryPills();
    const list = getFilteredCocktails();

    state.carouselList = list;

    if (list.length === 0) {
      track.classList.add('is-empty');
      const isSearch = !!(state.searchQuery || '').trim();
      track.innerHTML = `
        <div class="empty-state">
          <p>${isSearch ? `没有找到与「${escapeHtml(state.searchQuery)}」匹配的鸡尾酒。` : '还没有收藏的鸡尾酒。点亮卡片右上角红心，打造你的深夜私人酒单。'}</p>
          <button class="btn-secondary" type="button" id="btn-show-all">${isSearch ? '清空搜索查看全部' : `浏览全部 ${COCKTAILS.length} 款酒单`}</button>
        </div>
      `;
      controls.classList.add('is-hidden');
      prevBtn.classList.add('is-hidden');
      nextBtn.classList.add('is-hidden');
      const showAllBtn = $('#btn-show-all');
      if (showAllBtn) {
        showAllBtn.addEventListener('click', () => {
          state.searchQuery = '';
          state.categoryFilter = 'all';
          const inp = $('#menu-search-input');
          if (inp) inp.value = '';
          const clr = $('#menu-search-clear');
          if (clr) clr.classList.add('is-hidden');
          switchView('menu', 'all');
        });
      }
      global.MixMenuCards.unmount();
      return;
    }

    track.classList.remove('is-empty');
    controls.classList.remove('is-hidden');
    const multi = list.length > 1;
    prevBtn.classList.toggle('is-hidden', !multi);
    nextBtn.classList.toggle('is-hidden', !multi);

    if (!preserveIndex) {
      state.carouselIdx = 0;
    } else {
      state.carouselIdx = clamp(state.carouselIdx, 0, list.length - 1);
    }

    track.innerHTML = list
      .map((c, idx) => {
        const isFav = state.favorites.includes(c.id);
        const isActive = idx === state.carouselIdx;
        const catTag = c.seasonal
          ? `<span class="seasonal-badge">${c.seasonal}</span>`
          : CATEGORY_SHORT_LABELS[c.category]
          ? `<span class="iba-cat-badge">${CATEGORY_SHORT_LABELS[c.category]}</span>`
          : '';
        return `
          <article class="cocktail-card ${c.seasonal ? 'is-seasonal' : ''} ${isActive ? 'is-active-slide' : ''}" data-drink-id="${c.id}" data-slide-idx="${idx}" tabindex="0" role="button" aria-label="开始调制 ${c.nameZh}">
            <div class="card-visual">
              <canvas class="card-canvas" data-card-id="${c.id}"></canvas>
              <div class="card-top-badges">
                <div class="badge-group">
                  <span class="technique-badge">${c.technique}</span>
                  ${catTag}
                </div>
                <button class="fav-btn ${isFav ? 'is-fav' : ''}" type="button" data-fav-id="${c.id}" aria-label="${isFav ? '取消收藏' : '收藏'} ${c.nameZh}" title="${isFav ? '取消收藏' : '收藏'}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                  </svg>
                </button>
              </div>
            </div>
            <div class="card-body">
              <div class="card-title-row">
                <h3 class="card-name-zh">${c.nameZh}</h3>
                <span class="card-base-spirit">${c.baseSpirit}</span>
              </div>
              <div class="card-name-en">${c.nameEn}</div>
              <p class="card-desc">${c.description}</p>
              <div class="card-flavors">
                ${c.flavors.map((f) => `<span class="flavor-chip">${f}</span>`).join('')}
              </div>
              <div class="card-footer">
                <span>${c.steps.length} 道手作步骤</span>
                <span class="card-cta" data-direct-enter="${c.id}">入座调制 →</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    // Wire card events (active card opens bar; flanking card centers smoothly, direct CTA opens immediately)
    track.querySelectorAll('.cocktail-card').forEach((card) => {
      const id = card.dataset.drinkId;
      const idx = Number(card.dataset.slideIdx);
      card.addEventListener('click', (e) => {
        if (suppressCardClick) return;
        if (e.target.closest('.fav-btn')) return;
        if (e.target.closest('[data-direct-enter]') || idx === state.carouselIdx) {
          startCocktailSession(id);
        } else {
          scrollToSlide(idx, true);
        }
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (idx === state.carouselIdx) startCocktailSession(id);
          else scrollToSlide(idx, true);
        }
      });
      card.addEventListener('pointerenter', () => {
        global.MixMenuCards.nudge(id);
      });
    });

    track.querySelectorAll('.fav-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFavorite(btn.dataset.favId);
      });
    });

    updateCarouselIndicators();
    global.MixMenuCards.mount(list, state.carouselIdx);

    requestAnimationFrame(() => {
      scrollToSlide(state.carouselIdx, false);
    });
  }

  function scrollToSlide(idx, smooth = true) {
    const track = $('#cocktail-carousel');
    if (!track || !state.carouselList.length) return;
    const clamped = clamp(idx, 0, state.carouselList.length - 1);
    const card = track.querySelector(`.cocktail-card[data-slide-idx="${clamped}"]`);
    if (!card) return;

    const targetLeft = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: smooth ? 'smooth' : 'auto',
    });

    if (clamped !== state.carouselIdx) {
      state.carouselIdx = clamped;
      updateCarouselIndicators();
      const drink = state.carouselList[clamped];
      if (drink) global.MixMenuCards.nudge(drink.id);
    }
  }

  function stepCarousel(delta) {
    const len = state.carouselList.length;
    if (len <= 1) return;
    const next = (state.carouselIdx + delta + len) % len;
    scrollToSlide(next, true);
  }

  function syncActiveSlideFromScroll() {
    const track = $('#cocktail-carousel');
    if (!track || !state.carouselList.length) return;
    const center = track.scrollLeft + track.clientWidth * 0.5;
    let bestIdx = state.carouselIdx;
    let bestDist = Infinity;

    const cards = track.querySelectorAll('.cocktail-card');
    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.offsetWidth * 0.5;
      const dist = Math.abs(cardCenter - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });

    if (bestIdx !== state.carouselIdx) {
      state.carouselIdx = bestIdx;
      updateCarouselIndicators();
      const drink = state.carouselList[bestIdx];
      if (drink) global.MixMenuCards.nudge(drink.id);
    }
  }

  function updateCarouselIndicators() {
    const track = $('#cocktail-carousel');
    const len = state.carouselList.length;
    if (!track || !len) return;

    global.MixMenuCards.setActiveIndex(state.carouselIdx);

    track.querySelectorAll('.cocktail-card').forEach((card, idx) => {
      card.classList.toggle('is-active-slide', idx === state.carouselIdx);
    });

    // Smart windowed pagination dots (show all if <= 10, else sleek 9-dot sliding window!)
    const dotsWrap = $('#carousel-dots');
    const maxDots = 9;
    let start = 0;
    let end = len - 1;
    if (len > maxDots) {
      const half = Math.floor(maxDots / 2);
      start = clamp(state.carouselIdx - half, 0, len - maxDots);
      end = start + maxDots - 1;
    }

    let html = '';
    for (let i = start; i <= end; i++) {
      const c = state.carouselList[i];
      const active = i === state.carouselIdx;
      const isEdge = len > maxDots && ((i === start && start > 0) || (i === end && end < len - 1));
      html += `<button type="button" class="carousel-dot ${active ? 'is-active' : ''} ${isEdge ? 'is-edge' : ''}" data-dot-idx="${i}" role="tab" aria-selected="${active}" aria-label="切换到 ${c.nameZh}"></button>`;
    }
    dotsWrap.innerHTML = html;
    dotsWrap.querySelectorAll('.carousel-dot').forEach((dot) => {
      dot.addEventListener('click', () => scrollToSlide(Number(dot.dataset.dotIdx), true));
    });

    const counter = $('#carousel-counter');
    const currentDrink = state.carouselList[state.carouselIdx];
    if (counter && currentDrink) {
      const pad = len >= 100 ? 3 : 2;
      counter.textContent = `${String(state.carouselIdx + 1).padStart(pad, '0')} / ${String(len).padStart(pad, '0')} · ${currentDrink.nameZh}`;
    }
  }

  function setupCarouselInteractions() {
    if (carouselBound) return;
    carouselBound = true;

    const track = $('#cocktail-carousel');
    const prevBtn = $('#carousel-prev');
    const nextBtn = $('#carousel-next');

    prevBtn.addEventListener('click', () => stepCarousel(-1));
    nextBtn.addEventListener('click', () => stepCarousel(1));

    // Scroll-snap observer (rAF-throttled)
    track.addEventListener(
      'scroll',
      () => {
        if (carouselScrollRaf) return;
        carouselScrollRaf = requestAnimationFrame(() => {
          carouselScrollRaf = null;
          syncActiveSlideFromScroll();
        });
      },
      { passive: true }
    );

    // Desktop mouse drag-to-slide with flick momentum (only captures pointer once drag threshold is exceeded!)
    let pointerArmed = false;
    let dragging = false;
    let activePointerId = null;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let dragStartTime = 0;
    let movedDist = 0;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (e.target.closest('button')) return;
      pointerArmed = true;
      dragging = false;
      activePointerId = e.pointerId;
      movedDist = 0;
      dragStartX = e.clientX;
      dragStartScroll = track.scrollLeft;
      dragStartTime = performance.now();
    });

    track.addEventListener('pointermove', (e) => {
      if (!pointerArmed || e.pointerId !== activePointerId) return;
      const dx = e.clientX - dragStartX;
      movedDist = Math.max(movedDist, Math.abs(dx));

      if (!dragging && movedDist > 6) {
        dragging = true;
        track.classList.add('is-dragging');
        try {
          track.setPointerCapture(e.pointerId);
        } catch (err) {}
      }

      if (dragging) {
        track.scrollLeft = dragStartScroll - dx;
      }
    });

    const finishDrag = (e) => {
      if (!pointerArmed || e.pointerId !== activePointerId) return;
      pointerArmed = false;
      activePointerId = null;
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      const dx = e.clientX - dragStartX;
      const elapsed = Math.max(16, performance.now() - dragStartTime);
      const velocity = Math.abs(dx) / elapsed;

      suppressCardClick = true;
      setTimeout(() => {
        suppressCardClick = false;
      }, 120);

      // Quick flick advances/retreats one card cleanly; otherwise snap to nearest!
      if (velocity > 0.25 && Math.abs(dx) > 28) {
        const nextIdx = clamp(state.carouselIdx + (dx < 0 ? 1 : -1), 0, state.carouselList.length - 1);
        scrollToSlide(nextIdx, true);
      } else {
        syncActiveSlideFromScroll();
        scrollToSlide(state.carouselIdx, true);
      }
    };

    track.addEventListener('pointerup', finishDrag);
    track.addEventListener('pointercancel', finishDrag);

    // Keyboard navigation when viewing menu
    window.addEventListener('keydown', (e) => {
      if (state.view !== 'menu' || state.carouselList.length <= 1) return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepCarousel(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepCarousel(1);
      }
    });

    // Re-center active card on resize
    window.addEventListener('resize', () => {
      if (state.view === 'menu' && state.carouselList.length > 0) {
        scrollToSlide(state.carouselIdx, false);
      }
    });
  }

  function toggleFavorite(id) {
    const idx = state.favorites.indexOf(id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast('已移出收藏酒单');
    } else {
      state.favorites.push(id);
      showToast('已加入收藏酒单');
    }
    saveFavorites(state.favorites);
    renderHeaderCounts();
    if (state.view === 'menu') {
      renderMenuCards(true);
    }
  }

  // ==================== TASTING JOURNAL VIEW ====================
  function renderJournal() {
    const container = $('#journal-list');
    if (!state.journal.length) {
      container.innerHTML = `
        <div class="empty-state">
          <p>品酒记录还是空的。亲手调制一杯鸡尾酒并在成品页写下风味笔记吧。</p>
          <button class="btn-secondary" type="button" id="btn-go-menu">前往酒单挑一杯</button>
        </div>
      `;
      const goBtn = $('#btn-go-menu');
      if (goBtn) goBtn.addEventListener('click', () => switchView('menu', 'all'));
      return;
    }

    container.innerHTML = state.journal
      .map((entry) => {
        const stars = '★'.repeat(entry.rating) + '☆'.repeat(5 - entry.rating);
        return `
          <article class="journal-entry">
            <div class="journal-entry-head">
              <div class="journal-drink-title">
                <strong>${entry.nameZh}</strong>
                <span>${entry.nameEn}</span>
              </div>
              <div class="journal-stars" aria-label="${entry.rating} 星">${stars}</div>
            </div>
            <div class="journal-note">${escapeHtml(entry.note || '未填写风味笔记，安静微醺的一杯。')}</div>
            <div class="journal-meta">
              <span>${entry.date}</span>
              <button class="text-danger-btn" type="button" data-del-journal="${entry.id}">删除记录</button>
            </div>
          </article>
        `;
      })
      .join('');

    container.querySelectorAll('[data-del-journal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.delJournal;
        state.journal = state.journal.filter((x) => x.id !== id);
        saveJournal(state.journal);
        renderHeaderCounts();
        renderJournal();
        showToast('已删除该条品酒记录');
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // ==================== CRAFTING SESSION ====================
  function startCocktailSession(cocktailId) {
    const drink = COCKTAILS.find((c) => c.id === cocktailId);
    if (!drink) return;

    state.cocktail = drink;
    state.stepIdx = 0;
    state.stepPhase = 'ready';
    state.autoDemo = false;
    state.autoDemoDelay = 0;
    state.rating = 5;
    sound.stopAllContinuous();

    state.fluid.reset();
    state.fluid.setPreblendedColor(drink.finalColor, drink.finalAlpha);
    state.pourCtrl.reset();
    state.muddleCtrl.reset();
    state.stirCtrl.reset();
    state.shakeCtrl.reset();
    state.garnishCtrl.reset();

    state.activeVesselType = drink.mixingVessel || drink.glassType;
    state.activeHasSaltRim = state.activeVesselType === drink.glassType && !!drink.hasSaltRim;
    state.glassSlideT = 1;
    state.iceWaitTimer = 0;
    state.mintWaitTimer = 0;
    state.sugarCubeWaitTimer = 0;

    // Header details
    $('#bar-drink-zh').textContent = drink.nameZh;
    $('#bar-drink-en').textContent = drink.nameEn;
    const seasonalEl = $('#bar-drink-seasonal');
    if (drink.seasonal) {
      seasonalEl.textContent = drink.seasonal;
      seasonalEl.classList.remove('is-hidden');
    } else {
      seasonalEl.classList.add('is-hidden');
    }

    $('#control-dock').classList.remove('is-hidden');
    $('#finish-panel').classList.add('is-hidden');
    $('#tasting-note').value = '';
    updateAutoDemoButton();
    renderStepUI();
    switchView('bar');
  }

  function getCurrentStep() {
    if (!state.cocktail || state.stepIdx >= state.cocktail.steps.length) return null;
    return state.cocktail.steps[state.stepIdx];
  }

  function updateAutoDemoButton() {
    const btn = $('#btn-auto-demo');
    if (!btn) return;
    btn.classList.toggle('is-active', state.autoDemo);
    btn.textContent = state.autoDemo ? '暂停演示' : '自动调制演示';
  }

  function renderToolStrip(activeToolId) {
    const strip = $('#tool-strip');
    if (!strip) return;
    strip.innerHTML = BAR_TOOLS.map(
      (t) => `<span class="tool-pill ${activeToolId === t.id ? 'is-active' : ''}">${t.name}</span>`
    ).join('');
  }

  function renderStepUI() {
    const drink = state.cocktail;
    if (!drink) return;

    const total = drink.steps.length;
    const isFinished = state.stepPhase === 'finished' || state.stepIdx >= total;
    const pct = isFinished ? 100 : Math.round((state.stepIdx / total) * 100);

    $('#progress-fill').style.width = `${pct}%`;
    $('#progress-step-label').textContent = isFinished
      ? `完成 · ${String(total).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
      : `${String(state.stepIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

    // Step chips timeline
    const chipsWrap = $('#step-chips');
    chipsWrap.innerHTML = drink.steps
      .map((s, idx) => {
        const cls = idx < state.stepIdx || isFinished ? 'is-done' : idx === state.stepIdx ? 'is-current' : '';
        return `<span class="step-chip ${cls}">${String(idx + 1).padStart(2, '0')} ${s.title}</span>`;
      })
      .join('');

    const cue = $('#stage-gesture-cue');
    const cueText = $('#stage-gesture-text');

    if (isFinished) {
      $('#control-dock').classList.add('is-hidden');
      $('#finish-panel').classList.remove('is-hidden');
      renderToolStrip(null);
      cue.classList.remove('is-visible');
      renderFinishPanel();
      return;
    }

    const step = drink.steps[state.stepIdx];
    $('#step-num-badge').textContent = `STEP ${String(state.stepIdx + 1).padStart(2, '0')}`;
    $('#step-amount-badge').textContent = step.amount;
    $('#step-title').textContent = step.title;
    $('#step-desc').textContent = step.desc;

    renderToolStrip(step.activeTool);

    const actionBtn = $('#btn-step-action');
    const isInteractive = step.type === 'stir' || step.type === 'shake';

    if (state.stepPhase === 'running') {
      if (step.type === 'stir') {
        actionBtn.textContent = '按住持续搅拌';
        actionBtn.disabled = false;
        cueText.textContent = '在杯面上画圈或左右拖动加速搅拌';
        cue.classList.add('is-visible');
      } else if (step.type === 'shake') {
        actionBtn.textContent = '按住持续摇和';
        actionBtn.disabled = false;
        cueText.textContent = '上下拖动摇酒壶加速摇和';
        cue.classList.add('is-visible');
      } else {
        actionBtn.textContent = '调制进行中…';
        actionBtn.disabled = true;
        cue.classList.remove('is-visible');
      }
    } else {
      actionBtn.disabled = false;
      if (step.type === 'stir') {
        actionBtn.textContent = '放入吧勺开始搅拌';
        cueText.textContent = '点击按钮或直接在杯上拖动搅拌';
        cue.classList.add('is-visible');
      } else if (step.type === 'shake') {
        actionBtn.textContent = '合盖开始摇和';
        cueText.textContent = '点击按钮或上下拖动摇酒壶';
        cue.classList.add('is-visible');
      } else if (step.type === 'strain') {
        actionBtn.textContent = '扣紧滤冰器滤酒入杯';
        cue.classList.remove('is-visible');
      } else if (step.type === 'garnish') {
        actionBtn.textContent = '用镊子轻放装饰';
        cue.classList.remove('is-visible');
      } else if (step.type === 'ice') {
        actionBtn.textContent = '加入冰块';
        cue.classList.remove('is-visible');
      } else if (step.type === 'muddle') {
        actionBtn.textContent = '捣棒轻捣';
        cue.classList.remove('is-visible');
      } else if (step.type === 'bitters') {
        actionBtn.textContent = '轻甩滴入苦精';
        cue.classList.remove('is-visible');
      } else if (step.type === 'mint') {
        actionBtn.textContent = '撒入薄荷叶';
        cue.classList.remove('is-visible');
      } else if (step.type === 'sugar' || step.type === 'sugarCube') {
        actionBtn.textContent = step.type === 'sugarCube' ? '放入方糖' : '倒入细砂糖';
        cue.classList.remove('is-visible');
      } else {
        actionBtn.textContent = step.vessel === 'citrus' ? '挤压出汁' : '倾倒注入';
        cue.classList.remove('is-visible');
      }
    }

    // If entering strain step for the first time, immediately glide chilled serving glass onto counter!
    if (step.type === 'strain' && state.activeVesselType !== drink.glassType) {
      prepareServingGlassForStrain(step, drink);
    }
  }

  function prepareServingGlassForStrain(step, drink) {
    state.activeVesselType = drink.glassType;
    state.activeHasSaltRim = !!drink.hasSaltRim;
    state.glassSlideT = 0; // glides smoothly from left onto center stage!
    sound.playGlassSlide();
    state.fluid.reset();
    state.fluid.setPreblendedColor(drink.finalColor, drink.finalAlpha);
    state.fluid.mixProgress = 1;
    if (step.serveIceStyle) {
      state.fluid.addIce(step.serveIceStyle, true);
    }
  }

  // Trigger execution of the current step
  function triggerCurrentStep() {
    const step = getCurrentStep();
    if (!step) return;
    sound.ensure();

    if (state.stepPhase === 'running') {
      // For stir/shake, pressing action button gives an immediate boost too
      if (step.type === 'stir') state.stirCtrl.addDragImpulse(65);
      if (step.type === 'shake') state.shakeCtrl.addDragImpulse(75);
      return;
    }

    state.stepPhase = 'running';

    if (step.type === 'pour' || step.type === 'bitters' || step.type === 'sugar') {
      state.pourCtrl.start(step, state.cocktail);
    } else if (step.type === 'strain') {
      if (state.activeVesselType !== state.cocktail.glassType) {
        prepareServingGlassForStrain(step, state.cocktail);
      }
      state.pourCtrl.start(step, state.cocktail);
    } else if (step.type === 'ice') {
      state.fluid.addIce(step.iceStyle || 'cubes', false);
      state.iceWaitTimer = step.iceStyle === 'crushed' ? 1.15 : 1.05;
    } else if (step.type === 'mint') {
      state.fluid.spawnMintLeaves();
      sound.playMintDrop();
      state.mintWaitTimer = 1.25;
    } else if (step.type === 'sugarCube') {
      state.fluid.spawnSugarCube();
      state.sugarCubeWaitTimer = 0.85;
    } else if (step.type === 'muddle') {
      state.muddleCtrl.start(step);
    } else if (step.type === 'stir') {
      state.stirCtrl.start(step.targetRotations || 5.2);
      state.stirCtrl.isAutoHold = true;
    } else if (step.type === 'shake') {
      state.shakeCtrl.start(step.targetShakes || 10);
      state.shakeCtrl.isAutoHold = true;
    } else if (step.type === 'garnish') {
      state.garnishCtrl.start(step.garnishType);
    }

    renderStepUI();
  }

  function advanceToNextStep() {
    state.stepIdx++;
    state.stepPhase = 'ready';
    state.isActionButtonHeld = false;

    if (state.stepIdx >= state.cocktail.steps.length) {
      state.stepPhase = 'finished';
      state.autoDemo = false;
      updateAutoDemoButton();
      sound.playFinishChime(state.activeVesselType);
    } else if (state.autoDemo) {
      state.autoDemoDelay = 0.42;
    }
    renderStepUI();
  }

  // ==================== FINISH / TASTING PANEL ====================
  function renderFinishPanel() {
    const drink = state.cocktail;
    $('#finish-title').textContent = `${drink.nameZh} · 调制完成`;
    $('#finish-subtitle').textContent = drink.description;
    $('#finish-specs').innerHTML = drink.specs
      .map((sp) => `<li><span>${sp.name}</span><span>${sp.amount}</span></li>`)
      .join('');
    renderStarPicker();
  }

  function renderStarPicker() {
    const wrap = $('#star-picker');
    wrap.innerHTML = [1, 2, 3, 4, 5]
      .map(
        (n) =>
          `<button type="button" class="star-btn ${n <= state.rating ? 'is-filled' : ''}" data-star="${n}" aria-label="${n} 星">★</button>`
      )
      .join('');
    wrap.querySelectorAll('.star-btn').forEach((b) => {
      b.addEventListener('click', () => {
        state.rating = Number(b.dataset.star);
        renderStarPicker();
      });
    });
  }

  function saveTastingRecord() {
    const drink = state.cocktail;
    if (!drink) return;
    const note = ($('#tasting-note').value || '').trim();
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    state.journal.unshift({
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      cocktailId: drink.id,
      nameZh: drink.nameZh,
      nameEn: drink.nameEn,
      rating: state.rating,
      note,
      date: dateStr,
    });
    saveJournal(state.journal);
    renderHeaderCounts();
    showToast('已存入你的深夜品酒记录');
  }

  // ==================== STAGE CANVAS ANIMATION LOOP (60FPS FIXED-CLAMPED DT) ====================
  function startStageLoop() {
    if (state.rafId) return;
    state.lastTs = performance.now();
    const tick = (ts) => {
      if (state.view !== 'bar') {
        state.rafId = null;
        return;
      }
      // Clamped delta time prevents background-tab throttling from causing jumps or deadlocks!
      const dt = Math.min(0.033, Math.max(0.001, (ts - state.lastTs) / 1000));
      state.lastTs = ts;
      state.stageTime += dt;

      updateStage(dt);
      renderStage();

      state.rafId = requestAnimationFrame(tick);
    };
    state.rafId = requestAnimationFrame(tick);
  }

  function stopStageLoop() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = null;
    }
  }

  function getStageGlassGeometry(W, H) {
    const counterY = H * 0.72;
    const isCompact = W < 540 || H < 390;
    const scale = isCompact ? clamp(Math.min(W / 440, H / 410), 0.7, 0.92) : clamp(H / 460, 0.82, 1.08);
    const glassBaseY = counterY + (H - counterY) * 0.52;
    return new GlassGeometry(state.activeVesselType, W * 0.5, glassBaseY, scale, state.activeHasSaltRim);
  }

  function updateStage(dt) {
    const canvas = $('#bar-stage-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const glassGeom = getStageGlassGeometry(rect.width || 800, rect.height || 460);

    // Slide-in glide animation for chilled serving glass on strain step
    if (state.glassSlideT < 1) {
      state.glassSlideT = Math.min(1, state.glassSlideT + dt / 0.48);
    }

    // Auto-demo trigger
    if (state.autoDemo && state.stepPhase === 'ready') {
      state.autoDemoDelay -= dt;
      if (state.autoDemoDelay <= 0) {
        triggerCurrentStep();
      }
    }

    // Update active step controllers
    const step = getCurrentStep();
    if (step && state.stepPhase === 'running') {
      if (step.type === 'pour' || step.type === 'bitters' || step.type === 'sugar' || step.type === 'strain') {
        state.pourCtrl.update(dt, glassGeom, state.fluid, sound);
        if (state.pourCtrl.done) {
          advanceToNextStep();
        }
      } else if (step.type === 'ice') {
        state.iceWaitTimer -= dt;
        if (state.iceWaitTimer <= 0 && state.fluid.ice.every((c) => c.landed)) {
          advanceToNextStep();
        }
      } else if (step.type === 'mint') {
        state.mintWaitTimer -= dt;
        if (state.mintWaitTimer <= 0 && state.fluid.mintLeaves.every((l) => l.landed)) {
          advanceToNextStep();
        }
      } else if (step.type === 'sugarCube') {
        state.sugarCubeWaitTimer -= dt;
        if (state.sugarCubeWaitTimer <= 0 && state.fluid.sugarCube && state.fluid.sugarCube.landed) {
          advanceToNextStep();
        }
      } else if (step.type === 'muddle') {
        state.muddleCtrl.update(dt, state.fluid, sound);
        if (state.muddleCtrl.done) {
          advanceToNextStep();
        }
      } else if (step.type === 'stir') {
        // Auto-drive smoothly when button held, autoDemo on, or after initial click!
        const drive = state.autoDemo || state.isActionButtonHeld || state.stirCtrl.isAutoHold;
        state.stirCtrl.update(dt, glassGeom, state.fluid, sound, drive);
        if (state.stirCtrl.phase === 'exit') {
          $('#stage-gesture-cue').classList.remove('is-visible');
        }
        if (state.stirCtrl.done) {
          advanceToNextStep();
        }
      } else if (step.type === 'shake') {
        const drive = state.autoDemo || state.isActionButtonHeld || state.shakeCtrl.isAutoHold;
        state.shakeCtrl.update(dt, state.fluid, sound, drive);
        if (state.shakeCtrl.phase === 'settle') {
          $('#stage-gesture-cue').classList.remove('is-visible');
        }
        if (state.shakeCtrl.done) {
          advanceToNextStep();
        }
      } else if (step.type === 'garnish') {
        state.garnishCtrl.update(dt, state.fluid, sound, state.activeVesselType);
        if (state.garnishCtrl.isDone()) {
          advanceToNextStep();
        }
      }
    } else {
      // Keep garnish mist/ambient updating
      state.garnishCtrl.update(dt, state.fluid, sound, state.activeVesselType);
    }

    // Always step fluid wave heightfield physics every frame!
    state.fluid.step(dt, sound, state.activeVesselType);
  }

  // Determine which of the 6 tools are currently resting on the bar rack vs picked up in-hand!
  function getToolsOnBarMap() {
    const map = {
      jigger: true,
      spoon: true,
      strainer: true,
      muddler: true,
      tweezers: true,
      shaker: true,
    };

    // If shaker is currently center stage (building or shaking) OR pouring/straining from shaker
    if (state.activeVesselType === 'shaker' || state.shakeCtrl.active) {
      map.shaker = false;
    }
    if (state.pourCtrl.active && state.pourCtrl.isStrain) {
      map.strainer = false;
      if (state.cocktail && state.cocktail.mixingVessel === 'shaker') {
        map.shaker = false;
      }
    }
    if (state.pourCtrl.active && state.pourCtrl.step && state.pourCtrl.step.vessel === 'jigger') {
      map.jigger = false;
    }
    if (state.stirCtrl.active) {
      map.spoon = false;
    }
    if (state.muddleCtrl.active) {
      map.muddler = false;
    }
    if (state.garnishCtrl.isTweezersActive()) {
      map.tweezers = false;
    }

    return map;
  }

  function renderStage() {
    const canvas = $('#bar-stage-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    const W = rect.width;
    const H = rect.height;
    const counterY = H * 0.72;

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Late-night bar atmosphere & smoked walnut counter
    drawBarEnvironment(ctx, W, H, counterY, state.stageTime);

    // 2. All 6 brass/steel barware tools on counter (active highlighted, inactive dimmed, in-use hidden!)
    const step = getCurrentStep();
    const activeToolId = state.stepPhase === 'finished' ? null : step ? step.activeTool : null;
    drawBarToolsRack(ctx, W, H, counterY, activeToolId, getToolsOnBarMap());

    // 3. Center stage glass OR active shaking shaker
    const glassGeom = getStageGlassGeometry(W, H);

    // Finished drink gentle celebratory warm spotlight halo
    if (state.stepPhase === 'finished') {
      const glow = ctx.createRadialGradient(
        glassGeom.cx,
        glassGeom.rimY + glassGeom.height * 0.45,
        16,
        glassGeom.cx,
        glassGeom.rimY + glassGeom.height * 0.45,
        155 * glassGeom.scale
      );
      glow.addColorStop(0, 'rgba(244, 198, 126, 0.2)');
      glow.addColorStop(0.55, 'rgba(212, 154, 80, 0.06)');
      glow.addColorStop(1, 'rgba(212, 154, 80, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(glassGeom.cx, glassGeom.rimY + glassGeom.height * 0.45, 155 * glassGeom.scale, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.shakeCtrl.active) {
      state.shakeCtrl.draw(ctx, glassGeom);
    } else {
      const slideEase = 1 - Math.pow(1 - clamp(state.glassSlideT, 0, 1), 3);
      const slideOffsetX = lerp(-W * 0.32, 0, slideEase);

      drawUnifiedGlassScene(ctx, glassGeom, state.fluid, {
        stirCtrl: state.stirCtrl,
        muddleCtrl: state.muddleCtrl,
        garnishCtrl: state.garnishCtrl,
        slideOffsetX,
        showCondensation: state.stepPhase === 'finished' || state.activeVesselType === 'martini' || state.activeVesselType === 'coupe',
      });
    }

    // 4. Spout-origin pivoted pouring vessel + waist-tapered stream + residual tail drip!
    if (state.pourCtrl.active) {
      state.pourCtrl.draw(ctx, glassGeom, state.fluid);
    }

    // 5. Subtle in-canvas horizontal progress bar cleanly below top gesture cue (never overlaps tool strip!)
    if ((state.stirCtrl.active && state.stirCtrl.phase === 'stir') || (state.shakeCtrl.active && state.shakeCtrl.phase === 'shake')) {
      const prog = state.stirCtrl.active ? state.stirCtrl.getProgress() : state.shakeCtrl.getProgress();
      const ringY = 52;
      const ringW = Math.min(180, W * 0.42);
      const x0 = W * 0.5 - ringW * 0.5;
      ctx.fillStyle = 'rgba(15, 11, 8, 0.72)';
      ctx.beginPath();
      ctx.roundRect(x0 - 4, ringY - 4, ringW + 8, 12, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(218, 179, 124, 0.2)';
      ctx.beginPath();
      ctx.roundRect(x0, ringY, ringW, 4, 2);
      ctx.fill();
      ctx.fillStyle = '#efd09d';
      ctx.beginPath();
      ctx.roundRect(x0, ringY, ringW * prog, 4, 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // ==================== INTERACTIVE POINTER GESTURES ON CANVAS ====================
  function setupStageGestures() {
    const canvas = $('#bar-stage-canvas');
    if (!canvas) return;

    canvas.addEventListener('pointerdown', (e) => {
      if (state.view !== 'bar') return;
      const step = getCurrentStep();
      if (!step) return;
      sound.ensure();

      // Prevent multi-touch jump
      if (state.pointerDown) return;
      state.pointerDown = true;
      state.pointerId = e.pointerId;
      state.lastPx = e.clientX;
      state.lastPy = e.clientY;
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch (err) {}

      // If stirring or shaking step is ready, dragging directly starts it!
      if (step.type === 'stir' && state.stepPhase === 'ready') {
        state.stepPhase = 'running';
        state.stirCtrl.start(step.targetRotations || 5.2);
        state.stirCtrl.isAutoHold = false;
        renderStepUI();
      } else if (step.type === 'shake' && state.stepPhase === 'ready') {
        state.stepPhase = 'running';
        state.shakeCtrl.start(step.targetShakes || 10);
        state.shakeCtrl.isAutoHold = false;
        renderStepUI();
      } else if (state.stepPhase === 'ready') {
        // Clicking the stage on non-drag steps also triggers the step smoothly!
        triggerCurrentStep();
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!state.pointerDown || e.pointerId !== state.pointerId) return;
      const dx = e.clientX - state.lastPx;
      const dy = e.clientY - state.lastPy;
      state.lastPx = e.clientX;
      state.lastPy = e.clientY;

      const dist = Math.hypot(dx, dy);
      if (dist < 1) return;

      if (state.stirCtrl.active && state.stirCtrl.phase === 'stir') {
        state.stirCtrl.addDragImpulse(dist * 1.4);
      } else if (state.shakeCtrl.active && state.shakeCtrl.phase === 'shake') {
        state.shakeCtrl.addDragImpulse(Math.abs(dy) * 1.35 + Math.abs(dx) * 0.7);
      }
    });

    const endPointer = (e) => {
      if (e.pointerId !== state.pointerId) return;
      state.pointerDown = false;
      state.pointerId = null;
    };

    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
  }

  // ==================== WIRE GLOBAL CONTROLS ====================
  function init() {
    // Top navigation tabs
    document.querySelectorAll('.nav-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        const nav = tab.dataset.nav;
        if (nav === 'all') switchView('menu', 'all');
        else if (nav === 'fav') switchView('menu', 'fav');
        else if (nav === 'journal') switchView('journal');
      });
    });

    // Sound toggle buttons (header & bar topbar)
    const updateSoundBtns = () => {
      document.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
        btn.classList.toggle('is-active', sound.enabled);
        btn.textContent = sound.enabled ? '声效：开' : '声效：关';
      });
    };
    document.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.toggle();
        updateSoundBtns();
      });
    });
    updateSoundBtns();

    // Back to menu from bar
    $('#btn-back-menu').addEventListener('click', () => {
      state.autoDemo = false;
      switchView('menu');
    });

    // Auto-demo toggle
    $('#btn-auto-demo').addEventListener('click', () => {
      if (state.stepPhase === 'finished') return;
      sound.ensure();
      state.autoDemo = !state.autoDemo;
      updateAutoDemoButton();
      if (state.autoDemo && state.stepPhase === 'ready') {
        triggerCurrentStep();
      }
    });

    // Primary action button (click + hold support for stirring & shaking)
    const actionBtn = $('#btn-step-action');
    actionBtn.addEventListener('pointerdown', () => {
      state.isActionButtonHeld = true;
    });
    window.addEventListener('pointerup', () => {
      state.isActionButtonHeld = false;
    });
    actionBtn.addEventListener('click', () => {
      triggerCurrentStep();
    });

    // Reset current cocktail
    $('#btn-restart-drink').addEventListener('click', () => {
      if (state.cocktail) startCocktailSession(state.cocktail.id);
    });

    // Finish panel buttons
    $('#btn-save-journal').addEventListener('click', saveTastingRecord);
    $('#btn-remake-drink').addEventListener('click', () => {
      if (state.cocktail) startCocktailSession(state.cocktail.id);
    });
    $('#btn-finish-menu').addEventListener('click', () => {
      switchView('menu', 'all');
    });

    // Search input wiring
    const searchInput = $('#menu-search-input');
    const searchClear = $('#menu-search-clear');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.searchQuery = searchInput.value;
        if (searchClear) searchClear.classList.toggle('is-hidden', !state.searchQuery);
        renderMenuCards(false);
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', () => {
        state.searchQuery = '';
        if (searchInput) searchInput.value = '';
        searchClear.classList.add('is-hidden');
        renderMenuCards(false);
        if (searchInput) searchInput.focus();
      });
    }

    setupCarouselInteractions();
    setupStageGestures();
    renderHeaderCounts();
    switchView('menu', 'all');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
