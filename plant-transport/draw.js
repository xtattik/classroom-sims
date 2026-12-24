// Plant Transport Lab pictures: a plant you can see into, a cut stem, tubes close up, a potometer and a leaf pore.
(function (root) {
  'use strict';
  const S = root.Stage, TAU = Math.PI * 2;
  let c = null;
  const begin = () => { c = S.ctx; };
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = i => { let n = Math.imul(i + 11, 374761393) ^ 0x5bd1e995; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * clamp(t))).join(',')})`; };
  const WATER = '#4db8ff', SUGAR = '#ffa53a', DULL = '#7f9b78';

  function chip(t, x, y, o) {
    o = o || {}; const size = o.size || 17; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 20;
    if (o.to) { S.line([[x, y], o.to], 'rgba(255,255,255,.8)', 2); S.dot(o.to[0], o.to[1], 4, '#fff'); }
    x = Math.max(w / 2 + 4, Math.min(996 - w / 2, x)); S.box(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85, o.col || 'rgba(8,16,30,.92)'); S.text(t, x, y + 1, size, o.ink || '#fff', 'center', 700);
  }
  // Text that wraps inside a width. Returns the y after the last line.
  function para(t, x, y, w, size, col) {
    c.font = `600 ${size}px system-ui, sans-serif`; let row = ''; const rows = [];
    t.split(' ').forEach(word => { const next = row ? row + ' ' + word : word; if (c.measureText(next).width > w && row) { rows.push(row); row = word; } else row = next; }); rows.push(row);
    rows.forEach((r, i) => S.text(r, x, y + i * size * 1.35, size, col || '#eef6fb', 'center', 600)); return y + rows.length * size * 1.35;
  }

  // ---- paths -------------------------------------------------------------------------------------------------
  const quad = (a, q, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * q[0] + t * t * b[0], u * u * a[1] + 2 * u * t * q[1] + t * t * b[1]]; });
  function measure(pts) { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, L, len: L[L.length - 1] }; }
  function at(m, s) { let i = 1; while (i < m.L.length - 1 && m.L[i] < s) i++; const f = clamp((s - m.L[i - 1]) / ((m.L[i] - m.L[i - 1]) || 1)), a = m.pts[i - 1], b = m.pts[i]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
  function part(m, s) { const out = [m.pts[0]]; for (let i = 1; i < m.pts.length && m.L[i] < s; i++) out.push(m.pts[i]); out.push(at(m, Math.min(s, m.len))); return out; }

  // ---- the plant ------------------------------------------------------------------------------------------------
  const X0 = 290, SOIL = 470, TOPY = 118;
  const LEAF = { l1: { y: 402, s: -1, up: 14, L: 165 }, l2: { y: 345, s: 1, up: 20, L: 160 }, l3: { y: 262, s: -1, up: 26, L: 148 }, l4: { y: 192, s: 1, up: 34, L: 125 } };
  const ROOT = { r1: [120, 560], r2: [196, 612], r3: [286, 628], r4: [388, 606], r5: [462, 552] };
  const OFF = { xylem: 5, phloem: 15 };
  const rad = d => d * Math.PI / 180;
  function leafGeo(id, droop) {
    const f = LEAF[id], a = rad(f.up - droop * 78), b = rad(f.up - 16 - droop * 70), P = [X0 + f.s * 20 + f.s * Math.cos(a) * 52, f.y - Math.sin(a) * 52];
    return { base: [X0 + f.s * 18, f.y], P, T: [P[0] + f.s * Math.cos(b) * f.L * (1 - droop * 0.12), P[1] - Math.sin(b) * f.L], s: f.s, b };
  }
  // From the stem outwards to the end of one part of the plant.
  function branch(id, side, tube, droop) {
    const o = OFF[tube], lift = tube === 'xylem' ? -2.5 : 2.5;
    if (LEAF[id]) { const g = leafGeo(id, droop), y = g.base[1] + lift; return [[X0 + g.s * o, y], ...quad([g.base[0], y], [g.P[0], g.P[1] + lift], [g.T[0] - g.s * 12, g.T[1] + lift], 14)]; }
    if (ROOT[id]) { const e = ROOT[id]; return quad([X0 + side * o * 0.7, SOIL], [X0 + (e[0] - X0) * 0.2, SOIL + (e[1] - SOIL) * 0.75], e, 14); }
    if (id === 'fruit') return [[X0 + o, 300], ...quad([X0 + 18, 300 + lift], [X0 + 62, 286 + droop * 20], [X0 + 74, 318 + droop * 14], 8)];
    if (id === 'tip') return [[X0 + side * o, 160], [X0 + side * o * 0.5, TOPY - 4]];
    if (id === 'tuber') return [[X0 + side * o, 505], [X0 + side * 4, 540]];
    return [];
  }
  const sideOf = id => (LEAF[id] ? LEAF[id].s : id === 'fruit' ? 1 : ROOT[id] ? Math.sign(ROOT[id][0] - X0 + 0.5) : 1);
  function route(from, to, tube, droop) {
    const side = ROOT[from] || from === 'tuber' ? sideOf(to) : ROOT[to] || to === 'tip' ? sideOf(from) : sideOf(to);
    return measure([...branch(from, side, tube, droop || 0).reverse(), ...branch(to, side, tube, droop || 0)]);
  }
  // A lit path with moving dots. front (0 to 1) is how far the colour has got.
  function flow(m, front, col, o) {
    o = o || {}; const s = m.len * clamp(front); if (s < 2) return;
    S.line(part(m, s), col, o.width || 5); if (o.still) return;
    const gap = o.gap || 34; for (let q = (S.clock * (o.speed || 60) + (o.shift || 0)) % gap; q < s; q += gap) { const p = at(m, q); S.dot(p[0], p[1], o.r || 3.4, '#ffffff'); }
  }

  const leafShape = (P, T, s, w) => { const dx = T[0] - P[0], dy = T[1] - P[1], L = Math.hypot(dx, dy), nx = -dy / L * w, ny = dx / L * w, q = (t, k) => [P[0] + dx * t + nx * k, P[1] + dy * t + ny * k]; c.beginPath(); c.moveTo(...P); c.bezierCurveTo(...q(0.22, 1.15), ...q(0.68, 0.95), ...T); c.bezierCurveTo(...q(0.68, -0.95), ...q(0.22, -1.15), ...P); c.closePath(); };
  function leaf(P, T, s, w, dry, tint) {
    c.save(); leafShape(P, T, s, w); const g = c.createLinearGradient(P[0], P[1] - w, P[0], P[1] + w * 1.4); g.addColorStop(0, mix('#6cc25a', '#c9a545', dry)); g.addColorStop(1, mix('#2f7d3b', '#7a5a2a', dry)); c.fillStyle = g; c.fill();
    c.clip(); const dx = T[0] - P[0], dy = T[1] - P[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L; c.globalAlpha = tint ? 0.95 : 0.4;
    for (let i = 1; i < 7; i++) [-1, 1].forEach(k => { const t = i / 7.5, x = P[0] + dx * t, y = P[1] + dy * t; S.line([[x, y], [x + ux * w * 0.75 - uy * w * k, y + uy * w * 0.75 + ux * w * k]], tint || mix('#c9efb8', '#e9d9a0', dry), tint ? 2.6 : 1.8); });
    c.globalAlpha = 1; S.line([P, T], mix('#bfe6ac', '#e2cf98', dry), 3); c.restore();
    leafShape(P, T, s, w); c.strokeStyle = 'rgba(10,30,14,.5)'; c.lineWidth = 1.5; c.stroke();
  }
  let soilArt = null;
  function soil(wet) {
    if (!soilArt) { soilArt = document.createElement('canvas'); soilArt.width = 560; soilArt.height = 170; const g = soilArt.getContext('2d'); for (let i = 0; i < 900; i++) { g.fillStyle = ['rgba(0,0,0,.20)', 'rgba(255,225,180,.12)', 'rgba(150,110,80,.30)'][i % 3]; g.beginPath(); g.arc(rnd(i) * 560, rnd(i + 2000) * 170, 1.5 + rnd(i + 4000) * 4.5, 0, TAU); g.fill(); } }
    const b = c.createLinearGradient(0, SOIL, 0, 640); b.addColorStop(0, mix('#8d6a48', '#4a3222', wet)); b.addColorStop(1, mix('#6d4f35', '#2f2018', wet)); c.fillStyle = b; c.beginPath(); c.roundRect(14, SOIL, 560, 170, [10, 10, 0, 0]); c.fill(); c.drawImage(soilArt, 14, SOIL);
    if (wet > 1) { c.fillStyle = 'rgba(90,150,190,.28)'; c.fillRect(14, SOIL, 560, 170); c.fillStyle = 'rgba(150,205,235,.55)'; c.fillRect(14, SOIL - 7, 560, 9); }
  }
  // o: { droop, dry, root (0 to 1), wet, woody, ring, bulge, plug, leaves, fruit, tuber, named, tint, wrap, hideRoots }
  function plant(o) {
    o = Object.assign({ droop: 0, dry: 0, root: 1, wet: 0.7, leaves: true, fruit: true }, o);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; soil(o.wet);
    const good = clamp(o.root), rc = o.rot ? '#3a2a22' : mix('#6b4a33', '#eadfc0', good);
    if (!o.hideRoots) Object.keys(ROOT).forEach((id, n) => {
      if (o.tuber && n % 2) return; const m = measure(branch(id, sideOf(id), 'xylem', 0)); for (let i = 0; i < m.pts.length - 1; i++) S.line([m.pts[i], m.pts[i + 1]], rc, (15 - i * 0.8) * (0.55 + 0.45 * good));
      if (!o.rot) for (let i = 0; i < 26 * good; i++) { const p = at(m, m.len * (0.42 + 0.56 * i / 26)), k = i % 2 ? 1 : -1; S.line([p, [p[0] + (rnd(i + n * 40) - 0.5) * 12, p[1] + k * (9 + rnd(i) * 7)]], rc, 1.2); }
    });
    if (o.tuber) { c.fillStyle = '#c69a5f'; c.beginPath(); c.ellipse(X0, 556, 92 - 14 * (1 - (o.store === undefined ? 1 : o.store)), 48 - 12 * (1 - (o.store === undefined ? 1 : o.store)), 0, 0, TAU); c.fill(); c.strokeStyle = '#8a6535'; c.lineWidth = 3; c.stroke(); [[-50, 12], [40, 20], [58, -10], [-20, 28]].forEach(p => { S.dot(X0 + p[0], 556 + p[1], 4, '#8a6535'); }); }
    // stem
    const wood = o.woody, top = o.tuber ? 330 - (o.grow || 0) * 90 : TOPY, y1 = o.tuber ? 516 : SOIL + (o.hideRoots ? 2 : 14), g = c.createLinearGradient(X0 - 26, 0, X0 + 26, 0), sc = o.tuber ? ['#d8d6a8', '#b9b67e'] : wood ? ['#7a5236', '#a77a54'] : [mix('#6fae55', '#a98a45', o.dry), mix('#a6d886', '#d6c080', o.dry)];
    g.addColorStop(0, sc[0]); g.addColorStop(0.5, sc[1]); g.addColorStop(1, sc[0]); c.fillStyle = g; c.beginPath(); c.moveTo(X0 - 25, y1); c.lineTo(X0 - 17, top + 24); c.quadraticCurveTo(X0, top - 14, X0 + 17, top + 24); c.lineTo(X0 + 25, y1); c.closePath(); c.fill();
    if (o.ring) { // bark gone: the paler wood shows, with a swelling just above it when sugar piles up
      const b = o.bulge || 0; c.fillStyle = mix('#7a5236', '#b98455', 0.5); [-1, 1].forEach(k => { c.beginPath(); c.ellipse(X0 + k * 17, 426, 9 + b * 15, 9 + b * 12, 0, 0, TAU); c.fill(); });
      c.fillStyle = '#f0dcb4'; c.fillRect(X0 - 14, 434, 28, 22); S.box(X0 - 27, 434, 13, 22, 0, mix('#8d6a48', '#0f1d2c', 1)); S.box(X0 + 14, 434, 13, 22, 0, '#0f1d2c');
    }
    // the tubes, seen through the stem
    const X = o.named ? '#2f7fb8' : DULL, F = o.named ? '#c47a22' : DULL, trunk = (k, col, w) => { const x = k * w; if (o.ring && Math.abs(k) > 0.8) { S.line([[X0 + x, y1], [X0 + x, 458]], col, 4); S.line([[X0 + x, 430], [X0 + x * 0.85, top + 34]], col, 4); } else S.line([[X0 + x, y1], [X0 + x * 0.85, top + 34]], col, Math.abs(w) < 10 ? 5 : 4); };
    c.globalAlpha = 0.8; [-1, 1].forEach(k => { trunk(k, X, OFF.xylem); trunk(k, F, OFF.phloem); }); c.globalAlpha = 1;
    if (o.plug) [-1, 1].forEach(k => S.box(X0 + k * 5 - 4, 380, 8, 54, 4, '#5a3320'));
    if (o.leaves) {
      Object.keys(LEAF).forEach(id => { const q = leafGeo(id, o.droop), T = q.T; c.beginPath(); c.moveTo(...q.base); c.quadraticCurveTo((q.base[0] + q.P[0]) / 2, q.P[1] + (q.base[1] - q.P[1]) * 0.3, ...q.P); c.strokeStyle = mix('#7fbf62', '#a98a45', o.dry); c.lineWidth = 11; c.stroke(); leaf(q.P, T, q.s, LEAF[id].L * (0.27 - 0.09 * o.droop), o.dry, o.tint && o.tint[id]); });
      const d = o.droop; [[-1, 46], [1, 46], [0.12, 58]].forEach(([k, L]) => leaf([X0 + k * 5, TOPY + 6], [X0 + k * (30 + d * 14), TOPY - L + 26 + d * 62], k, 13 - d * 3, o.dry, o.tint && o.tint.tip));
    } else if (o.tuber) [[-1, 26], [1, 26]].forEach(([k, L]) => leaf([X0 + k * 4, top + 18], [X0 + k * 24, top - L + 14], k, 8, 0.35));
    if (o.fruit && o.leaves) { S.line(quad([X0 + 18, 300], [X0 + 62, 286 + o.droop * 20], [X0 + 74, 312 + o.droop * 14], 8), mix('#7fbf62', '#a98a45', o.dry), 6); fruit(X0 + 74, 334 + o.droop * 14, 21 - 4 * o.dry); }
    if (o.wrap) { c.fillStyle = '#5d8a4a'; for (let i = 0; i < 34; i++) { const x = X0 - 78 + i * 4.7, h = 55 + rnd(i) * 50; c.beginPath(); c.moveTo(x - 4, SOIL + 4); c.quadraticCurveTo(x, SOIL - h * 0.6, x + (rnd(i + 70) - 0.5) * 24, SOIL - h); c.quadraticCurveTo(x + 4, SOIL - h * 0.5, x + 5, SOIL + 4); c.fill(); } }
    c.restore();
  }
  function fruit(x, y, r) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 2, x, y, r * 1.1); g.addColorStop(0, '#ff9a7a'); g.addColorStop(1, '#c9302a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); [-1, 0, 1].forEach(k => S.line([[x, y - r + 2], [x + k * 10, y - r - 3 + Math.abs(k) * 6]], '#4c8a3c', 3)); }

  // ---- a stem cut across ----------------------------------------------------------------------------------------
  // o: { x, y, r, wood, inner: colour or fn(i), outer: colour, clog, nobark, named }
  const spots = Array.from({ length: 520 }, (_, i) => { const a = i * 2.399963, d = Math.sqrt((i + 0.5) / 520); return [Math.cos(a) * d, Math.sin(a) * d, d]; });
  function slice(o) {
    const { x, y, r } = o, inner = i => (typeof o.inner === 'function' ? o.inner(i) : o.inner), n = o.wood ? 20 : 8; c.save();
    const cut = o.nobark ? 0.8 : 1;
    S.dot(x, y, r * cut, o.wood ? (o.nobark ? '#e9d2a2' : '#6b4630') : '#4f8f3f'); S.dot(x, y, r * cut * 0.955, o.wood ? '#e9d2a2' : '#b5dc97');
    spots.forEach(p => { if (p[2] < cut * 0.93) { c.beginPath(); c.arc(x + p[0] * r, y + p[1] * r, r * (o.wood ? 0.018 : 0.036), 0, TAU); c.strokeStyle = o.wood ? 'rgba(150,110,60,.45)' : p[2] < 0.5 ? 'rgba(90,140,70,.45)' : 'rgba(60,115,50,.6)'; c.lineWidth = 1.3; c.stroke(); } });
    if (o.wood) { [0.25, 0.42, 0.6].forEach(q => { c.beginPath(); c.arc(x, y, r * q, 0, TAU); c.strokeStyle = 'rgba(140,95,50,.55)'; c.lineWidth = 2; c.stroke(); }); if (!o.nobark) { c.beginPath(); c.arc(x, y, r * 0.95, 0, TAU); c.strokeStyle = '#6b4630'; c.lineWidth = r * 0.1; c.stroke(); } }
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU - Math.PI / 2, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], put = (d, t, rr, fill, edge) => { const X = x + (u[0] * d + v[0] * t) * r, Y = y + (u[1] * d + v[1] * t) * r; S.dot(X, Y, rr * r, edge); S.dot(X, Y, rr * r * 0.72, fill); };
      const wc = o.clog ? '#4a2a1a' : inner(i) || '#f3f0dc', xe = o.clog ? '#8a5a3a' : o.named ? '#2f7fb8' : '#6d6a50', fc = o.outer || '#e9e6bd', fe = o.named ? '#c47a22' : '#8a8a55';
      const lit = inner(i) || o.outer; if (lit && !o.clog) { const gd = inner(i) ? 0.55 : 0.76, G = c.createRadialGradient(x + u[0] * gd * r, y + u[1] * gd * r, 1, x + u[0] * gd * r, y + u[1] * gd * r, r * 0.17); G.addColorStop(0, lit); G.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = 0.55; c.fillStyle = G; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.globalAlpha = 1; }
      if (o.wood) { [[0.7, -0.05, 0.03], [0.7, 0.05, 0.03], [0.62, 0, 0.034], [0.5, 0.02, 0.028], [0.36, 0, 0.022]].forEach(q => put(...q, wc, xe)); if (!o.nobark) [[0.84, -0.09, 0.02], [0.84, -0.03, 0.02], [0.84, 0.03, 0.02], [0.84, 0.09, 0.02], [0.88, 0, 0.018], [0.88, 0.06, 0.018]].forEach(q => put(...q, fc, fe)); }
      else { [[0.62, -0.055, 0.038], [0.62, 0.055, 0.038], [0.54, -0.025, 0.034], [0.54, 0.05, 0.03], [0.47, 0.01, 0.026]].forEach(q => put(...q, wc, xe)); [[0.73, -0.075, 0.021], [0.73, -0.025, 0.021], [0.73, 0.025, 0.021], [0.73, 0.075, 0.021], [0.78, -0.05, 0.021], [0.78, 0, 0.021], [0.78, 0.05, 0.021], [0.825, -0.02, 0.018], [0.825, 0.025, 0.018]].forEach(q => put(...q, fc, fe)); }
    }
    c.restore();
  }
  // Where the inner and outer tubes of the slice are, for labels.
  const slicePoint = (o, which, i) => { const n = o.wood ? 20 : 8, a = (i || 0) / n * TAU - Math.PI / 2, d = which === 'inner' ? 0.56 : o.wood ? 0.86 : 0.77; return [o.x + Math.cos(a) * d * o.r, o.y + Math.sin(a) * d * o.r]; };

  // ---- one tube, close up ------------------------------------------------------------------------------------------
  // job: water or sugar; p: the choices; res: { flow, fault }; t: seconds since the test began, or null before a test
  function tubeView(job, p, res, t) {
    const x = 300, top = 90, H = 520, n = 4, cell = H / n, on = t !== null, W = 74, tk = p.walls === 'thick' ? 22 : 8;
    const pinch = y => (on && res.fault === 'collapse' ? ease(t / 1.2) * 0.72 * Math.pow(Math.sin(clamp((y - top) / H) * Math.PI), 0.7) : 0), half = y => W * (1 - pinch(y));
    // neighbours
    c.save(); c.beginPath(); c.rect(60, top, 480, H); c.clip(); S.box(60, top, 480, H, 0, '#1d3a2a');
    for (let i = 0; i < 6; i++) for (let k = 0; k < 6; k++) { const X = [80, 142, 392, 454, 516, 18][k], Y = top + i * 92 - (k % 2) * 40; S.box(X + 2, Y + 2, 58, 88, 14, '#3f7f4c'); S.dot(X + 26, Y + 46, 9, '#2a5a37'); }
    const L = [], R = []; for (let y = top; y <= top + H; y += 10) { L.push([x - half(y), y]); R.push([x + half(y), y]); }
    c.beginPath(); L.forEach((q, i) => (i ? c.lineTo(...q) : c.moveTo(...q))); [...R].reverse().forEach(q => c.lineTo(...q)); c.closePath(); c.fillStyle = p.inside === 'alive' ? '#3a4f33' : '#10283a'; c.fill();
    if (p.inside === 'alive') for (let i = 0; i < n; i++) { const cy = top + cell * (i + 0.5); [-1, 1].forEach(k => S.line([[x + k * W * 0.86, cy - cell * 0.42], [x + k * W * 0.86, cy + cell * 0.42]], 'rgba(190,225,150,.75)', 7)); for (let j = 0; j < 7; j++) { const w = job === 'water' ? 0.62 : 0.8, sx = (j % 2 ? 1 : -1) * W * (w + 0.1 * rnd(i * 9 + j)); c.fillStyle = ['#8ccf6f', '#d88f6a', '#c9b7e8'][j % 3]; c.beginPath(); c.ellipse(x + sx * (job === 'water' ? 0.75 : 1), top + cell * i + 20 + j * 14, 11, 6, j, 0, TAU); c.fill(); } }
    const wallCol = p.walls === 'thick' ? '#d9b27a' : '#9fce8a'; [L, R].forEach(a => S.line(a, wallCol, tk));
    if (p.walls === 'thick') [L, R].forEach(a => a.forEach((q, i) => { if (i % 3 === 0) S.line([[q[0] - 11, q[1]], [q[0] + 11, q[1] + 4]], '#a67c45', 3); }));
    for (let i = 1; i < n; i++) { const y = top + cell * i, w = half(y); if (p.ends === 'solid') S.box(x - w, y - 7, 2 * w, 14, 0, wallCol); if (p.ends === 'sieve') for (let k = 0; k < 6; k++) S.box(x - w + (2 * w / 6) * k + 5, y - 6, 2 * w / 6 - 10, 12, 3, wallCol); if (p.ends === 'none') [-1, 1].forEach(k => S.box(k < 0 ? x - w : x + w - 14, y - 5, 14, 10, 3, wallCol)); }
    // what is carried
    const f = res ? res.flow / 100 : 0, col = job === 'water' ? WATER : SUGAR, N = 46;
    if (on) for (let i = 0; i < N; i++) {
      if (res.fault === 'unloaded' || res.fault === 'sealed') { if (res.fault === 'sealed' && i < 5) { const y = top + ((rnd(i) * H + S.clock * 26) % H); S.dot(x + (rnd(i + 9) - 0.5) * W, y, 7, col); } const k = i % 2 ? 1 : -1, d = Math.abs(Math.sin(S.clock * 1.5 + i)) * 12; if (i < 26) S.dot(x + k * (W + tk / 2 + 14 + d), top + 20 + rnd(i + 60) * (H - 40), 7, col); continue; }
      let y, X = x + (rnd(i + 200) - 0.5) * 2 * W * (p.inside === 'alive' && job === 'water' ? 0.7 : 0.78);
      if (res.fault === 'blocked') { const kk = i % n; y = top + cell * kk + (job === 'water' ? 18 + rnd(i) * 40 : cell - 18 - rnd(i) * 40) + Math.sin(S.clock * 2 + i) * 4; }
      else { const v = 24 + 250 * f; y = rnd(i) * H + S.clock * v; y = top + (job === 'water' ? H - (y % H) : y % H); }
      if (res.fault === 'leak' && y > top + H * 0.42) { if (i % 4) { const q = (y - top - H * 0.42) / (H * 0.58); X = x + W + 10 + q * 190; y = top + H * 0.42 + Math.sin(q * 4 + i) * 26 + q * 70; } }
      X = x + (X - x) * (Math.abs(X - x) <= W ? 1 - pinch(y) : 1); if (job === 'water') { c.fillStyle = col; c.beginPath(); c.ellipse(X, y, 5.5, 8, 0, 0, TAU); c.fill(); } else S.dot(X, y, 7, col);
    }
    if (on && res.fault === 'leak') { const y = top + H * 0.42; S.box(x + W - 14, y - 12, 30, 24, 4, '#10283a'); S.line([[x + W + 6, y - 30], [x + W + 58, y - 56]], '#e9e9e9', 4); c.fillStyle = '#5c8f3a'; c.beginPath(); c.ellipse(x + W + 84, y - 70, 32, 20, -0.4, 0, TAU); c.fill(); S.dot(x + W + 60, y - 62, 9, '#446e2a'); }
    c.restore();
    const up = job === 'water'; S.text(up ? 'to the leaves' : 'from a leaf', x, 74, 17, '#cfe3ee', 'center', 700); S.text(up ? 'from the roots' : 'to a root', x, 626, 17, '#cfe3ee', 'center', 700);
    const ax = 30, a = up ? [600, 100] : [100, 600]; S.line([[ax, a[0]], [ax, a[1]]], col, 6); const d = up ? 1 : -1; S.line([[ax - 11, a[1] + 16 * d], [ax, a[1]], [ax + 11, a[1] + 16 * d]], col, 6);
  }

  // ---- leaf pore, seen from below --------------------------------------------------------------------------------------
  function pore(x, y, r, open, rate, o) {
    o = o || {}; c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = '#86bf72'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    for (let i = 0; i < 24; i++) { const X = x - r + (i % 6) * r * 0.42, Y = y - r + Math.floor(i / 6) * r * 0.62 + (i % 2) * r * 0.3; c.beginPath(); for (let k = 0; k <= 14; k++) { const a = k / 14 * TAU, q = r * (0.25 + 0.045 * Math.sin(a * 5 + i)); k ? c.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q * 1.25) : c.moveTo(X + q, Y); } c.strokeStyle = 'rgba(45,100,50,.7)'; c.lineWidth = 2; c.stroke(); }
    const w = r * (0.05 + 0.23 * open), h = r * 0.5; c.fillStyle = '#4e9a48'; [-1, 1].forEach(k => { c.beginPath(); c.moveTo(x, y - h * 1.15); c.bezierCurveTo(x + k * (w + r * 0.42), y - h * 1.2, x + k * (w + r * 0.42), y + h * 1.2, x, y + h * 1.15); c.bezierCurveTo(x + k * w * 1.3, y + h * 0.5, x + k * w * 1.3, y - h * 0.5, x, y - h * 1.15); c.fill(); c.strokeStyle = '#23592b'; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 6; i++) S.dot(x + k * (w + r * 0.15), y - h * 0.7 + i * h * 0.28, r * 0.04, '#256b2f'); });
    c.beginPath(); c.moveTo(x, y - h * 1.12); c.bezierCurveTo(x + w * 1.3, y - h * 0.5, x + w * 1.3, y + h * 0.5, x, y + h * 1.12); c.bezierCurveTo(x - w * 1.3, y + h * 0.5, x - w * 1.3, y - h * 0.5, x, y - h * 1.12); c.fillStyle = '#0c1f14'; c.fill();
    if (o.jelly) { c.fillStyle = 'rgba(250,240,190,.62)'; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const n = Math.min(40, Math.round(rate * 0.55)); for (let i = 0; i < n; i++) { const q = (S.clock * (0.25 + 0.2 * rnd(i)) + rnd(i + 50)) % 1, a = rnd(i + 90) * TAU; c.globalAlpha = 1 - q; S.dot(x + Math.cos(a) * r * q + (o.wind || 0) * -q * r * 0.6, y + Math.sin(a) * r * q + (rnd(i + 5) - 0.5) * h, 5, '#d7f1ff'); } c.globalAlpha = 1;
    if (o.bugs) for (let i = 0; i < 7; i++) { const X = x + Math.cos(i * 2.4) * r * (0.35 + 0.08 * i), Y = y + Math.sin(i * 2.4) * r * (0.35 + 0.08 * i), s = r * 0.1; c.fillStyle = '#b6d84c'; c.beginPath(); c.ellipse(X, Y, s * 1.3, s, i, 0, TAU); c.fill(); c.strokeStyle = '#4f6a17'; c.lineWidth = 2; c.stroke(); [-1, 0, 1].forEach(k => { S.line([[X + k * s * 0.7, Y - s], [X + k * s * 1.1, Y - s * 1.8]], '#4f6a17', 2); S.line([[X + k * s * 0.7, Y + s], [X + k * s * 1.1, Y + s * 1.8]], '#4f6a17', 2); }); }
    c.restore(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.stroke();
  }

  // ---- potometer ---------------------------------------------------------------------------------------------------------
  const RULE = [360, 940, 520]; // left end, right end, height of the thin tube. 100 mm fits between the ends.
  function potometer(s, moved, rate, open) {
    const night = s.light === 'dark' ? 0.55 : s.light === 'dim' ? 0.25 : 0, px = (RULE[1] - RULE[0] - 20) / 100;
    // lamp
    const lamp = { dark: 0, dim: 0.35, bright: 1 }[s.light]; if (lamp) { const g = c.createRadialGradient(480, 96, 6, 480, 96, 330); g.addColorStop(0, `rgba(255,240,170,${0.55 * lamp})`); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(140, 48, 680, 400); }
    S.line([[520, 60], [494, 84]], '#8b98a5', 7); c.fillStyle = '#c4ced8'; c.beginPath(); c.moveTo(500, 64); c.lineTo(518, 90); c.lineTo(484, 122); c.lineTo(452, 82); c.closePath(); c.fill(); S.dot(470, 102, 13, lamp ? mix('#8a7a40', '#fff3b0', lamp) : '#444c55');
    // water-filled tube, plant stem in a bung
    S.box(206, 420, 48, 108, 8, 'rgba(120,195,235,.75)'); S.box(206, 508, RULE[1] - 206 + 14, 24, 10, 'rgba(120,195,235,.75)'); c.strokeStyle = '#d9ecf5'; c.lineWidth = 3; c.beginPath(); c.moveTo(206, 418); c.lineTo(206, 534); c.lineTo(954, 534); c.moveTo(254, 418); c.lineTo(254, 506); c.lineTo(954, 506); c.stroke(); S.box(200, 404, 60, 24, 5, '#3c3f45');
    // shoot
    c.lineCap = 'round'; S.line([[230, 500], [230, 120]], '#7cb55f', 15); S.line([[230, 490], [230, 130]], '#4f98c6', 4);
    const spec = [[360, -1, 118, 10], [312, 1, 125, 14], [262, -1, 122, 18], [212, 1, 112, 24], [166, -1, 92, 32], [130, 1, 74, 52]];
    spec.forEach(([y, k, L, up], i) => { const a = rad(up), P = [230 + k * 26, y - 8]; if (s.leaves === 'none') { S.line([[230, y], [230 + k * 13, y - 4]], '#7cb55f', 8); return; } S.line([[230, y], P], '#7cb55f', 7); leaf(P, [P[0] + k * Math.cos(a) * L, P[1] - Math.sin(a) * L], k, L * 0.27, 0); if (s.leaves === 'jelly') { const T = [P[0] + k * Math.cos(a) * L, P[1] - Math.sin(a) * L]; c.globalAlpha = 0.85; S.line([[P[0] + k * 8, P[1] + 8], [(P[0] + T[0]) / 2, (P[1] + T[1]) / 2 + L * 0.2], [T[0] - k * 10, T[1] + 6]], '#fdf3c4', 7); c.globalAlpha = 1; } });
    if (s.air === 'humid') { c.fillStyle = 'rgba(190,225,240,.16)'; c.strokeStyle = 'rgba(225,244,252,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(196, 404); c.bezierCurveTo(30, 380, 40, 60, 230, 50); c.bezierCurveTo(420, 60, 430, 380, 264, 404); c.closePath(); c.fill(); c.stroke(); for (let i = 0; i < 26; i++) S.dot(75 + rnd(i) * 310, 110 + rnd(i + 30) * 250, 2 + rnd(i + 60) * 3, 'rgba(215,240,252,.7)'); }
    // vapour leaving
    if (s.leaves !== 'none') { const n = Math.min(50, Math.round(rate * 0.55)); for (let i = 0; i < n; i++) { const q = (S.clock * 0.3 + rnd(i)) % 1, k = spec[i % 6], X = 230 + k[1] * (50 + rnd(i + 20) * 70) - ({ none: 0, gentle: 90, strong: 210 }[s.wind]) * q, Y = k[0] - 10 - q * 60; c.globalAlpha = (1 - q) * 0.9; S.dot(X, Y, 3.5, '#d7f1ff'); } c.globalAlpha = 1; }
    // fan
    S.line([[520, 400], [520, 300]], '#8b98a5', 8); S.box(490, 396, 60, 10, 4, '#8b98a5'); c.save(); c.translate(520, 280); c.scale(0.42, 1); c.beginPath(); c.arc(0, 0, 52, 0, TAU); c.strokeStyle = '#c4ced8'; c.lineWidth = 6; c.stroke(); c.rotate(S.clock * { none: 0, gentle: 2.2, strong: 5 }[s.wind]); for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.fillStyle = '#7f93a5'; c.beginPath(); c.ellipse(24, 0, 24, 11, 0.3, 0, TAU); c.fill(); } c.restore();
    if (s.wind !== 'none') [240, 280, 320].forEach((y, i) => { const q = (S.clock * (s.wind === 'strong' ? 1 : 0.45) + i * 0.3) % 1; c.globalAlpha = 0.5 * (1 - q); S.line([[488 - q * 90, y], [448 - q * 90, y]], '#fff', 3); c.globalAlpha = 1; });
    // thermometer
    const T = +s.temp, hot = 110 * T / 45; S.box(596, 270, 14, 130, 7, '#e7eef3'); S.dot(603, 402, 14, '#d8443c'); S.box(599.5, 396 - hot, 7, hot, 3, '#d8443c'); S.text(`${T} °C`, 603, 254, 17, '#fff', 'center', 700);
    // ruler and bubble
    S.box(RULE[0] - 14, 546, RULE[1] - RULE[0] + 20, 40, 4, '#f0dca0'); for (let i = 0; i <= 100; i += 2) { const x = RULE[1] - 12 - i * px; S.line([[x, 546], [x, 546 + (i % 10 ? 8 : 15)]], '#5a4a20', i % 10 ? 1 : 2); if (i % 10 === 0) S.text(String(i), x, 572, 14, '#3a2f12', 'center', 700); }
    const bx = RULE[1] - 12 - moved * px; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(bx, 520, 9, 10, 0, 0, TAU); c.fill(); c.strokeStyle = '#d8443c'; c.lineWidth = 3; c.stroke(); S.line([[bx, 533], [bx, 562]], '#d8443c', 3);
    if (night) { c.fillStyle = `rgba(4,8,20,${night})`; c.fillRect(0, 48, 1000, 380); }
    if (s.leaves === 'none') { S.dot(815, 235, 140, '#16283a'); ringMark(815, 235, 140); S.text('No leaves,', 815, 222, 22, '#cfe3ee', 'center', 700); S.text('so no holes', 815, 252, 22, '#cfe3ee', 'center', 700); } else pore(815, 235, 140, open, rate, { jelly: s.leaves === 'jelly', wind: { none: 0, gentle: 0.5, strong: 1.2 }[s.wind] });
  }

  // ---- a white flower with a split stem ---------------------------------------------------------------------------------------
  function splitFlower(p) {
    const cup = (x, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x - 62, 470); c.lineTo(x + 62, 470); c.lineTo(x + 52, 600); c.lineTo(x - 52, 600); c.closePath(); c.fill(); c.strokeStyle = 'rgba(230,244,252,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 70, 430); c.lineTo(x - 52, 602); c.lineTo(x + 52, 602); c.lineTo(x + 70, 430); c.stroke(); };
    const legs = [quad([286, 400], [280, 460], [200, 570], 12), quad([294, 400], [300, 460], [380, 570], 12)]; c.lineCap = 'round'; legs.forEach(l => S.line(l, '#86c06a', 12)); S.line([[290, 408], [290, 230]], '#86c06a', 20);
    const cols = ['#e2342f', '#3f8dff']; [-1, 1].forEach((k, i) => { const m = measure([...legs[i].slice().reverse(), [290 + k * 5, 400], [290 + k * 5, 235]]); flow(m, clamp(p * 1.7), cols[i], { width: 4, still: p >= 1 }); });
    const f = ease((p - 0.5) / 0.5); for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 14; i++) { const a = (i + ring * 0.5) / 14 * TAU + 0.1, r = [92, 68, 42][ring], x = 290 + Math.cos(a) * r, y = 168 + Math.sin(a) * r * 0.82, left = x < 290; c.save(); c.translate(x, y); c.rotate(Math.atan2(Math.sin(a) * 0.82, Math.cos(a))); c.fillStyle = mix('#fbf8ee', left ? '#ee6a66' : '#74aaf5', f * 0.85); c.beginPath(); c.ellipse(0, 0, 30, 17, 0, 0, TAU); c.fill(); c.strokeStyle = mix('#cfc9b4', left ? '#a11f1c' : '#1f57b0', f); c.lineWidth = 1.5; c.stroke(); c.restore(); } S.dot(290, 168, 16, '#e9d57a');
    cup(200, 'rgba(226,52,47,.6)'); cup(380, 'rgba(63,141,255,.6)');
  }
  // Two leafy stems in measuring cylinders.
  function cylinders(p) {
    [[150, true, 70], [430, false, 4]].forEach(([x, leafy, used]) => {
      const top = 330, bottom = 600, lvl = top + 30 + used * 2.6 * p; c.lineCap = 'round'; S.box(x - 52, lvl, 104, bottom - lvl, 4, 'rgba(90,175,225,.7)'); S.line([[x, 575], [x, 120]], '#7cb55f', 14);
      [[290, -1, 95], [250, 1, 100], [205, -1, 95], [165, 1, 82], [130, -1, 60]].forEach(([y, k, L]) => { if (leafy) { S.line([[x, y], [x + k * 18, y - 8]], '#7cb55f', 7); leaf([x + k * 18, y - 8], [x + k * (18 + L), y - 40], k, L * 0.27, 0); } else S.line([[x, y], [x + k * 13, y - 5]], '#7cb55f', 8); });
      if (leafy) { flow(measure([[x, 570], [x, 130]]), 1, '#4f98c6', { speed: 70, still: !p || p >= 1, width: 4 }); for (let i = 0; i < 18 && p > 0 && p < 1; i++) { const q = (S.clock * 0.4 + rnd(i)) % 1; c.globalAlpha = 1 - q; S.dot(x + (rnd(i + 7) - 0.5) * 200, 270 - rnd(i + 3) * 120 - q * 60, 3.5, '#d7f1ff'); } c.globalAlpha = 1; } else S.line([[x, 570], [x, 130]], '#4f98c6', 4);
      c.strokeStyle = '#d9ecf5'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 56, 320); c.lineTo(x - 54, 604); c.lineTo(x + 54, 604); c.lineTo(x + 56, 320); c.stroke(); for (let i = 0; i <= 10; i++) S.line([[x + 54, 360 + i * 22], [x + (i % 5 ? 40 : 28), 360 + i * 22]], '#d9ecf5', 2);
    });
  }
  function ringMark(x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.stroke(); }

  // ---- evidence pictures for the doctor --------------------------------------------------------------------------------------------
  function evidence(test, result, x, y, r, wood) {
    if (test === 'stem') { slice({ x, y, r, wood, clog: result === 'clogged', nobark: result === 'nobark', named: true }); return; }
    if (test === 'under') { pore(x, y, r, 0.5, 0, { bugs: result === 'bugs' }); return; }
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    if (test === 'soil') { const wet = { dry: 0, damp: 0.75, soaked: 1.2 }[result]; S.box(x - r, y - r, 2 * r, 2 * r, 0, mix('#a98a64', '#4a3222', wet)); for (let i = 0; i < 260; i++) S.dot(x - r + rnd(i) * 2 * r, y - r + rnd(i + 500) * 2 * r, 3 + rnd(i + 900) * 9, ['rgba(0,0,0,.18)', 'rgba(255,230,190,.13)', 'rgba(120,85,60,.35)'][i % 3]); if (result === 'dry') for (let i = 0; i < 9; i++) { let X = x - r + rnd(i + 40) * 2 * r, Y = y - r + rnd(i + 70) * 2 * r; const pts = [[X, Y]]; for (let k = 0; k < 7; k++) pts.push([X += (rnd(i * 9 + k) - 0.5) * 70, Y += (rnd(i * 9 + k + 300) - 0.3) * 50]); S.line(pts, '#5a4028', 5); } if (result === 'soaked') { c.fillStyle = 'rgba(95,160,200,.55)'; c.fillRect(x - r, y - r * 0.2, 2 * r, 2 * r); for (let i = 0; i < 14; i++) S.dot(x - r + rnd(i + 5) * 2 * r, y + rnd(i + 25) * r, 6, 'rgba(215,240,252,.5)'); } if (result === 'damp') for (let i = 0; i < 26; i++) S.dot(x - r + rnd(i + 5) * 2 * r, y - r + rnd(i + 25) * 2 * r, 4, 'rgba(140,205,240,.6)'); }
    if (test === 'dye') { S.box(x - r, y - r, 2 * r, 2 * r, 0, '#15304a'); S.line([[x - r * 0.5, y + r], [x - r * 0.35, y - r]], '#8fc873', r * 0.24); const up = result === 'up', f = up ? 1 : 0.2; leaf([x - r * 0.26, y - r * 0.05], [x + r * 0.86, y - r * 0.34], 1, r * 0.34, 0.15, up ? WATER : null); S.line([[x - r * 0.5, y + r], [x - r * 0.5 + r * 0.15 * f, y + r - 2 * r * f]], WATER, r * 0.07); if (up) S.line([[x - r * 0.42, y + r * 0.05], [x - r * 0.26, y - r * 0.05], [x + r * 0.8, y - r * 0.33]], WATER, 6); }
    if (test === 'roots') { S.box(x - r, y - r, 2 * r, 2 * r, 0, '#3a281c'); const col = { fine: '#efe6cb', starved: '#8c6848', rotten: '#17100c' }[result], w = { fine: 16, starved: 7, rotten: 15 }[result]; if (result === 'rotten') S.box(x - r, y - r, 2 * r, 2 * r, 0, '#5a4a3a'); for (let i = 0; i < 5; i++) { const m = measure(quad([x, y - r], [x + (i - 2) * r * 0.15, y - r * 0.2], [x + (i - 2) * r * 0.42, y + r * 0.8], 10)); S.line(m.pts, col, w); if (result === 'fine') for (let k = 0; k < 24; k++) { const p = at(m, m.len * (0.3 + 0.7 * k / 24)); S.line([p, [p[0] + (k % 2 ? 1 : -1) * 16, p[1] + 5]], col, 1.6); } } }
    c.restore(); ringMark(x, y, r);
  }
  root.PlantDraw = { begin, leaf, fruit, chip, para, plant, route, flow, slice, slicePoint, tubeView, pore, potometer, splitFlower, cylinders, evidence, measure, leafGeo, ringMark, clamp, ease, rnd, mix, WATER, SUGAR, X0, SOIL };
})(window);
