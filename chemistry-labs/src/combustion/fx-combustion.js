// The combustion lab's stage: flames, soot and smoke, metal sparks and the tests shown on the bench, drawn with the
// shared LabFX stage (a fixed SVG apparatus with a glowing canvas on top). Dark "fume hood" by default; the room
// light toggle (and printing) gives the daylight version, where pale flames almost vanish as they do in a real lab.
(function () {
  const { svg } = LabKit;
  const { clamp, lerp, reduceMotion, roundRect: roundRectPath } = LabFX;
  const drawCallout = (ctx, x, y, tx, ty, text, light) => LabFX.callout(ctx, { w: 320, h: 350 }, x, y, tx, ty, text, light);

  function flameParams(f) {
    const soot = (f.shares && f.shares.incomplete) || 0;
    if (f.key === 'bunsen') {
      const a = clamp(f.air || 0, 0, 1);
      const yellow = clamp(1 - a * 1.32, 0, 1);
      const blue = clamp(0.18 + a * 0.82, 0, 1);
      return {
        yellow,
        blue,
        innerCone: clamp((a - 0.18) / 0.65, 0, 1),
        pale: false,
        ember: false,
        soot,
        glowRgb: yellow > 0.45 ? '255, 178, 56' : '72, 148, 255',
      };
    }
    if (f.look === 'orange') {
      return { yellow: 1, blue: 0, innerCone: 0, pale: false, ember: true, soot: Math.max(soot, 0.1), glowRgb: '255, 132, 42' };
    }
    if (f.look === 'yellow') {
      return { yellow: 0.94, blue: 0.32, innerCone: 0, pale: false, ember: false, soot, glowRgb: '255, 186, 64' };
    }
    if (f.look === 'pale-blue') {
      return { yellow: 0, blue: 0.62, innerCone: 0.35, pale: true, ember: false, soot: 0, glowRgb: '126, 178, 255' };
    }
    return { yellow: 0, blue: 1, innerCone: 0.92, pale: false, ember: false, soot: 0, glowRgb: '68, 148, 255' };
  }

  function flameSpots(f) {
    if (f.key === 'bunsen') {
      const a = clamp(f.air || 0, 0, 1);
      return [[160, 198, lerp(34, 28, a), lerp(146, 94, a)]];
    }
    if (f.key === 'cooktop') return [-58, -35, -12, 12, 35, 58].map(dx => [160 + dx, 267 - Math.abs(dx) * 0.06, 12, 27]);
    if (f.key === 'camping') return [-40, -20, 0, 20, 40].map(dx => [160 + dx, 214, 14, 34]);
    if (f.key === 'spirit') return [[160, 228, 19, 54]];
    if (f.key === 'jet') return [[160, 210, 24, 92]];
    if (f.key === 'candle') return [[160, 184, 22, 72]];
    return [[128, 266, 44, 114], [164, 264, 52, 144], [202, 268, 42, 108]];
  }

  function benchAndApparatusSvg(f, daylight, w, h) {
    const line = daylight ? '#495668' : '#2c3749';
    const benchTop = daylight ? '#c6d1de' : '#202938';
    const benchEdge = daylight ? '#aebbc9' : '#161d28';
    const tileStroke = daylight ? 'rgba(70,85,110,0.16)' : 'rgba(180,205,240,0.07)';
    const metal = '#9aa5b4', metalDark = '#4a5565', metalHi = '#cfd8e3';
    const items = [
      svg('g', { 'aria-hidden': 'true' },
        // Fume-hood back tile grid lines
        ...[60, 120, 180, 240].map(y => svg('line', { x1: 0, x2: w, y1: y, y2: y, stroke: tileStroke, 'stroke-width': 1 })),
        ...[80, 160, 240].map(x => svg('line', { x1: x, x2: x, y1: 0, y2: h - 38, stroke: tileStroke, 'stroke-width': 1 })),
        // Benchtop
        svg('rect', { x: 0, y: h - 38, width: w, height: 38, fill: benchTop }),
        svg('line', { x1: 0, x2: w, y1: h - 38, y2: h - 38, stroke: line, 'stroke-width': 1.5 }),
        svg('rect', { x: 0, y: h - 10, width: w, height: 10, fill: benchEdge })),
    ];

    switch (f.key) {
      case 'bunsen': {
        const open = 3 + 17 * (f.air || 0);
        items.push(
          svg('path', { d: 'M106,334 L214,334 L206,320 L114,320 Z', fill: metal, stroke: metalDark }),
          svg('rect', { x: 210, y: 322, width: 78, height: 7, rx: 3, fill: '#e69f00', stroke: '#9b6700' }),
          svg('rect', { x: 147, y: 198, width: 26, height: 123, fill: metal, stroke: metalDark }),
          svg('rect', { x: 151, y: 199, width: 6, height: 121, fill: metalHi, opacity: 0.55 }),
          svg('rect', { x: 143, y: 277, width: 34, height: 22, rx: 2, fill: '#8893a2', stroke: metalDark }),
          svg('rect', { id: 'bunsen-air-slot', x: 160 - open / 2, y: 282, width: open, height: 12, rx: 5, fill: '#121720', stroke: '#3a4454' }),
          svg('rect', { x: 145, y: 195, width: 30, height: 5, rx: 1, fill: '#6c7787', stroke: metalDark })
        );
        break;
      }
      case 'cooktop':
        items.push(
          svg('rect', { x: 26, y: 282, width: 268, height: 24, rx: 5, fill: '#222833', stroke: '#10141c' }),
          svg('rect', { x: 38, y: 285, width: 244, height: 4, rx: 2, fill: '#394354' }),
          svg('ellipse', { cx: 160, cy: 272, rx: 74, ry: 13, fill: '#57606e', stroke: '#202630' }),
          svg('ellipse', { cx: 160, cy: 269, rx: 46, ry: 7, fill: '#373e48' })
        );
        break;
      case 'camping':
        items.push(
          svg('rect', { x: 118, y: 242, width: 84, height: 92, rx: 14, fill: '#c63b2d', stroke: '#701e16' }),
          svg('rect', { x: 126, y: 252, width: 14, height: 72, rx: 6, fill: '#df5b4d', opacity: 0.45 }),
          svg('rect', { x: 150, y: 224, width: 20, height: 20, fill: '#b89442', stroke: '#6c5218' }),
          svg('ellipse', { cx: 160, cy: 216, rx: 54, ry: 9, fill: '#7e8896', stroke: metalDark }),
          svg('path', { d: 'M116,216 L108,204 M204,216 L212,204', stroke: '#9aa5b4', 'stroke-width': 3, 'stroke-linecap': 'round' })
        );
        break;
      case 'spirit':
        items.push(
          svg('path', { d: 'M118,332 L118,264 Q118,248 140,246 L180,246 Q202,248 202,264 L202,332 Z', fill: 'rgba(216,236,252,0.28)', stroke: '#8eaac4', 'stroke-width': 1.5 }),
          svg('path', { d: 'M121,330 L121,284 L199,284 L199,330 Z', fill: 'rgba(130, 194, 244, 0.42)' }),
          svg('ellipse', { cx: 160, cy: 284, rx: 39, ry: 4, fill: 'rgba(175, 222, 255, 0.5)' }),
          svg('rect', { x: 149, y: 235, width: 22, height: 13, rx: 2, fill: metal, stroke: metalDark }),
          svg('line', { x1: 160, y1: 235, x2: 160, y2: 226, stroke: '#d8ceb2', 'stroke-width': 3.5, 'stroke-linecap': 'round' })
        );
        break;
      case 'jet':
        items.push(
          svg('path', { d: 'M116,334 L204,334 L196,320 L124,320 Z', fill: metal, stroke: metalDark }),
          svg('rect', { x: 200, y: 322, width: 84, height: 6, rx: 3, fill: '#e69f00', stroke: '#9b6700' }),
          svg('rect', { x: 151, y: 210, width: 18, height: 112, fill: metal, stroke: metalDark }),
          svg('rect', { x: 149, y: 207, width: 22, height: 6, rx: 1, fill: '#c8a24b', stroke: '#6c5218' })
        );
        break;
      case 'candle':
        items.push(
          svg('rect', { x: 132, y: 326, width: 56, height: 8, rx: 3, fill: '#8893a2', stroke: metalDark }),
          svg('rect', { x: 139, y: 194, width: 42, height: 134, rx: 4, fill: '#f3ebd0', stroke: '#b9aa79' }),
          svg('ellipse', { cx: 160, cy: 195, rx: 21, ry: 4.5, fill: '#fff8e2', stroke: '#cabd8e' }),
          svg('path', { d: 'M160,195 Q162,188 160,182', stroke: '#2c241b', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' })
        );
        break;
      default:
        items.push(
          svg('ellipse', { cx: 160, cy: 326, rx: 94, ry: 11, fill: '#352e2a', opacity: 0.8 }),
          svg('rect', { x: 68, y: 292, width: 184, height: 24, rx: 11, fill: '#6c3f1d', stroke: '#321c0c', transform: 'rotate(-11 160 304)' }),
          svg('rect', { x: 68, y: 292, width: 184, height: 24, rx: 11, fill: '#7f4c24', stroke: '#321c0c', transform: 'rotate(11 160 304)' }),
          svg('rect', { x: 100, y: 300, width: 120, height: 18, rx: 9, fill: '#552f14', stroke: '#2a1608' }),
          svg('ellipse', { cx: 160, cy: 315, rx: 72, ry: 9, fill: '#ff521b', opacity: 0.5 })
        );
        break;
    }
    return svg('svg', { viewBox: `0 0 ${w} ${h}`, class: 'stage-svg', 'aria-hidden': 'true' }, ...items);
  }

  function traceFlamePath(ctx, cx, baseY, w, h, t, seed, tipOnly) {
    const sway = Math.sin(t * 5.8 + seed) * w * 0.16 + Math.sin(t * 12.7 + seed * 2.1) * w * 0.05;
    const hh = h * (1 + Math.sin(t * 8.4 + seed * 3.2) * 0.055);
    const tipX = cx + sway;
    const tipY = baseY - hh;
    const y0 = tipOnly ? baseY - hh * 0.58 : baseY;
    const half = tipOnly ? w * 0.27 : w * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - half, y0);
    ctx.bezierCurveTo(cx - half * 1.05, y0 - hh * 0.34, tipX - w * 0.14, tipY + hh * 0.22, tipX, tipY);
    ctx.bezierCurveTo(tipX + w * 0.14, tipY + hh * 0.22, cx + half * 1.05, y0 - hh * 0.34, cx + half, y0);
    ctx.closePath();
  }

  function drawFlameSpot(ctx, spot, params, t, seed, daylight) {
    const [cx, baseY, w, h] = spot;
    const visScale = daylight && params.pale ? 0.24 : daylight ? 0.78 : 1;
    ctx.save();
    ctx.globalCompositeOperation = daylight ? 'source-over' : 'lighter';

    // 1. Soft atmospheric glow
    const glowR = Math.max(w, h) * (params.pale ? 0.75 : 1.05);
    const glow = ctx.createRadialGradient(cx, baseY - h * 0.45, 2, cx, baseY - h * 0.45, glowR);
    glow.addColorStop(0, `rgba(${params.glowRgb}, ${(params.pale ? 0.22 : 0.34) * visScale})`);
    glow.addColorStop(0.55, `rgba(${params.glowRgb}, ${(params.pale ? 0.06 : 0.12) * visScale})`);
    glow.addColorStop(1, `rgba(${params.glowRgb}, 0)`);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, baseY - h * 0.45, glowR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Outer blue / violet mantle
    if (params.blue > 0.02) {
      const blueH = h * (params.yellow > 0.65 ? 0.24 : 1);
      const blueW = w * (params.yellow > 0.65 ? 0.72 : 1);
      const gBlue = ctx.createLinearGradient(cx, baseY, cx, baseY - blueH);
      const alpha = (params.pale ? 0.38 : 0.72) * params.blue * visScale;
      gBlue.addColorStop(0, `rgba(45, 115, 255, ${alpha})`);
      gBlue.addColorStop(0.55, `rgba(92, 165, 255, ${alpha * 0.85})`);
      gBlue.addColorStop(1, `rgba(165, 200, 255, ${alpha * 0.15})`);
      ctx.fillStyle = gBlue;
      traceFlamePath(ctx, cx, baseY, blueW, blueH, t, seed + 0.5, false);
      ctx.fill();
    }

    // 3. Premixed bright cyan inner cone
    if (params.innerCone > 0.05) {
      const cH = h * (0.44 + params.innerCone * 0.06);
      const cW = w * 0.52;
      const tipX = cx + Math.sin(t * 9 + seed) * 0.8;
      const gCone = ctx.createLinearGradient(cx, baseY, cx, baseY - cH);
      const alpha = (params.pale ? 0.42 : 0.92) * params.innerCone * visScale;
      gCone.addColorStop(0, `rgba(34, 110, 255, ${alpha * 0.85})`);
      gCone.addColorStop(0.75, `rgba(110, 224, 255, ${alpha})`);
      gCone.addColorStop(1, `rgba(210, 250, 255, ${alpha})`);
      ctx.fillStyle = gCone;
      ctx.beginPath();
      ctx.moveTo(cx - cW / 2, baseY);
      ctx.quadraticCurveTo(cx - cW * 0.2, baseY - cH * 0.65, tipX, baseY - cH);
      ctx.quadraticCurveTo(cx + cW * 0.2, baseY - cH * 0.65, cx + cW / 2, baseY);
      ctx.closePath();
      ctx.fill();
    }

    // 4. Luminous incandescent yellow / orange soot zone
    if (params.yellow > 0.02) {
      const tipOnly = params.yellow < 0.65;
      const yH = h * (0.65 + params.yellow * 0.35);
      const yW = w * (0.6 + params.yellow * 0.4);
      const gYel = ctx.createLinearGradient(cx, baseY, cx, baseY - yH);
      const yAlpha = Math.min(1, params.yellow * 1.15) * (daylight ? 0.95 : 1);
      gYel.addColorStop(0, `rgba(255, 115, 22, ${yAlpha * 0.72})`);
      gYel.addColorStop(0.38, `rgba(255, 188, 42, ${yAlpha * 0.92})`);
      gYel.addColorStop(0.78, `rgba(255, 236, 138, ${yAlpha})`);
      gYel.addColorStop(1, `rgba(255, 150, 28, ${yAlpha * 0.55})`);
      ctx.fillStyle = gYel;
      traceFlamePath(ctx, cx, baseY, yW, yH, t, seed, tipOnly);
      ctx.fill();

      // Hot luminous core
      if (params.yellow > 0.4) {
        const gCore = ctx.createLinearGradient(cx, baseY - yH * 0.15, cx, baseY - yH * 0.75);
        gCore.addColorStop(0, `rgba(255, 250, 220, ${0.75 * params.yellow})`);
        gCore.addColorStop(1, 'rgba(255, 210, 90, 0)');
        ctx.fillStyle = gCore;
        traceFlamePath(ctx, cx, baseY - yH * 0.12, yW * 0.45, yH * 0.62, t, seed + 1.3, false);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawTestOverlay(ctx, f, opts, t, daylight) {
    const test = opts.activeTest;
    if (!test) return;
    const spots = flameSpots(f);
    const main = spots[Math.floor(spots.length / 2)];
    const [cx, baseY, , h] = main;
    const soot = (f.shares && f.shares.incomplete) || 0;
    ctx.save();

    if (test === 'tile') {
      const ty = Math.max(46, baseY - h * 0.78);
      // Tongs + angled white porcelain tile
      ctx.strokeStyle = '#6d7888';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx + 38, ty - 14);
      ctx.lineTo(314, ty - 34);
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, ty);
      ctx.rotate(-0.14);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#8b97a8';
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, -42, -9, 84, 16, 2);
      ctx.fill();
      ctx.stroke();
      // Soot smudge on underside
      if (soot > 0) {
        const sAlpha = clamp(0.25 + soot * 9.5, 0.25, 0.96);
        const sGrad = ctx.createRadialGradient(0, 6, 2, 0, 6, 28);
        sGrad.addColorStop(0, `rgba(12, 12, 14, ${sAlpha})`);
        sGrad.addColorStop(0.55, `rgba(28, 28, 32, ${sAlpha * 0.75})`);
        sGrad.addColorStop(1, 'rgba(30, 30, 34, 0)');
        ctx.fillStyle = sGrad;
        ctx.fillRect(-36, -3, 72, 11);
      } else {
        // Faint moisture sheen
        ctx.fillStyle = 'rgba(180, 220, 255, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 5, 16, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      drawCallout(ctx, cx, ty - 10, 74, 24, soot > 0 ? 'Soot on cold tile' : 'Clean tile (no soot)', daylight);
    } else if (test === 'beaker') {
      const by = Math.max(24, baseY - h - 72);
      // Inverted cold glass beaker
      ctx.fillStyle = 'rgba(205, 232, 255, 0.16)';
      ctx.strokeStyle = daylight ? '#3b5270' : '#9ac4eb';
      ctx.lineWidth = 1.8;
      roundRectPath(ctx, cx - 34, by, 68, 66, [8, 8, 2, 2]);
      ctx.fill();
      ctx.stroke();
      // Rim
      ctx.beginPath();
      ctx.moveTo(cx - 38, by + 66);
      ctx.lineTo(cx + 38, by + 66);
      ctx.stroke();
      // Water condensation droplets
      ctx.fillStyle = 'rgba(215, 242, 255, 0.72)';
      for (let i = 0; i < 14; i++) {
        const dx = cx - 24 + ((i * 19) % 48);
        const dy = by + 12 + ((i * 23) % 42);
        ctx.beginPath();
        ctx.arc(dx, dy, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      // Cobalt chloride strip turning blue -> pink
      ctx.fillStyle = '#3d7be6';
      ctx.fillRect(cx + 16, by + 14, 7, 16);
      ctx.fillStyle = '#f28bb8';
      ctx.fillRect(cx + 16, by + 30, 7, 18);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(cx + 16, by + 14, 7, 34);
      drawCallout(ctx, cx + 20, by + 38, 72, 24, 'Water droplets (pink CoCl₂)', daylight);
    } else if (test === 'limewater') {
      // Delivery tube + limewater test tube on the right
      const tx = 264, ty = 136;
      const milky = opts.hasCarbon !== false;
      ctx.strokeStyle = daylight ? '#566b85' : '#9cc0e2';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + 10, Math.max(40, baseY - h - 18));
      ctx.quadraticCurveTo(tx, 34, tx, ty + 48);
      ctx.stroke();
      if (f.key === 'wood') {
        ctx.strokeStyle = 'rgba(135, 86, 40, 0.65)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx + 30, Math.max(40, baseY - h - 22));
        ctx.quadraticCurveTo(cx + 80, 42, tx - 8, 60);
        ctx.stroke();
      }
      // Test tube
      ctx.fillStyle = 'rgba(215, 236, 255, 0.14)';
      ctx.strokeStyle = daylight ? '#3b5270' : '#9ac4eb';
      ctx.lineWidth = 1.6;
      roundRectPath(ctx, tx - 18, ty - 28, 36, 102, [2, 2, 18, 18]);
      ctx.fill();
      ctx.stroke();
      // Liquid
      ctx.fillStyle = milky ? 'rgba(244, 248, 252, 0.84)' : 'rgba(182, 224, 255, 0.35)';
      roundRectPath(ctx, tx - 16, ty + 8, 32, 64, [0, 0, 16, 16]);
      ctx.fill();
      // Rising bubbles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 4; i++) {
        const bLife = (t * 0.9 + i * 0.25) % 1;
        ctx.beginPath();
        ctx.arc(tx + Math.sin(t * 4 + i) * 3, ty + 52 - bLife * 40, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      drawCallout(ctx, tx - 14, ty + 36, 118, 28, milky ? 'Limewater turns milky (CO₂)' : 'Limewater stays clear (no CO₂)', daylight);
    } else if (test === 'co') {
      const ppm = opts.coPpm || 0;
      const badgeColor = ppm >= 35 ? '#e04f3d' : ppm >= 10 ? '#e69f00' : '#2fb373';
      ctx.fillStyle = 'rgba(13, 18, 28, 0.92)';
      ctx.strokeStyle = badgeColor;
      ctx.lineWidth = 2;
      roundRectPath(ctx, 194, 14, 114, 52, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b8c7dc';
      ctx.font = '600 9.5px system-ui, sans-serif';
      ctx.fillText('CO METER (30 cm)', 204, 29);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 15px ui-monospace, Consolas, monospace';
      ctx.fillText(`${ppm} ppm`, 204, 48);
      ctx.fillStyle = '#253145';
      ctx.fillRect(204, 55, 94, 5);
      ctx.fillStyle = badgeColor;
      ctx.fillRect(204, 55, clamp((ppm / 95) * 94, 4, 94), 5);
    } else if (test === 'heat') {
      const bx = cx - 42, by = Math.max(24, baseY - h - 78);
      ctx.fillStyle = 'rgba(205, 232, 255, 0.16)';
      ctx.strokeStyle = daylight ? '#3b5270' : '#9ac4eb';
      ctx.lineWidth = 1.6;
      roundRectPath(ctx, bx, by, 84, 62, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(120, 198, 255, 0.45)';
      ctx.fillRect(bx + 2, by + 18, 80, 42);
      // Thermometer
      ctx.fillStyle = '#edf4fc';
      ctx.fillRect(cx + 12, by - 10, 6, 56);
      ctx.fillStyle = '#e04f3d';
      ctx.fillRect(cx + 13.5, by + 10, 3, 36);
      ctx.beginPath();
      ctx.arc(cx + 15, by + 48, 4.5, 0, Math.PI * 2);
      ctx.fill();
      drawCallout(ctx, cx + 15, by + 12, 92, 24, `500 g water (+${opts.deltaT || ''} °C)`, daylight);
    }
    ctx.restore();
  }

  // Smoke colour: soot smoke is dark grey and wood smoke paler, but on the dark fume hood both are drawn lighter
  // than the background (as smoke looks when lit from the front), so students can see it.
  function smokeShade(f, light) {
    if (f.key === 'wood') return light ? '105, 110, 118' : '178, 184, 194';
    return light ? '30, 30, 36' : '128, 132, 142';
  }

  function createFlameStage(initialOpts) {
    let opts = { ...initialOpts };
    const W = 320, H = 360;
    const pool = LabFX.particles(140);
    const particles = pool.list;
    let seededFor = null;

    function spawnParticles(f, params, dt) {
      if (params.soot <= 0.005 && !params.ember) return;
      const spots = flameSpots(f);
      const count = LabFX.spawnCount(params.ember ? 28 : 8 + params.soot * 240, dt);
      for (let i = 0; i < count; i++) {
        const [cx, baseY, w, h] = spots[Math.floor(Math.random() * spots.length)];
        const isEmber = params.ember && Math.random() < 0.25;
        pool.add({
          kind: isEmber ? 'ember' : 'smoke',
          x: cx + (Math.random() - 0.5) * w * 0.45,
          y: isEmber ? baseY - Math.random() * h * 0.4 : baseY - h * (0.78 + Math.random() * 0.2),
          vx: (Math.random() - 0.5) * (isEmber ? 28 : 12),
          vy: -(isEmber ? 55 + Math.random() * 60 : 32 + Math.random() * 34),
          maxLife: isEmber ? 0.9 + Math.random() * 0.8 : 1.5 + Math.random() * 1.4,
          r: isEmber ? 1.5 + Math.random() * 1.5 : (f.key === 'wood' ? 8 : 5) + Math.random() * 6,
          grow: isEmber ? 0 : 7,
          dark: f.key === 'wood' ? 0.55 : clamp(0.4 + params.soot * 5, 0.4, 0.85),
        });
      }
    }

    // A still frame (reduced motion, paused, printed): a frozen plume.
    function seedStill(f, params) {
      pool.clear();
      if (params.soot <= 0.005 && !params.ember) return;
      const spots = flameSpots(f);
      const count = f.key === 'wood' ? 22 : Math.round(6 + params.soot * 120);
      for (let i = 0; i < count; i++) {
        const [cx, baseY, , h] = spots[i % spots.length];
        const frac = (i + 0.5) / count;
        particles.push({
          kind: params.ember && i % 4 === 0 ? 'ember' : 'smoke',
          x: cx + Math.sin(i * 2.1) * (8 + frac * 14),
          y: baseY - h * 0.88 - frac * (baseY - h * 0.88 - 18),
          life: frac, maxLife: 1,
          r: (f.key === 'wood' ? 8 : 5) + frac * (f.key === 'wood' ? 16 : 10),
          dark: f.key === 'wood' ? 0.55 : clamp(0.55 + params.soot * 6, 0.55, 0.95),
        });
      }
    }

    function paint(ctx, { t, dt, still, light }) {
      const f = opts.flame;
      const params = flameParams(f);
      if (still) { seedStill(f, params); seededFor = f; }
      else {
        if (seededFor) { pool.clear(); seededFor = null; }
        spawnParticles(f, params, dt);
        pool.step(dt, p => Math.sin(t * 2.5 + p.y * 0.04) * 9);
      }

      // Light from the flame on the bench
      const spots = flameSpots(f);
      const main = spots[Math.floor(spots.length / 2)];
      const benchGlow = ctx.createRadialGradient(main[0], H - 38, 4, main[0], H - 38, 120);
      const bAlpha = (light ? 0.07 : 0.24) * (params.pale ? 0.4 : 1);
      benchGlow.addColorStop(0, `rgba(${params.glowRgb}, ${bAlpha})`);
      benchGlow.addColorStop(1, `rgba(${params.glowRgb}, 0)`);
      ctx.fillStyle = benchGlow;
      ctx.fillRect(0, H - 150, W, 150);

      // Smoke, soot and embers above the flame
      const shade = smokeShade(f, light);
      particles.forEach(p => {
        const u = p.life / p.maxLife;
        if (p.kind === 'ember') {
          ctx.save();
          ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
          ctx.fillStyle = `rgba(255, 165, 45, ${(1 - u) * 0.9})`;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
          const alpha = (1 - u) * p.dark * 0.6;
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
          g.addColorStop(0, `rgba(${shade}, ${alpha})`);
          g.addColorStop(0.6, `rgba(${shade}, ${alpha * 0.6})`);
          g.addColorStop(1, `rgba(${shade}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      });

      spots.forEach((spot, i) => drawFlameSpot(ctx, spot, params, t, i * 1.9, light));
      drawTestOverlay(ctx, f, opts, t, light);

      if (opts.labels) {
        if (params.innerCone > 0.35) drawCallout(ctx, main[0], main[1] - main[3] * 0.46, 232, main[1] - main[3] * 0.46, 'Inner cone (hottest)', light);
        if (params.yellow > 0.35) drawCallout(ctx, main[0], main[1] - main[3] * 0.72, 74, main[1] - main[3] * 0.72, 'Glowing soot (C)', light);
        if (params.soot >= 0.03) drawCallout(ctx, main[0] + 6, Math.max(36, main[1] - main[3] - 26), 240, 88, 'Soot & smoke plume', light);
        if (f.key === 'bunsen') drawCallout(ctx, 160, 288, 72, 288, `Air hole: ${CombustionModel.airWords(f.air)}`, light);
        if (params.pale) drawCallout(ctx, main[0], main[1] - main[3] * 0.55, 240, main[1] - 42, 'Pale flame (low visibility)', light);
      }
    }

    const stage = LabFX.stage({
      w: W, h: H, className: 'flame-stage', label: opts.label || '', light: Boolean(opts.daylight),
      scene: light => benchAndApparatusSvg(opts.flame, light, W, H),
      paint,
      moving: () => !opts.paused,
    });

    // Live changes while the air-hole slider is dragged: move the collar and morph the flame without a rebuild.
    stage.update = nextOpts => {
      const prev = opts;
      opts = { ...opts, ...nextOpts };
      if (prev.flame.key !== opts.flame.key) { pool.clear(); stage.rescene(); }
      else if (opts.flame.key === 'bunsen') {
        const slot = stage.scene.querySelector('#bunsen-air-slot');
        const open = 3 + 17 * (opts.flame.air || 0);
        if (slot) { slot.setAttribute('x', 160 - open / 2); slot.setAttribute('width', open); }
      }
      stage.set({ label: opts.label || '', light: Boolean(opts.daylight) });
    };
    return stage;
  }

  function metalScene(light) {
    const W = 320, H = 300;
    const benchTop = light ? '#c6d1de' : '#202938', benchEdge = light ? '#aebbc9' : '#161d28';
    const tile = light ? 'rgba(70, 85, 110, 0.16)' : 'rgba(180, 205, 240, 0.07)', line = light ? '#495668' : '#2c3749';
    const tongs = light ? '#5d6878' : '#7b8798';
    return svg('svg', { viewBox: `0 0 ${W} ${H}` },
      ...[60, 120, 180, 240].map(y => svg('line', { x1: 0, x2: W, y1: y, y2: y, stroke: tile, 'stroke-width': 1 })),
      ...[80, 160, 240].map(x => svg('line', { x1: x, x2: x, y1: 0, y2: H - 34, stroke: tile, 'stroke-width': 1 })),
      svg('rect', { x: 0, y: H - 34, width: W, height: 34, fill: benchTop }),
      svg('line', { x1: 0, x2: W, y1: H - 34, y2: H - 34, stroke: line, 'stroke-width': 1.5 }),
      svg('rect', { x: 0, y: H - 9, width: W, height: 9, fill: benchEdge }),
      // Bunsen burner
      svg('path', { d: 'M56,280 L150,280 L142,268 L64,268 Z', fill: '#9aa5b4', stroke: '#4a5565' }),
      svg('rect', { x: 92, y: 170, width: 22, height: 99, fill: '#9aa5b4', stroke: '#4a5565' }),
      svg('rect', { x: 95, y: 171, width: 5, height: 97, fill: '#cfd8e3', opacity: 0.55 }),
      svg('rect', { x: 89, y: 238, width: 28, height: 18, rx: 2, fill: '#8893a2', stroke: '#4a5565' }),
      svg('rect', { x: 95, y: 242, width: 16, height: 10, rx: 4, fill: '#121720' }),
      // Tongs
      svg('line', { x1: 112, y1: 120, x2: 292, y2: 58, stroke: tongs, 'stroke-width': 4, 'stroke-linecap': 'round' }),
      svg('line', { x1: 112, y1: 127, x2: 292, y2: 71, stroke: tongs, 'stroke-width': 4, 'stroke-linecap': 'round' }),
      svg('circle', { cx: 215, cy: 90, r: 4.5, fill: '#5d6878', stroke: '#2a3340' }));
  }

  function createMetalStage(initialOpts) {
    const opts = { ...initialOpts };
    const pool = LabFX.particles(180);
    const particles = pool.list;

    function spawnMetalParticles(m, key, dt) {
      const count = LabFX.spawnCount(key === 'iron' ? 75 : key === 'aluminium' ? 65 : key === 'magnesium' ? 35 : key === 'zinc' ? 40 : 28, dt);
      for (let i = 0; i < count; i++) {
        if (key === 'iron') {
          const ang = Math.random() * Math.PI * 2, spd = 65 + Math.random() * 140;
          pool.add({ kind: 'spark', x: 103 + (Math.random() - 0.5) * 14, y: 123 + (Math.random() - 0.5) * 10,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 25, maxLife: 0.45 + Math.random() * 0.5, r: 1.8, color: '#ffae38', g: 210 });
        } else if (key === 'aluminium' || key === 'zinc') {
          const ang = Math.random() * Math.PI * 2, spd = 40 + Math.random() * 100;
          pool.add({ kind: 'spark', x: 103 + (Math.random() - 0.5) * 14, y: 120 + (Math.random() - 0.5) * 12,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 45, maxLife: 0.35 + Math.random() * 0.45,
            r: 2, color: key === 'aluminium' ? '#fffbe6' : '#8ef7d4', g: 130 });
          if (Math.random() < 0.3) {
            pool.add({ kind: 'ash', x: 103 + (Math.random() - 0.5) * 10, y: 112, vx: (Math.random() - 0.5) * 14, vy: -35 - Math.random() * 25,
              maxLife: 1.2, r: 5 + Math.random() * 6, grow: 8, color: key === 'zinc' ? '238, 236, 198' : '240, 244, 248' });
          }
        } else if (key === 'magnesium') {
          pool.add({ kind: 'ash', x: 103 + (Math.random() - 0.5) * 12, y: 112, vx: (Math.random() - 0.5) * 18, vy: -42 - Math.random() * 28,
            maxLife: 1.35, r: 6 + Math.random() * 8, grow: 8, color: '245, 248, 255' });
        } else if ((key === 'sodium' || key === 'calcium') && m.flameHex) {
          pool.add({ kind: 'spark', x: 103 + (Math.random() - 0.5) * 8, y: 118, vx: (Math.random() - 0.5) * 45, vy: -40 - Math.random() * 55,
            maxLife: 0.35 + Math.random() * 0.25, r: 1.8, color: m.flameHex, g: 80 });
        }
      }
    }

    function paint(ctx, { t, dt, still, light }) {
      const m = opts.metal, key = opts.metalKey, burning = opts.phase === 'burning', done = opts.phase === 'done';
      if (!burning) pool.clear();
      else if (still) {
        pool.clear();
        spawnMetalParticles(m, key, 0.25);
        particles.forEach(p => { p.x += p.vx * 0.14; p.y += p.vy * 0.14; p.life = 0.25 * p.maxLife; });
      } else {
        spawnMetalParticles(m, key, dt);
        pool.step(dt);
      }

      drawFlameSpot(ctx, [103, 170, 24, 78], { yellow: 0, blue: 1, innerCone: 0.9, pale: false, ember: false, soot: 0, glowRgb: '68, 148, 255' }, t, 0.2, light);

      // The sample
      ctx.save();
      if (key === 'iron') {
        ctx.strokeStyle = burning ? '#ff8b2b' : done ? '#35383e' : '#9ca5b2';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 12; i++) {
          const dy = (i - 5.5) * 2;
          ctx.beginPath();
          ctx.moveTo(92, 123 + dy);
          ctx.quadraticCurveTo(103, 114 + ((i * 7) % 18), 115, 123 - dy * 0.7);
          ctx.stroke();
        }
      } else if (key === 'aluminium' || key === 'zinc') {
        if (burning) {
          ctx.fillStyle = key === 'aluminium' ? '#d8e0ea' : '#b7c4cf';
          for (let i = 0; i < 14; i++) {
            const fall = (t * 1.8 + i * 0.17) % 1;
            ctx.beginPath(); ctx.arc(98 + ((i * 11) % 12), 70 + fall * 58, 1.6, 0, Math.PI * 2); ctx.fill();
          }
        } else {
          ctx.fillStyle = done ? m.productHex : '#b4bcc7';
          ctx.beginPath(); ctx.ellipse(103, 123, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.fillStyle = burning ? (m.flameHex ? '#ffffff' : '#ff4d1c') : done ? m.productHex : '#b6bec9';
        ctx.strokeStyle = '#556070'; ctx.lineWidth = 1.2;
        roundRectPath(ctx, 92, 118, 22, 11, 2); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // Light given out while it burns
      if (burning) {
        ctx.save();
        ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
        if (m.flameHex) {
          const r = key === 'magnesium' ? 88 : 52;
          const g = ctx.createRadialGradient(103, 123, 2, 103, 123, r);
          g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, m.flameHex); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(103, 123, r, 0, Math.PI * 2); ctx.fill();
          if (key === 'magnesium') {
            ctx.strokeStyle = light ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 2;
            [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4].forEach((ang, idx) => {
              const len = idx < 2 ? 78 : 48;
              ctx.beginPath();
              ctx.moveTo(103 - Math.cos(ang) * len, 123 - Math.sin(ang) * len);
              ctx.lineTo(103 + Math.cos(ang) * len, 123 + Math.sin(ang) * len);
              ctx.stroke();
            });
          } else if (key === 'sodium' || key === 'calcium' || key === 'zinc') {
            const rgb = key === 'sodium' ? '255, 176, 32' : key === 'calcium' ? '226, 87, 43' : '110, 240, 195';
            const fg = ctx.createLinearGradient(103, 130, 103, 55);
            fg.addColorStop(0, `rgba(${rgb}, 0.95)`); fg.addColorStop(0.65, `rgba(${rgb}, 0.75)`); fg.addColorStop(1, `rgba(${rgb}, 0)`);
            ctx.fillStyle = fg;
            traceFlamePath(ctx, 103, 130, 34, 72, t, 1.1, false);
            ctx.fill();
          }
        } else {
          LabFX.glow(ctx, 103, 123, 30, '255, 70, 20', 0.85, false);   // copper: glows red-hot, no flame
        }
        ctx.restore();
      }

      // Sparks and oxide smoke
      particles.forEach(p => {
        const u = p.life / p.maxLife;
        if (p.kind === 'spark') {
          ctx.save();
          ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
          ctx.strokeStyle = p.color; ctx.globalAlpha = 1 - u; ctx.lineWidth = p.r;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke();
          ctx.restore();
        } else {
          const colour = light ? '150, 156, 166' : p.color;   // white oxide smoke would vanish on a light background
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
          g.addColorStop(0, `rgba(${colour}, ${(1 - u) * 0.45})`); g.addColorStop(1, `rgba(${colour}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      });

      if (opts.labels) {
        drawCallout(ctx, 103, 123, 224, 148, done ? `${m.oxide} product` : `${m.name} sample`, light);
        drawCallout(ctx, 103, 152, 224, 210, 'Blue Bunsen flame', light);
        drawCallout(ctx, 215, 90, 224, 34, 'Crucible tongs', light);
      }
    }

    // The Bunsen flame always flickers; it stops only for reduced motion and printing.
    return LabFX.stage({
      w: 320, h: 300, className: 'flame-stage metals-stage', label: opts.label || '', light: Boolean(opts.daylight),
      scene: metalScene, paint,
    });
  }

  globalThis.CombustionFX = { createFlameStage, createMetalStage, reduceMotion };
})();
