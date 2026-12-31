// Pictures for the molecule builder: skeletal structures, with room to build on.
(function (root) {
  'use strict';
  const G = root.Stage, M = root.Mol, { text, line, dot } = G;
  const WHITE = '#eef6fb', DIM = '#9fb4c6', GOLD = '#ffd166', GREEN = '#7dffb0', BLUE = '#7cc7ff';
  const COL = { C: '#dbe6ef', O: '#ff9a9a', N: '#8fc4ff', S: '#ffe27a', F: '#9be8d8', Cl: '#a6e36e', Br: '#efab70', I: '#cbaaff' };
  // where everything goes in a box: { at(i), to(point), back(x, y), u }. extra: more points that have to fit
  function view(pts, x, y, w, h, unit, extra) {
    const all = pts.concat(extra || []), xs = all.map(p => p[0]), ys = all.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
    const u = Math.min(unit || 60, w / (b - a + 1.3), h / (d - c + 1.1)), to = p => [x + w / 2 + (p[0] - (a + b) / 2) * u, y + h / 2 + (p[1] - (c + d) / 2) * u];
    return { u, to, at: i => to(pts[i]) };
  }
  const gaps = as => { const g = as.slice().sort((p, q) => p - q); return g.map((a, i) => { const n = i + 1 < g.length ? g[i + 1] : g[0] + 2 * Math.PI; return { size: n - a, mid: (n + a) / 2 }; }).sort((p, q) => q.size - p.size); };
  const S = n => M.sub(n);
  // o: { pts, unit, num: atoms in order, glow: { atom: colour }, every, sel, slots: [[x, y]], extra }
  function skel(m, x, y, w, h, o) {
    o = o || {}; if (!m.atoms.length) return null;
    const pts = o.pts || M.layout(m), near = M.graph(m), V = view(pts, x, y, w, h, o.unit, o.slots), u = V.u, P = pts.map(V.to), ring = M.ringOf(m, near), one = m.atoms.filter(a => a.el === 'C').length === 1;
    const mid = ring && ring.reduce((s, i) => [s[0] + P[i][0] / ring.length, s[1] + P[i][1] / ring.length], [0, 0]), ang = (i, j) => Math.atan2(P[j][1] - P[i][1], P[j][0] - P[i][0]);
    const lab = i => m.atoms[i].el !== 'C' || o.every || one || (o.sel === i && m.atoms.length === 1), num = o.num || [], glow = o.glow || {};
    Object.keys(glow).forEach(i => dot(...P[i], u * 0.36, glow[i]));
    m.bonds.forEach(b => { if (glow[b.a] && glow[b.a] === glow[b.b]) line([P[b.a], P[b.b]], glow[b.a], u * 0.5); });
    num.forEach((i, k) => { const j = k ? num[k - 1] : ring && ring.includes(i) && num.length > 2 ? num[num.length - 1] : i; if (j !== i) line([P[j], P[i]], 'rgba(255,209,102,.34)', u * 0.34); });
    if (num.length === 1) dot(...P[num[0]], u * 0.24, 'rgba(255,209,102,.34)');
    m.bonds.forEach(b => {
      const p = P[b.a], q = P[b.b], w1 = Math.max(2, u * 0.065), cut = (a, c, i) => { const k = !lab(i) ? 0 : m.atoms[i].el === 'C' ? 0.34 : 0.27; return [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k]; }, p2 = cut(p, q, b.a), q2 = cut(q, p, b.b);
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d], off = (k, t) => line([[p2[0] + (q2[0] - p2[0]) * t + n[0] * k, p2[1] + (q2[1] - p2[1]) * t + n[1] * k], [q2[0] - (q2[0] - p2[0]) * t + n[0] * k, q2[1] - (q2[1] - p2[1]) * t + n[1] * k]], WHITE, w1);
      if (b.o === 2 && near[b.a].length > 1 && near[b.b].length > 1) {        // the second line goes inside the ring, or inside the bend of the chain
        let s = 0; if (ring && ring.includes(b.a) && ring.includes(b.b)) s = (mid[0] - p[0]) * n[0] + (mid[1] - p[1]) * n[1];
        else [[b.a, b.b, p], [b.b, b.a, q]].forEach(([i, j, r]) => near[i].forEach(([k]) => { if (k !== j) s += (P[k][0] - r[0]) * n[0] + (P[k][1] - r[1]) * n[1]; }));
        off(0, 0); off((s < 0 ? -1 : 1) * u * 0.15, 0.13);
      } else (b.o === 1 ? [0] : b.o === 2 ? [-0.5, 0.5] : [-1, 0, 1]).forEach(k => off(k * u * 0.15, 0));
    });
    if (o.sel !== undefined && o.sel >= 0) { const c = G.ctx, r = u * (lab(o.sel) ? 0.34 : 0.17); c.beginPath(); c.arc(...P[o.sel], r, 0, 7); if (!lab(o.sel)) { c.fillStyle = GOLD; c.fill(); } c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke(); }
    m.atoms.forEach((a, i) => {
      if (!lab(i)) return; const [px, py] = P[i], f = M.free(m, i), H = f ? 'H' + S(f) : '', fs = Math.max(13, u * (a.el === 'C' ? 0.3 : 0.38)), col = COL[a.el], nb = near[i];
      if (nb.length > 1 && f && a.el !== 'C') { const g = gaps(nb.map(([j]) => ang(i, j)))[0].mid; text(a.el, px, py + 1, fs, col, 'center', 800); text(H, px + Math.cos(g) * fs * 0.95, py + Math.sin(g) * fs * 0.95 + 1, fs, col, 'center', 800); return; }
      const left = nb.length > 0 && nb.reduce((s, [j]) => s + P[j][0] - px, 0) > 2, t = a.el + H, L = left ? H + a.el : t; G.ctx.font = `800 ${fs}px system-ui, sans-serif`;
      const half = G.ctx.measureText(a.el).width / 2; if (a.el === 'C' && nb.length > 1) text(t, px, py + 1, fs, col, 'center', 800); else text(L, px + (left ? half : -half), py + 1, fs, col, left ? 'right' : 'left', 800);
    });
    num.forEach((i, k) => {
      const as = near[i].map(([j]) => ang(i, j)), g = as.length ? gaps(as)[0].mid : -Math.PI / 2, r = u * (lab(i) ? 0.5 : 0.36), s = Math.max(14, u * 0.27);
      text(String(k + 1), P[i][0] + Math.cos(g) * r, P[i][1] + Math.sin(g) * r + 1, s, GOLD, 'center', 800);
    });
    if (o.dots) P.forEach((p, i) => { if (m.atoms[i].el === 'C') dot(...p, u * 0.1, GOLD); });
    (o.slots || []).forEach((s, k) => { const p = V.to(s); line([P[o.sel], p], 'rgba(255,209,102,.3)', 2, [5, 6]); G.ctx.beginPath(); G.ctx.arc(p[0], p[1], 21, 0, 7); G.ctx.fillStyle = '#1d3a50'; G.ctx.fill(); G.ctx.strokeStyle = GOLD; G.ctx.lineWidth = 2; G.ctx.stroke(); text('ABCDEF'[k], p[0], p[1] + 1, 21, GOLD, 'center', 800); });
    return { ...V, P };
  }
  root.MolDraw = { skel, view, gaps, COL, GOLD, DIM, WHITE, GREEN, BLUE };
})(window);
