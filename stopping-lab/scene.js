// Stopping Distance Lab: the pictures. A side-on road at dusk, a car, force arrows, distance bars and a speed-time graph.
(function (root) {
  'use strict';
  const M = root.StopModel, G = root.Stage, { text, line, box, dot } = G;
  const AMBER = '#ffb74d', RED = '#ff6b5e', GREEN = '#7dffb0', BLUE = '#7cc4ff', PALE = '#cfe3ef', GOLD = '#ffd166';
  const still = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LONG = 104, TOW = 92;                                   // car and trailer length on screen, in pixels
  const ROADCOL = { dry: ['#3a4048', '#2b3037'], wet: ['#2c3d52', '#1b2838'], gravel: ['#6b5a45', '#54452f'], ice: ['#8fb4c9', '#5f8aa3'] };

  let seed = 7; const GRIT = Array.from({ length: 520 }, () => (seed = seed * 16807 % 2147483647) / 2147483647); // where the gravel stones lie

  function arrow(x, y, len, colour, w) {
    const s = Math.sign(len), tip = x + len, c = G.ctx, h = Math.min(20, Math.abs(len) * 0.6);
    line([[x, y], [tip - s * h * 0.8, y]], colour, w || 9); c.beginPath(); c.moveTo(tip, y); c.lineTo(tip - s * h, y - h * 0.75); c.lineTo(tip - s * h, y + h * 0.75); c.closePath(); c.fillStyle = colour; c.fill();
  }
  function glow(x, y, r, colour) { const c = G.ctx, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function wheel(x, y, r, turn) { const c = G.ctx; dot(x, y, r, '#0c0f13'); dot(x, y, r * 0.6, '#aeb9c4'); c.save(); c.translate(x, y); c.rotate(turn); for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); line([[-r * 0.55, 0], [r * 0.55, 0]], '#4a5561', 2.5); } c.restore(); }

  // x is the front bumper and y the road surface.
  function car(x, y, o) {
    const c = G.ctx, k = o.k || 1, turn = (o.roll || 0) / 14; c.save(); c.translate(x, y); c.scale(k, k);
    const b = c.createLinearGradient(-8, -26, 170, -8); b.addColorStop(0, 'rgba(255,240,190,.42)'); b.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = b; c.beginPath(); c.moveTo(-6, -26); c.lineTo(170, -48); c.lineTo(170, 0); c.lineTo(-6, -18); c.fill();
    if (o.trailer) {
      line([[-LONG, -14], [-LONG - 18, -14]], '#8d99a6', 5); box(-LONG - TOW, -42, TOW - 14, 30, 4, '#7b6650'); box(-LONG - TOW + 4, -58, TOW - 22, 18, 4, '#a98f6d');
      wheel(-LONG - TOW / 2 - 4, -11, 11, turn); if (o.brake) dot(-LONG - TOW + 2, -30, 3, '#ff3b30');
    }
    c.save(); c.translate(-LONG / 2, -12); if (o.brake) c.rotate(0.022); c.translate(LONG / 2, 12);
    const paint = c.createLinearGradient(0, -52, 0, -10); paint.addColorStop(0, o.colour || '#3fa7d6'); paint.addColorStop(1, o.dark || '#1d5f86');
    c.fillStyle = paint; c.beginPath(); c.moveTo(-LONG, -16); c.quadraticCurveTo(-LONG - 2, -34, -LONG + 10, -35); c.lineTo(-LONG + 22, -36); c.quadraticCurveTo(-LONG + 34, -55, -LONG + 46, -55); c.lineTo(-46, -55); c.quadraticCurveTo(-36, -54, -26, -37); c.quadraticCurveTo(-3, -33, 0, -24); c.lineTo(0, -13); c.quadraticCurveTo(0, -9, -6, -9); c.lineTo(-LONG + 6, -9); c.quadraticCurveTo(-LONG, -9, -LONG, -16); c.fill();
    c.fillStyle = '#cfe9f5'; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(-LONG + 30, -37); c.quadraticCurveTo(-LONG + 38, -50, -LONG + 47, -50); c.lineTo(-60, -50); c.lineTo(-60, -37); c.fill(); c.beginPath(); c.moveTo(-55, -50); c.lineTo(-47, -50); c.quadraticCurveTo(-40, -49, -33, -37); c.lineTo(-55, -37); c.fill(); c.globalAlpha = 1;
    dot(-3, -24, 4, '#fff6cf'); box(-LONG, -31, 6, 9, 2, o.brake ? '#ff3b30' : '#7a1f1a'); c.restore();
    if (o.brake) glow(-LONG, -26, 46, 'rgba(255,60,45,.6)');
    wheel(-LONG + 24, -11, 12, turn); wheel(-24, -11, 12, turn); c.restore();
  }
  function kangaroo(x, y, k, look) {
    const c = G.ctx, brown = '#b98a5e'; c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = brown; c.strokeStyle = brown; c.lineCap = 'round';
    c.lineWidth = 7; c.beginPath(); c.moveTo(10, -22); c.quadraticCurveTo(26, -10, 42, -3); c.stroke();                         // tail
    c.beginPath(); c.ellipse(6, -28, 13, 20, 0.35, 0, 7); c.fill(); c.beginPath(); c.ellipse(-3, -48, 8, 14, 0.15, 0, 7); c.fill(); // body, chest
    c.beginPath(); c.ellipse(10, -16, 11, 9, 0, 0, 7); c.fill(); c.lineWidth = 6; line([[10, -12], [2, -4]], brown, 6); line([[2, -3], [-15, -2]], brown, 6); // leg, foot
    line([[-8, -46], [-15, -37]], brown, 4); c.beginPath(); c.ellipse(-9, -65, 10, 6.5, 0.25, 0, 7); c.fill();                     // arm, head
    c.beginPath(); c.ellipse(-4, -76, 3, 8, 0.15, 0, 7); c.fill(); c.beginPath(); c.ellipse(2, -74, 3, 8, 0.5, 0, 7); c.fill(); dot(-12, -66, 1.8, look ? '#fff7b0' : '#2a1c10'); c.restore(); c.lineCap = 'butt';
  }
  function tree(x, y, k) { const c = '#0c1a1d'; line([[x, y], [x + 3 * k, y - 34 * k]], c, 5 * k); line([[x + 2 * k, y - 22 * k], [x + 16 * k, y - 38 * k]], c, 3 * k); [[-8, -46, 15], [10, -52, 17], [22, -42, 11]].forEach(([a, b, r]) => dot(x + a * k, y + b * k, r * k, c)); }

  // The road and sky. Returns the y of the road surface the wheels sit on.
  function backdrop(y, h, road, shift) {
    const c = G.ctx, edge = y + h * 0.62, s = shift || 0; c.save(); c.beginPath(); c.roundRect(16, y, 968, h, 14); c.clip();
    const sky = c.createLinearGradient(0, y, 0, edge); (road === 'wet' ? ['#1a2634', '#3a4b5c'] : road === 'ice' ? ['#1d3247', '#7fa3b8'] : ['#1a2748', '#c9785a']).forEach((v, i) => sky.addColorStop(i, v)); c.fillStyle = sky; c.fillRect(16, y, 968, h);
    c.fillStyle = '#17272f'; c.beginPath(); c.moveTo(16, edge); for (let x = 16; x <= 990; x += 12) c.lineTo(x, edge - 24 - 14 * Math.sin((x + s * 0.2) / 95) - 9 * Math.sin((x + s * 0.2) / 41)); c.lineTo(990, edge); c.fill();
    for (let i = 0; i < 9; i++) { const x = (((i * 137 + 60 - s * 0.6) % 1100) + 1100) % 1100 - 40; tree(x, edge + 2, 0.75 + (i % 3) * 0.2); }
    const g = c.createLinearGradient(0, edge, 0, y + h); ROADCOL[road].forEach((v, i) => g.addColorStop(i, v)); c.fillStyle = g; c.fillRect(16, edge, 968, h); line([[16, edge + 2], [984, edge + 2]], 'rgba(255,255,255,.45)', 3);
    if (road === 'gravel') for (let i = 0; i < 260; i++) dot(16 + ((GRIT[i] * 968 - s) % 968 + 968) % 968, edge + 8 + GRIT[i + 260] * (h * 0.38 - 10), 1.4 + i % 3 * 0.6, i % 2 ? '#8a775d' : '#443824');
    else for (let x = 16 - (s % 90); x < 990; x += 90) box(x, y + h - 13, 46, 5, 1, 'rgba(255,255,255,.6)');
    if (road === 'wet') { c.fillStyle = 'rgba(160,200,235,.14)'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(90 + i * 138, edge + h * 0.2, 48, 5, 0, 0, 7); c.fill(); } const t = still ? 0 : G.clock; for (let i = 0; i < 60; i++) { const rx = 16 + (i * 73.3) % 968, ry = y + ((i * 47.9 + t * 170) % (h * 0.8)); line([[rx, ry], [rx - 3, ry + 11]], 'rgba(190,215,240,.28)', 1.5); } }
    if (road === 'ice') { c.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(100 + i * 160, edge + h * 0.19, 60, 4, 0, 0, 7); c.fill(); } }
    c.restore(); return y + h - 24;
  }
  // Amber then red strip, cut off at `upto` metres.
  function strip(x0, y, h, ppm, run, upto, nums) {
    const d1 = Math.min(run.dr, upto), d2 = Math.max(0, Math.min(run.total, upto) - run.dr), w1 = d1 * ppm, w2 = d2 * ppm;
    box(x0, y, Math.max(0, w1), h, 3, AMBER); if (w2 > 0) box(x0 + w1, y, w2, h, 3, RED);
    if (!nums) return;
    const label = (x, w, name, d) => { const full = `${name} ${d.toFixed(0)} m`; if (w > 116) text(full, x + w / 2, y + h / 2 + 1, 15, '#1b1206', 'center', 800); else if (w > 40) text(`${d.toFixed(0)} m`, x + w / 2, y + h / 2 + 1, 15, '#1b1206', 'center', 800); };
    label(x0, w1, 'reaction', d1); if (upto >= run.total - 0.01) label(x0 + w1, w2, 'braking', run.db);
  }
  const niceMax = d => [40, 60, 80, 120, 160, 200, 300, 400, 600, 800].find(v => v >= d * 1.06) || 1000;
  const FLEN = n => 24 + n * 0.0085;

  // One emergency stop in one panel. o: { y, h, run, t, max, gap, name, colour, dark, x0 }
  function view(o) {
    const r = o.run, s = M.at(r, o.t), x0 = o.x0 || 240, ppm = (955 - x0) / o.max, X = d => x0 + d * ppm, bottom = 50, h = o.h - bottom, y = backdrop(o.y, h, r.road, 0), nums = G.on('numbers');
    if (o.gap) {
      const kx = X(o.gap), gone = r.total > o.gap + 0.05 && s.x > o.gap * 0.72, u = gone ? Math.min(1, (s.x - o.gap * 0.72) / (o.gap * 0.22)) : 0;
      line([[kx, o.y + 8], [kx, o.y + h + 24]], GOLD, 2.5, [7, 6]); G.ctx.globalAlpha = 1 - u; kangaroo(kx + 20 + u * 60, y - 4 - Math.abs(Math.sin(u * 9)) * 26, 0.95, true); G.ctx.globalAlpha = 1;
      if (nums) text(`${+o.gap.toFixed(0)} m`, kx - 6, o.y + 20, 17, GOLD, 'right', 800);
      if (nums && s.x >= o.gap - 0.05 && r.total > o.gap + 0.05) { const w = 232, bx = Math.min(kx + 8, 980 - w); box(bx, o.y + 34, w, 28, 8, 'rgba(8,14,22,.85)'); text(`still doing ${M.kmh(M.speedAt(r, o.gap)).toFixed(0)} km/h here`, bx + w / 2, o.y + 49, 17, RED, 'center', 800); }
    }
    const fx = X(s.x); car(fx, y, { roll: s.x * ppm, brake: s.phase !== 'react', trailer: r.trailer, colour: o.colour, dark: o.dark });
    const back = fx - LONG - (r.trailer ? TOW : 0);
    if (G.on('forces') && s.phase !== 'stopped') {
      if (s.phase === 'react') { arrow(back - 3, y - 26, -30, BLUE, 7); arrow(fx + 4, y - 26, 30, GREEN, 7); }
      else { const len = Math.min(FLEN(r.force), back - 24); arrow(back - 3, y - 8, -len, RED, 10); if (G.on('labels')) text(`friction${nums ? ' ' + M.num(r.force) + ' N' : ''}`, back - 6, y - 30, 16, '#fff', 'right', 800); }
    }
    if (nums) { const cx = fx - LONG / 2; box(cx - 44, y - 88, 88, 26, 8, 'rgba(8,14,22,.8)'); text(`${M.kmh(s.v).toFixed(0)} km/h`, cx, y - 74, 17, '#fff', 'center', 800); }
    if (o.name) text(o.name, 32, o.y + 20, 19, '#fff', 'left', 800);
    if (G.on('labels') && !o.quiet) { const m = { react: 'Reacting: same speed', brake: 'Braking: slowing down', stopped: 'Stopped' }[s.phase]; text(o.t > 0 ? m : 'Ready', 32, o.y + (o.name ? 44 : 22), 17, { react: AMBER, brake: RED, stopped: GREEN }[s.phase], 'left', 700); }
    const by = o.y + h + 3; box(x0, by, o.max * ppm, 19, 3, 'rgba(255,255,255,.08)'); strip(x0, by, 19, ppm, r, s.x, nums);
    const step = o.max / 4; for (let i = 0; i <= 4; i++) { line([[X(i * step), by + 19], [X(i * step), by + 25]], PALE, 2); text(`${+(i * step).toFixed(0)}${i === 4 ? ' m' : ''}`, X(i * step), by + 36, 15, PALE, i === 4 ? 'right' : 'center'); }
    return s;
  }
  // Rows of finished runs. rows: [{ name, run, note }]
  function bars(x, y, w, rows, max, gap, grow) {
    const left = x + 250, ppm = (w - 250 - 74) / max;
    if (gap && rows.length) line([[left + gap * ppm, y - 8], [left + gap * ppm, y + rows.length * 38]], GOLD, 2.5, [7, 6]);
    rows.forEach((r, i) => { const yy = y + i * 38, g = grow === undefined ? 1 : grow; text(r.name, left - 12, yy + 14, 16, r.now ? '#fff' : PALE, 'right', r.now ? 800 : 600); if (!r.run) return;
      strip(left, yy, 28, ppm, r.run, r.run.total * g, G.on('numbers')); if (g >= 1 && G.on('numbers')) { const e = left + r.run.total * ppm + 4; box(e, yy + 2, 54, 24, 4, '#122335'); text(`${r.run.shown} m`, e + 4, yy + 15, 17, '#fff', 'left', 800); } });
  }
  // Speed against time for one or two runs, drawn up to t. runs: [{ run, colour }]
  function speedGraph(o) {
    box(o.x, o.y, o.w, o.h, 12, '#1a2f43'); const l = o.x + 58, r = o.x + o.w - 18, t = o.y + 40, b = o.y + o.h - 48, X = v => l + (r - l) * v / o.tmax, Y = v => b - (b - t) * v / o.vmax, unit = o.unit || 'km/h', step = o.tmax <= 6 ? 1 : o.tmax <= 12 ? 2 : o.tmax <= 24 ? 4 : 10;
    text(`Speed (${unit})`, o.x + 14, o.y + 20, 16, GOLD, 'left', 700); text('time (s)', (l + r) / 2, o.y + o.h - 13, 15, PALE);
    for (let i = 0; i <= 4; i++) { const v = o.vmax * i / 4; line([[l, Y(v)], [r, Y(v)]], 'rgba(255,255,255,.13)', 1); text(String(+v.toFixed(1)), l - 8, Y(v), 14, PALE, 'right'); }
    for (let v = 0; v <= o.tmax + 1e-9; v += step) text(String(v), X(v), b + 15, 14, PALE);
    const f = unit === 'km/h' ? 3.6 : 1; line([[l, t], [l, b], [r, b]], '#a9c6d8', 2);
    o.runs.forEach(({ run, colour }) => { const T = Math.min(o.t === undefined ? 1e9 : o.t, run.time); line([[X(0), Y(run.u * f)], [X(Math.min(T, run.react)), Y(run.u * f)]], colour || AMBER, 4); if (T > run.react) line([[X(run.react), Y(run.u * f)], [X(T), Y(M.at(run, T).v * f)]], colour || RED, 4); });
  }
  root.Scene = { view, bars, strip, speedGraph, backdrop, car, kangaroo, arrow, niceMax, FLEN, LONG, TOW, C: { AMBER, RED, GREEN, BLUE, PALE, GOLD } };
})(window);
