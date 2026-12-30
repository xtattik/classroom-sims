// Molecule Builder pictures: the grid with every atom drawn, and skeletal structures.
(function (root) {
  'use strict';
  const G = root.Stage, M = root.Mol, { text, line, box, dot } = G;
  const WHITE = '#eef6fb', DIM = '#9fb4c6', GOLD = '#ffd166';
  const COL = { C: '#c9d6e2', O: '#ff8f8f', F: '#9be8d8', Cl: '#a6e36e', Br: '#e39a5b', I: '#c09bff' };
  const DIR = [[1, 0], [0, -1], [0, 1], [-1, 0]];
  const at = (o, a) => [o.x + (a.x + 0.5) * o.cell, o.y + (a.y + 0.5) * o.cell];
  function bond(p, q, n, w, gap, col) {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d * gap, ny = (q[0] - p[0]) / d * gap;
    (n === 1 ? [0] : n === 2 ? [-0.5, 0.5] : [-1, 0, 1]).forEach(k => line([[p[0] + nx * k, p[1] + ny * k], [q[0] + nx * k, q[1] + ny * k]], col, w));
  }
  // directions the hydrogens point in: spaces with no neighbour, away from the bonds first
  function hyd(m, i, near) {
    const a = m.atoms[i], taken = near[i].map(([j]) => DIR.findIndex(d => a.x + d[0] === m.atoms[j].x && a.y + d[1] === m.atoms[j].y)), n = M.free(m, i);
    const order = near[i].length === 1 ? [3 - taken[0], 1, 2, 0, 3] : [1, 2, 0, 3];
    return [...new Set(order)].filter(k => !taken.includes(k)).slice(0, n);
  }
  // o: { x, y, cell, sel, slots: [[x, y]], num: chain, tag: { atom: text } }
  function grid(m, o) {
    const near = M.graph(m), c = o.cell, num = o.num || [];
    for (let k = 1; k < num.length; k++) line([at(o, m.atoms[num[k - 1]]), at(o, m.atoms[num[k]])], 'rgba(255,209,102,.38)', c * 0.46);
    if (num.length) num.forEach(i => dot(...at(o, m.atoms[i]), c * 0.23, 'rgba(255,209,102,.38)'));
    m.bonds.forEach(b => bond(at(o, m.atoms[b.a]), at(o, m.atoms[b.b]), b.o, c * 0.05, c * 0.12, WHITE));
    m.atoms.forEach((a, i) => { const p = at(o, a); hyd(m, i, near).forEach(k => { const q = [p[0] + DIR[k][0] * c * 0.41, p[1] + DIR[k][1] * c * 0.41]; line([p, [p[0] + DIR[k][0] * c * 0.3, p[1] + DIR[k][1] * c * 0.3]], '#7f95a9', c * 0.03); text('H', q[0], q[1] + 1, c * 0.2, '#a9bccd', 'center', 700); }); });
    m.atoms.forEach((a, i) => {
      const p = at(o, a); if (o.sel === i) { dot(...p, c * 0.27, GOLD); }
      dot(...p, c * 0.215, COL[a.el]); text(a.el, p[0], p[1] + 1, c * (a.el.length > 1 ? 0.22 : 0.27), '#10202f', 'center', 800);
    });
    num.forEach((i, k) => { const p = at(o, m.atoms[i]); dot(p[0] + c * 0.25, p[1] - c * 0.25, c * 0.12, GOLD); text(String(k + 1), p[0] + c * 0.25, p[1] - c * 0.25 + 1, c * 0.18, '#10202f', 'center', 800); });
    (o.slots || []).forEach(([x, y]) => { const p = at(o, { x, y }); G.ctx.beginPath(); G.ctx.arc(p[0], p[1], c * 0.18, 0, 7); G.ctx.fillStyle = '#1d3a50'; G.ctx.fill(); G.ctx.strokeStyle = GOLD; G.ctx.lineWidth = 2; G.ctx.stroke(); text('+', p[0], p[1], c * 0.28, GOLD, 'center', 800); });
  }
  // fits a skeletal structure into a box
  // turn the drawing, in steps of 60 degrees, so the molecule is as wide and flat as possible
  function level(m, pts) {
    const span = (q, k) => Math.max(...q.map(p => p[k])) - Math.min(...q.map(p => p[k]));
    const all = [0, 1, -1].map(n => { const k = Math.cos(n * Math.PI / 3), s = Math.sin(n * Math.PI / 3); return pts.map(p => [p[0] * k - p[1] * s, p[0] * s + p[1] * k]); });
    return all.sort((a, b) => (span(a, 1) - span(a, 0)) - (span(b, 1) - span(b, 0)))[0];
  }
  const cache = new Map();
  function skel(m, x, y, w, h, o) {
    o = o || {}; const col = o.col || WHITE;
    if (!m.atoms.length) return;
    if (m.atoms.length === 1) { text(m.atoms[0].el === 'C' ? 'CH₄' : 'H₂O', x + w / 2, y + h / 2, Math.min(34, h * 0.5), col, 'center', 800); return; }
    const key = JSON.stringify([m.atoms.map(a => a.el), m.bonds, m.cis]); if (!cache.has(key)) { if (cache.size > 300) cache.clear(); cache.set(key, level(m, M.skeleton(m))); }
    const at0 = cache.get(key), near = M.graph(m), xs = at0.map(p => p[0]), ys = at0.map(p => p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const u = Math.min(o.unit || 60, w / (maxx - minx + 1.3), h / (maxy - miny + 1.1)), P = at0.map(p => [x + w / 2 + (p[0] - (minx + maxx) / 2) * u, y + h / 2 + (p[1] - (miny + maxy) / 2) * u]);
    const lab = i => { const e = m.atoms[i].el; return e === 'C' ? '' : e === 'O' && M.free(m, i) ? 'OH' : e; };
    const num = o.num || [];
    for (let k = 1; k < num.length; k++) line([P[num[k - 1]], P[num[k]]], 'rgba(255,209,102,.35)', u * 0.34);
    m.bonds.forEach(b => {
      let p = P[b.a], q = P[b.b]; const cut = (a, c) => [a[0] + (c[0] - a[0]) * 0.28, a[1] + (c[1] - a[1]) * 0.28], p2 = lab(b.a) ? cut(p, q) : p, q2 = lab(b.b) ? cut(q, p) : q;
      const w1 = Math.max(2, u * 0.07);
      if (b.o === 2 && near[b.a].length > 1 && near[b.b].length > 1) {      // second line on the inside of the zigzag
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d]; let s = 0;
        [[b.a, b.b, p], [b.b, b.a, q]].forEach(([i, j, r]) => near[i].forEach(([k]) => { if (k !== j) s += (P[k][0] - r[0]) * n[0] + (P[k][1] - r[1]) * n[1]; }));
        const g = (s < 0 ? -1 : 1) * u * 0.15, t = 0.12; line([p2, q2], col, w1);
        line([[p2[0] + (q2[0] - p2[0]) * t + n[0] * g, p2[1] + (q2[1] - p2[1]) * t + n[1] * g], [q2[0] - (q2[0] - p2[0]) * t + n[0] * g, q2[1] - (q2[1] - p2[1]) * t + n[1] * g]], col, w1);
      } else bond(p2, q2, b.o, w1, u * 0.14, col);
    });
    m.atoms.forEach((a, i) => { const t = lab(i); if (!t) return; const left = t === 'OH' && near[i][0] && P[near[i][0][0]][0] > P[i][0] + 2; text(left ? 'HO' : t, P[i][0] + (t === 'OH' ? (left ? -1 : 1) * u * 0.14 : 0), P[i][1] + 1, Math.max(13, u * 0.4), COL[a.el], 'center', 800); });
    num.forEach((i, k) => {                                   // each number sits in the widest gap between the bonds
      const g = near[i].map(([j]) => Math.atan2(P[j][1] - P[i][1], P[j][0] - P[i][0])).sort((a, b) => a - b); if (!g.length) return;
      let w = 0, t = 0; g.forEach((a, q) => { const n = q + 1 < g.length ? g[q + 1] : g[0] + 2 * Math.PI; if (n - a > w) { w = n - a; t = (n + a) / 2; } });
      text(String(k + 1), P[i][0] + Math.cos(t) * u * 0.36, P[i][1] + Math.sin(t) * u * 0.36, Math.max(13, u * 0.3), GOLD, 'center', 800);
    });
    if (o.dots) P.forEach((p, i) => { if (m.atoms[i].el === 'C') dot(...p, u * 0.1, GOLD); });
  }
  root.MolDraw = { grid, skel, COL, DIR, GOLD, DIM, WHITE, at };
})(window);
