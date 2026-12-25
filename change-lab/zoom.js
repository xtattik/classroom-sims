// The particle close-ups. Every atom is followed from start to finish, so the counts on the screen are real counts.
// The candle and bicarb reactions come from conservation-lab/particles.js.
(function (root) {
  'use strict';
  const P = root.MassParticles || require('../conservation-lab/particles.js');
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  // 4 Fe + 3 O2 -> 2 Fe2O3, twice.
  const o2 = [[-7, 0], [7, 0]], ox = (x, y) => [['Fe', x - 13, y], ['Fe', x + 13, y], ['O', x - 26, y - 13], ['O', x, y - 14], ['O', x + 26, y - 13]];
  const A = ox(0, -14), B = ox(0, 24);
  P.UNITS.rust = { n: 2, slots: [[-62, 0], [62, 0]], atoms: [
    ['Fe', 's', -18, -14, 's', A[0][1], A[0][2]], ['Fe', 's', 18, -14, 's', A[1][1], A[1][2]], ['Fe', 's', -18, 20, 's', B[0][1], B[0][2]], ['Fe', 's', 18, 20, 's', B[1][1], B[1][2]],
    ...[[A[2], A[3]], [A[4], B[2]], [B[3], B[4]]].flatMap((to, i) => to.map((t, j) => ['O', 'i' + i, ...o2[j], 's', t[1], t[2]]))] };
  const KEY = { candle: 'candle', bicarb: 'bicarb', wool: 'rust' }, W = 262, H = 212;
  const WATER = [['H', -9, 7], ['O', 0, 0], ['H', 9, 7]];

  // ---- physical changes: whole molecules that only move -------------------------------------------------------------
  const N = 12, home = i => [-99 + (i % 6) * 39.6 + (i > 5 ? 8 : 0), 84 - Math.floor(i / 6) * 32], far = i => [-93 + (i % 4) * 62 + (rnd(i * 3 + 1) - 0.5) * 18, -74 + ((i * 5) % 3) * 70 + (rnd(i + 40) - 0.5) * 18];
  function boil(p, clock) { // list of molecules: { atoms, x, y, a }
    return Array.from({ length: N }, (_, i) => { const t = ease((p * 1.5 - (i / N) * 0.5)), h = home(i), f = far(i), wob = 2 + 4 * t; return { kind: 'water', x: h[0] + (f[0] - h[0]) * t + Math.sin(clock * (1.4 + t) + i * 2) * wob, y: h[1] + (f[1] - h[1]) * t + Math.cos(clock * (1.2 + t) + i) * wob, a: Math.sin(i * 2.1) * (0.5 + 2 * t) + clock * 0.5 * t }; });
  }
  function sugar(p, clock) {
    const s = Array.from({ length: 6 }, (_, i) => { const t = ease(p * 1.6 - (5 - i) * 0.12), h = [-38 + (i % 3) * 38, 88 - Math.floor(i / 3) * 34], f = [-92 + (i % 3) * 92 + (i > 2 ? 14 : -8), i > 2 ? -38 : 58]; return { kind: 'sugar', x: h[0] + (f[0] - h[0]) * t + Math.sin(clock + i * 2) * (1 + 3 * t), y: h[1] + (f[1] - h[1]) * t + Math.cos(clock * 1.1 + i) * (1 + 3 * t), a: 0 }; });
    const w = Array.from({ length: 14 }, (_, i) => { const t = ease(p * 1.4 - 0.2), h = [-108 + (i % 7) * 36, -82 + Math.floor(i / 7) * 44], f = i < 7 ? [-108 + i * 36, -84] : [-108 + (i - 7) * 36, 10]; return { kind: 'water', x: h[0] + (f[0] - h[0]) * t + Math.sin(clock * 1.3 + i) * 3, y: h[1] + (f[1] - h[1]) * t + Math.cos(clock * 1.2 + i * 3) * 4, a: Math.sin(i * 2.7) + clock * 0.2 }; });
    return [...w, ...s];
  }
  const atomsOf = m => WATER.map(([el, dx, dy]) => ({ el, x: m.x + dx * Math.cos(m.a) - dy * Math.sin(m.a), y: m.y + dx * Math.sin(m.a) + dy * Math.cos(m.a) }));
  const items = (id, p, clock) => (KEY[id] ? P.atoms(KEY[id], true, p, clock) : (id === 'boil' ? boil : sugar)(p, clock).flatMap(m => (m.kind === 'water' ? atomsOf(m) : [{ el: 'sugar', x: m.x, y: m.y }])));
  const count = list => list.reduce((o, a) => { o[a.el] = (o[a.el] || 0) + 1; return o; }, {});

  // ---- the three pictures to choose from. Exactly one is what happens. ----------------------------------------------
  // 'moved' = same groups, moved. 'joined' = same atoms, new groups. 'gone' = some of the atoms are missing.
  // Gases drift about, so for a still picture find a moment when no two atoms overlap much.
  const calm = {};
  function still(id, p) {
    const key = id + p; if (calm[key] !== undefined) return calm[key]; let best = -1;
    for (let t = 0; t < 60; t += 0.5) { const l = P.atoms(KEY[id], true, p, t); let d = 99; l.forEach((a, i) => { for (let j = 0; j < i; j++) d = Math.min(d, Math.hypot(a.x - l[j].x, a.y - l[j].y)); }); if (d > best + 0.01) { best = d; calm[key] = t; } }
    return calm[key];
  }
  function option(id, kind) {
    if (KEY[id]) { const end = P.atoms(KEY[id], true, 1, still(id, 1)); return kind === 'joined' ? end : kind === 'gone' ? end.filter((_, i) => i < end.length / 2) : P.atoms(KEY[id], true, 0, still(id, 0.0001)); }
    if (kind === 'moved') return items(id, 1, 3);
    if (kind === 'gone') return id === 'boil' ? items('boil', 1, 3).slice(0, 12) : items('sugar', 1, 3).filter(a => a.el !== 'sugar');
    if (id === 'boil') { const out = []; for (let i = 0; i < 12; i++) { const [x, y] = far(i); out.push({ el: 'H', x: x - 6, y }, { el: 'H', x: x + 6, y }); } for (let i = 0; i < 6; i++) { const x = -90 + i * 36, y = -62 + (i % 3) * 62; out.push({ el: 'O', x: x - 7, y }, { el: 'O', x: x + 7, y }); } return out; }
    const m = sugar(1, 3).map(q => ({ ...q, x: q.x * 0.82 })); return m.flatMap(q => (q.kind === 'water' ? [] : [{ el: 'sugar', x: q.x, y: q.y }, ...atomsOf({ x: q.x - 24, y: q.y - 12, a: 0.4 }), ...atomsOf({ x: q.x + 24, y: q.y + 12, a: 2 })])).concat(atomsOf({ x: 0, y: 92, a: 0 }), atomsOf({ x: 70, y: 96, a: 1 }));
  }
  function draw(S, list, x, y, k) { // k: scale. x, y: the middle of the box
    const c = S.ctx, R = { H: 6, C: 9, O: 9, Na: 11, Fe: 12, sugar: 15 }; c.save(); c.translate(x, y); c.scale(k, k); S.box(-W / 2, -H / 2, W, H, 10, '#0d1c2a'); c.strokeStyle = '#a9c6d8'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, 10); c.stroke();
    c.beginPath(); c.roundRect(-W / 2, -H / 2, W, H, 10); c.clip();
    [...list].sort((a, b) => R[b.el] - R[a.el]).forEach(a => { if (a.el !== 'sugar') return P.atom(S, a.el, a.x, a.y); c.beginPath(); for (let j = 0; j < 6; j++) { const t = j * Math.PI / 3 + 0.52; c.lineTo(a.x + Math.cos(t) * 17, a.y + Math.sin(t) * 17); } c.closePath(); c.fillStyle = '#f3e3b5'; c.fill(); c.strokeStyle = '#a88a3c'; c.lineWidth = 2; c.stroke(); S.text('sugar', a.x, a.y + 0.5, 9.5, '#4a3a10', 'center', 800); });
    c.restore();
  }
  const NAME = { H: 'hydrogen', C: 'carbon', O: 'oxygen', Na: 'sodium', Fe: 'iron', sugar: 'sugar' };
  function tally(S, list, x, y, w) { // a row of counts
    const n = count(list), els = Object.keys(n), step = Math.min(132, w / els.length), x0 = x - (els.length - 1) * step / 2;
    els.forEach((e, i) => { const X = x0 + i * step; if (e === 'sugar') S.dot(X - 16, y, 11, '#f3e3b5'); else P.atom(S, e, X - 16, y, 1.15); S.text(n[e], X + 12, y + 1, 25, '#fff', 'center', 800); S.text(e === 'sugar' ? 'whole sugars' : NAME[e], X, y + 28, 16, '#cfe3ef', 'center', 650); });
  }
  const api = { items, option, count, draw, tally, W, H, KEY };
  if (typeof module !== 'undefined') module.exports = api; else root.ChangeZoom = api;
})(typeof window === 'undefined' ? {} : window);
