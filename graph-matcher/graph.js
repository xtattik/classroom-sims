// Graph Matcher: the pictures. Motion graphs and roads. The car, road and arrows come from the Stopping Distance Lab.
(function (root) {
  'use strict';
  const M = root.GraphModel, G = root.Stage, S = root.Scene, { text, line, box, dot } = G;
  const GOLD = '#ffd166', BLUE = '#63c3ff', PALE = '#cfe3ef', GREEN = '#7dffb0';
  const NAME = { d: 'Distance (m)', v: 'Speed (m/s)' };
  const niceMax = v => [10, 12, 16, 20, 24, 40, 60, 80, 100, 120, 160, 200, 240, 300, 400, 500].find(x => x >= v - 1e-9) || 600;

  const splits = max => ({ 10: 5, 60: 6, 100: 5, 120: 6, 240: 6, 300: 6, 500: 5, 600: 6 }[max] || 4); // equal steps that land on easy numbers

  // o: { x, y, w, h, kind, T, max, target, band, mine: [{ t, d, v }], upto, sections, title, colour, tick, tri, area, small, hi }
  // target is a trip or a recorded drive. upto stops the target line at that time.
  function plot(o) {
    const c = G.ctx, k = o.kind, big = o.small ? 15 : 17;
    box(o.x, o.y, o.w, o.h, 12, o.hi || '#1a2f43');
    const l = o.x + (o.small ? 42 : 62), r = o.x + o.w - (o.small ? 12 : 22), t = o.y + (o.title || (o.sections && G.on('labels')) ? 66 : 42), b = o.y + o.h - (o.small ? 48 : 50);
    const X = v => l + (r - l) * v / o.T, Y = v => b - (b - t) * v / o.max;
    if (o.title) text(o.title, o.x + o.w / 2, o.y + 20, 19, '#fff', 'center', 800);
    text(NAME[k], o.x + 12, o.y + (o.title ? 46 : 20), big, GOLD, 'left', 700); text('Time (s)', (l + r) / 2, o.y + o.h - 13, big, PALE);
    const step = o.T <= 8 ? 1 : o.small ? (o.T <= 14 ? 2 : 4) : o.T <= 14 ? 1 : 2, rows = splits(o.max);
    for (let i = 0; i <= rows; i++) { const v = o.max * i / rows; line([[l, Y(v)], [r, Y(v)]], 'rgba(255,255,255,.13)', 1); text(String(+v.toFixed(1)), l - 8, Y(v), big - 2, PALE, 'right'); }
    for (let v = 0; v <= o.T + 1e-9; v += step) { line([[X(v), t], [X(v), b]], 'rgba(255,255,255,.07)', 1); text(String(v), X(v), b + 15, big - 2, PALE); }
    line([[l, t], [l, b], [r, b]], '#a9c6d8', 2);
    c.save(); c.beginPath(); c.rect(l - 5, t - 6, r - l + 10, b - t + 12); c.clip();
    if (o.target) {
      const end = o.upto === undefined ? 1e9 : o.upto, pts = points(o.target, k, end).map(p => [X(p[0]), Y(p[1])]);
      if (o.area) { c.beginPath(); c.moveTo(X(0), b); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(pts[pts.length - 1][0], b); c.fillStyle = 'rgba(99,195,255,.28)'; c.fill(); }
      if (o.band && pts.length > 1) { const e = Y(0) - Y(M.TOL[k]); c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1] - e) : c.moveTo(p[0], p[1] - e))); [...pts].reverse().forEach(p => c.lineTo(p[0], p[1] + e)); c.closePath(); c.fillStyle = 'rgba(255,209,102,.2)'; c.fill(); }
      if (pts.length > 1) line(pts, o.colour || GOLD, o.small ? 4 : 5, o.band ? [12, 7] : []);
    }
    if (o.mine && o.mine.length > 1) { const every = Math.max(1, Math.floor(o.mine.length / 500)), pts = o.mine.filter((_, i) => i % every === 0 || i === o.mine.length - 1).map(p => [X(p.t), Y(p[k])]); line(pts, BLUE, 5); const e = pts[pts.length - 1]; dot(e[0], e[1], 7, '#fff'); }
    c.restore();
    if (o.at !== undefined && o.target) { const p = M.at(o.target, o.at); dot(X(o.at), Y(p[k]), 7, '#fff'); }
    if (o.sections && G.on('labels')) o.target.list.forEach((s, i) => { if (i) line([[X(s.t0), t], [X(s.t0), b]], 'rgba(255,255,255,.4)', 1.5, [4, 5]); box((X(s.t0) + X(s.t1)) / 2 - 14, t - 30, 28, 25, 7, 'rgba(255,255,255,.14)'); text(s.name, (X(s.t0) + X(s.t1)) / 2, t - 17, 17, '#fff', 'center', 800); });
    if (o.tri) {
      const [t0, t1] = o.tri, p = M.at(o.target, t0)[k], q = M.at(o.target, t1 - 1e-6)[k], up = q >= p;
      line([[X(t0), Y(p)], [X(t1), Y(p)], [X(t1), Y(q)]], GREEN, 3, [7, 5]);
      text(`run ${M.num(t1 - t0)} s`, (X(t0) + X(t1)) / 2, Y(p) + (up ? 1 : -1) * 18 * (Y(p) + 24 > b && up ? -1 : 1), 18, GREEN, 'center', 800);
      const mid = (Y(p) + Y(q)) / 2, lab = `${k === 'd' ? 'rise' : 'change'} ${M.num(q - p)} ${k === 'd' ? 'm' : 'm/s'}`; text(lab, X(t1) - 10, up ? mid + 20 : mid - 20, 18, GREEN, 'right', 800);
    }
    return { X, Y, l, r, t, b };
  }
  function points(tr, k, end) {
    const out = [];
    if (tr.samples) { const every = Math.max(1, Math.floor(tr.samples.length / 400)); tr.samples.forEach((s, i) => { if (s.t <= end && (i % every === 0 || i === tr.samples.length - 1)) out.push([s.t, s[k]]); }); return out; }
    for (const s of tr.list) {
      if (s.t0 > end) break;
      for (let i = 0; i <= 16; i++) { const u = s.T * i / 16, stop = s.t0 + u > end, w = stop ? end - s.t0 : u; out.push([s.t0 + w, k === 'd' ? s.d0 + s.v0 * w + s.a * w * w / 2 : s.v0 + s.a * w]); if (stop) break; }
    }
    return out;
  }

  // The outline of the car the target graph describes.
  function ghost(x, y) {
    const c = G.ctx, L = S.LONG; c.save(); c.translate(x, y); c.setLineDash([7, 5]); c.lineWidth = 3; c.strokeStyle = GOLD; c.beginPath(); c.moveTo(-L, -10); c.lineTo(-L, -34); c.lineTo(-L + 22, -36); c.lineTo(-L + 44, -55); c.lineTo(-46, -55); c.lineTo(-26, -37); c.lineTo(0, -24); c.lineTo(0, -10); c.closePath(); c.stroke(); c.restore();
    if (G.on('labels')) text('target', x - L / 2, y - 68, 16, GOLD, 'center', 800);
  }
  // The whole trip fits on the road. The bumper sits on the distance scale.
  function road(o) {
    const x0 = 140, ppm = (940 - x0) / o.max, X = d => x0 + Math.min(o.max * 1.04, d) * ppm, y = S.backdrop(o.y, o.h - 28, 'dry', 0), by = o.y + o.h - 24;
    if (o.ghost !== undefined) ghost(X(o.ghost), y);
    S.car(X(o.d), y, { roll: o.d * ppm, brake: o.brake, colour: o.colour, dark: o.dark });
    if (G.on('numbers')) { speedo(X(o.d) - S.LONG / 2, y - 88, o.v); const n = splits(o.max); for (let i = 0; i <= n; i++) { const v = o.max * i / n; line([[X(v), by], [X(v), by + 7]], PALE, 2); text(`${+v.toFixed(0)}${i === n ? ' m' : ''}`, X(v), by + 17, 15, PALE); } }
    return y;
  }
  // The camera follows the car. Posts pass every 20 m.
  function follow(o) {
    const ppm = 9, x = 560, y = S.backdrop(o.y, o.h, 'dry', o.d * ppm);
    for (let m = Math.max(0, Math.ceil((o.d - 70) / 20) * 20); m < o.d + 48; m += 20) { const px = x + (m - o.d) * ppm; if (px < 40 || px > 960) continue; line([[px, y - 14], [px, y - 52]], '#e9f2f7', 4); if (G.on('numbers')) { box(px - 28, y - 76, 56, 24, 5, '#2c6e49'); text(`${m} m`, px, y - 63, 15, '#fff', 'center', 700); } }
    if (o.ghost !== undefined) { const gx = x + (o.ghost - o.d) * ppm; if (gx > 60 && gx < 1050) ghost(gx, y); else text(gx < 500 ? '‹ target car is behind' : 'target car is ahead ›', gx < 500 ? 34 : 966, o.y + 24, 17, GOLD, gx < 500 ? 'left' : 'right', 800); }
    S.car(x, y, { roll: o.d * ppm, brake: o.brake }); if (G.on('numbers')) speedo(x - S.LONG / 2, y - 88, o.v);
    return y;
  }
  function speedo(x, y, v) { box(x - 48, y, 96, 27, 8, 'rgba(8,14,22,.85)'); text(`${Math.abs(v).toFixed(1)} m/s`, x, y + 14, 18, '#fff', 'center', 800); }
  root.Draw = { plot, road, follow, ghost, niceMax, GOLD, BLUE, PALE, GREEN };
})(window);
