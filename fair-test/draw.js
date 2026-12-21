// Fair Test Lab pictures: a ball-drop bench (walkthrough), a pendulum and a beaker of dissolving sugar.
// One canvas, logical size 800 x 480, dark "lab stage" look.
(function (root) {
  'use strict';
  const W = 800, H = 480;

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function bg(ctx) {
    const g = ctx.createRadialGradient(W / 2, H * 0.45, 40, W / 2, H * 0.45, 520);
    g.addColorStop(0, '#1d2a3a'); g.addColorStop(1, '#0a1019');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function bench(ctx, y) {
    const g = ctx.createLinearGradient(0, y, 0, H);
    g.addColorStop(0, '#3a3f4a'); g.addColorStop(1, '#1c2029');
    ctx.fillStyle = g; ctx.fillRect(0, y, W, H - y);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, y, W, 2);
  }
  function label(ctx, txt, x, y, opts) {
    opts = opts || {};
    ctx.save(); ctx.font = `${opts.bold === false ? '' : '600 '}${opts.size || 13}px system-ui, sans-serif`;
    ctx.textAlign = opts.align || 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(txt).width + 14, h = (opts.size || 13) + 10;
    const x0 = opts.align === 'left' ? x : opts.align === 'right' ? x - w : x - w / 2;
    ctx.fillStyle = opts.bg || 'rgba(8,12,22,.82)'; rr(ctx, x0, y - h / 2, w, h, 7); ctx.fill();
    if (opts.border) { ctx.strokeStyle = opts.border; ctx.lineWidth = 1.5; ctx.stroke(); }
    ctx.fillStyle = opts.col || '#e8eefc';
    ctx.fillText(txt, opts.align === 'left' ? x + 7 : opts.align === 'right' ? x - 7 : x, y + 0.5);
    ctx.restore();
  }
  // seven-segment style timer readout
  function timer(ctx, x, y, text, sub) {
    ctx.save();
    rr(ctx, x, y, 150, 58, 10); ctx.fillStyle = '#0d1410'; ctx.fill(); ctx.strokeStyle = '#3c4a40'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = '700 30px "DSEG7 Classic", ui-monospace, Menlo, Consolas, monospace'; ctx.fillStyle = '#7dff9a';
    ctx.shadowColor = 'rgba(125,255,154,.6)'; ctx.shadowBlur = 8; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 138, y + 27); ctx.shadowBlur = 0;
    if (sub) { ctx.font = '11px system-ui'; ctx.fillStyle = '#8fa89a'; ctx.textAlign = 'left'; ctx.fillText(sub, x + 10, y + 50); }
    ctx.restore();
  }

  // ── Walkthrough: dropping balls next to a 2 m ruler ────────────────────────
  const FLOOR = 430, CM = 1.75; // 1 cm = 1.75 px, so 200 cm fits
  const BALLS = {
    tennis: { name: 'Tennis ball', r: 13, col: '#d7f24a', seam: '#f7ffd0' },
    super: { name: 'Super ball', r: 9, col: '#ff5fa2', seam: '#ffd0e4' },
    golf: { name: 'Golf ball', r: 9, col: '#f2f2f2', seam: '#cfcfcf' }
  };
  function ballDrop(ctx, v) {
    bg(ctx);
    // wall and floor
    ctx.fillStyle = '#16202e'; ctx.fillRect(0, 0, W, FLOOR);
    for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.015)' : 'rgba(255,255,255,.03)'; ctx.fillRect(i * 70, 0, 70, FLOOR); }
    const fg = ctx.createLinearGradient(0, FLOOR, 0, H); fg.addColorStop(0, '#6b4b32'); fg.addColorStop(1, '#3b2919');
    ctx.fillStyle = fg; ctx.fillRect(0, FLOOR, W, H - FLOOR);
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x - 30, H); ctx.stroke(); }
    // metre ruler (0 to 200 cm)
    const RX = 120;
    ctx.fillStyle = '#e9d9a6'; ctx.fillRect(RX, FLOOR - 200 * CM - 6, 34, 200 * CM + 6);
    ctx.strokeStyle = '#3b2a10'; ctx.fillStyle = '#3b2a10'; ctx.font = '600 11px system-ui'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let c = 0; c <= 200; c += 5) {
      const y = FLOOR - c * CM, big = c % 50 === 0, mid = c % 10 === 0;
      ctx.lineWidth = big ? 2 : 1; ctx.beginPath(); ctx.moveTo(RX + 34, y); ctx.lineTo(RX + 34 - (big ? 18 : mid ? 11 : 6), y); ctx.stroke();
      if (c % 20 === 0) ctx.fillText(c, RX + 15, y);
    }
    label(ctx, 'cm', RX + 17, FLOOR - 200 * CM - 18, { size: 11 });
    // drop markers and balls
    (v.balls || []).forEach(b => {
      const B = BALLS[b.kind];
      if (b.dropH != null) {
        const y = FLOOR - b.dropH * CM;
        ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = 'rgba(160,200,255,.45)'; ctx.beginPath(); ctx.moveTo(RX + 34, y); ctx.lineTo(b.x + 30, y); ctx.stroke(); ctx.restore();
      }
      if (b.peak != null) {
        const y = FLOOR - b.peak * CM;
        ctx.save(); ctx.strokeStyle = 'rgba(255,211,107,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(RX + 34, y); ctx.lineTo(b.x + 30, y); ctx.stroke(); ctx.restore();
        label(ctx, `bounce ${Math.round(b.peak)} cm`, b.x + 34, y, { align: 'left', col: '#ffd36b', size: 12 });
      }
      // hand holding the ball at the top before the drop
      const by = FLOOR - B.r - (b.y || 0) * CM;
      if (b.held) { ctx.fillStyle = '#e0b89a'; rr(ctx, b.x - 16, by - B.r - 16, 32, 14, 6); ctx.fill(); }
      // ball with soft glow; squash when touching the floor
      const squash = b.squash || 0;
      ctx.save(); ctx.translate(b.x, by + squash * B.r * 0.3); ctx.scale(1 + squash * 0.25, 1 - squash * 0.3);
      ctx.shadowColor = B.col; ctx.shadowBlur = 14;
      ctx.fillStyle = B.col; ctx.beginPath(); ctx.arc(0, 0, B.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = B.seam; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(-B.r * 0.9, 0, B.r * 0.9, -0.9, 0.9); ctx.stroke();
      ctx.restore();
      if (b.tag) label(ctx, b.tag, b.x, FLOOR + 24, { size: 12 });
    });
    if (v.caption) label(ctx, v.caption, W / 2 + 60, 28, { size: 14 });
  }

  // ── Pendulum on a stand ─────────────────────────────────────────────────────
  function pendulum(ctx, v) {
    bg(ctx); bench(ctx, 440);
    const PX = 330, PY = 40, scale = 3.7; // px per cm
    // stand
    ctx.fillStyle = '#8b95a5'; ctx.fillRect(PX - 170, 432, 150, 10); ctx.fillRect(PX - 104, PY - 10, 8, 442 - PY);
    ctx.fillRect(PX - 100, PY - 6, 120, 8);
    ctx.fillStyle = '#c4ccd8'; rr(ctx, PX - 14, PY - 12, 26, 18, 4); ctx.fill();
    // protractor showing the 10° release
    ctx.save(); ctx.strokeStyle = 'rgba(180,210,255,.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(PX, PY, 48, Math.PI / 2 - 0.5, Math.PI / 2 + 0.5); ctx.stroke();
    [-10, 0, 10].forEach(d => { const a = Math.PI / 2 + d * Math.PI / 180; ctx.beginPath(); ctx.moveTo(PX + Math.cos(a) * 40, PY + Math.sin(a) * 40); ctx.lineTo(PX + Math.cos(a) * 52, PY + Math.sin(a) * 52); ctx.stroke(); });
    ctx.restore();
    const L = v.length * scale, th = v.angle || 0;
    const bx = PX + Math.sin(th) * L, by = PY + Math.cos(th) * L;
    ctx.strokeStyle = '#e8e2d0'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(PX, PY); ctx.lineTo(bx, by); ctx.stroke();
    const r = { 50: 9, 100: 12, 200: 16 }[v.mass] || 12;
    const g = ctx.createRadialGradient(bx - r * 0.4, by - r * 0.4, 2, bx, by, r);
    g.addColorStop(0, '#fff2c4'); g.addColorStop(0.5, '#d9a441'); g.addColorStop(1, '#7a5518');
    ctx.save(); ctx.shadowColor = 'rgba(255,200,90,.45)'; ctx.shadowBlur = 16; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    label(ctx, `${v.mass} g`, bx + r + 10, by, { align: 'left', size: 12 });
    // length bracket
    ctx.save(); ctx.strokeStyle = 'rgba(160,200,255,.6)'; ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(PX - 40, PY); ctx.lineTo(PX - 40, PY + L); ctx.stroke(); ctx.restore();
    label(ctx, `${v.length} cm`, PX - 40, PY + L / 2, { size: 12 });
    timer(ctx, 610, 40, v.timer || '0.00', v.timerSub);
    if (v.count != null) label(ctx, `Swings: ${v.count}${v.countOf ? ' of ' + v.countOf : ''}`, 685, 128, { size: 13 });
    if (v.speed) label(ctx, v.speed, 685, 160, { size: 11, col: '#9fb0cc' });
  }

  // ── Beaker of water with a sugar cube ───────────────────────────────────────
  function beaker(ctx, v) {
    bg(ctx); bench(ctx, 400);
    const BX = 250, BY = 130, BW = 220, BH = 260;
    // hot plate
    ctx.fillStyle = '#2b2f36'; rr(ctx, BX - 30, BY + BH + 4, BW + 60, 26, 6); ctx.fill();
    const heat = Math.max(0, (v.temp - 20) / 60);
    ctx.fillStyle = `rgba(255,${120 - heat * 60},60,${0.15 + heat * 0.6})`; rr(ctx, BX, BY + BH + 8, BW, 8, 4); ctx.fill();
    // water
    const wy = BY + 70;
    const wg = ctx.createLinearGradient(0, wy, 0, BY + BH);
    wg.addColorStop(0, `rgba(${110 + heat * 80},${170 - heat * 30},${230 - heat * 100},.35)`); wg.addColorStop(1, `rgba(${80 + heat * 80},${130 - heat * 30},${200 - heat * 90},.5)`);
    ctx.fillStyle = wg; ctx.fillRect(BX, wy, BW, BY + BH - wy);
    // swirl lines when stirred
    const t = v.t || 0, stir = { none: 0, slow: 1, fast: 2.4 }[v.stir] || 0;
    if (stir) { ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(BX + BW / 2, wy + 60 + i * 40, 80 - i * 6, 10, 0, t * stir * 3 + i, t * stir * 3 + i + 2.4); ctx.stroke(); } }
    // dissolved sugar shimmer
    const left = v.left == null ? 1 : v.left;
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    for (let i = 0; i < Math.round((1 - left) * 60); i++) { const a = i * 2.4 + t * (0.3 + stir); const x = BX + BW / 2 + Math.cos(a) * (20 + (i * 13) % 90), y = wy + 30 + (i * 37) % (BY + BH - wy - 40); ctx.fillRect(x, y, 2, 2); }
    // the cube
    if (left > 0.005) {
      const s = 34 * Math.cbrt(left), cx = BX + BW / 2 + (stir ? Math.sin(t * stir * 3) * 20 : 0), cy = BY + BH - s / 2 - 4;
      ctx.save(); ctx.shadowColor = 'rgba(255,255,255,.5)'; ctx.shadowBlur = 10; ctx.fillStyle = '#f7f4ec'; rr(ctx, cx - s / 2, cy - s / 2, s, s, 3 + (1 - left) * 6); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(200,200,200,.5)'; for (let i = 0; i < 6; i++) ctx.fillRect(cx - s / 2 + (i * 7) % s, cy - s / 2 + (i * 11) % s, 2, 2);
    }
    // glass
    ctx.strokeStyle = 'rgba(220,235,255,.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(BX - 8, BY); ctx.lineTo(BX, BY + 6); ctx.lineTo(BX, BY + BH); ctx.lineTo(BX + BW, BY + BH); ctx.lineTo(BX + BW, BY + 6); ctx.lineTo(BX + BW + 8, BY); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,235,255,.35)'; ctx.lineWidth = 1; ctx.font = '10px system-ui'; ctx.fillStyle = 'rgba(220,235,255,.6)'; ctx.textAlign = 'left';
    for (let i = 1; i <= 4; i++) { const y = BY + BH - i * 48; ctx.beginPath(); ctx.moveTo(BX + 6, y); ctx.lineTo(BX + 26, y); ctx.stroke(); ctx.fillText(`${i * 50} mL`, BX + 30, y + 3); }
    // stirrer rod
    if (stir) { const a = t * stir * 3; ctx.strokeStyle = 'rgba(230,240,255,.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(BX + BW / 2 + Math.cos(a) * 50, BY - 40); ctx.lineTo(BX + BW / 2 + Math.cos(a) * 60, BY + BH - 40); ctx.stroke(); }
    // thermometer
    const TX = BX + BW - 34;
    ctx.fillStyle = 'rgba(240,245,255,.85)'; rr(ctx, TX - 5, BY - 60, 10, 270, 5); ctx.fill();
    ctx.fillStyle = '#d23a3a'; ctx.beginPath(); ctx.arc(TX, BY + 214, 9, 0, Math.PI * 2); ctx.fill();
    const top = BY + 208 - (v.temp / 100) * 250; ctx.fillRect(TX - 2.5, top, 5, BY + 210 - top);
    label(ctx, `${v.temp} °C`, TX + 22, BY - 50, { align: 'left', size: 13 });
    label(ctx, { none: 'No stirring', slow: 'Stirring slowly', fast: 'Stirring fast' }[v.stir] || '', BX + BW / 2, BY - 64, { size: 12 });
    timer(ctx, 600, 40, v.timer || '0', v.timerSub);
    if (v.sensor) { ctx.fillStyle = '#334'; rr(ctx, BX - 46, BY + 150, 30, 46, 6); ctx.fill(); ctx.fillStyle = `rgba(120,255,160,${0.4 + 0.4 * Math.sin(t * 6)})`; ctx.beginPath(); ctx.arc(BX - 31, BY + 164, 5, 0, Math.PI * 2); ctx.fill(); label(ctx, 'Light sensor', BX - 31, BY + 214, { size: 11 }); }
    if (v.speed) label(ctx, v.speed, 675, 128, { size: 11, col: '#9fb0cc' });
  }

  root.FairDraw = { W, H, FLOOR, CM, BALLS, ballDrop, pendulum, beaker, label };
})(typeof self !== 'undefined' ? self : this);
