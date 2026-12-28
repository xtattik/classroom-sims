// Shapes and Forces: pictures. 3D molecules, electron dot diagrams and boxes full of molecules.
(function (root) {
  'use strict';
  const G = root.Stage, M = root.ShapesModel, EL = M.EL;
  const WHITE = '#eef6fb', GOLD = '#ffd166', PINK = '#ff9ecb', PALE = '#8fb8d8', LILAC = '#c9a7ff', ORANGE = '#ff9f45';

  function ball(x, y, r, colour, label) {
    const g = G.ctx, shade = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    shade.addColorStop(0, '#ffffff'); shade.addColorStop(0.25, colour); shade.addColorStop(1, colour);
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = shade; g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(x, y, r, 0.1, Math.PI - 0.1); g.quadraticCurveTo(x, y + r * 0.45, x + r * Math.cos(0.1), y + r * Math.sin(0.1)); g.fill();
    g.beginPath(); g.arc(x, y, r, 0, 7); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1.5; g.stroke();
    if (label) G.text(label, x, y + 1, Math.max(12, r * 0.85), '#10202e', 'center', 800);
  }
  function arrow(x1, y1, x2, y2, colour, width) {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 7 + (width || 3) * 1.5;
    G.line([[x1, y1], [x2, y2]], colour, width || 3);
    G.line([[x2 - h * Math.cos(a - 0.5), y2 - h * Math.sin(a - 0.5)], [x2, y2], [x2 - h * Math.cos(a + 0.5), y2 - h * Math.sin(a + 0.5)]], colour, width || 3);
  }

  // ---- a molecule in 3D ---------------------------------------------------------------------------
  const view = { yaw: 0.5, pitch: 0.28, spin: true };
  function rotate([x, y, z]) {
    const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw), cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    return [x1, y * cp - z1 * sp, y * sp + z1 * cp];
  }
  // o: { x, y, s (pixels per unit), centre, outer: [[el, order]], dirs: { bonds, lone }, lone, angles, angleText, pulls, net, names }
  function molecule(o) {
    const g = G.ctx, P = p => { const [x, y, z] = rotate(p), k = 7 / (7 - z); return { x: o.x + x * o.s * k, y: o.y - y * o.s * k, z, k }; };
    const items = [], C = P([0, 0, 0]), far = o.far || 1.75;
    const atomR = e => EL[e][4] * o.s * 0.42;
    o.outer.forEach(([el, order], i) => {
      const d = o.dirs.bonds[i], end = P([d[0] * far, d[1] * far, d[2] * far]);
      items.push({ z: end.z / 2 - 0.001, draw() {
        const nx = -(end.y - C.y), ny = end.x - C.x, l = Math.hypot(nx, ny) || 1;
        for (let k = 0; k < order; k++) {
          const off = (k - (order - 1) / 2) * 13;
          G.line([[C.x + nx / l * off, C.y + ny / l * off], [end.x + nx / l * off, end.y + ny / l * off]], '#b9cbda', order > 1 ? 7 : 10);
        }
      } });
      items.push({ z: end.z, draw() { ball(end.x, end.y, atomR(el) * end.k, EL[el][3], el); } });
    });
    if (o.lone !== false) o.dirs.lone.forEach(d => {
      const tip = P([d[0] * 1.5, d[1] * 1.5, d[2] * 1.5]), mid = P([d[0] * 0.95, d[1] * 0.95, d[2] * 0.95]);
      items.push({ z: mid.z, draw() {
        const a = Math.atan2(tip.y - C.y, tip.x - C.x), along = Math.max(o.s * 0.4, Math.hypot(tip.x - C.x, tip.y - C.y) * 0.56);
        g.save(); g.translate(mid.x, mid.y); g.rotate(a);
        g.beginPath(); g.ellipse(0, 0, along, o.s * 0.4 * mid.k, 0, 0, 7); g.fillStyle = 'rgba(201,167,255,.34)'; g.fill(); g.strokeStyle = LILAC; g.lineWidth = 2; g.stroke();
        g.restore();
        const nx = Math.cos(a + Math.PI / 2) * o.s * 0.13, ny = Math.sin(a + Math.PI / 2) * o.s * 0.13;
        G.dot(mid.x + nx, mid.y + ny, 4.5, WHITE); G.dot(mid.x - nx, mid.y - ny, 4.5, WHITE);
      } });
    });
    items.push({ z: 0, draw() { ball(C.x, C.y, atomR(o.centre) * 1.05, EL[o.centre][3], o.centre); } });
    items.sort((a, b) => a.z - b.z).forEach(i => i.draw());

    if (o.angles && o.dirs.bonds.length > 1) {
      const a = o.dirs.bonds[0], b = o.dirs.bonds[1], full = M.angle(a, b) * Math.PI / 180, pts = [];
      // turn from a to b through the angle between them
      let side = [b[0] - a[0] * Math.cos(full), b[1] - a[1] * Math.cos(full), b[2] - a[2] * Math.cos(full)];
      if (Math.hypot(...side) < 0.02) side = [0, 1, 0];
      side = M.unit(side);
      for (let i = 0; i <= 24; i++) { const t = full * i / 24; pts.push(P([0, 1, 2].map(c => 0.95 * (a[c] * Math.cos(t) + side[c] * Math.sin(t))))); }
      G.line(pts.map(p => [p.x, p.y]), GOLD, 3, [6, 4]);
      const m = pts[12], lx = m.x + (m.x - C.x) * 0.42, ly = m.y + (m.y - C.y) * 0.42, t = o.angleText || `${Math.round(full * 1800 / Math.PI) / 10}°`;
      G.box(lx - t.length * 5 - 8, ly - 13, t.length * 10 + 16, 26, 8, 'rgba(10,22,36,.86)'); G.text(t, lx, ly, 17, GOLD, 'center', 800);
    }
    // bond dipoles: an arrow beside each bond, pointing at the atom that pulls harder
    if (o.pulls) o.pulls.forEach((k, i) => {
      if (Math.abs(k) < 0.15) return;
      const d = o.dirs.bonds[i], from = k > 0 ? 0.45 : 1.45, to = k > 0 ? 1.45 : 0.45, A = P(d.map(v => v * from)), B = P(d.map(v => v * to));
      const nx = -(B.y - A.y), ny = B.x - A.x, l = Math.hypot(nx, ny) || 1;
      arrow(A.x + nx / l * 24, A.y + ny / l * 24, B.x + nx / l * 24, B.y + ny / l * 24, ORANGE, 2 + Math.min(3, Math.abs(k) * 2));
    });
    if (o.net && Math.hypot(...o.net) > 0.25) {
      const u = M.unit(o.net), A = P(u.map(v => -v * 0.9)), B = P(u.map(v => v * 2.05));
      arrow(A.x, A.y, B.x, B.y, PINK, 6);
      G.text('δ−', B.x + (B.x - A.x) * 0.1, B.y + (B.y - A.y) * 0.1, 24, PINK, 'center', 800);
      G.text('δ+', A.x - (B.x - A.x) * 0.1, A.y - (B.y - A.y) * 0.1, 24, PINK, 'center', 800);
    }
  }

  // ---- electron dot diagram -----------------------------------------------------------------------
  const PLACES = { 1: [[1, 0]], 2: [[-1, 0], [1, 0]], 3: [[-1, 0], [1, 0], [0, 1]], 4: [[-1, 0], [1, 0], [0, -1], [0, 1]] };
  // o: { x, y, s, m (a molecule), colour }
  function dots(o) {
    const { x, y, m } = o, s = o.s || 1, D = 92 * s, size = 34 * s;
    const info = M.electrons(m), places = PLACES[m.outer.length];
    const pairAt = (px, py, dx, dy, colour) => { G.dot(px - dy * 6 * s, py + dx * 6 * s, 4.2 * s, colour || WHITE); G.dot(px + dy * 6 * s, py - dx * 6 * s, 4.2 * s, colour || WHITE); };
    G.text(m.centre, x, y, size, WHITE, 'center', 800);
    m.outer.forEach(([el, order], i) => {
      const [dx, dy] = places[i], ax = x + dx * D, ay = y + dy * D;
      G.text(el, ax, ay, size, WHITE, 'center', 800);
      for (let k = 0; k < order; k++) { const along = D * 0.5 + (k - (order - 1) / 2) * 11 * s; pairAt(x + dx * along, y + dy * along, dx, dy, GOLD); }
      const free = [[dx, dy], [dy, dx], [-dy, -dx]];
      for (let k = 0; k < info.outerLone[i]; k++) { const [ux, uy] = free[k]; pairAt(ax + ux * 25 * s, ay + uy * 25 * s, ux, uy); }
    });
    const open = [[0, -1], [0, 1], [-1, 0], [1, 0]].filter(([dx, dy]) => !places.some(p => p[0] === dx && p[1] === dy));
    for (let k = 0; k < m.lone; k++) { const [dx, dy] = open[k]; pairAt(x + dx * 28 * s, y + dy * 28 * s, dx, dy, LILAC); }
    if (m.charge) {
      const hasUp = places.some(p => p[1] === -1), hasDown = places.some(p => p[1] === 1);
      const top = y - (hasUp ? D : 0) - 48 * s, bottom = y + (hasDown ? D : 0) + 48 * s, L = x - D - 48 * s, R = x + D + 48 * s;
      G.line([[L + 12, top], [L, top], [L, bottom], [L + 12, bottom]], WHITE, 2.5); G.line([[R - 12, top], [R, top], [R, bottom], [R - 12, bottom]], WHITE, 2.5);
      G.text('+', R + 14 * s, top, 30 * s, WHITE, 'center', 800);
    }
  }

  // ---- flat pictures of whole molecules, for the force activities ----------------------------------
  const chain = n => {
    const out = [], x0 = -(n - 1) * 0.6;
    for (let i = 0; i < n; i++) out.push(['C', x0 + i * 1.2, i % 2 ? -0.35 : 0.35]);
    for (let i = 0; i < n; i++) {
      const [, x, y] = out[i], up = i % 2 ? -1 : 1;
      out.push(['H', x, y + up * 1.05]);
      if (i === 0) out.push(['H', x - 1.0, y - 0.1]);
      if (i === n - 1) out.push(['H', x + 1.0, y - 0.1]);
      if (n > 1 && i > 0 && i < n - 1) out.push(['H', x, y + up * 0.55]);
    }
    return out;
  };
  const two = (e, gap) => [[e, -gap, 0], [e, gap, 0]];
  const around = (c, h) => [[c, 0, 0], [h, -0.85, -0.7], [h, 0.85, -0.7], [h, -0.85, 0.7], [h, 0.85, 0.7]];
  // atoms: [element, x, y]; plus and minus name the atoms that carry the partial charges
  const SHAPE = {
    F2: { atoms: two('F', 0.4) }, Cl2: { atoms: two('Cl', 0.5) }, Br2: { atoms: two('Br', 0.56) }, I2: { atoms: two('I', 0.62) },
    CH4: { atoms: around('C', 'H') }, SiH4: { atoms: around('Si', 'H') }, C2H6: { atoms: chain(2) }, C3H8: { atoms: chain(3) }, butane: { atoms: chain(4) }, pentane: { atoms: chain(5) },
    neopentane: { atoms: [['C', 0, 0], ['C', -1, -1], ['C', 1, -1], ['C', -1, 1], ['C', 1, 1], ['H', -1.9, -1.2], ['H', -1.1, -1.95], ['H', 1.9, -1.2], ['H', 1.1, -1.95], ['H', -1.9, 1.2], ['H', -1.1, 1.95], ['H', 1.9, 1.2], ['H', 1.1, 1.95]] },
    HCl: { atoms: [['H', -0.9, 0], ['Cl', 0.25, 0]], plus: [0], minus: 1 },
    H2S: { atoms: [['S', 0, -0.15], ['H', -0.95, 0.65], ['H', 0.95, 0.65]], plus: [1, 2], minus: 0 },
    HF: { atoms: [['H', -0.75, 0], ['F', 0.2, 0]], plus: [0], minus: 1 },
    NH3: { atoms: [['N', 0, -0.1], ['H', -0.95, 0.4], ['H', 0.95, 0.4], ['H', 0, 0.95]], plus: [1, 2, 3], minus: 0 },
    H2O: { atoms: [['O', 0, -0.15], ['H', -0.8, 0.6], ['H', 0.8, 0.6]], plus: [1, 2], minus: 0 },
    methanol: { atoms: [['C', -0.65, 0.1], ['O', 0.65, -0.1], ['H', 1.35, 0.45], ['H', -0.65, -0.9], ['H', -1.6, 0.35], ['H', -0.55, 1.1]], plus: [2], minus: 1 },
    ethanol: { atoms: [['C', -1.25, 0.25], ['C', 0, -0.25], ['O', 1.15, 0.3], ['H', 2.0, 0.05], ['H', -1.25, 1.25], ['H', -2.2, -0.05], ['H', -1.2, -0.75], ['H', 0, -1.25], ['H', 0.05, 0.75]], plus: [3], minus: 2 },
    DME: { atoms: [['C', -1.15, 0.35], ['O', 0, -0.25], ['C', 1.15, 0.35], ['H', -2.1, 0], ['H', -1.15, 1.35], ['H', -1.2, -0.65], ['H', 2.1, 0], ['H', 1.15, 1.35], ['H', 1.2, -0.65]], plus: [0, 2], minus: 1 },
    propanone: { atoms: [['C', -1.2, 0.45], ['C', 0, -0.05], ['C', 1.2, 0.45], ['O', 0, -1.3], ['H', -2.1, 0.1], ['H', -1.2, 1.45], ['H', -1.55, -0.45], ['H', 2.1, 0.1], ['H', 1.2, 1.45], ['H', 1.55, -0.45]], plus: [1], minus: 3 },
  };
  // draw the atoms close enough to overlap, so that each molecule reads as one object
  Object.entries(SHAPE).forEach(([id, s]) => { if (!/^(F2|Cl2|Br2|I2)$/.test(id)) s.atoms.forEach(a => { a[1] *= 0.76; a[2] *= 0.76; }); });
  const radius = id => Math.max(...SHAPE[id].atoms.map(([e, x, y]) => Math.hypot(x, y) + EL[e][4] * 0.62));
  const place = (id, x, y, rot, u) => { const c = Math.cos(rot), s = Math.sin(rot); return SHAPE[id].atoms.map(([e, ax, ay]) => ({ e, x: x + (ax * c - ay * s) * u, y: y + (ax * s + ay * c) * u, r: EL[e][4] * 0.62 * u })); };
  function drawMolecule(id, atoms, charges) {
    // big atoms first so that hydrogens sit on top
    atoms.map((a, i) => i).sort((i, j) => atoms[j].r - atoms[i].r).forEach(i => ball(atoms[i].x, atoms[i].y, atoms[i].r, EL[atoms[i].e][3]));
    const d = SHAPE[id];
    if (charges && d.minus !== undefined) {
      const tag = (a, t) => G.text(t, a.x, a.y, Math.max(13, Math.min(30, a.r * 0.6)), '#10202e', 'center', 900);
      tag(atoms[d.minus], 'δ−'); d.plus.forEach(i => tag(atoms[i], 'δ+'));
    }
  }

  // ---- a box of molecules: solid, liquid or gas ----------------------------------------------------
  const rnd = k => { const v = Math.sin(k * 127.1) * 43758.5453; return v - Math.floor(v); };
  // o: { id, x, y, w, h, u (pixels per unit), n }
  function tank(o) {
    const R = radius(o.id) * o.u, gap = R * 1.85, cols = Math.max(2, Math.min(o.n, Math.floor((o.w - 2 * R) / gap) + 1)), rows = Math.ceil(o.n / cols);
    const n = Math.min(o.n, cols * Math.max(1, Math.floor((o.h - 2 * R) / (gap * 0.9)) + 1));
    const polar = SHAPE[o.id].minus !== undefined;
    const mols = Array.from({ length: n }, (_, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      return { hx: o.x + o.w / 2 + (c - (cols - 1) / 2) * gap + (r % 2 ? R * 0.35 : -R * 0.1), hy: o.y + o.h - R - 4 - r * gap * 0.88,
        hr: polar ? (r % 2 ? Math.PI : 0) + 0.35 : (i % 2 ? 0.2 : -0.2), p: rnd(i + 1) * 6.28, q: rnd(i + 2) * 6.28,
        gx: o.x + R + rnd(i * 3 + 5) * (o.w - 2 * R), gy: o.y + R + rnd(i * 3 + 7) * (o.h - 2 * R), vx: rnd(i * 5 + 1) - 0.5, vy: rnd(i * 5 + 2) - 0.5, x: null };
    });
    let t = 0;
    function step(dt, T, s) {
      t += dt;
      const state = M.phase(s, T), ease = 1 - Math.exp(-dt * 3);
      mols.forEach(m => {
        let x = m.hx, y = m.hy, rot = m.hr;
        if (state === 'solid') { const j = 1 + 2.5 * Math.max(0, Math.min(1, (T - s.mp + 100) / 100)); x += Math.sin(t * 9 + m.p) * j; y += Math.cos(t * 8 + m.q) * j; }
        if (state === 'liquid') { x += Math.sin(t * 0.9 + m.p) * R * 0.38 + Math.sin(t * 2.3 + m.q) * R * 0.1; y += Math.cos(t * 1.1 + m.q) * R * 0.18; rot += Math.sin(t * 0.7 + m.q) * 0.9; }
        if (state === 'gas') {
          const v = 55 + Math.min(120, (T - s.bp) * 0.5);
          m.gx += m.vx * v * dt * 2; m.gy += m.vy * v * dt * 2;
          if (m.gx < o.x + R) m.vx = Math.abs(m.vx); if (m.gx > o.x + o.w - R) m.vx = -Math.abs(m.vx);
          if (m.gy < o.y + R) m.vy = Math.abs(m.vy); if (m.gy > o.y + o.h - R) m.vy = -Math.abs(m.vy);
          x = m.gx; y = m.gy; rot = m.p + t * (m.vx * 2);
        }
        if (m.x === null) { m.x = x; m.y = y; m.rot = rot; }
        m.x += (x - m.x) * ease; m.y += (y - m.y) * ease; m.rot += (rot - m.rot) * ease;
      });
      return state;
    }
    function draw(T, s, show) {
      const state = M.phase(s, T), d = SHAPE[o.id], all = mols.map(m => place(o.id, m.x, m.y, m.rot, o.u));
      all.forEach(a => drawMolecule(o.id, a, show.charges));
      if (!show.forces || state === 'gas') return;
      // one dotted line from each molecule to each close neighbour, between the parts that attract
      const kind = s.hbond ? [GOLD, 3.5] : s.polar ? [PINK, 3] : [PALE, 2.5];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        if (Math.hypot(mols[i].x - mols[j].x, mols[i].y - mols[j].y) > gap * 1.22) continue;
        let best = null;
        const tryPair = (a, b) => { const gapAB = Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r; if (!best || gapAB < best.gap) best = { a, b, gap: gapAB }; };
        if (d.minus !== undefined) d.plus.forEach(k => { tryPair(all[i][k], all[j][d.minus]); tryPair(all[j][k], all[i][d.minus]); });
        else all[i].forEach(a => all[j].forEach(b => tryPair(a, b)));
        if (!best || best.gap > o.u * 2.2) continue;
        const { a, b } = best, l = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / l, uy = (b.y - a.y) / l;
        if (l > a.r + b.r - 2) G.line([[a.x + ux * a.r, a.y + uy * a.r], [b.x - ux * b.r, b.y - uy * b.r]], kind[0], kind[1], [3, 4]);
        else G.dot((a.x + b.x) / 2, (a.y + b.y) / 2, 3, kind[0]);
      }
      // dispersion only: an electron cloud leans to one side for a moment, slowly
      if (show.charges && d.minus === undefined && n > 1) {
        const k = Math.floor(t / 3), fade = Math.sin((t / 3 - k) * Math.PI), m = mols[Math.floor(rnd(k + 9) * n)];
        G.ctx.globalAlpha = fade;
        G.text('δ−', m.x - R * 0.7, m.y - R * 0.55, 17, '#bfe3ff', 'center', 800); G.text('δ+', m.x + R * 0.7, m.y - R * 0.55, 17, '#bfe3ff', 'center', 800);
        G.ctx.globalAlpha = 1;
      }
    }
    return { step, draw, id: o.id, n };
  }

  root.ShapesDraw = { ball, arrow, molecule, dots, tank, place, drawMolecule, radius, view, SHAPE };
})(window);
