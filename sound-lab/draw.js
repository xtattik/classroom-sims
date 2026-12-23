// Sound Lab: pictures of moving air, the scope screen and the Doppler road on the Stage canvas (1000 x 640).
(function (root) {
  'use strict';
  const M = root.SoundModel, G = root.Stage, { text, line, box, dot } = G, TAU = 2 * Math.PI;
  const C = { mine: '#7dffb0', other: '#7fd6ff', gold: '#ffd166', pale: '#cfe3ef', red: '#ff5d73', squash: '#ffb454' };
  const L = 90, R = 930; // left and right edges of a screen

  function arrow(x1, y1, x2, y2, colour) {
    const a = Math.atan2(y2 - y1, x2 - x1), c = G.ctx; line([[x1, y1], [x2, y2]], colour, 3);
    c.beginPath(); c.moveTo(x2 + 6 * Math.cos(a), y2 + 6 * Math.sin(a)); [0.5, -0.5].forEach(k => c.lineTo(x2 - 10 * Math.cos(a - k), y2 - 10 * Math.sin(a - k))); c.closePath(); c.fillStyle = colour; c.fill();
  }

  // ---- Air: 1.7 m of air, slowed down 1000 times ----
  const AIR0 = 150, AIR1 = 860, PXM = 710 / 1.7, N = 900;
  const dots = Array.from({ length: N }, (_, i) => [((i * 0.618034) % 1) * 1.7, (i * 0.754878) % 1]);
  // How far the air at x metres has moved, in pixels. Bigger waves are squashed more.
  const shift = (x, f, a, t) => { const lam = M.V / f; return a / 4 * 0.75 * lam * PXM / TAU * Math.sin(TAU * (f * t / 1000 - x / lam)); };
  function air(y, h, s, t) {
    const c = G.ctx, cone = Math.max(-9, Math.min(9, shift(0, s.f, s.a, t)));
    box(66, y - 6, 46, h + 12, 8, '#33485c'); c.beginPath(); c.moveTo(112, y + h * 0.3); c.lineTo(136 + cone, y); c.lineTo(136 + cone, y + h); c.lineTo(112, y + h * 0.7); c.closePath(); c.fillStyle = '#c98b4a'; c.fill();
    c.save(); c.beginPath(); c.rect(138 + cone, y, AIR1 - 138 - cone, h); c.clip();
    dots.forEach(([x, v], i) => { if (i !== 7) dot(AIR0 + x * PXM + shift(x, s.f, s.a, t), y + 5 + v * (h - 10), 3, '#8fc4e6'); });
    const rx = AIR0 + 0.85 * PXM + shift(0.85, s.f, s.a, t); c.restore(); dot(rx, y + h / 2, 8, '#fff'); dot(rx, y + h / 2, 6, C.red);
    box(AIR1 + 14, y + h / 2 - 14, 34, 28, 14, '#c3cfdb'); box(AIR1 + 46, y + h / 2 - 7, 42, 14, 4, '#5d6f80');
    if (G.on('labels')) { text('speaker', 90, y + h + 22, 16, C.pale); text('microphone', AIR1 + 48, y + h + 22, 16, C.pale); text('air, 1000 times slower than real life', 500, y + h + 22, 16, C.pale); }
  }
  // Where the squashed part closest to the middle is, for a label.
  function squashed(f, t) { const lam = M.V / f, n = Math.round(f * t / 1000 - 0.85 / lam); return AIR0 + (f * t / 1000 - n) * lam * PXM; }

  // ---- The scope screen ----
  // o: { ms, waves: [{ f, a, colour, dash, width }], label, hideTime }
  function screen(y, h, o) {
    const ms = o.ms || 10, sq = h / 9, mid = y + h / 2, c = G.ctx;
    box(L - 14, y - 6, R - L + 28, h + 12, 12, '#3a4a59'); box(L, y, R - L, h, 6, '#06160f');
    for (let i = 0; i <= 10; i++) line([[L + i * (R - L) / 10, y], [L + i * (R - L) / 10, y + h]], 'rgba(125,255,176,.16)', 1);
    for (let i = -4; i <= 4; i++) line([[L, mid + i * sq], [R, mid + i * sq]], i ? 'rgba(125,255,176,.16)' : 'rgba(125,255,176,.45)', i ? 1 : 1.5);
    c.save(); c.beginPath(); c.rect(L, y, R - L, h); c.clip(); c.lineJoin = 'round';
    o.waves.forEach(w => { const p = []; for (let x = L; x <= R; x += 1.5) p.push([x, mid - w.a * sq * Math.sin(TAU * w.f * (x - L) / (R - L) * ms / 1000)]); if (!w.dash) { c.shadowColor = w.colour; c.shadowBlur = 10; } line(p, w.colour, w.width || 4, w.dash); c.shadowBlur = 0; });
    c.restore();
    if (!o.hideTime) { for (let i = 0; i <= 10; i += 2) text(String(+(i * ms / 10).toFixed(2)), L + i * (R - L) / 10, y + h + 19, 15, C.pale); text('ms', R + 28, y + h + 19, 15, C.pale); }
    if (o.label) { G.ctx.font = '800 17px system-ui, sans-serif'; box(L + 5, y + 4, G.ctx.measureText(o.label).width + 14, 25, 5, 'rgba(6,22,15,.8)'); }
    if (o.label) text(o.label, L + 12, y + 17, 17, o.waves[0] ? o.waves[0].colour : C.pale, 'left', 800);
  }

  // ---- The road ----
  const ROAD = 235;
  function person(x, y, hot) { const c = G.ctx; if (hot > 0) { c.globalAlpha = hot; dot(x, y - 34, 30, 'rgba(255,209,102,.55)'); c.globalAlpha = 1; } dot(x, y - 34, 13, '#e9b58c'); box(x - 13, y - 20, 26, 40, 9, '#8a5fc7'); }
  function car(x, driver) {
    const y = ROAD; box(x - 48, y - 16, 96, 26, 9, '#d8483e'); G.ctx.beginPath(); G.ctx.moveTo(x - 32, y - 15); G.ctx.lineTo(x - 20, y - 38); G.ctx.lineTo(x + 14, y - 38); G.ctx.lineTo(x + 30, y - 15); G.ctx.closePath(); G.ctx.fillStyle = '#bfe3f5'; G.ctx.fill();
    dot(x + 1, y - 25, 8, driver ? C.gold : '#e9b58c'); [-28, 28].forEach(d => { dot(x + d, y + 10, 11, '#111'); dot(x + d, y + 10, 5, '#aaa'); });
  }
  // on: how strongly the sound waves show, 0 to 1
  function road(run, t, on) {
    if (on === undefined) on = 1;
    const c = G.ctx, x = run.x(t); box(0, 60, 1000, 330, 0, '#16301f'); box(0, ROAD - 34, 1000, 72, 0, '#3b434c'); for (let i = 0; i < 13; i++) box(i * 80 + 10, ROAD + 22, 42, 4, 0, '#d8d8c8');
    c.save(); c.beginPath(); c.rect(0, 60, 1000, 330); c.clip();
    for (let n = Math.floor(t / M.GAP), te; on && (te = n * M.GAP, (t - te) * M.C < 1000); n--) { const r = (t - te) * M.C; c.beginPath(); c.arc(run.x(te), ROAD, r, 0, TAU); c.strokeStyle = `rgba(255,209,102,${on * (0.85 - r / 1400)})`; c.lineWidth = 2.5; c.stroke(); }
    c.restore(); car(x, run.place === 'car');
    const h = run.heard(t), k = h.from / M.GAP, beat = on ? 1 - (k - Math.floor(k)) : 0;
    if (run.place !== 'car') { const py = ROAD + 72; person(run.L, py, beat); if (G.on('labels')) text('you', run.L, py + 34, 18, '#fff', 'center', 800); } else if (G.on('labels')) text('you', x, ROAD - 62, 18, '#fff', 'center', 800);
    return h;
  }
  function pitchGraph(run, t) {
    const y0 = 440, h = 150, lo = 530, hi = 670, Y = f => y0 + h - (f - lo) / (hi - lo) * h, X = s => 150 + s / run.secs * 770;
    box(40, 404, 920, 228, 12, '#1a2f43'); text('The pitch you hear', 60, 422, 18, C.mine, 'left', 800);
    [550, 600, 650].forEach(f => { line([[150, Y(f)], [920, Y(f)]], f === 600 ? C.other : 'rgba(255,255,255,.18)', f === 600 ? 2 : 1, f === 600 ? [8, 6] : []); text(`${f} Hz`, 140, Y(f), 15, C.pale, 'right'); });
    text('real pitch', 920, Y(600) - 13, 15, C.other, 'right', 700); text('time', 535, 614, 15, C.pale);
    const p = []; for (let s = 0; s <= Math.min(t, run.secs); s += 0.03) p.push([X(s), Y(run.heard(s).f)]); if (p.length > 1) { line(p, C.mine, 5); dot(...p[p.length - 1], 7, C.mine); }
  }
  function compare(run, t, h) {
    if (G.on('graph')) return pitchGraph(run, t);
    const num = G.on('numbers'); // labels sit above each screen so that they never cover a wave
    text(`the sound the horn makes${num ? `: ${M.HORN} Hz` : ''}`, L, 404, 18, C.other, 'left', 800); screen(420, 72, { hideTime: true, waves: [{ f: M.HORN, a: 3, colour: C.other, width: 3 }] });
    text(`the sound you hear${num && h ? `: ${Math.round(h.f)} Hz` : ''}`, L, 514, 18, C.mine, 'left', 800); screen(530, 72, { waves: h ? [{ f: h.f, a: 3, colour: C.mine, width: 3 }] : [] });
  }
  // Squares of loudness: closer is louder.
  const near = h => Math.max(0.5, Math.min(3.5, 560 / (h.d + 130)));

  root.SoundDraw = { C, L, R, arrow, air, squashed, screen, road, compare, near, pitchGraph };
})(window);
