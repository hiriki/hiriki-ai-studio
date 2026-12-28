/* ==================== LATE-NIGHT BAR ATMOSPHERE & 6 BARWARE TOOLS ==================== */
(function (global) {
  'use strict';

  // Helper: brass metallic linear gradient
  function makeBrassGrad(ctx, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#6e4d23');
    g.addColorStop(0.24, '#c89756');
    g.addColorStop(0.46, '#f6dfb3');
    g.addColorStop(0.68, '#b88444');
    g.addColorStop(1, '#583b18');
    return g;
  }

  function makeSteelGrad(ctx, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#3a3836');
    g.addColorStop(0.22, '#999590');
    g.addColorStop(0.42, '#e8e4dd');
    g.addColorStop(0.62, '#7d7872');
    g.addColorStop(0.84, '#b8b2a8');
    g.addColorStop(1, '#2b2927');
    return g;
  }

  // Draw the atmospheric late-night bar backdrop & smoked walnut/slate bar counter
  function drawBarEnvironment(ctx, W, H, counterY, time) {
    // 1. Deep nocturnal background wall
    const bg = ctx.createLinearGradient(0, 0, 0, counterY);
    bg.addColorStop(0, '#090706');
    bg.addColorStop(0.55, '#130e0b');
    bg.addColorStop(1, '#1c140e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, counterY + 4);

    // 2. Soft depth-of-field backbar silhouettes & warm pendant bokeh (no neon!)
    ctx.save();
    // Subtle overhead warm pendant spotlight cone over center stage
    const spot = ctx.createRadialGradient(W * 0.5, counterY * 0.1, 14, W * 0.5, counterY * 0.55, Math.max(W, H) * 0.56);
    spot.addColorStop(0, 'rgba(244, 194, 122, 0.17)');
    spot.addColorStop(0.42, 'rgba(202, 134, 64, 0.075)');
    spot.addColorStop(0.78, 'rgba(120, 72, 32, 0.02)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    // Faint blurred back-bar wooden shelf line
    const shelfY = counterY * 0.54;
    ctx.fillStyle = 'rgba(210, 152, 86, 0.045)';
    ctx.fillRect(0, shelfY, W, 2);

    // Soft out-of-focus bokeh amber/gold backbar light orbs
    const bokeh = [
      { x: 0.14, y: 0.24, r: 44, a: 0.045 },
      { x: 0.26, y: 0.34, r: 26, a: 0.035 },
      { x: 0.74, y: 0.31, r: 32, a: 0.04 },
      { x: 0.87, y: 0.22, r: 48, a: 0.045 },
      { x: 0.5, y: 0.18, r: 70, a: 0.055 },
    ];
    for (let i = 0; i < bokeh.length; i++) {
      const b = bokeh[i];
      const bx = W * b.x + Math.sin(time * 0.25 + i) * 3;
      const by = counterY * b.y;
      const br = b.r * (W < 520 ? 0.65 : 1);
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
      g.addColorStop(0, `rgba(242, 186, 108, ${b.a * 1.3})`);
      g.addColorStop(0.55, `rgba(198, 132, 62, ${b.a * 0.5})`);
      g.addColorStop(1, 'rgba(198, 132, 62, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant blurred bottle silhouettes on backbar shelf
    const silhouettePositions = [0.09, 0.16, 0.23, 0.77, 0.84, 0.91];
    ctx.fillStyle = 'rgba(10, 8, 6, 0.45)';
    for (let i = 0; i < silhouettePositions.length; i++) {
      const sx = W * silhouettePositions[i];
      const bw = 18 + (i % 3) * 5;
      const bh = 46 + (i % 2) * 16;
      ctx.beginPath();
      ctx.roundRect(sx - bw * 0.5, shelfY - bh, bw, bh, 4);
      ctx.fill();
      ctx.fillRect(sx - 4, shelfY - bh - 16, 8, 18);
      // Warm rim glint on distant bottle shoulder
      ctx.fillStyle = 'rgba(232, 174, 100, 0.06)';
      ctx.fillRect(sx - bw * 0.35, shelfY - bh + 5, 2, bh - 12);
      ctx.fillStyle = 'rgba(10, 8, 6, 0.45)';
    }
    ctx.restore();

    // 3. Aged Smoked Walnut / Dark Honed Slate Bar Counter
    const counterGrad = ctx.createLinearGradient(0, counterY, 0, H);
    counterGrad.addColorStop(0, '#291e16');
    counterGrad.addColorStop(0.06, '#211711');
    counterGrad.addColorStop(0.42, '#18110d');
    counterGrad.addColorStop(1, '#0e0a08');
    ctx.fillStyle = counterGrad;
    ctx.fillRect(0, counterY, W, H - counterY);

    // Subtle wood-grain horizontal striations
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, counterY, W, H - counterY);
    ctx.clip();
    for (let i = 0; i < 14; i++) {
      const gy = counterY + 6 + (i / 14) * (H - counterY);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(238, 188, 128, 0.025)' : 'rgba(0, 0, 0, 0.16)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(W * 0.33, gy + Math.sin(i * 1.4) * 3, W * 0.66, gy - Math.cos(i) * 3, W, gy);
      ctx.stroke();
    }

    // Warm overhead table sheen pool under the central glass
    const pool = ctx.createRadialGradient(W * 0.5, counterY + (H - counterY) * 0.36, 12, W * 0.5, counterY + (H - counterY) * 0.4, W * 0.34);
    pool.addColorStop(0, 'rgba(236, 178, 106, 0.14)');
    pool.addColorStop(0.55, 'rgba(196, 134, 68, 0.05)');
    pool.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pool;
    ctx.fillRect(0, counterY, W, H - counterY);
    ctx.restore();

    // Crisp beveled counter horizon line with warm brass-like highlight
    const edgeGrad = ctx.createLinearGradient(0, 0, W, 0);
    edgeGrad.addColorStop(0, 'rgba(218, 174, 118, 0.03)');
    edgeGrad.addColorStop(0.3, 'rgba(232, 186, 124, 0.18)');
    edgeGrad.addColorStop(0.5, 'rgba(248, 212, 158, 0.32)');
    edgeGrad.addColorStop(0.7, 'rgba(232, 186, 124, 0.18)');
    edgeGrad.addColorStop(1, 'rgba(218, 174, 118, 0.03)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, counterY, W, 1.5);
  }

  // ==================== INDIVIDUAL BARWARE RENDERERS ====================

  // 1. Shaker (Brushed stainless + brass band)
  function drawRackShaker(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Contact shadow on counter
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 24, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body (tapered steel tin)
    ctx.beginPath();
    ctx.moveTo(-15, 2);
    ctx.lineTo(-21, -74);
    ctx.lineTo(21, -74);
    ctx.lineTo(15, 2);
    ctx.closePath();
    ctx.fillStyle = makeSteelGrad(ctx, -21, 0, 21, 0);
    ctx.fill();

    // Upper dome / cobbler cap
    ctx.beginPath();
    ctx.moveTo(-21, -74);
    ctx.quadraticCurveTo(-20, -96, -10, -102);
    ctx.lineTo(10, -102);
    ctx.quadraticCurveTo(20, -96, 21, -74);
    ctx.closePath();
    ctx.fillStyle = makeSteelGrad(ctx, -21, 0, 21, 0);
    ctx.fill();

    // Small top cap
    ctx.beginPath();
    ctx.roundRect(-10.5, -114, 21, 13, [4, 4, 1, 1]);
    ctx.fillStyle = makeBrassGrad(ctx, -10, 0, 10, 0);
    ctx.fill();

    // Brass accent seam collar
    ctx.fillStyle = makeBrassGrad(ctx, -21, 0, 21, 0);
    ctx.fillRect(-21.5, -76, 43, 4.5);

    // Crisp vertical specular reflection
    ctx.fillStyle = 'rgba(255, 250, 240, 0.36)';
    ctx.beginPath();
    ctx.moveTo(-9, -2);
    ctx.lineTo(-13, -72);
    ctx.lineTo(-8, -72);
    ctx.lineTo(-5, -2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // 2. Brass Double Jigger (Japanese slender double-cone silhouette, crisp eye-level rolled rim)
  function drawRackJigger(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Soft contact shadow on walnut counter
    ctx.fillStyle = 'rgba(0,0,0,0.46)';
    ctx.beginPath();
    ctx.ellipse(1, 3.5, 14.5, 4.0, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bottom 30ml cone
    ctx.beginPath();
    ctx.moveTo(-12.2, 1.0);
    ctx.lineTo(-4.6, -28);
    ctx.lineTo(4.6, -28);
    ctx.lineTo(12.2, 1.0);
    ctx.closePath();
    ctx.fillStyle = makeBrassGrad(ctx, -12.5, 0, 12.5, 0);
    ctx.fill();

    // Bottom rolled brass rim bead (single unified metallic lip resting cleanly on counter)
    ctx.fillStyle = makeBrassGrad(ctx, -13, 0, 13, 0);
    ctx.beginPath();
    ctx.roundRect(-12.8, -0.4, 25.6, 2.8, 1.4);
    ctx.fill();

    // Top 60ml slender cone
    ctx.beginPath();
    ctx.moveTo(-4.6, -28);
    ctx.lineTo(-15.0, -70);
    ctx.lineTo(15.0, -70);
    ctx.lineTo(4.6, -28);
    ctx.closePath();
    ctx.fillStyle = makeBrassGrad(ctx, -15.2, 0, 15.2, 0);
    ctx.fill();

    // Top rolled brass rim lip (eye-level side silhouette: ONE clean solid rolled rim, zero detached back arc!)
    ctx.fillStyle = makeBrassGrad(ctx, -16, -71, 16, -71);
    ctx.beginPath();
    ctx.roundRect(-15.8, -72.0, 31.6, 3.0, 1.5);
    ctx.fill();
    // Subtle overhead warm sheen along top rim highlight
    ctx.strokeStyle = 'rgba(255, 248, 228, 0.52)';
    ctx.lineWidth = 0.85;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11.5, -71.2);
    ctx.lineTo(-1.0, -71.2);
    ctx.stroke();

    // Center beaded waist collar (classic Japanese jigger double ring)
    ctx.fillStyle = makeBrassGrad(ctx, -6.5, -28, 6.5, -28);
    ctx.beginPath();
    ctx.roundRect(-6.2, -30.5, 12.4, 4.4, 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 245, 222, 0.48)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-5.6, -28.4);
    ctx.lineTo(5.6, -28.4);
    ctx.stroke();

    // Sleek vertical specular highlight down both cones
    ctx.strokeStyle = 'rgba(255, 248, 228, 0.48)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8.4, -67.5);
    ctx.lineTo(-2.4, -31.5);
    ctx.moveTo(-2.4, -24.5);
    ctx.lineTo(-7.0, -1.4);
    ctx.stroke();

    ctx.restore();
  }

  // 3. Wood & Brass Muddler (resting slightly angled on bar)
  function drawRackMuddler(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 14, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Standing walnut muddler with brass collar
    ctx.rotate(-0.08);
    const wood = ctx.createLinearGradient(-11, 0, 11, 0);
    wood.addColorStop(0, '#2a180d');
    wood.addColorStop(0.32, '#694024');
    wood.addColorStop(0.55, '#865432');
    wood.addColorStop(0.85, '#462815');
    wood.addColorStop(1, '#24130a');

    // Bottom textured mashing head
    ctx.beginPath();
    ctx.roundRect(-10.5, -20, 21, 22, [3, 3, 5, 5]);
    ctx.fillStyle = wood;
    ctx.fill();

    // Tapered shaft
    ctx.beginPath();
    ctx.moveTo(-8.5, -20);
    ctx.lineTo(-6, -86);
    ctx.quadraticCurveTo(0, -96, 6, -86);
    ctx.lineTo(8.5, -20);
    ctx.closePath();
    ctx.fillStyle = wood;
    ctx.fill();

    // Brass accent ferrule ring
    ctx.fillStyle = makeBrassGrad(ctx, -10, 0, 10, 0);
    ctx.fillRect(-9.6, -24, 19.2, 6);
    ctx.fillRect(-6.8, -82, 13.6, 3.5);

    // Subtle specular sheen along wood
    ctx.strokeStyle = 'rgba(255, 226, 186, 0.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2.5, -84);
    ctx.lineTo(-3.8, -26);
    ctx.stroke();

    ctx.restore();
  }

  // 4. Twisted Bar Spoon with Teardrop Counterweight (resting diagonally / standing in sleek brass rest)
  function drawRackSpoon(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(0.11);
    drawBarSpoonGeometry(ctx, 0, 0, 0, -116, true);
    ctx.restore();
  }

  // Shared high-detail Twisted Bar Spoon geometry (used BOTH on the bar rack AND inside the glass!)
  // Draws from bowl center (bx, by) to top counterweight end (tx, ty)
  function drawBarSpoonGeometry(ctx, bx, by, tx, ty, drawFull = true) {
    const dx = tx - bx;
    const dy = ty - by;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const ang = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(ang);

    // 1. Concave polished spoon bowl at (0, 0)
    ctx.save();
    const bowlGrad = ctx.createLinearGradient(-10, -6, 12, 6);
    bowlGrad.addColorStop(0, '#78562b');
    bowlGrad.addColorStop(0.35, '#e8c488');
    bowlGrad.addColorStop(0.55, '#fff0ce');
    bowlGrad.addColorStop(1, '#6c4b22');
    ctx.fillStyle = bowlGrad;
    ctx.beginPath();
    ctx.ellipse(3, 0, 10.5, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Inner bowl concavity shadow
    ctx.fillStyle = 'rgba(54, 34, 14, 0.34)';
    ctx.beginPath();
    ctx.ellipse(2.5, 0.6, 6.8, 3.0, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rim glint
    ctx.strokeStyle = 'rgba(255, 246, 224, 0.62)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.ellipse(3, -0.3, 9.6, 4.6, 0, Math.PI * 1.1, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();

    // 2. Twisted helical stem from x = 12 to x = len - 14
    const stemStart = 12;
    const stemEnd = Math.max(stemStart + 10, len - 13);
    const stemGrad = ctx.createLinearGradient(0, -2.5, 0, 2.5);
    stemGrad.addColorStop(0, '#6a4a21');
    stemGrad.addColorStop(0.4, '#f2d39c');
    stemGrad.addColorStop(0.75, '#b68443');
    stemGrad.addColorStop(1, '#583b18');

    ctx.strokeStyle = stemGrad;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(stemStart, 0);
    ctx.lineTo(stemEnd, 0);
    ctx.stroke();

    // Spiral twist grooves along the shaft
    const twistStep = 5.5;
    for (let sx = stemStart + 4; sx < stemEnd - 4; sx += twistStep) {
      ctx.strokeStyle = 'rgba(42, 26, 10, 0.58)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(sx - 1.4, -1.7);
      ctx.lineTo(sx + 1.4, 1.7);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 245, 220, 0.52)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(sx, -1.6);
      ctx.lineTo(sx + 2.4, 1.5);
      ctx.stroke();
    }

    // 3. Teardrop Counterweight Finial at top end
    if (drawFull) {
      ctx.fillStyle = makeBrassGrad(ctx, stemEnd, -5, len, 5);
      ctx.beginPath();
      ctx.moveTo(stemEnd - 1, -1.6);
      ctx.quadraticCurveTo(len - 5, -5.2, len, 0);
      ctx.quadraticCurveTo(len - 5, 5.2, stemEnd - 1, 1.6);
      ctx.closePath();
      ctx.fill();

      // Highlight dot on teardrop
      ctx.fillStyle = 'rgba(255, 249, 232, 0.72)';
      ctx.beginPath();
      ctx.ellipse(len - 4.5, -1.2, 2.8, 1.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // 5. Hawthorne Strainer (perforated plate + coiled brass spring + prongs)
  function drawRackStrainer(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 22, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Resting upright / slightly reclined showing circular faceplate + spring coil
    ctx.rotate(-0.18);

    // Handle extending downward-right
    ctx.fillStyle = makeBrassGrad(ctx, -4, -30, 4, 12);
    ctx.beginPath();
    ctx.roundRect(-4.5, -36, 9, 40, 4);
    ctx.fill();
    // Hanging slot in handle
    ctx.fillStyle = '#18110d';
    ctx.beginPath();
    ctx.ellipse(0, -4, 1.8, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer coiled brass spring ring
    const headY = -56;
    ctx.strokeStyle = '#e7c284';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(0, headY, 21, 0, Math.PI * 2);
    ctx.stroke();

    // Tight coil segments around perimeter
    ctx.strokeStyle = 'rgba(56, 36, 14, 0.75)';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 18.5, headY + Math.sin(a) * 18.5);
      ctx.lineTo(Math.cos(a + 0.08) * 23.2, headY + Math.sin(a + 0.08) * 23.2);
      ctx.stroke();
    }

    // Main circular strainer plate
    ctx.fillStyle = makeBrassGrad(ctx, -20, headY - 16, 20, headY + 16);
    ctx.beginPath();
    ctx.arc(0, headY, 17.5, 0, Math.PI * 2);
    ctx.fill();

    // Stabilizer ears (prongs)
    ctx.fillStyle = '#d4a76a';
    ctx.beginPath();
    ctx.roundRect(-24, headY - 6, 7, 10, 3);
    ctx.roundRect(17, headY - 6, 7, 10, 3);
    ctx.fill();

    // Curved strainer slots
    ctx.strokeStyle = '#201610';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, headY, 10.5, -Math.PI * 0.78, -Math.PI * 0.22);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, headY, 5.5, -Math.PI * 0.75, -Math.PI * 0.25);
    ctx.stroke();

    // Center specular glare
    ctx.fillStyle = 'rgba(255, 246, 224, 0.35)';
    ctx.beginPath();
    ctx.ellipse(-5, headY - 4, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 6. Brass Garnish Tweezers (resting sleekly on bar)
  function drawRackTweezers(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 16, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(0.26);
    const grad = makeBrassGrad(ctx, -8, -80, 8, 0);
    ctx.strokeStyle = grad;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Joined tail loop at bottom, tapered precision arms opening slightly toward top
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-4.5, -86);
    ctx.quadraticCurveTo(-5.5, -36, -2, -2);
    ctx.arc(0, -2, 2, Math.PI, 0, true);
    ctx.quadraticCurveTo(5.5, -36, 4.5, -86);
    ctx.stroke();

    // Fine serrated grip highlight
    ctx.strokeStyle = 'rgba(255, 248, 228, 0.58)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-4.2, -78);
    ctx.lineTo(-4.6, -42);
    ctx.moveTo(4.2, -78);
    ctx.lineTo(4.6, -42);
    ctx.stroke();

    ctx.restore();
  }

  // Draw all 6 bar tools arrayed across the counter wings, dimming inactive ones and hiding picked-up ones!
  function drawBarToolsRack(ctx, W, H, counterY, activeToolId, toolsOnBar) {
    const isNarrow = W < 540;
    const scale = isNarrow ? Math.min(0.68, W / 560) : Math.min(1.0, W / 920);
    const baseY = counterY + (H - counterY) * (isNarrow ? 0.24 : 0.22);

    // Responsive X coordinates leaving spacious center stage for glass & animations
    const positions = isNarrow
      ? [
          { id: 'shaker', x: W * 0.09, y: baseY + 2, draw: drawRackShaker },
          { id: 'jigger', x: W * 0.19, y: baseY + 12, draw: drawRackJigger },
          { id: 'muddler', x: W * 0.28, y: baseY + 5, draw: drawRackMuddler },
          { id: 'spoon', x: W * 0.74, y: baseY + 6, draw: drawRackSpoon },
          { id: 'strainer', x: W * 0.84, y: baseY + 12, draw: drawRackStrainer },
          { id: 'tweezers', x: W * 0.93, y: baseY + 4, draw: drawRackTweezers },
        ]
      : [
          { id: 'shaker', x: W * 0.11, y: baseY + 4, draw: drawRackShaker },
          { id: 'jigger', x: W * 0.205, y: baseY + 16, draw: drawRackJigger },
          { id: 'muddler', x: W * 0.285, y: baseY + 8, draw: drawRackMuddler },
          { id: 'spoon', x: W * 0.72, y: baseY + 8, draw: drawRackSpoon },
          { id: 'strainer', x: W * 0.815, y: baseY + 16, draw: drawRackStrainer },
          { id: 'tweezers', x: W * 0.905, y: baseY + 6, draw: drawRackTweezers },
        ];

    for (const item of positions) {
      const present = toolsOnBar[item.id] !== false;
      const isActive = activeToolId === item.id;

      // Subtle resting mat mark even when picked up
      if (!present) {
        ctx.save();
        ctx.fillStyle = 'rgba(218, 179, 124, 0.055)';
        ctx.beginPath();
        ctx.ellipse(item.x, item.y + 3 * scale, 14 * scale, 3.8 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      ctx.save();
      if (isActive) {
        // Warm overhead brass halo emphasizing the active tool
        const halo = ctx.createRadialGradient(item.x, item.y - 42 * scale, 4, item.x, item.y - 36 * scale, 62 * scale);
        halo.addColorStop(0, 'rgba(244, 200, 128, 0.28)');
        halo.addColorStop(0.55, 'rgba(212, 158, 84, 0.09)');
        halo.addColorStop(1, 'rgba(212, 158, 84, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(item.x, item.y - 36 * scale, 62 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      } else {
        // Dim non-active tools respectfully into the bar shadow
        ctx.globalAlpha = activeToolId ? 0.36 : 0.76;
      }

      item.draw(ctx, item.x, item.y, scale);
      ctx.restore();
    }
  }

  global.MixBarware = {
    makeBrassGrad,
    makeSteelGrad,
    drawBarEnvironment,
    drawBarToolsRack,
    drawBarSpoonGeometry,
  };
})(window);
