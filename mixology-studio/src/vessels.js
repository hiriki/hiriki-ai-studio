/* ==================== SPOUT-PIVOTED POURING VESSELS, STREAMS & TAIL DRIPS ==================== */
(function (global) {
  'use strict';

  const { clamp, lerp, rgbaStr } = global.MixFluid;
  const { makeBrassGrad, makeSteelGrad } = global.MixBarware;

  const BOTTLE_STYLES = {
    gin: {
      body: 'rgba(214, 232, 238, 0.34)',
      liquid: 'rgba(226, 240, 246, 0.42)',
      labelBg: '#ece4d4',
      labelAccent: '#2e4a44',
      title: 'DRY GIN',
      shoulder: 'tall',
    },
    campari: {
      body: 'rgba(216, 36, 36, 0.48)',
      liquid: 'rgba(218, 22, 26, 0.85)',
      labelBg: '#f4ede1',
      labelAccent: '#a81c20',
      title: 'CAMPARI',
      shoulder: 'tall',
    },
    vermouthSweet: {
      body: 'rgba(66, 22, 20, 0.65)',
      liquid: 'rgba(112, 20, 18, 0.9)',
      labelBg: '#ead8b8',
      labelAccent: '#6b1d1c',
      title: 'ROSSO',
      shoulder: 'tall',
    },
    rum: {
      body: 'rgba(232, 236, 228, 0.32)',
      liquid: 'rgba(236, 238, 228, 0.42)',
      labelBg: '#f3ebd8',
      labelAccent: '#8c6b34',
      title: 'BLANCO',
      shoulder: 'round',
    },
    bourbon: {
      body: 'rgba(182, 98, 26, 0.5)',
      liquid: 'rgba(196, 108, 28, 0.86)',
      labelBg: '#ebd9bc',
      labelAccent: '#4e2812',
      title: 'BOURBON',
      shoulder: 'wide',
    },
    tequila: {
      body: 'rgba(224, 232, 224, 0.36)',
      liquid: 'rgba(238, 236, 220, 0.46)',
      labelBg: '#f1ece0',
      labelAccent: '#2c5b63',
      title: 'BLANCO',
      shoulder: 'wide',
    },
    cointreau: {
      body: 'rgba(168, 86, 28, 0.56)',
      liquid: 'rgba(236, 184, 108, 0.72)',
      labelBg: '#f2e8d4',
      labelAccent: '#b8501c',
      title: 'TRIPLE SEC',
      shoulder: 'square',
    },
    soda: {
      body: 'rgba(166, 214, 206, 0.35)',
      liquid: 'rgba(218, 238, 236, 0.52)',
      labelBg: '#e4efe9',
      labelAccent: '#255a5e',
      title: 'SODA',
      shoulder: 'tall',
    },
    vodka: { body: 'rgba(222, 236, 244, 0.3)', liquid: 'rgba(232, 244, 250, 0.4)', labelBg: '#eef0f2', labelAccent: '#2b4459', title: 'VODKA', shoulder: 'tall' },
    cognac: { body: 'rgba(164, 82, 22, 0.56)', liquid: 'rgba(176, 86, 20, 0.88)', labelBg: '#efe2c8', labelAccent: '#5c2c10', title: 'COGNAC', shoulder: 'round' },
    scotch: { body: 'rgba(186, 114, 34, 0.5)', liquid: 'rgba(204, 128, 36, 0.84)', labelBg: '#f0e2c6', labelAccent: '#52341a', title: 'SCOTCH', shoulder: 'wide' },
    rye: { body: 'rgba(172, 88, 24, 0.54)', liquid: 'rgba(188, 98, 26, 0.86)', labelBg: '#ead8b9', labelAccent: '#632814', title: 'RYE', shoulder: 'wide' },
    irishWhiskey: { body: 'rgba(72, 114, 62, 0.54)', liquid: 'rgba(198, 124, 38, 0.84)', labelBg: '#ede4cc', labelAccent: '#2b5830', title: 'IRISH', shoulder: 'tall' },
    darkRum: { body: 'rgba(116, 48, 18, 0.64)', liquid: 'rgba(112, 42, 16, 0.92)', labelBg: '#e8d4b2', labelAccent: '#481b0b', title: 'DARK RUM', shoulder: 'round' },
    goldRum: { body: 'rgba(196, 128, 38, 0.48)', liquid: 'rgba(212, 140, 42, 0.82)', labelBg: '#f3e5c6', labelAccent: '#7a4916', title: 'AGED RUM', shoulder: 'round' },
    mezcal: { body: 'rgba(198, 212, 198, 0.38)', liquid: 'rgba(232, 236, 226, 0.46)', labelBg: '#ece5d5', labelAccent: '#3d3428', title: 'MEZCAL', shoulder: 'round' },
    pisco: { body: 'rgba(224, 232, 234, 0.34)', liquid: 'rgba(238, 242, 238, 0.44)', labelBg: '#f4eedf', labelAccent: '#485262', title: 'PISCO', shoulder: 'tall' },
    cachaca: { body: 'rgba(214, 232, 206, 0.36)', liquid: 'rgba(236, 242, 224, 0.45)', labelBg: '#f2edd8', labelAccent: '#2d6836', title: 'CACHACA', shoulder: 'tall' },
    prosecco: { body: 'rgba(54, 86, 52, 0.64)', liquid: 'rgba(244, 234, 178, 0.64)', labelBg: '#f6eedb', labelAccent: '#8f6c28', title: 'BRUT', shoulder: 'tall' },
    whiteWine: { body: 'rgba(136, 152, 92, 0.5)', liquid: 'rgba(240, 232, 166, 0.58)', labelBg: '#f3ecd8', labelAccent: '#586632', title: 'BLANC', shoulder: 'tall' },
    redWine: { body: 'rgba(72, 16, 24, 0.72)', liquid: 'rgba(122, 16, 28, 0.92)', labelBg: '#efe5d4', labelAccent: '#6b1420', title: 'ROUGE', shoulder: 'tall' },
    port: { body: 'rgba(56, 14, 18, 0.78)', liquid: 'rgba(104, 16, 24, 0.94)', labelBg: '#eadbc2', labelAccent: '#5a1218', title: 'PORT', shoulder: 'round' },
    sherry: { body: 'rgba(136, 72, 22, 0.6)', liquid: 'rgba(176, 102, 28, 0.86)', labelBg: '#efe2c6', labelAccent: '#6d3912', title: 'SHERRY', shoulder: 'tall' },
    grappa: { body: 'rgba(224, 234, 238, 0.34)', liquid: 'rgba(236, 242, 244, 0.42)', labelBg: '#f1ebe0', labelAccent: '#544638', title: 'GRAPPA', shoulder: 'tall' },
    aperol: { body: 'rgba(238, 92, 30, 0.54)', liquid: 'rgba(244, 88, 28, 0.86)', labelBg: '#f7eee0', labelAccent: '#d44816', title: 'APEROL', shoulder: 'tall' },
    chartreuse: { body: 'rgba(116, 182, 58, 0.58)', liquid: 'rgba(124, 198, 62, 0.84)', labelBg: '#f2edd4', labelAccent: '#386e24', title: 'HERBAL', shoulder: 'tall' },
    chartreuseY: { body: 'rgba(224, 196, 46, 0.56)', liquid: 'rgba(238, 208, 52, 0.84)', labelBg: '#f5eed4', labelAccent: '#967614', title: 'JAUNE', shoulder: 'tall' },
    amaro: { body: 'rgba(84, 34, 18, 0.68)', liquid: 'rgba(116, 42, 18, 0.9)', labelBg: '#ead9be', labelAccent: '#4c1e0e', title: 'AMARO', shoulder: 'tall' },
    fernet: { body: 'rgba(42, 58, 36, 0.72)', liquid: 'rgba(64, 28, 16, 0.94)', labelBg: '#ebe1cc', labelAccent: '#2b4426', title: 'FERNET', shoulder: 'tall' },
    maraschino: { body: 'rgba(142, 174, 134, 0.45)', liquid: 'rgba(236, 240, 236, 0.46)', labelBg: '#f4eedd', labelAccent: '#6a2626', title: 'MARASCH', shoulder: 'square' },
    violette: { body: 'rgba(126, 92, 192, 0.58)', liquid: 'rgba(136, 98, 204, 0.82)', labelBg: '#f0eaf4', labelAccent: '#54348c', title: 'VIOLET', shoulder: 'round' },
    cacao: { body: 'rgba(112, 58, 28, 0.62)', liquid: 'rgba(128, 66, 32, 0.88)', labelBg: '#efe2ce', labelAccent: '#4e2812', title: 'CACAO', shoulder: 'round' },
    menthe: { body: 'rgba(44, 168, 92, 0.58)', liquid: 'rgba(48, 188, 98, 0.84)', labelBg: '#eaf4ec', labelAccent: '#1c6c3c', title: 'MENTHE', shoulder: 'tall' },
    coffee: { body: 'rgba(54, 26, 14, 0.76)', liquid: 'rgba(56, 26, 14, 0.95)', labelBg: '#ebd9be', labelAccent: '#381a0c', title: 'COFFEE', shoulder: 'round' },
    amaretto: { body: 'rgba(156, 74, 24, 0.6)', liquid: 'rgba(174, 82, 26, 0.86)', labelBg: '#f1e2c8', labelAccent: '#723012', title: 'AMARETTO', shoulder: 'square' },
    apricot: { body: 'rgba(218, 128, 38, 0.54)', liquid: 'rgba(232, 140, 42, 0.84)', labelBg: '#f4e8d2', labelAccent: '#9c5214', title: 'APRICOT', shoulder: 'round' },
    peach: { body: 'rgba(238, 162, 102, 0.48)', liquid: 'rgba(246, 178, 114, 0.78)', labelBg: '#f6ede0', labelAccent: '#b85c28', title: 'PEACH', shoulder: 'tall' },
    blackberry: { body: 'rgba(104, 24, 62, 0.68)', liquid: 'rgba(128, 22, 68, 0.9)', labelBg: '#efe5ec', labelAccent: '#581236', title: 'MURE', shoulder: 'round' },
    cassis: { body: 'rgba(84, 18, 42, 0.72)', liquid: 'rgba(112, 18, 48, 0.92)', labelBg: '#efe4ea', labelAccent: '#52102a', title: 'CASSIS', shoulder: 'tall' },
    absinthe: { body: 'rgba(128, 186, 108, 0.54)', liquid: 'rgba(154, 206, 122, 0.76)', labelBg: '#edf2e4', labelAccent: '#2f5c28', title: 'ABSINTHE', shoulder: 'tall' },
    cream: { body: 'rgba(244, 238, 224, 0.78)', liquid: 'rgba(248, 242, 228, 0.94)', labelBg: '#f7f2e8', labelAccent: '#7c6444', title: 'CREAM', shoulder: 'round' },
    orangeJuice: { body: 'rgba(244, 152, 32, 0.62)', liquid: 'rgba(248, 156, 30, 0.9)', labelBg: '#f7efe0', labelAccent: '#c46212', title: 'ORANGE', shoulder: 'round' },
    pineappleJuice: { body: 'rgba(242, 208, 72, 0.56)', liquid: 'rgba(248, 214, 78, 0.84)', labelBg: '#f7f2dc', labelAccent: '#9e7a14', title: 'PINEAPPLE', shoulder: 'round' },
    cranberryJuice: { body: 'rgba(196, 26, 48, 0.62)', liquid: 'rgba(212, 28, 52, 0.88)', labelBg: '#f5e8eb', labelAccent: '#941428', title: 'CRANBERRY', shoulder: 'round' },
    grapefruitJuice: { body: 'rgba(238, 124, 112, 0.56)', liquid: 'rgba(244, 134, 122, 0.84)', labelBg: '#f6ebe8', labelAccent: '#b2483e', title: 'GRAPEFRT', shoulder: 'round' },
    tomatoJuice: { body: 'rgba(192, 42, 26, 0.74)', liquid: 'rgba(202, 42, 24, 0.95)', labelBg: '#f5e8e4', labelAccent: '#8e1c12', title: 'TOMATO', shoulder: 'round' },
    passionFruit: { body: 'rgba(236, 152, 36, 0.62)', liquid: 'rgba(244, 162, 38, 0.88)', labelBg: '#f6eedc', labelAccent: '#a85c12', title: 'PASSION', shoulder: 'round' },
    cola: { body: 'rgba(54, 24, 14, 0.74)', liquid: 'rgba(62, 26, 14, 0.92)', labelBg: '#f2e6dc', labelAccent: '#8c1c16', title: 'COLA', shoulder: 'tall' },
    gingerBeer: { body: 'rgba(182, 126, 52, 0.56)', liquid: 'rgba(226, 198, 128, 0.74)', labelBg: '#f1e7d0', labelAccent: '#7a4c18', title: 'GINGER', shoulder: 'tall' },
    grenadine: { body: 'rgba(198, 22, 38, 0.68)', liquid: 'rgba(216, 20, 38, 0.92)', labelBg: '#f4e6e8', labelAccent: '#9c1222', title: 'GRENADIN', shoulder: 'tall' },
  };

  // ==================== SPOUT-ORIGIN VESSEL ARTWORK ====================
  // INVARIANT: Every vessel draws its exact fluid exit tip at local (0, 0)!
  // The vessel body extends toward +X (right) when upright/tilted from right side.

  // 1. Spirit Bottle with Brass Speed-Pourer (Spout tip = (0, 0))
  function drawBottleWithBrassSpout(ctx, styleKey, tiltAmount) {
    const st = BOTTLE_STYLES[styleKey] || BOTTLE_STYLES.gin;
    ctx.save();

    // Brass speed-pourer extending from tip (0,0) back into bottle neck at (34, 0)
    // Tapered brass pour nozzle
    ctx.beginPath();
    ctx.moveTo(0, -1.5);
    ctx.lineTo(24, -4.2);
    ctx.lineTo(24, 4.2);
    ctx.lineTo(0, 1.5);
    ctx.closePath();
    ctx.fillStyle = makeBrassGrad(ctx, 0, -5, 0, 5);
    ctx.fill();

    // Vent air-return tube above pourer
    ctx.strokeStyle = '#c89b5a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(8, -4.5);
    ctx.lineTo(24, -6.5);
    ctx.stroke();

    // Black cork / stopper collar at neck mouth
    ctx.fillStyle = '#1b1715';
    ctx.beginPath();
    ctx.roundRect(22, -9.5, 13, 19, 2.5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(24, -7.5, 9, 2.2);

    // Bottle neck
    ctx.beginPath();
    ctx.roundRect(33, -10.5, 34, 21, 3);
    ctx.fillStyle = st.body;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 248, 235, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Bottle shoulder & body
    const bw = st.shoulder === 'wide' ? 54 : st.shoulder === 'square' ? 50 : 44;
    const halfW = bw * 0.5;
    ctx.beginPath();
    ctx.moveTo(65, -10.5);
    if (st.shoulder === 'square') {
      ctx.lineTo(80, -halfW);
      ctx.lineTo(186, -halfW);
      ctx.quadraticCurveTo(192, -halfW, 192, -halfW + 6);
      ctx.lineTo(192, halfW - 6);
      ctx.quadraticCurveTo(192, halfW, 186, halfW);
      ctx.lineTo(80, halfW);
    } else {
      ctx.bezierCurveTo(78, -10.5, 82, -halfW, 96, -halfW);
      ctx.lineTo(188, -halfW);
      ctx.quadraticCurveTo(196, -halfW, 196, -halfW + 8);
      ctx.lineTo(196, halfW - 8);
      ctx.quadraticCurveTo(196, halfW, 188, halfW);
      ctx.lineTo(96, halfW);
      ctx.bezierCurveTo(82, halfW, 78, 10.5, 65, 10.5);
    }
    ctx.closePath();

    // Glass body fill + internal liquid fill
    ctx.save();
    ctx.clip();
    ctx.fillStyle = st.body;
    ctx.fillRect(64, -halfW - 2, 136, bw + 4);

    // Internal spirit level sloshing toward the neck as tilted!
    ctx.fillStyle = st.liquid;
    const fillReach = 68 + (1 - clamp(tiltAmount, 0, 1)) * 22;
    ctx.fillRect(fillReach, -halfW, 134, bw);
    // Darker underside depth shading
    const shade = ctx.createLinearGradient(0, -halfW, 0, halfW);
    shade.addColorStop(0, 'rgba(255,255,255,0.22)');
    shade.addColorStop(0.25, 'rgba(255,255,255,0.02)');
    shade.addColorStop(0.75, 'rgba(0,0,0,0.12)');
    shade.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = shade;
    ctx.fillRect(64, -halfW, 136, bw);

    // Vintage paper label
    ctx.fillStyle = st.labelBg;
    ctx.fillRect(108, -halfW + 5, 58, bw - 10);
    ctx.strokeStyle = st.labelAccent;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(111, -halfW + 8, 52, bw - 16);

    // Label accent bar & typography cleanly centered inside parchment frame
    ctx.fillStyle = st.labelAccent;
    ctx.fillRect(114, -halfW + 10, 46, 2.6);
    ctx.fillRect(114, halfW - 12.6, 46, 1.4);
    ctx.save();
    ctx.translate(137, 0);
    ctx.rotate(-Math.PI * 0.5);
    ctx.font = '600 6.2px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.title, 0, 0, bw - 26);
    ctx.restore();
    ctx.restore();

    // Crisp outer glass specular reflection
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 252, 245, 0.52)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(94, -halfW + 4.5);
    ctx.lineTo(182, -halfW + 4.5);
    ctx.stroke();

    ctx.restore();
  }

  // 2. Halved Citrus Squeeze (Cut face pointing down, lowest apex at (0, 0)!)
  function drawCitrusSqueeze(ctx, citrusType, squeezePulse) {
    const isLime = citrusType === 'lime';
    const rindOuter = isLime ? '#2b6a2c' : '#d6a924';
    const rindInner = isLime ? '#529b42' : '#f4cf4a';
    const pulpColor = isLime ? '#b4dc78' : '#f8e07c';

    ctx.save();
    // Subtle organic squeeze compression
    const sx = 1 + squeezePulse * 0.06;
    const sy = 1 - squeezePulse * 0.08;
    ctx.scale(sx, sy);

    // Draw citrus half positioned so its bottom dripping cut apex sits strictly at (0, 0)
    ctx.translate(0, -16);
    ctx.rotate(0.24);

    // Outer rind dome
    ctx.beginPath();
    ctx.arc(0, 0, 28, Math.PI, 0, false);
    ctx.quadraticCurveTo(28, 12, 0, 14);
    ctx.quadraticCurveTo(-28, 12, -28, 0);
    ctx.closePath();
    const rGrad = ctx.createRadialGradient(-8, -12, 4, 0, -4, 30);
    rGrad.addColorStop(0, rindInner);
    rGrad.addColorStop(1, rindOuter);
    ctx.fillStyle = rGrad;
    ctx.fill();

    // Cut cross-section ellipse (facing downward toward glass)
    ctx.fillStyle = '#f4f0dc'; // pith
    ctx.beginPath();
    ctx.ellipse(0, 3, 25.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pulpColor;
    ctx.beginPath();
    ctx.ellipse(0, 3.2, 22.5, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Radial juicy citrus segments
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.72)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 3.2);
      ctx.lineTo(Math.cos(a) * 21.5, 3.2 + Math.sin(a) * 7.8);
      ctx.stroke();
    }

    // Wet glossy sheen along lowest pulp lip
    ctx.fillStyle = 'rgba(255, 255, 240, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-3, 7, 9, 2.2, 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 3. Tasting Bowl (Sugar / Egg White pouring right off rim lip at (0, 0)!)
  function drawTastingBowl(ctx, contentType) {
    ctx.save();
    // Rim lip sits strictly at (0, 0); bowl body extends to +X and +Y slightly
    // Content visible inside tilted bowl
    ctx.fillStyle = contentType === 'eggwhite' ? 'rgba(248, 242, 226, 0.85)' : 'rgba(250, 246, 238, 0.94)';
    ctx.beginPath();
    ctx.ellipse(26, 2, 24, 8, -0.05, 0, Math.PI * 2);
    ctx.fill();

    // Ceramic / smoked glass bowl exterior
    const bowlGrad = ctx.createLinearGradient(0, -4, 52, 28);
    bowlGrad.addColorStop(0, '#443931');
    bowlGrad.addColorStop(0.45, '#2b231e');
    bowlGrad.addColorStop(1, '#14100d');
    ctx.fillStyle = bowlGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(6, 28, 28, 28);
    ctx.quadraticCurveTo(50, 28, 54, 0);
    ctx.quadraticCurveTo(27, 8, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Subtle brass rim accent
    ctx.strokeStyle = '#d4a76a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(27, 8, 54, 0);
    ctx.stroke();

    // Specular sheen on bowl side
    ctx.strokeStyle = 'rgba(255, 245, 230, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 12);
    ctx.quadraticCurveTo(24, 21, 38, 16);
    ctx.stroke();
    ctx.restore();
  }

  // 4. Brass Double Jigger Pouring (Lower pouring lip strictly at (0, 0); body sits in y <= 0 so gravity flows from LOWER lip!)
  function drawPouringJigger(ctx, liquidColor, useSmallSide = false) {
    ctx.save();
    const mouthH = useSmallSide ? 23 : 29;
    const coneLen = useSmallSide ? 30 : 44;
    const totalLen = 74;
    const midY = -mouthH * 0.5;
    const backHalfH = useSmallSide ? 14.5 : 11.4;

    // Pouring cone body extending toward +X from LOWER pouring lip (0, 0) up to UPPER rim (0, -mouthH)
    ctx.fillStyle = makeBrassGrad(ctx, 0, -mouthH, 0, 0);
    ctx.beginPath();
    ctx.moveTo(1.2, -mouthH + 0.4);
    ctx.lineTo(coneLen, midY - 4.5);
    ctx.lineTo(coneLen, midY + 4.5);
    ctx.lineTo(1.2, -0.4);
    ctx.closePath();
    ctx.fill();

    // Center beaded waist collar
    ctx.fillStyle = makeBrassGrad(ctx, coneLen - 2, midY - 6.5, coneLen - 2, midY + 6.5);
    ctx.beginPath();
    ctx.roundRect(coneLen - 2, midY - 6.3, 4.8, 12.6, 2);
    ctx.fill();

    // Opposite cone (handle side)
    ctx.fillStyle = makeBrassGrad(ctx, coneLen + 3, midY - backHalfH, coneLen + 3, midY + backHalfH);
    ctx.beginPath();
    ctx.moveTo(coneLen + 2.8, midY - 4.5);
    ctx.lineTo(totalLen - 0.8, midY - backHalfH);
    ctx.lineTo(totalLen - 0.8, midY + backHalfH);
    ctx.lineTo(coneLen + 2.8, midY + 4.5);
    ctx.closePath();
    ctx.fill();

    // Opposite cone rolled brass rim bead
    ctx.fillStyle = makeBrassGrad(ctx, totalLen - 1, midY - backHalfH - 1, totalLen - 1, midY + backHalfH + 1);
    ctx.beginPath();
    ctx.roundRect(totalLen - 2.0, midY - backHalfH - 0.8, 2.8, backHalfH * 2 + 1.6, 1.4);
    ctx.fill();

    // Liquid gleaming right at the LOWER pouring lip (0, 0)
    if (liquidColor) {
      ctx.fillStyle = rgbaStr(liquidColor, 0.88);
      ctx.beginPath();
      ctx.ellipse(0.3, -4.6, 1.3, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Single unified rolled brass rim lip capping the pouring mouth cleanly at x = 0 (bottom tip at (0, 0)!)
    ctx.fillStyle = makeBrassGrad(ctx, 0, -mouthH - 0.5, 0, 0.5);
    ctx.beginPath();
    ctx.roundRect(-0.4, -mouthH - 0.6, 3.0, mouthH + 1.2, 1.4);
    ctx.fill();

    // Crisp metallic specular highlight along both cones
    ctx.strokeStyle = 'rgba(255, 248, 228, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(4.5, -mouthH * 0.72);
    ctx.lineTo(coneLen - 3.5, midY - 2.0);
    ctx.moveTo(coneLen + 4.5, midY - 2.0);
    ctx.lineTo(totalLen - 4.5, midY - backHalfH * 0.52);
    ctx.stroke();

    ctx.restore();
  }

  // 5. Bitters Dasher Bottle (Brass dasher nozzle strictly at (0, 0)!)
  function drawBittersDasher(ctx) {
    ctx.save();
    // Fine brass dasher nozzle tip at (0, 0)
    ctx.fillStyle = makeBrassGrad(ctx, 0, -4, 0, 4);
    ctx.beginPath();
    ctx.moveTo(0, -1.2);
    ctx.lineTo(14, -4);
    ctx.lineTo(14, 4);
    ctx.lineTo(0, 1.2);
    ctx.closePath();
    ctx.fill();

    // Yellow-gold cap collar (iconic Angostura nod, kept refined/subdued)
    ctx.fillStyle = '#c4983c';
    ctx.fillRect(14, -6.5, 9, 13);

    // Narrow neck
    ctx.fillStyle = '#2d140c';
    ctx.fillRect(23, -6, 18, 12);

    // Dark glass body with classic oversized parchment label
    ctx.beginPath();
    ctx.roundRect(39, -18, 66, 36, 7);
    ctx.fillStyle = '#2a120a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(240, 210, 160, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Parchment label
    ctx.fillStyle = '#efe5d0';
    ctx.fillRect(45, -16, 48, 32);
    ctx.fillStyle = '#8b241c';
    ctx.fillRect(50, -11, 38, 3.2);
    ctx.fillStyle = '#2b1b14';
    ctx.fillRect(52, -4, 34, 1.8);
    ctx.fillRect(55, 1, 28, 1.5);
    ctx.fillRect(53, 6, 32, 1.5);

    ctx.restore();
  }

  // 6. Shaker / Mixing Glass + Hawthorne Strainer Pivoted Strictly Around LOWER Pouring Lip (0, 0)!
  function drawStrainingVessel(ctx, isMixingGlass, liquidColor) {
    ctx.save();
    // Lower pouring lip is strictly at (0, 0); mouth spans y = -mouthH (upper rim) to y = 0 (lower lip)!
    const mouthH = 54;

    if (isMixingGlass) {
      // Crystal Yarai Mixing Glass
      const bodyGrad = ctx.createLinearGradient(0, -mouthH, 0, 0);
      bodyGrad.addColorStop(0, 'rgba(235, 244, 248, 0.34)');
      bodyGrad.addColorStop(0.5, 'rgba(210, 224, 232, 0.16)');
      bodyGrad.addColorStop(1, 'rgba(235, 244, 248, 0.36)');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(0, -mouthH);
      ctx.lineTo(96, -mouthH + 4);
      ctx.quadraticCurveTo(104, -mouthH + 4, 104, -mouthH + 12);
      ctx.lineTo(104, -8);
      ctx.quadraticCurveTo(104, 0, 96, 0);
      ctx.lineTo(2, 0);
      ctx.closePath();
      ctx.fill();

      // Liquid & ice visible inside mixing glass behind strainer!
      ctx.fillStyle = rgbaStr(liquidColor || [230, 240, 244], 0.45);
      ctx.fillRect(10, -mouthH + 6, 72, mouthH - 12);
      // Faceted ice held back by strainer spring!
      ctx.fillStyle = 'rgba(235, 248, 255, 0.48)';
      ctx.fillRect(14, -mouthH + 10, 22, 18);
      ctx.fillRect(18, -24, 20, 16);
      ctx.fillRect(42, -38, 20, 20);

      // Diamond Yarai crosshatch cut pattern
      ctx.strokeStyle = 'rgba(255, 252, 245, 0.16)';
      ctx.lineWidth = 0.8;
      for (let x = 22; x < 92; x += 14) {
        ctx.beginPath();
        ctx.moveTo(x, -mouthH + 6);
        ctx.lineTo(x + 14, -6);
        ctx.moveTo(x + 14, -mouthH + 6);
        ctx.lineTo(x, -6);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(255, 250, 242, 0.48)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      // Chilled Steel Shaker Tin
      ctx.fillStyle = makeSteelGrad(ctx, 0, -mouthH, 0, 0);
      ctx.beginPath();
      ctx.moveTo(0, -mouthH);
      ctx.lineTo(104, -mouthH + 8);
      ctx.lineTo(104, -8);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      // Subtle cold frost mist sheen
      ctx.fillStyle = 'rgba(230, 242, 250, 0.14)';
      ctx.fillRect(12, -mouthH + 8, 86, mouthH - 16);

      // Brass band near mouth
      ctx.fillStyle = makeBrassGrad(ctx, 0, -mouthH, 0, 0);
      ctx.fillRect(5, -mouthH, 4.5, mouthH);

      // Specular streak
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.fillRect(10, -mouthH + 8, 88, 6);
    }

    // HAWTHORNE STRAINER seated firmly over the mouth!
    // Coiled brass spring pressed snugly inside mouth right behind lower pouring lip (0, 0)
    ctx.strokeStyle = '#f0cf94';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(2, -mouthH + 4);
    ctx.lineTo(2, -4);
    ctx.stroke();

    // Spring coil ridges
    ctx.strokeStyle = '#5e3d18';
    ctx.lineWidth = 1.1;
    for (let cy = -mouthH + 6; cy < -5; cy += 4.5) {
      ctx.beginPath();
      ctx.moveTo(-0.5, cy);
      ctx.lineTo(4.5, cy + 2);
      ctx.stroke();
    }

    // Strainer brass faceplate
    ctx.fillStyle = makeBrassGrad(ctx, -6, -mouthH, 10, 0);
    ctx.beginPath();
    ctx.roundRect(-4, -mouthH + 6, 7.5, mouthH - 12, 3);
    ctx.fill();

    // Strainer handle held neatly along UPPER rim of shaker/mixing glass
    ctx.fillStyle = makeBrassGrad(ctx, 0, -mouthH - 10, 0, -mouthH);
    ctx.beginPath();
    ctx.roundRect(-2, -mouthH - 6, 42, 6, 3);
    ctx.fill();

    ctx.restore();
  }

  // ==================== POURING, STREAM & TAIL-DRIP CONTROLLER ====================
  class PourController {
    constructor() {
      this.reset();
    }

    reset() {
      this.active = false;
      this.done = false;
      this.step = null;
      this.elapsed = 0;
      this.duration = 2.4;
      this.addedVolume = 0;

      // Residual pendant droplet state (Phase 4)
      this.pendantDrop = null; // { phase: 'grow'|'fall'|'hit', r, stretch, x, y, vy }
      this.breakupBeads = [];
      this.companionDrops = [];
      this.bittersDrops = [];
      this.bittersFired = 0;
      this.sugarEmitAccum = 0;
      this.soundStarted = false;
      this.soundStopped = false;
    }

    start(step, cocktail) {
      this.reset();
      this.active = true;
      this.step = step;
      this.cocktail = cocktail;
      this.isBitters = step.type === 'bitters';
      this.isSugar = step.type === 'sugar';
      this.isStrain = step.type === 'strain';
      this.isViscous = (step.viscosity || 0.3) >= 0.7;
      this.duration = this.isBitters ? 1.85 : this.isStrain ? 2.75 : this.isSugar ? 1.85 : this.isViscous ? 2.55 : 2.25;
      this.streamColor = this.isStrain
        ? cocktail.finalColor
        : step.color || [226, 236, 240];
      this.streamAlpha = this.isStrain ? cocktail.finalAlpha : step.alpha || 0.78;
      this.targetVolume = this.isStrain ? (step.targetFill || 0.65) : (step.volume || 0);
    }

    // Normalized timeline progress t in [0..1]
    update(dt, glassGeom, fluidSim, soundEngine) {
      if (!this.active || this.done) return;

      this.elapsed += dt;
      const t = clamp(this.elapsed / this.duration, 0, 1);

      // Compute exact spout world position (high above glass mouth, slightly right of center)
      const rimY = glassGeom.rimY;
      const gx = glassGeom.cx;
      const spoutRestX = gx + glassGeom.topHalfW * 0.16;
      const spoutRestY = rimY - (this.step.vessel === 'citrus' ? 54 : this.isBitters ? 66 : 74);

      const impactNormX = clamp(0.5 + (spoutRestX - gx) / (glassGeom.topHalfW * 2), 0.25, 0.75);
      const rawSurfaceY = glassGeom.getSurfaceYAt(fluidSim, impactNormX);
      // For opaque steel shaker tin, stream & drops enter the open oval mouth and vanish cleanly behind the curved front lip!
      const dxRatio = clamp((spoutRestX - gx) / Math.max(1, glassGeom.topHalfW), -0.95, 0.95);
      const shakerFrontLipY =
        glassGeom.rimY + 8.5 * glassGeom.scale * Math.sqrt(Math.max(0, 1 - dxRatio * dxRatio));
      const surfaceY = glassGeom.type === 'shaker' ? shakerFrontLipY - 0.8 : rawSurfaceY;

      // Special case: Bitters 2 discrete flick dashes
      if (this.isBitters) {
        this._updateBitters(t, dt, spoutRestX, spoutRestY, surfaceY, impactNormX, fluidSim, soundEngine);
        return;
      }

      // Special case: Fine Sugar granular cascade from bowl rim
      if (this.isSugar) {
        this._updateSugar(t, dt, spoutRestX, spoutRestY, glassGeom, fluidSim, soundEngine);
        return;
      }

      // Standard / Viscous / Soda / Citrus / Strain Liquid Pour with 5-phase physics!
      // Phase 1 (0.00 - 0.14): Approach
      // Phase 2 (0.14 - 0.66): Tilt & Main Pour
      // Phase 3 (0.66 - 0.77): Wrist Return & Stream Pinch-Off -> Breakup Beads
      // Phase 4 (0.77 - 0.91): Residual Pendant Drop grows, stretches, falls, splashes!
      // Phase 5 (0.91 - 1.00): Retreat ONLY after last drop lands!

      if (t >= 0.14 && t < 0.68) {
        if (!this.soundStarted && soundEngine) {
          this.soundStarted = true;
          soundEngine.startPour({
            isSoda: !!this.step.isSoda,
            isViscous: this.isViscous,
            isCitrus: this.step.vessel === 'citrus',
            isStrain: this.isStrain,
            glassType: glassGeom.type,
            fillRatio: fluidSim.fill,
          });
        }
        const pourT = (t - 0.14) / (0.68 - 0.14);
        // Smooth bell-shaped flow rate ramp (fast ramp up, steady flow, gentle taper)
        const rampIn = clamp(pourT / 0.14, 0, 1);
        const rampOut = clamp((1 - pourT) / 0.16, 0, 1);
        const flowIntensity = rampIn * rampOut;

        // Exact volume synced to pour phase (leave ~3% for breakup beads & final drop!)
        const desiredVol = this.targetVolume * 0.97 * (pourT < 0.08 ? pourT * 0.6 : clamp((pourT - 0.03) / 0.94, 0, 1));
        const dVol = Math.max(0, desiredVol - this.addedVolume);
        if (dVol > 0) {
          this.addedVolume += dVol;
          fluidSim.addLiquid(dVol, this.streamColor, this.streamAlpha, !!this.step.isSoda);
          if (this.isStrain && this.step.hasFoam) {
            fluidSim.foamTarget = clamp(pourT * 0.95, 0, 1);
          }
        }

        // Indentation depression & ripples at exact stream impact point
        const impactForce = (this.step.isSoda ? 62 : this.isViscous ? 22 : 42) * flowIntensity;
        fluidSim.applyPourImpact(impactNormX, impactForce, this.streamColor);

        if (soundEngine) {
          soundEngine.updatePourPitch(fluidSim.fill, flowIntensity);
        }

        // Spawn tiny companion droplets falling alongside the main waist-tapered stream
        if (Math.random() < (this.step.isSoda ? 0.45 : 0.22) && flowIntensity > 0.35) {
          this.companionDrops.push({
            x: spoutRestX + (Math.random() - 0.5) * 6,
            y: spoutRestY + 14 + Math.random() * 24,
            vx: (Math.random() - 0.5) * 18,
            vy: 140 + Math.random() * 90,
            r: 1.0 + Math.random() * 1.4,
          });
        }
      } else if (t >= 0.68 && !this.soundStopped) {
        this.soundStopped = true;
        if (soundEngine) soundEngine.stopPour();
        // Breakup beads as stream pinches off into a falling chain of droplets
        const count = this.isViscous ? 3 : 4;
        for (let i = 0; i < count; i++) {
          this.breakupBeads.push({
            x: spoutRestX + (Math.random() - 0.5) * 1.6,
            y: spoutRestY + 10 + i * ((surfaceY - spoutRestY) * 0.16),
            vy: 110 + i * 55,
            r: Math.max(1.5, 3.0 - i * 0.3),
            hit: false,
          });
        }
      }

      // Update companion droplets
      for (let i = this.companionDrops.length - 1; i >= 0; i--) {
        const d = this.companionDrops[i];
        d.vy += 680 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y >= surfaceY) {
          this.companionDrops.splice(i, 1);
        }
      }

      // Update pinch-off breakup beads
      for (let i = this.breakupBeads.length - 1; i >= 0; i--) {
        const b = this.breakupBeads[i];
        b.vy += 760 * dt;
        b.y += b.vy * dt;
        if (b.y >= surfaceY) {
          fluidSim.applyRipple(impactNormX, 26, this.streamColor, false);
          this.breakupBeads.splice(i, 1);
        }
      }

      // Phase 4: Residual Pendant Droplet swells at spout tip (0,0), elongates, snaps, falls & ripples!
      if (t >= 0.74 && !this.pendantDrop) {
        this.pendantDrop = {
          phase: 'grow',
          growT: 0,
          r: 0.8,
          stretch: 0,
          x: spoutRestX,
          y: spoutRestY,
          vy: 0,
        };
      }

      if (this.pendantDrop) {
        const p = this.pendantDrop;
        if (p.phase === 'grow') {
          p.growT += dt / (this.isViscous ? 0.34 : 0.24);
          p.x = spoutRestX;
          p.y = spoutRestY;
          p.r = lerp(0.8, this.isViscous ? 4.3 : 3.7, clamp(p.growT, 0, 1));
          p.stretch = clamp((p.growT - 0.45) / 0.55, 0, 1) * (this.isViscous ? 11 : 7.5);
          if (p.growT >= 1) {
            p.phase = 'fall';
            p.vy = 45;
            p.y = spoutRestY + p.stretch * 0.7;
          }
        } else if (p.phase === 'fall') {
          p.vy += 880 * dt;
          p.y += p.vy * dt;
          if (p.y >= surfaceY) {
            p.phase = 'hit';
            // Final remaining micro-volume + crisp surface ripple + drip sound!
            const rem = Math.max(0, this.targetVolume - this.addedVolume);
            if (rem > 0) {
              this.addedVolume += rem;
              fluidSim.addLiquid(rem, this.streamColor, this.streamAlpha, false);
            }
            fluidSim.applyRipple(impactNormX, 58, this.streamColor, true);
            if (soundEngine) soundEngine.playDrip(this.isViscous ? 0.82 : 1.05);
          }
        }
      }

      // Do NOT retreat early: hold elapsed at 0.91 until pendant drop has actually landed!
      if (t >= 0.91 && this.pendantDrop && this.pendantDrop.phase !== 'hit') {
        this.elapsed = 0.91 * this.duration;
        return;
      }

      if (t >= 1) {
        this.done = true;
        this.active = false;
      }
    }

    _updateBitters(t, dt, spoutX, spoutY, surfaceY, impactNormX, fluidSim, soundEngine) {
      // Fire 2 discrete dashes at t = 0.30 and t = 0.58
      const fireTimes = [0.3, 0.58];
      if (this.bittersFired < fireTimes.length && t >= fireTimes[this.bittersFired]) {
        this.bittersFired++;
        this.bittersDrops.push({
          x: spoutX,
          y: spoutY + 4,
          vy: 140,
          r: 3.8,
        });
      }

      for (let i = this.bittersDrops.length - 1; i >= 0; i--) {
        const d = this.bittersDrops[i];
        d.vy += 820 * dt;
        d.y += d.vy * dt;
        const targetY = fluidSim.sugarCube ? surfaceY - 12 : surfaceY;
        if (d.y >= targetY) {
          this.bittersDrops.splice(i, 1);
          if (fluidSim.sugarCube) {
            fluidSim.sugarCube.bittersLevel = clamp(fluidSim.sugarCube.bittersLevel + 0.52, 0, 1);
          }
          fluidSim.applyRipple(impactNormX, 42, this.streamColor, true);
          if (soundEngine) soundEngine.playDrip(0.9);
        }
      }

      if (t >= 1 && this.bittersDrops.length === 0) {
        this.done = true;
        this.active = false;
      }
    }

    _updateSugar(t, dt, spoutX, spoutY, glassGeom, fluidSim, soundEngine) {
      if (t >= 0.18 && t <= 0.72) {
        this.sugarEmitAccum += dt * 78;
        while (this.sugarEmitAccum >= 1) {
          this.sugarEmitAccum -= 1;
          const jitter = (Math.random() - 0.5) * 0.14;
          const startOff = -(glassGeom.bottomY - spoutY - 10);
          fluidSim.addSugarGrain(0.54 + jitter, startOff);
        }
        if (!this.soundStarted && soundEngine) {
          this.soundStarted = true;
          soundEngine.startSugarPour();
        }
      } else if (t > 0.72 && !this.soundStopped) {
        this.soundStopped = true;
        if (soundEngine) soundEngine.stopSugarPour();
      }
      if (t >= 1) {
        if (soundEngine) soundEngine.stopSugarPour();
        this.done = true;
        this.active = false;
      }
    }

    // Render vessel + waist-tapered stream + companion drops + pendant drop in exact spout-locked world coords!
    draw(ctx, glassGeom, fluidSim) {
      if (!this.active) return;

      const t = clamp(this.elapsed / this.duration, 0, 1);
      const gx = glassGeom.cx;
      const rimY = glassGeom.rimY;
      const spoutBaseX = gx + glassGeom.topHalfW * 0.16;
      const spoutBaseY = rimY - (this.step.vessel === 'citrus' ? 54 : this.isBitters ? 66 : 74);

      // Smooth Approach (0..0.14) and Retreat (0.91..1.00) offsets
      let entryT = 1;
      if (t < 0.14) {
        const u = t / 0.14;
        entryT = 1 - Math.pow(1 - u, 3); // ease-out
      } else if (t > 0.91) {
        const u = (t - 0.91) / 0.09;
        entryT = 1 - u * u * u;
      }

      const spoutX = lerp(spoutBaseX + 125, spoutBaseX, entryT);
      const spoutY = lerp(spoutBaseY - 45, spoutBaseY, entryT);
      const impactNormX = clamp(0.5 + (spoutX - gx) / (glassGeom.topHalfW * 2), 0.25, 0.75);
      const rawSurfaceY = glassGeom.getSurfaceYAt(fluidSim, impactNormX);
      const dxRatio = clamp((spoutX - gx) / Math.max(1, glassGeom.topHalfW), -0.95, 0.95);
      const shakerFrontLipY =
        glassGeom.rimY + 8.5 * glassGeom.scale * Math.sqrt(Math.max(0, 1 - dxRatio * dxRatio));
      const surfaceY = glassGeom.type === 'shaker' ? shakerFrontLipY - 0.8 : rawSurfaceY;

      // Compute wrist tilt angle strictly pivoting around (spoutX, spoutY)!
      let tiltProgress = 0;
      if (this.isBitters) {
        // Two brisk downward flicks!
        const flick1 = Math.exp(-Math.pow((t - 0.3) / 0.055, 2));
        const flick2 = Math.exp(-Math.pow((t - 0.58) / 0.055, 2));
        tiltProgress = clamp(0.35 + (flick1 + flick2) * 0.65, 0, 1);
      } else if (t >= 0.12 && t < 0.66) {
        const u = (t - 0.12) / (0.66 - 0.12);
        tiltProgress = clamp(u / 0.16, 0, 1);
      } else if (t >= 0.66 && t < 0.8) {
        // Wrist smoothly returns back toward upright as pour finishes!
        const u = (t - 0.66) / (0.8 - 0.66);
        tiltProgress = 1 - (u * u * (3 - 2 * u));
      }

      // 1. Draw Waist-Tapered Liquid Stream FIRST (underneath spout lip so seam is 100% crisp)
      if (!this.isBitters && !this.isSugar && t >= 0.14 && t < 0.72) {
        const pourT = (t - 0.14) / (0.72 - 0.14);
        const startReach = clamp(pourT / 0.09, 0, 1); // stream descends from spout down to surface!
        const endThin = t > 0.64 ? clamp(1 - (t - 0.64) / 0.08, 0, 1) : 1;
        const targetBottomY = glassGeom.type === 'shaker' ? surfaceY : surfaceY + 4;
        const streamBottomY = lerp(spoutY + 6, targetBottomY, startReach);
        const citrusPulse =
          this.step.vessel === 'citrus'
            ? 0.58 + 0.52 * Math.pow(Math.max(0, Math.sin(pourT * Math.PI * 3)), 1.3)
            : 1.0;
        const baseW = (this.step.streamWidth || 5.5) * endThin * (0.85 + 0.15 * tiltProgress) * citrusPulse;

        if (baseW > 0.45 && streamBottomY > spoutY + 4) {
          this._drawWaistTaperedStream(
            ctx,
            spoutX,
            spoutY,
            streamBottomY,
            baseW,
            this.streamColor,
            this.streamAlpha,
            fluidSim.time,
            !!this.step.isSoda,
            this.isViscous
          );
        }
      }

      // Draw Companion Droplets
      ctx.save();
      ctx.fillStyle = rgbaStr(this.streamColor, clamp(this.streamAlpha + 0.12, 0.55, 0.96));
      for (const d of this.companionDrops) {
        ctx.beginPath();
        ctx.ellipse(d.x, d.y, d.r * 0.82, d.r * 1.45, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Pinch-Off Breakup Beads
      for (const b of this.breakupBeads) {
        ctx.beginPath();
        ctx.ellipse(b.x, b.y, b.r * 0.85, b.r * 1.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.25, b.y - b.r * 0.3, b.r * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = rgbaStr(this.streamColor, clamp(this.streamAlpha + 0.12, 0.55, 0.96));
      }

      // Draw Bitters Falling Teardrop Dashes
      for (const bd of this.bittersDrops) {
        this._drawTeardrop(ctx, bd.x, bd.y, bd.r, 6.5, this.streamColor, 0.95);
      }

      // Draw Residual Pendant Droplet (swelling & stretching right on the spout tip, then falling!)
      if (this.pendantDrop && this.pendantDrop.phase !== 'hit') {
        const p = this.pendantDrop;
        if (p.phase === 'grow') {
          this._drawPendantDrop(ctx, spoutX, spoutY, p.r, p.stretch, this.streamColor, clamp(this.streamAlpha + 0.15, 0.65, 0.96));
        } else if (p.phase === 'fall') {
          this._drawTeardrop(ctx, p.x, p.y, p.r * 0.92, 5.5, this.streamColor, clamp(this.streamAlpha + 0.15, 0.65, 0.96));
        }
      }
      ctx.restore();

      // 2. Draw Vessel Pivoted Strictly Around (spoutX, spoutY)!
      ctx.save();
      ctx.globalAlpha = clamp(entryT * 1.4, 0, 1);
      ctx.translate(spoutX, spoutY);

      if (this.isStrain) {
        // Upright approach (+0.72 rad) -> tilted pour (-0.36 rad) pivoting strictly around LOWER lip (0, 0)!
        const angle = lerp(0.72, -0.36, tiltProgress);
        ctx.rotate(angle);
        drawStrainingVessel(ctx, this.cocktail.mixingVessel === 'mixing', this.streamColor);
      } else if (this.step.vessel === 'citrus') {
        const pourU = clamp((t - 0.14) / (0.68 - 0.14), 0, 1);
        const squeezePulse = t >= 0.14 && t < 0.68 ? Math.pow(Math.max(0, Math.sin(pourU * Math.PI * 3)), 1.3) : 0;
        const angle = lerp(0.15, -0.18, tiltProgress);
        ctx.rotate(angle);
        drawCitrusSqueeze(ctx, this.step.citrusType || 'lime', squeezePulse);
      } else if (this.step.vessel === 'bowl') {
        const angle = lerp(0.08, -0.92, tiltProgress);
        ctx.rotate(angle);
        drawTastingBowl(ctx, this.step.bowlContent || 'sugar');
      } else if (this.step.vessel === 'jigger') {
        // Upright hold (+1.12 rad) -> natural wrist tilt (-0.44 rad) pouring strictly from LOWER lip (0, 0)!
        // Use 30ml small end for small pours (<= 20ml), 60ml large end for larger pours!
        const angle = lerp(1.12, -0.44, tiltProgress);
        const useSmallSide = (this.step.volume || 0) <= 0.18;
        ctx.rotate(angle);
        drawPouringJigger(ctx, this.streamColor, useSmallSide);
      } else if (this.step.vessel === 'bitters') {
        const angle = lerp(-0.55, -1.28, tiltProgress);
        ctx.rotate(angle);
        drawBittersDasher(ctx);
      } else {
        // Bottle with brass speed-pourer: rotates smoothly around spout tip (0, 0)
        // Upright-ish = +0.55 rad (neck pointing up-left), Pouring = -0.68 rad (tilted downward!)
        const angle = lerp(0.45, -0.68, tiltProgress);
        ctx.rotate(angle);
        drawBottleWithBrassSpout(ctx, this.step.bottleStyle, tiltProgress);
      }

      ctx.restore();
    }

    // Render physically-tapered waisted liquid column with downward-rushing specular ribbon!
    _drawWaistTaperedStream(ctx, x0, y0, y1, topW, color, alpha, time, isSoda, isViscous) {
      const len = y1 - y0;
      const steps = 18;
      ctx.save();

      // Build left & right profile points following vena contracta acceleration curve
      const leftPts = [];
      const rightPts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const y = y0 + len * u;
        // Stream narrows smoothly under gravity acceleration (收腰), slight flare right at entry
        const taper = isViscous
          ? 1 / (1 + 0.68 * Math.sqrt(u))
          : 1 / (1 + 0.54 * Math.sqrt(u)) + (u > 0.88 ? (u - 0.88) * 1.4 : 0);
        const ripple = Math.sin(u * 14 - time * (isViscous ? 16 : 30)) * (isViscous ? 0.25 : 0.48) * (1 - u * 0.3);
        const halfW = Math.max(0.75, topW * 0.5 * taper + ripple * 0.35);
        const swayX = Math.sin(u * 6 - time * (isViscous ? 10 : 20)) * (isViscous ? 0.3 : 0.65) * u;
        leftPts.push({ x: x0 + swayX - halfW, y });
        rightPts.push({ x: x0 + swayX + halfW, y });
      }

      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
      for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
      ctx.closePath();

      // Translucent cylindrical refraction gradient across stream width
      const streamGrad = ctx.createLinearGradient(x0 - topW * 0.6, y0, x0 + topW * 0.6, y0);
      const darkEdge = [color[0] * 0.68, color[1] * 0.65, color[2] * 0.68];
      const brightCore = [
        clamp(color[0] + 45, 0, 255),
        clamp(color[1] + 42, 0, 255),
        clamp(color[2] + 38, 0, 255),
      ];
      const a = clamp(alpha + 0.08, 0.52, 0.94);
      streamGrad.addColorStop(0, rgbaStr(darkEdge, a));
      streamGrad.addColorStop(0.32, rgbaStr(brightCore, a * 0.92));
      streamGrad.addColorStop(0.55, rgbaStr(color, a));
      streamGrad.addColorStop(1, rgbaStr(darkEdge, a));
      ctx.fillStyle = streamGrad;
      ctx.fill();

      // Downward-rushing specular highlight streak (奔流高光)
      ctx.save();
      ctx.clip();
      const dashSpacing = isViscous ? 34 : 24;
      const offset = (time * (isViscous ? 185 : 340)) % dashSpacing;
      ctx.strokeStyle = isSoda ? 'rgba(255, 255, 255, 0.78)' : 'rgba(255, 252, 242, 0.64)';
      ctx.lineWidth = Math.max(0.9, topW * 0.22);
      ctx.lineCap = 'round';
      for (let hy = y0 - dashSpacing + offset; hy < y1; hy += dashSpacing) {
        const segLen = isViscous ? 18 : 13;
        ctx.beginPath();
        ctx.moveTo(x0 - topW * 0.14, hy);
        ctx.lineTo(x0 - topW * 0.1, hy + segLen);
        ctx.stroke();
      }
      ctx.restore();

      // Subtle splash glow ring right at entry point y1
      const splashGlow = ctx.createRadialGradient(x0, y1, 0, x0, y1, topW * 2.1);
      splashGlow.addColorStop(0, 'rgba(255, 252, 244, 0.55)');
      splashGlow.addColorStop(0.5, rgbaStr(brightCore, 0.3));
      splashGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = splashGlow;
      ctx.beginPath();
      ctx.ellipse(x0, y1, topW * 2.1, topW * 0.75, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // Swelling residual pendant drop hanging directly on the spout tip (x, y)
    _drawPendantDrop(ctx, x, y, r, stretch, color, alpha) {
      ctx.save();
      ctx.fillStyle = rgbaStr(color, alpha);
      ctx.beginPath();
      // Neck clinging to spout tip (x, y) down to bulbous bottom at y + stretch + r
      const cy = y + stretch + r * 0.65;
      ctx.moveTo(x - Math.max(0.8, r * 0.45), y);
      ctx.bezierCurveTo(x - r * 0.25, y + stretch * 0.65, x - r, cy - r * 0.35, x - r, cy);
      ctx.arc(x, cy, r, Math.PI, 0, true);
      ctx.bezierCurveTo(x + r, cy - r * 0.35, x + r * 0.25, y + stretch * 0.65, x + Math.max(0.8, r * 0.45), y);
      ctx.closePath();
      ctx.fill();

      // Specular glint on pendant bead
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(x - r * 0.32, cy - r * 0.15, r * 0.26, r * 0.42, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Falling teardrop after detaching
    _drawTeardrop(ctx, x, y, r, tailLen, color, alpha) {
      ctx.save();
      ctx.fillStyle = rgbaStr(color, alpha);
      ctx.beginPath();
      ctx.moveTo(x, y - tailLen);
      ctx.quadraticCurveTo(x + r * 1.15, y - r * 0.2, x + r, y);
      ctx.arc(x, y, r, 0, Math.PI, false);
      ctx.quadraticCurveTo(x - r * 1.15, y - r * 0.2, x, y - tailLen);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.1, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // ==================== MUDDLER IN-GLASS CONTROLLER ====================
  class MuddleController {
    constructor() {
      this.reset();
    }

    reset() {
      this.active = false;
      this.done = false;
      this.elapsed = 0;
      this.duration = 2.0;
      this.pressCount = 0;
      this.step = null;
    }

    start(step) {
      this.reset();
      this.active = true;
      this.step = step;
    }

    update(dt, fluidSim, soundEngine) {
      if (!this.active || this.done) return;
      this.elapsed += dt;
      const t = clamp(this.elapsed / this.duration, 0, 1);

      // 3 distinct rhythmic presses at t = 0.28, 0.48, 0.68
      const pressMarks = [0.28, 0.48, 0.68];
      if (this.pressCount < pressMarks.length && t >= pressMarks[this.pressCount]) {
        this.pressCount++;
        fluidSim.applyRipple(0.5, 52, null, false);
        if (fluidSim.sugarCube) {
          fluidSim.sugarCube.crushed = clamp(this.pressCount / 3, 0, 1);
          if (this.step && this.step.volume) {
            fluidSim.addLiquid(this.step.volume / 3, this.step.color, this.step.alpha, false);
          }
        } else {
          // Mojito mint aroma glow
          fluidSim.muddleCloud = clamp(this.pressCount / 3, 0, 1);
          fluidSim.muddleColor = [110, 184, 96];
          for (const g of fluidSim.sugarGrains) g.dissolve = clamp(g.dissolve + 0.35, 0, 1);
        }
        if (soundEngine) soundEngine.playMuddle();
      }

      if (t >= 1) {
        this.done = true;
        this.active = false;
      }
    }

    // Draw muddler shaft descending cleanly into the glass
    draw(ctx, glassGeom) {
      if (!this.active) return;
      const t = clamp(this.elapsed / this.duration, 0, 1);

      // Smooth enter (0..0.2), 3 press bounces (0.2..0.78), exit (0.78..1.0)
      let depth = 0; // 0 = high above rim, 1 = pressing glass bottom
      let twist = 0;
      if (t < 0.2) {
        const u = t / 0.2;
        depth = 1 - Math.pow(1 - u, 3);
      } else if (t < 0.78) {
        const u = (t - 0.2) / 0.58;
        const cycle = Math.sin(u * Math.PI * 3);
        depth = 0.84 + Math.abs(cycle) * 0.16;
        twist = Math.sin(u * Math.PI * 6) * 0.06;
      } else {
        const u = (t - 0.78) / 0.22;
        depth = 1 - u * u;
      }

      const headY = lerp(glassGeom.rimY - 95, glassGeom.bottomY - 8, depth);
      const x = glassGeom.cx;

      ctx.save();
      ctx.translate(x, headY);
      ctx.rotate(twist);

      const wood = ctx.createLinearGradient(-13, 0, 13, 0);
      wood.addColorStop(0, '#2a180d');
      wood.addColorStop(0.32, '#6c4226');
      wood.addColorStop(0.55, '#8c5a37');
      wood.addColorStop(1, '#26140a');

      // Mashing head
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.roundRect(-13, -24, 26, 26, [3, 3, 6, 6]);
      ctx.fill();

      // Long walnut handle rising smoothly out of the glass rim
      ctx.beginPath();
      ctx.moveTo(-10.5, -24);
      ctx.lineTo(-8, -168);
      ctx.quadraticCurveTo(0, -182, 8, -168);
      ctx.lineTo(10.5, -24);
      ctx.closePath();
      ctx.fill();

      // Brass ferrule collar
      ctx.fillStyle = makeBrassGrad(ctx, -12, 0, 12, 0);
      ctx.fillRect(-11.5, -30, 23, 7);

      ctx.restore();
    }
  }

  global.MixVessels = {
    PourController,
    MuddleController,
    drawBottleWithBrassSpout,
  };
})(window);
