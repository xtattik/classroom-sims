// Wave Lab: pictures of ropes, slinkies, scales and graphs on the Stage canvas (1000 x 640).
(function (root) {
  'use strict';
  const G = root.Stage, { text, line, box, dot } = G;
  const C = { rope: '#7fd6ff', slinky: '#c3cfdb', squash: '#ffb454', red: '#ff5d73', gold: '#ffd166', pale: '#cfe3ef', green: '#7dffb0' };
  const X0 = 80, PX = 88; // left end, pixels in a metre
  const X = m => X0 + m * PX;

  function arrow(x1, y1, x2, y2, colour, width, both) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 12, head = (x, y, d) => { const c = G.ctx; c.beginPath(); c.moveTo(x, y); c.lineTo(x - h * Math.cos(d - 0.5), y - h * Math.sin(d - 0.5)); c.lineTo(x - h * Math.cos(d + 0.5), y - h * Math.sin(d + 0.5)); c.closePath(); c.fillStyle = colour; c.fill(); };
    const k = 8, ux = Math.cos(a) * k, uy = Math.sin(a) * k;
    line([[x1 + (both ? ux : 0), y1 + (both ? uy : 0)], [x2 - ux, y2 - uy]], colour, width || 3); head(x2, y2, a); if (both) head(x1, y1, a + Math.PI);
  }
  function bead(x, y, r) { G.ctx.save(); G.ctx.shadowColor = C.red; G.ctx.shadowBlur = 16; dot(x, y, r || 11, C.red); G.ctx.restore(); G.ctx.strokeStyle = '#fff'; G.ctx.lineWidth = 2; G.ctx.beginPath(); G.ctx.arc(x, y, r || 11, 0, 7); G.ctx.stroke(); }

  // fn(metres) -> height in metres. o: { x0 (m), x1 (m), colour, scale, hand }
  function rope(y, fn, o) {
    o = o || {}; const a = o.x0 || 0, b = o.x1 || 10, s = (o.scale || 1) * PX, pts = [];
    for (let m = a; m <= b + 1e-9; m += 0.04) pts.push([X(m), y - fn(m) * s]);
    G.ctx.save(); G.ctx.lineJoin = 'round'; G.ctx.lineCap = 'round';
    line(pts, 'rgba(0,0,0,.45)', 13); line(pts, o.colour || C.rope, 8); line(pts.map(p => [p[0], p[1] - 2]), 'rgba(255,255,255,.55)', 2);
    G.ctx.restore();
    if (o.hand !== false) { box(X(a) - 46, y - 74, 26, 148, 8, '#24384c'); box(X(a) - 52, pts[0][1] - 13, 54, 26, 9, '#e8b64c'); }
  }
  // fn(metres) -> displacement along the slinky in metres. Coils glow orange where they are bunched up.
  function slinky(y, fn, o) {
    o = o || {}; const a = o.x0 || 0, b = o.x1 || 10, R = o.r || 42, gap = 0.1, c = G.ctx, coils = [];
    for (let m = a; m <= b + 1e-9; m += gap) { const sq = -(fn(m + 0.02) - fn(m - 0.02)) / 0.04; coils.push([X(m + fn(m)), Math.max(0, Math.min(1, sq * 2.8)), m]); }
    c.save(); c.lineCap = 'round';
    const tint = u => `rgb(${Math.round(150 + 105 * u)},${Math.round(172 + 10 * u)},${Math.round(196 - 110 * u)})`;
    coils.forEach(([x, u]) => { c.beginPath(); c.ellipse(x, y, 7, R, 0.1, Math.PI / 2, Math.PI * 1.5); c.strokeStyle = 'rgba(105,128,150,.75)'; c.lineWidth = 2; c.stroke(); });
    coils.forEach(([x, u]) => { c.beginPath(); c.ellipse(x, y, 7, R, 0.1, -Math.PI / 2, Math.PI / 2); c.strokeStyle = tint(u); c.lineWidth = 2.6 + u * 1.2; c.stroke(); });
    c.restore();
    if (o.mark !== undefined) { const x = X(o.mark + fn(o.mark)); c.beginPath(); c.ellipse(x, y, 8, R + 2, 0.1, 0, 7); c.strokeStyle = C.red; c.lineWidth = 5; c.stroke(); bead(x, y - R - 3, 9); }
    if (o.hand !== false) { box(X(a) - 66, y + R + 8, 74, 10, 5, '#24384c'); box(X(a + fn(a)) - 34, y - 15, 32, 30, 9, '#e8b64c'); }
  }
  function scale(y) {
    line([[X(0), y], [X(10), y]], C.pale, 2);
    for (let i = 0; i <= 100; i++) { const big = i % 10 === 0, mid = i % 5 === 0; line([[X(i / 10), y], [X(i / 10), y + (big ? 14 : mid ? 9 : 5)]], C.pale, big ? 2 : 1); if (big) text(String(i / 10), X(i / 10), y + 25, 16, C.pale); }
    text('m', X(10) + 22, y + 25, 16, C.pale);
  }
  function span(x1, x2, y, label, colour) { arrow(x1, y, x2, y, colour || C.gold, 3, true); text(label, (x1 + x2) / 2, y - 16, 19, colour || C.gold, 'center', 800); }

  // Biggest value of fn near the middle of the rope: used to put a label on a real crest or squashed part.
  function peak(fn, from, to) {
    let best = null; const mid = (from + to) / 2;
    for (let m = from; m <= to; m += 0.02) { const v = fn(m); if (v > 0.04 && v >= fn(m - 0.02) && v > fn(m + 0.02) && (!best || Math.abs(m - mid) < Math.abs(best - mid))) best = m; }
    return best;
  }

  // Grid graph of a wave: height in cm against distance in cm.
  function grid(q, solved) {
    box(70, 70, 860, 500, 14, '#1a2f43');
    const l = 140, r = 900, mid = 300, ux = (r - l) / 40, uy = 38, Xg = v => l + v * ux, Yg = v => mid - v * uy;
    for (let i = 0; i <= 40; i += 1) line([[Xg(i), Yg(5)], [Xg(i), Yg(-5)]], `rgba(255,255,255,${i % 2 ? 0.05 : 0.13})`, 1);
    for (let j = -5; j <= 5; j++) { line([[l, Yg(j)], [r, Yg(j)]], j ? 'rgba(255,255,255,.13)' : '#a9c6d8', j ? 1 : 2.5); text(String(j).replace('-', '−'), l - 16, Yg(j), 16, C.pale); }
    for (let i = 0; i <= 40; i += 4) text(String(i), Xg(i), Yg(-5) + 20, 16, C.pale);
    text('distance along the rope (cm)', (l + r) / 2, 544, 18, C.pale); G.ctx.save(); G.ctx.translate(92, mid); G.ctx.rotate(-Math.PI / 2); text('height (cm)', 0, 0, 18, C.pale); G.ctx.restore();
    const pts = []; for (let v = 0; v <= 40; v += 0.2) pts.push([Xg(v), Yg(q.A * Math.sin(2 * Math.PI * v / q.L))]); line(pts, C.rope, 5);
    if (solved && q.show === 'A') { arrow(Xg(q.L * 1.25), Yg(0), Xg(q.L * 1.25), Yg(q.A), C.gold, 4, true); text(`${q.A} cm`, Xg(q.L * 1.25), Yg(0) + 22, 20, C.gold, 'center', 800); }
    if (solved && q.show === 'L') { [0.25, 1.25].forEach(k => line([[Xg(q.L * k), Yg(q.A)], [Xg(q.L * k), Yg(-5)]], C.gold, 2, [7, 6])); span(Xg(q.L * 0.25), Xg(q.L * 1.25), Yg(q.A) - 14, `${q.L} cm`); }
  }
  root.WaveDraw = { C, X, X0, PX, arrow, bead, rope, slinky, scale, span, peak, grid };
})(window);
