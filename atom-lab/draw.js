// Atom and Crystal Lab drawings: shell atoms, rotating lattices, whole crystals and orbital shapes.
(function (root) {
  'use strict';
  const G = root.Stage;
  const EL = '#ffd166', GIVEN = '#ff9f5a', POS = '#ff8a7a', NEG = '#6cc3ff';
  const ctx = () => G.ctx;
  function ring(x, y, r, colour, width, dash) { const c = ctx(); c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = colour; c.lineWidth = width || 2; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); }

  // ---- an atom drawn with shells ------------------------------------------------------------
  const rad = i => 36 + i * 23;
  // where electron k of n sits on shell i
  const spot = (x, y, i, k, n) => { const a = -Math.PI / 2 + (k / n) * Math.PI * 2 + i * 0.35; return [x + Math.cos(a) * rad(i), y + Math.sin(a) * rad(i)]; };
  // counts: electrons on each shell. o: { z, sym, minShells, given (orange electrons on the outer shell), hideLast }
  function atom(x, y, counts, o) {
    const n = Math.max(counts.length, o.minShells || 0);
    for (let i = 0; i < n; i++) ring(x, y, rad(i), i < counts.length && counts[i] ? '#48647c' : '#33475a', 2, i < counts.length && counts[i] ? [] : [4, 6]);
    G.dot(x, y, 22, '#b34a5e'); G.text(o.sym, x, y - 6, 17, '#fff', 'center', 800); G.text(o.z + '+', x, y + 11, 12, '#ffe0e4', 'center', 700);
    counts.forEach((c, i) => {
      for (let k = 0; k < c; k++) {
        const [px, py] = spot(x, y, i, k, Math.max(c, o.slots && o.slots[i] || 0));
        G.dot(px, py, 6.5, o.given && i === counts.length - 1 && k >= c - o.given ? GIVEN : EL);
      }
      // empty seats on the outer shell
      if (o.slots && o.slots[i] > c) for (let k = c; k < o.slots[i]; k++) { const [px, py] = spot(x, y, i, k, o.slots[i]); ring(px, py, 6.5, '#9fb4c6', 1.5, [2, 3]); }
    });
  }

  // ---- 3D -----------------------------------------------------------------------------------
  function turn(p, yaw, pitch) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy;
    return [x, p[1] * cp - z0 * sp, p[1] * sp + z0 * cp];
  }
  const shade = (hex, f) => '#' + [1, 3, 5].map(i => Math.round(Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
  function ball(x, y, r, colour) {
    const c = ctx(), g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, shade(colour, 1.45)); g.addColorStop(1, shade(colour, 0.6));
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill();
  }
  const RADII = { NaCl: [.24, .36], MgO: [.2, .34], MgCl2: [.2, .34], CaF2: [.28, .28], Na2O: [.26, .34], CsCl: [.46, .5], TiO2: [.2, .32] };
  // o: { key, x, y, size (pixels across), yaw, pitch, links, labels, pick (index or -1), near (indexes) }
  function lattice(ions, o) {
    const L = root.AtomModel.LATTICES[o.key];
    const mid = ['x', 'y', 'z'].map(k => (Math.min(...ions.map(i => i[k])) + Math.max(...ions.map(i => i[k]))) / 2);
    const rel = ions.map(i => [i.x - mid[0], i.y - mid[1], i.z - mid[2]]);
    const R = Math.max(1.2, ...rel.map(p => Math.hypot(...p))), s = Math.min(o.size / (2 * R + 0.8), 120);
    const P = rel.map(p => { const q = turn(p, o.yaw, o.pitch), k = 1 + q[2] / (R * 9); return [o.x + q[0] * s * k, o.y + q[1] * s * k, q[2], k]; });
    const picked = o.pick >= 0, near = new Set(o.near || []);
    const items = P.map((p, i) => ({ z: p[2], i }));
    if (o.links) {
      if (!o.cache.links) { o.cache.links = []; ions.forEach((a, i) => { if (a.t === 'p') root.AtomModel.neighbours(ions, i).forEach(j => o.cache.links.push([i, j])); }); }
      o.cache.links.forEach(([i, j]) => items.push({ z: (P[i][2] + P[j][2]) / 2, link: [i, j] }));
    }
    items.sort((a, b) => a.z - b.z);
    items.forEach(it => {
      if (it.link) { const [i, j] = it.link; if (!picked) G.line([[P[i][0], P[i][1]], [P[j][0], P[j][1]]], 'rgba(200,220,240,.28)', 2); return; }
      const i = it.i, a = ions[i], p = P[i], r = RADII[o.key][a.t === 'p' ? 0 : 1] * s * p[3];
      const lit = !picked || i === o.pick || near.has(i);
      ctx().globalAlpha = lit ? 1 : 0.14;
      ball(p[0], p[1], r, a.t === 'p' ? POS : NEG);
      if (o.labels && r > 13) G.text(a.t === 'p' ? L.plus : L.minus, p[0], p[1], Math.min(17, r * 0.72), '#08121e', 'center', 800);
      ctx().globalAlpha = 1;
      if (i === o.pick) ring(p[0], p[1], r + 4, '#fff', 3);
    });
    if (picked) near.forEach(j => G.line([[P[o.pick][0], P[o.pick][1]], [P[j][0], P[j][1]]], '#ffd166', 3, [7, 5]));
    return P;
  }

  // ---- whole crystals -----------------------------------------------------------------------
  // Convex shapes: faces are found from the corner points.
  function hull(V) {
    const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const faces = [], seen = new Set();
    for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) for (let k = j + 1; k < V.length; k++) {
      let n = cross(sub(V[j], V[i]), sub(V[k], V[i])); const len = Math.hypot(...n); if (len < 1e-6) continue; n = n.map(v => v / len);
      const d = V.map(v => dot(n, sub(v, V[i])));
      if (d.some(v => v > 1e-6)) { if (d.some(v => v < -1e-6)) continue; n = n.map(v => -v); }
      const on = d.map((v, m) => (Math.abs(v) < 1e-6 ? m : -1)).filter(m => m >= 0), key = on.join();
      if (seen.has(key)) continue; seen.add(key);
      const c = [0, 1, 2].map(x => on.reduce((t, m) => t + V[m][x], 0) / on.length), u = sub(V[on[0]], c), w = cross(n, u);
      on.sort((a, b) => Math.atan2(dot(sub(V[a], c), w), dot(sub(V[a], c), u)) - Math.atan2(dot(sub(V[b], c), w), dot(sub(V[b], c), u)));
      faces.push({ n, pts: on.map(m => V[m]) });
    }
    return faces;
  }
  const signs = (x, y, z) => [-x, x].flatMap(a => [-y, y].flatMap(b => [-z, z].map(c => [a, b, c])));
  const axes = r => [[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]];
  const hex = (r, y0, h) => [0, 1, 2, 3, 4, 5].flatMap(i => [y0 - h, y0 + h].map(y => [Math.cos(i * Math.PI / 3) * r, y, Math.sin(i * Math.PI / 3) * r]));
  const SHAPES = {
    cube: [hull(signs(1, 1, 1))],
    octahedron: [hull(axes(1.6))],
    dodecahedron: [hull(signs(.75, .75, .75).concat(axes(1.5)))],
    flakes: [-0.55, -0.18, 0.19, 0.56].map((y, i) => hull(hex(1.55 - (i % 2) * 0.2, y, 0.07))),
    prism: [hull(signs(.45, 1.35, .45).concat([[0, 1.85, 0], [0, -1.85, 0]]))],
  };
  function crystal(shape, x, y, s, yaw, pitch, colour) {
    const faces = SHAPES[shape].flat().map(f => ({ n: turn(f.n, yaw, pitch), pts: f.pts.map(p => turn(p, yaw, pitch)) }));
    faces.sort((a, b) => a.pts.reduce((t, p) => t + p[2], 0) / a.pts.length - b.pts.reduce((t, p) => t + p[2], 0) / b.pts.length);
    const c = ctx();
    faces.forEach(f => {
      if (f.n[2] <= 0) return;
      c.beginPath(); f.pts.forEach((p, i) => (i ? c.lineTo(x + p[0] * s, y + p[1] * s) : c.moveTo(x + p[0] * s, y + p[1] * s))); c.closePath();
      c.fillStyle = shade(colour || '#a8cfe6', 0.5 + 0.55 * Math.max(0, f.n[0] * -0.4 + f.n[1] * -0.6 + f.n[2] * 0.7)); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 1.5; c.stroke();
    });
  }

  // ---- orbital shapes -----------------------------------------------------------------------
  // Real angular functions. Each lobe is drawn as a surface of dots, coloured by the sign of the wave.
  const ORBITALS = {
    s: [['s', () => 1]],
    p: [['px', (x) => x], ['py', (x, y) => y], ['pz', (x, y, z) => z]],
    d: [['dxy', (x, y) => x * y], ['dxz', (x, y, z) => x * z], ['dyz', (x, y, z) => y * z], ['dx²−y²', (x, y) => x * x - y * y], ['dz²', (x, y, z) => 3 * z * z - 1]],
    f: [['fz³', (x, y, z) => z * (5 * z * z - 3)], ['fxz²', (x, y, z) => x * (5 * z * z - 1)], ['fyz²', (x, y, z) => y * (5 * z * z - 1)], ['fxyz', (x, y, z) => x * y * z], ['fz(x²−y²)', (x, y, z) => z * (x * x - y * y)], ['fx³', (x, y) => x * (x * x - 3 * y * y)], ['fy³', (x, y) => y * (3 * x * x - y * y)]],
  };
  const SPHERE = Array.from({ length: 1500 }, (_, i) => { const z = 1 - 2 * (i + 0.5) / 1500, r = Math.sqrt(1 - z * z), a = i * 2.399963; return [r * Math.cos(a), r * Math.sin(a), z]; });
  const clouds = {};
  function cloud(type, k) {
    const id = type + k;
    if (!clouds[id]) {
      const f = ORBITALS[type][k][1], v = SPHERE.map(p => f(...p)), max = Math.max(...v.map(Math.abs));
      clouds[id] = SPHERE.map((p, i) => { const r = type === 's' ? 0.72 : Math.abs(v[i]) / max; return r < 0.06 ? null : { p: [p[0] * r, -p[2] * r, p[1] * r], plus: v[i] >= 0 }; }).filter(Boolean);
    }
    return clouds[id];
  }
  function orbital(type, k, x, y, s, yaw, pitch) {
    const axis = [['x', [1.2, 0, 0]], ['y', [0, 0, 1.2]], ['z', [0, -1.2, 0]]];
    axis.forEach(([n, p]) => { const a = turn(p, yaw, pitch), b = turn(p.map(v => -v), yaw, pitch); G.line([[x + a[0] * s, y + a[1] * s], [x + b[0] * s, y + b[1] * s]], '#3d566d', 2); G.text(n, x + a[0] * s * 1.08, y + a[1] * s * 1.08, 16, '#9fb4c6'); });
    cloud(type, k).map(d => ({ q: turn(d.p, yaw, pitch), plus: d.plus })).sort((a, b) => a.q[2] - b.q[2]).forEach(d => {
      const near = (d.q[2] + 1) / 2;
      G.dot(x + d.q[0] * s, y + d.q[1] * s, 2 + near * 2.2, shade(d.plus ? '#ffb14e' : '#6cc3ff', 0.45 + near * 0.7));
    });
    G.dot(x, y, 4, '#fff');
  }

  root.AtomDraw = { atom, spot, rad, ring, ball, lattice, crystal, orbital, ORBITALS, EL, GIVEN, POS, NEG };
})(window);
