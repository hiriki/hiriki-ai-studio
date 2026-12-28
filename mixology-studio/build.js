#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');

const css = fs.readFileSync(path.join(SRC, 'styles.css'), 'utf8');
const jsFiles = [
  'iba-catalog.js',
  'data.js',
  'audio.js',
  'fluid.js',
  'barware.js',
  'vessels.js',
  'garnish.js',
  'glassware.js',
  'cards.js',
  'app.js',
];
const jsBundle = jsFiles
  .map((f) => `/* ===== ${f} ===== */\n` + fs.readFileSync(path.join(SRC, f), 'utf8'))
  .join('\n\n');

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>调酒空间 · Nocturne Mixology Bar</title>
  <style>
${css}
  </style>
</head>
<body>
  <div class="app-shell">
    <!-- TOP HEADER (MENU & JOURNAL VIEWS) -->
    <header id="site-header" class="site-header">
      <div class="brand-lockup">
        <h1 class="brand-title">调酒空间</h1>
        <span class="brand-sub">Nocturne Counter · 102 IBA Classics</span>
      </div>
      <div class="header-actions">
        <nav class="nav-tabs" aria-label="主导航">
          <button type="button" class="nav-tab is-active" data-nav="all">全部酒单 <span class="tab-count" id="count-all">103</span></button>
          <button type="button" class="nav-tab" data-nav="fav">已收藏 <span class="tab-count" id="count-fav">0</span></button>
          <button type="button" class="nav-tab" data-nav="journal">品酒记录 <span class="tab-count" id="count-journal">0</span></button>
        </nav>
        <button type="button" class="icon-btn" data-sound-toggle aria-label="切换酒吧声效">声效：开</button>
      </div>
    </header>

    <!-- MENU VIEW -->
    <main id="menu-view" class="menu-view">
      <section class="menu-intro">
        <div class="menu-intro-text">
          <h2>深夜吧台酒单</h2>
          <p>完整收录 2024 IBA 官方 102 款经典配方与 1 款圣诞限定，滑动或搜索挑一杯入座亲手调制。</p>
        </div>
        <span class="menu-meta-note">102 IBA Official · 01 Seasonal</span>
      </section>

      <div id="menu-toolbar" class="menu-toolbar">
        <div id="category-pills" class="category-pills" role="tablist" aria-label="IBA 分类筛选"></div>
        <div class="search-box">
          <span class="search-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          </span>
          <input id="menu-search-input" class="search-input" type="search" placeholder="搜索酒名、英文、基酒或风味…" autocomplete="off" />
          <button id="menu-search-clear" class="search-clear is-hidden" type="button" aria-label="清空搜索">×</button>
        </div>
      </div>

      <section id="carousel-stage" class="carousel-stage" aria-label="鸡尾酒滑动轮播">
        <button type="button" id="carousel-prev" class="carousel-nav carousel-nav-prev" aria-label="上一款鸡尾酒">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>

        <div id="cocktail-carousel" class="cocktail-carousel" role="region" aria-roledescription="carousel" aria-label="经典鸡尾酒列表"></div>

        <button type="button" id="carousel-next" class="carousel-nav carousel-nav-next" aria-label="下一款鸡尾酒">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>

        <div id="carousel-controls" class="carousel-controls">
          <div id="carousel-dots" class="carousel-dots" role="tablist" aria-label="切换酒款"></div>
          <div class="carousel-meta-bar">
            <span id="carousel-counter" class="carousel-counter">01 / 07</span>
            <span class="carousel-hint">左右滑动 · 拖拽或点击切换</span>
          </div>
        </div>
      </section>
    </main>

    <!-- TASTING JOURNAL VIEW -->
    <main id="journal-view" class="journal-view is-hidden">
      <section class="menu-intro">
        <div class="menu-intro-text">
          <h2>品酒记录</h2>
          <p>保存在本地的深夜微醺笔记与风味评分。</p>
        </div>
      </section>
      <section id="journal-list" class="journal-list" aria-label="品酒记录列表"></section>
    </main>

    <!-- BAR WORKSPACE VIEW -->
    <main id="bar-view" class="bar-view is-hidden">
      <div class="bar-topbar">
        <div class="bar-left-group">
          <button type="button" id="btn-back-menu" class="back-btn">← 返回酒单</button>
          <div class="bar-drink-heading">
            <h2 id="bar-drink-zh">尼格罗尼</h2>
            <span id="bar-drink-en" class="en">Negroni</span>
            <span id="bar-drink-seasonal" class="seasonal-badge is-hidden">圣诞限定</span>
          </div>
        </div>
        <div class="bar-right-group">
          <button type="button" id="btn-auto-demo" class="icon-btn">自动调制演示</button>
          <button type="button" id="btn-restart-drink" class="icon-btn">重新调制</button>
          <button type="button" class="icon-btn" data-sound-toggle>声效：开</button>
        </div>
      </div>

      <div class="progress-rail-wrap">
        <div class="progress-track">
          <div id="progress-fill" class="progress-fill"></div>
        </div>
        <span id="progress-step-label" class="progress-step-label">01 / 06</span>
      </div>

      <div id="step-chips" class="step-chips" aria-label="调制步骤概览"></div>

      <section class="stage-card" aria-label="调酒吧台交互区">
        <canvas id="bar-stage-canvas"></canvas>
        <div id="stage-gesture-cue" class="stage-gesture-cue">
          <span class="cue-dot"></span>
          <span id="stage-gesture-text">在杯面上画圈拖动加速搅拌</span>
        </div>
        <div id="tool-strip" class="tool-strip" aria-hidden="true"></div>
      </section>

      <!-- ACTIVE STEP CONTROL DOCK -->
      <section id="control-dock" class="control-dock">
        <div class="step-info">
          <div class="step-kicker">
            <span id="step-num-badge" class="step-num-badge">STEP 01</span>
            <span id="step-amount-badge" class="step-amount-badge">30 ml</span>
          </div>
          <h3 id="step-title" class="step-title">倒入金酒</h3>
          <p id="step-desc" class="step-desc">沿杯壁缓缓注入干金酒。</p>
        </div>
        <div class="step-actions">
          <button type="button" id="btn-step-action" class="btn-primary">倾倒注入</button>
        </div>
      </section>

      <!-- FINISHED DRINK TASTING PANEL -->
      <section id="finish-panel" class="finish-panel is-hidden">
        <div class="finish-summary">
          <h3 id="finish-title">调制完成</h3>
          <p id="finish-subtitle" class="subtitle"></p>
          <ul id="finish-specs" class="recipe-specs"></ul>
        </div>
        <div class="tasting-form">
          <div class="rating-row">
            <label>这杯风味打几分？</label>
            <div id="star-picker" class="star-picker" role="radiogroup" aria-label="评分"></div>
          </div>
          <textarea id="tasting-note" class="note-input" placeholder="记录此刻的香气、苦甜平衡、冰感或心情…"></textarea>
          <div class="finish-actions">
            <button type="button" id="btn-save-journal" class="btn-primary">存入品酒记录</button>
            <button type="button" id="btn-remake-drink" class="btn-secondary">再调一杯</button>
            <button type="button" id="btn-finish-menu" class="btn-secondary">返回酒单</button>
          </div>
        </div>
      </section>
    </main>
  </div>

  <div id="toast-banner" class="toast-banner" role="status" aria-live="polite"></div>

  <script>
${jsBundle}
  </script>
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, 'index.html'), html, 'utf8');
console.log('Built standalone index.html (' + (Buffer.byteLength(html) / 1024).toFixed(1) + ' KB)');
