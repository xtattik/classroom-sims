// Motion Graphs: the pictures. One graph plotter and the track with the cart.
(function (root) {
  'use strict';
  const G = root.Stage, M = root.MotionModel, { text, line, box, dot } = G;
  const COL = { x: '#63c3ff', v: '#7dffb0', a: '#ff9f6b', GOLD: '#ffd166', PALE: '#cfe3ef', PANEL: '#1a2f43' };
  const nice = v => [1, 2, 4, 5, 8, 10, 12, 16, 20, 24, 30, 40, 60, 80, 100, 120, 160, 200].find(n => n >= v - 1e-9) || 240;
  // o: { x, y, w, h, title, colour, T, lo, hi, step, fn (t) -> value, upto, at, tangent, area, dots: [[t, v, colour]], steps: [[t0, t1, value]] }
  function plot(o) {
    const c = G.ctx; box(o.x, o.y, o.w, o.h, 10, COL.PANEL);
    const l = o.x + 62, r = o.x + o.w - 16, t = o.y + 30, b = o.y + o.h - 20;
    const X = v => l + (r - l) * v / o.T, Y = v => b - (b - t) * (v - o.lo) / (o.hi - o.lo);
    text(o.title, o.x + 12, o.y + 15, 16, o.colour, 'left', 800);
    for (let k = Math.ceil(o.lo / o.step - 1e-9); k * o.step <= o.hi + 1e-9; k++) { const v = k * o.step; line([[l, Y(v)], [r, Y(v)]], k ? 'rgba(255,255,255,.12)' : '#cfe3ef', k ? 1 : 2); text(String(+v.toFixed(1)), l - 8, Y(v), 14, COL.PALE, 'right'); }
    const every = o.T > 14 ? 2 : 1;
    for (let s = 0; s <= o.T + 1e-9; s += every) { line([[X(s), t], [X(s), b]], 'rgba(255,255,255,.08)', 1); text(String(s), X(s), b + 11, 13, COL.PALE); }
    line([[l, t], [l, b]], '#a9c6d8', 2);
    c.save(); c.beginPath(); c.rect(l - 6, t - 7, r - l + 12, b - t + 14); c.clip();
    if (o.fn) {
      const end = o.upto === undefined ? o.T : o.upto, n = 240, pts = [];
      for (let i = 0; i <= n; i++) { const s = end * i / n; pts.push([X(s), Y(o.fn(Math.min(s, o.T - 1e-6)))]); }
      if (o.area && end > 0) {
        // shade between the line and zero: blue counts forwards, red counts backwards
        for (let i = 1; i <= n; i++) { const up = o.fn(end * (i - 0.5) / n) >= 0; c.beginPath(); c.moveTo(pts[i - 1][0], Y(0)); c.lineTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.lineTo(pts[i][0], Y(0)); c.fillStyle = up ? 'rgba(99,195,255,.34)' : 'rgba(255,111,130,.4)'; c.fill(); }
      }
      // a jump in a step graph is not part of the line
      let seg = [];
      pts.forEach((p, i) => { if (i && Math.abs(p[1] - pts[i - 1][1]) > 14) { line(seg, o.colour, 4); seg = []; } seg.push(p); });
      line(seg, o.colour, 4);
    }
    (o.steps || []).forEach(([t0, t1, v]) => line([[X(t0), Y(v)], [X(t1), Y(v)]], o.colour, 4));
    (o.dots || []).forEach(([s, v, col]) => dot(X(s), Y(v), 7, col || '#fff'));
    if (o.at !== undefined) {
      line([[X(o.at), t], [X(o.at), b]], 'rgba(255,209,102,.7)', 2, [5, 5]);
      if (o.fn) { const v = o.fn(Math.min(o.at, o.T - 1e-6)); if (o.tangent !== undefined) { const d = o.T / 8; line([[X(o.at - d), Y(v - o.tangent * d)], [X(o.at + d), Y(v + o.tangent * d)]], COL.GOLD, 3); } dot(X(o.at), Y(v), 7, '#fff'); }
    }
    c.restore();
    return { X, Y, l, r, t, b };
  }
  // A cart on a track with a ruler. o: { y, x (m), v, lo, hi, trail: [positions] }
  function track(o) {
    box(16, o.y, 968, 96, 10, COL.PANEL);
    const l = 60, r = 940, X = m => l + (r - l) * (Math.max(o.lo, Math.min(o.hi, m)) - o.lo) / (o.hi - o.lo), f = o.y + 62, step = nice((o.hi - o.lo) / 10);
    line([[l, f], [r, f]], '#a9c6d8', 3);
    for (let m = Math.ceil(o.lo / step) * step; m <= o.hi + 1e-9; m += step) { line([[X(m), f], [X(m), f + 7]], COL.PALE, 2); text(`${m}${m + step > o.hi ? ' m' : ''}`, X(m), f + 19, 13, COL.PALE); }
    line([[X(0), o.y + 12], [X(0), f]], 'rgba(255,209,102,.6)', 2, [4, 4]); text('start of ruler', X(0), o.y + 9, 11, COL.GOLD);
    (o.trail || []).forEach(m => dot(X(m), f - 4, 4, 'rgba(255,255,255,.55)'));
    const x = X(o.x); box(x - 30, f - 30, 60, 20, 6, '#c9d6e2'); box(x - 18, f - 40, 32, 12, 4, '#5b7ea6'); dot(x - 18, f - 7, 7, '#222c38'); dot(x + 18, f - 7, 7, '#222c38'); dot(x - 18, f - 7, 2.5, '#c9d6e2'); dot(x + 18, f - 7, 2.5, '#c9d6e2');
    if (Math.abs(o.v) > 0.05) { const d = Math.sign(o.v), len = 14 + Math.min(70, Math.abs(o.v) * 6), x0 = x + d * 34; line([[x0, f - 24], [x0 + d * len, f - 24]], COL.v, 6); c2(x0 + d * (len + 10), f - 24, d); }
  }
  function c2(x, y, d) { const c = G.ctx; c.beginPath(); c.moveTo(x, y); c.lineTo(x - d * 13, y - 8); c.lineTo(x - d * 13, y + 8); c.closePath(); c.fillStyle = COL.v; c.fill(); }
  // The three graphs of a trip, stacked, sharing one time axis.
  function stack(tr, o) {
    o = o || {};
    const T = tr.T, sample = k => { let m = 0; for (let i = 0; i <= 120; i++) m = Math.max(m, Math.abs(M.at(tr, T * i / 120)[k])); return m; };
    const xm = o.xm || nice(Math.max(4, sample('x'))), vm = o.vm || nice(Math.max(2, sample('v'))), am = o.am || nice(Math.max(2, sample('a')));
    const y = o.y || 156, h = o.h || 160, at = o.at, p = at === undefined ? null : M.at(tr, Math.min(at, T - 1e-6));
    const names = { x: 'displacement, s (m)', v: 'velocity, v (m/s)', a: 'acceleration, a (m/s²)' };
    return ['x', 'v', 'a'].map((k, i) => {
      const max = { x: xm, v: vm, a: am }[k];
      return plot({ x: 16, y: y + i * (h + 2), w: 968, h, title: names[k], colour: COL[k], T, lo: -max, hi: max, step: max / 2, fn: t => M.at(tr, t)[k], upto: o.upto, at,
        tangent: o.gradient && p && k !== 'a' ? (k === 'x' ? p.v : p.a) : undefined, area: o.area && k !== 'x' });
    });
  }
  root.MotionDraw = { COL, plot, track, stack, nice };
})(window);
