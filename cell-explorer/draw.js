// Cell Explorer: draws the four cells on the shared 1000 x 640 stage, and works out which part was clicked.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.CellModel, TAU = Math.PI * 2, GOLD = '#ffd166', PALE = '#cfe3ee';
  const on = f => { const c = S.ctx; c.save(); f(c); c.restore(); };

  // ---- Sprites: each part is painted once at high resolution, then stamped wherever it is needed ----
  const cache = {};
  function sprite(key, w, h, paint) {
    if (!cache[key]) { const RES = w <= 104 ? 5 : 3, cv = document.createElement('canvas'); cv.width = w * RES; cv.height = h * RES; const c = cv.getContext('2d'); c.scale(RES, RES); c.translate(w / 2, h / 2); c.lineCap = c.lineJoin = 'round'; paint(c); cache[key] = { cv, w, h }; }
    return cache[key];
  }
  const ball = (c, r, a, b, d) => { const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r); g.addColorStop(0, a); g.addColorStop(0.65, b); g.addColorStop(1, d); return g; };
  const oval = (c, rx, ry) => { c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); };
  const PAINT = {
    nucleus: () => sprite('nucleus', 180, 180, c => {
      c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 12; oval(c, 80, 80); c.fillStyle = ball(c, 80, '#d9b8ff', '#8a55c9', '#4a2580'); c.fill(); c.shadowBlur = 0;
      c.lineWidth = 4; c.strokeStyle = '#ecd9ff'; c.stroke(); oval(c, 73, 73); c.lineWidth = 1.5; c.strokeStyle = 'rgba(236,217,255,.6)'; c.stroke();
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.beginPath(); c.arc(77 * Math.cos(a), 77 * Math.sin(a), 4, 0, TAU); c.fillStyle = '#4a2580'; c.fill(); }
      c.strokeStyle = 'rgba(255,225,250,.75)'; c.lineWidth = 3;
      [[-40, -26, 0], [22, -44, 1], [-34, 32, 2], [30, 38, 3], [-4, -6, 4]].forEach(([x, y, k]) => { c.beginPath(); for (let t = 0; t <= 30; t++) { const u = t / 30, px = x + (u - 0.5) * 48, py = y + 9 * Math.sin(u * 13 + k); t ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); });
      c.translate(26, -4); oval(c, 21, 19); c.fillStyle = ball(c, 21, '#7a3fb8', '#4b1f7d', '#31115a'); c.fill();
    }),
    mitochondria: () => sprite('mito', 96, 60, c => {
      c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 7; oval(c, 40, 21); c.fillStyle = ball(c, 40, '#ffc38a', '#ef7f3a', '#a8430f'); c.fill(); c.shadowBlur = 0; c.lineWidth = 2.5; c.strokeStyle = '#ffd9b3'; c.stroke();
      c.beginPath(); c.moveTo(-32, 0);
      for (let i = 0; i < 6; i++) { const x = -26 + i * 10.4, h = Math.sqrt(1 - (x / 40) ** 2) * 15; c.lineTo(x - 2.5, i % 2 ? h : -h); c.lineTo(x + 2.5, i % 2 ? h : -h); c.lineTo(x + 5, 0); }
      c.lineWidth = 3; c.strokeStyle = '#ffe7cf'; c.stroke();
    }),
    chloroplast: () => sprite('chloro', 104, 68, c => {
      c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 7; oval(c, 44, 25); c.fillStyle = ball(c, 44, '#b6f08a', '#46b33d', '#1a6b22'); c.fill(); c.shadowBlur = 0; c.lineWidth = 2.5; c.strokeStyle = '#d5f7b8'; c.stroke();
      [[-26, 0, 4], [-9, -7, 4], [-8, 9, 3], [10, 0, 5], [27, 0, 4]].forEach(([x, y, n]) => { for (let k = 0; k < n; k++) { c.beginPath(); c.ellipse(x, y + (k - (n - 1) / 2) * 4.6, 7, 2.3, 0, 0, TAU); c.fillStyle = '#0f5a1c'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = '#8fdc78'; c.stroke(); } });
    }),
    vacuole: () => sprite('vac', 70, 70, c => { oval(c, 29, 29); c.fillStyle = ball(c, 29, 'rgba(235,250,255,.95)', 'rgba(130,200,240,.8)', 'rgba(50,120,190,.85)'); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#d6f1ff'; c.stroke(); }),
    lysosome: () => sprite('lyso', 60, 60, c => {
      c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 5; oval(c, 22, 22); c.fillStyle = ball(c, 22, '#ffb3c6', '#e0436f', '#8c1539'); c.fill(); c.shadowBlur = 0; c.lineWidth = 2.5; c.strokeStyle = '#ffd3df'; c.stroke();
      [[-8, -6], [6, -9], [9, 5], [-3, 8], [-12, 5], [1, -1]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.8, 0, TAU); c.fillStyle = '#ffe9ef'; c.fill(); });
    }),
    golgi: () => sprite('golgi', 150, 110, c => {
      c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 5;
      for (let k = 0; k < 5; k++) { const w = 56 - Math.abs(k - 1.6) * 7, y = -26 + k * 12; c.beginPath(); c.moveTo(-w, y - 9); c.quadraticCurveTo(0, y + 17, w, y - 9); c.lineWidth = 9; c.strokeStyle = '#a87a12'; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = ['#ffe08a', '#ffd35c', '#f8c23a', '#eeb325', '#e0a318'][k]; c.stroke(); }
      [[-62, 4], [62, 2], [-50, 28], [48, 30], [0, 44]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fillStyle = '#ffd35c'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#a87a12'; c.stroke(); });
    }),
    ribosome: () => sprite('ribo', 60, 44, c => { [[-18, -8], [-4, 4], [12, -10], [18, 9], [-14, 12]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 4.6, 0, TAU); c.fillStyle = '#7fe3e8'; c.fill(); c.beginPath(); c.arc(x + 1, y - 4.4, 3.2, 0, TAU); c.fillStyle = '#c9fbff'; c.fill(); }); }),
    dna: () => sprite('dna', 290, 150, c => {
      const loop = () => { c.beginPath(); for (let i = 0; i <= 300; i++) { const a = i / 300 * TAU, x = 92 * Math.cos(a) + 26 * Math.cos(8 * a) + 9 * Math.sin(3 * a), y = 36 * Math.sin(a) + 21 * Math.sin(8 * a) + 7 * Math.cos(5 * a); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
      c.shadowColor = '#e6a8ff'; c.shadowBlur = 8; loop(); c.lineWidth = 6; c.strokeStyle = '#7c3fb5'; c.stroke(); c.shadowBlur = 0; loop(); c.lineWidth = 2.6; c.strokeStyle = '#f0ccff'; c.stroke();
    }),
  };

  // ---- Cell shapes and where everything sits -------------------------------------------------------------
  const poly = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU));
  const round = (cx, cy, rx, ry, p, wob) => poly(140, a => { const co = Math.cos(a), si = Math.sin(a), k = wob ? wob(a) : 1; return [cx + rx * k * Math.sign(co) * Math.abs(co) ** (2 / p), cy + ry * k * Math.sign(si) * Math.abs(si) ** (2 / p)]; });
  const bump = (a, at, w) => Math.exp(-((((a - at + Math.PI * 3) % TAU) - Math.PI) ** 2) / (2 * w * w));
  // items: [part, x, y, rotation, scale]. er: arcs around the nucleus.
  const LAYOUT = {
    animal: {
      shape: round(500, 326, 272, 240, 2.1, a => 1 + 0.045 * Math.sin(3 * a + 0.6) + 0.035 * Math.sin(5 * a + 2) + 0.02 * Math.sin(8 * a)), wall: 0,
      jelly: ['#ffe3d2', '#f0a78f', '#a8573f'], edge: ['#ffb8a0', '#ffe2d6'],
      items: [['nucleus', 440, 300, 0, 0.98], ['er', 440, 300, 0, 1], ['mitochondria', 330, 182, -0.5, 1], ['mitochondria', 655, 226, 0.7, 1], ['mitochondria', 350, 450, 0.4, 1], ['mitochondria', 672, 420, -0.6, 1], ['vacuole', 520, 142, 0, 0.9], ['vacuole', 286, 330, 0, 0.72], ['golgi', 548, 470, 0.15, 0.95], ['lysosome', 450, 500, 0, 0.9], ['lysosome', 702, 322, 0, 0.9], ['ribosome', 420, 150, 0, 1], ['ribosome', 640, 330, 0.8, 1], ['ribosome', 300, 392, 0, 0.9], ['ribosome', 640, 495, 1.2, 0.9]],
      more: [['mitochondria', 420, 415, 0.1, 0.9], ['mitochondria', 590, 165, 0.2, 0.9], ['mitochondria', 610, 330, 1.4, 0.95], ['mitochondria', 270, 270, 1.3, 0.8], ['mitochondria', 560, 520, -0.2, 0.9], ['mitochondria', 600, 420, 0.9, 0.8]],
      labels: { membrane: ['edge', -0.5, 1], cytoplasm: [592, 385, 1], nucleus: [405, 265, 0], mitochondria: [672, 420, 1], vacuole: [286, 330, 0], ribosome: [420, 150, 0], er: [552, 262, 1], golgi: [548, 470, 1], lysosome: [450, 500, 0] },
    },
    plant: {
      shape: round(500, 334, 288, 246, 9), wall: 24, wallCol: ['#5c8f2f', '#b9e07a'],
      jelly: ['#fffde9', '#e6e8b8', '#a3ab70'], plainWall: ['#8a7a4a', '#dccf9c'], edge: ['#ffe7a0', '#fff6d5'], big: round(560, 356, 172, 164, 3.4, a => 1 + 0.03 * Math.sin(3 * a + 1)), bigAt: [560, 356],
      items: [['nucleus', 316, 214, 0, 0.72], ['er', 316, 214, 0, 0.74], ['chloroplast', 470, 130, 0.05, 1], ['chloroplast', 610, 128, -0.1, 1], ['chloroplast', 284, 366, 1.45, 1], ['chloroplast', 296, 500, 0.7, 1], ['chloroplast', 748, 500, 1.4, 0.8], ['mitochondria', 350, 430, 1.3, 0.85], ['mitochondria', 520, 548, 0.05, 0.85], ['mitochondria', 752, 240, 1.5, 0.85], ['golgi', 712, 142, 0.2, 0.68], ['ribosome', 390, 520, 0, 0.9], ['ribosome', 640, 550, 0, 0.85], ['ribosome', 744, 370, 1.5, 0.8]],
      labels: { wall: ['edge', -0.55, 1], membrane: ['edge', 0, 1], cytoplasm: [374, 340, 0], nucleus: [300, 200, 0], mitochondria: [350, 430, 0], chloroplast: [296, 500, 0], vacuole: [610, 380, 1], ribosome: [640, 550, 1], er: [382, 200, 0], golgi: [712, 142, 1] },
    },
    fungus: {
      shape: round(465, 362, 236, 206, 2.2, a => 1 + 0.46 * bump(a, -0.66, 0.2) - 0.07 * bump(a, -0.18, 0.16) - 0.07 * bump(a, -1.14, 0.16)), wall: 20, wallCol: ['#a9772c', '#f0c987'],
      jelly: ['#fff1cf', '#e6bf7c', '#9a6a2e'], edge: ['#ffd9a8', '#fff3df'],
      items: [['nucleus', 400, 330, 0, 0.72], ['er', 400, 330, 0, 0.74], ['vacuole', 554, 420, 0, 1.75], ['mitochondria', 330, 440, 0.6, 0.9], ['mitochondria', 520, 266, -0.5, 0.9], ['mitochondria', 450, 500, 0.1, 0.9], ['golgi', 420, 210, -0.15, 0.68], ['ribosome', 300, 300, 0.8, 0.9], ['ribosome', 620, 250, 0, 0.9], ['ribosome', 640, 340, 1.2, 0.9]],
      labels: { wall: ['edge', 0.25, 1], membrane: ['edge', 0.85, 1], cytoplasm: [660, 212, 1], nucleus: [384, 312, 0], mitochondria: [330, 440, 0], vacuole: [574, 410, 1], ribosome: [300, 300, 0], er: [480, 340, 1], golgi: [420, 210, 0] },
    },
    bacterium: {
      shape: round(440, 330, 216, 126, 3), wall: 20, wallCol: ['#3d6fb0', '#a8ccff'],
      jelly: ['#dff0ff', '#8fb9e8', '#3f649c'], edge: ['#ffc6e6', '#ffe9f6'],
      items: [['dna', 440, 330, 0, 1], ['ribosome', 300, 266, 0, 0.9], ['ribosome', 560, 256, 0.6, 0.9], ['ribosome', 560, 402, 0, 0.9], ['ribosome', 316, 402, 1, 0.9], ['ribosome', 440, 246, 0, 0.8]],
      tail: true, hairs: true,
      labels: { wall: ['edge', -0.6, 1], membrane: ['edge', 2.7, 0], cytoplasm: [292, 336, 0], dna: [520, 306, 1], ribosome: [316, 402, 0], flagellum: [744, 330, 1], pili: ['hair', 21, 0] },
    },
  };
  const trace = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
  const inside = (pts, x, y) => { let r = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r; } return r; };
  function edgeDist(pts, x, y) { let best = 1e9; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [ax, ay] = pts[j], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy)); } return best; }
  const tailPts = clock => Array.from({ length: 46 }, (_, i) => { const u = i / 45; return [664 + u * 132, 330 + 26 * Math.min(1, u * 4) * Math.sin(u * 13 - clock * 4)]; });
  const HAIRS = Array.from({ length: 30 }, (_, i) => { const a = (i + 0.5) / 30 * TAU, co = Math.cos(a), si = Math.sin(a); return Math.cos(a) > 0.93 ? null : [440 + 228 * Math.sign(co) * Math.abs(co) ** (2 / 3), 330 + 138 * Math.sign(si) * Math.abs(si) ** (2 / 3), co, si]; }).filter(Boolean);
  const R = { nucleus: [80, 80], mitochondria: [41, 22], chloroplast: [45, 26], vacuole: [29, 29], lysosome: [23, 23], golgi: [66, 42], ribosome: [27, 19], dna: [124, 56] };
  const ER = { a0: -1.25, a1: 1.1, r: [92, 106, 120] };

  // Labels for the edges are placed by angle: on the membrane itself, or out in the middle of the wall.
  Object.values(LAYOUT).forEach(L => Object.keys(L.labels).forEach(p => {
    const [kind, a, side] = L.labels[p]; if (typeof kind !== 'string') return;
    if (kind === 'hair') { const [x, y, dx, dy] = HAIRS[a]; L.labels[p] = [x + 30 * dx, y + 30 * dy, side]; return; }
    const n = L.shape.length, i = ((Math.round(a / TAU * n) % n) + n) % n, [x, y] = L.shape[i], [bx, by] = L.shape[(i + n - 1) % n], [cx, cy] = L.shape[(i + 1) % n], len = Math.hypot(cx - bx, cy - by), out = p === 'wall' ? L.wall * 0.62 + 2 : 0;
    L.labels[p] = [x + (cy - by) / len * out, y - (cx - bx) / len * out, side];
  }));

  // o: { extra, skip: [], only: [] or undefined, lit: part or null, dim, more, flip, grow: { part: 0 to 1 }, still }
  function cell(id, o) {
    o = o || {}; const L = LAYOUT[id], t = o.still ? 0 : S.clock;
    const shown = p => M.has(id, p) && (o.extra || !M.PARTS[p].extra) && !(o.skip || []).includes(p) && (!o.only || o.only.includes(p));
    const grow = p => (o.grow && o.grow[p] !== undefined ? o.grow[p] : 1), alpha = p => (o.lit && o.lit !== p ? 0.3 : 1) * Math.min(1, grow(p) * 1.5);
    const pulse = 0.72 + 0.28 * Math.sin(S.clock * 3);
    on(c => {
      c.imageSmoothingQuality = 'high';
      if (o.flip) { c.translate(1000, 0); c.scale(-1, 1); }
      c.lineJoin = c.lineCap = 'round';
      const glow = (p, f) => { if (o.lit !== p) return; c.save(); c.globalAlpha = pulse; c.shadowColor = GOLD; c.shadowBlur = 26; c.strokeStyle = GOLD; f(); c.restore(); };
      if (L.hairs && shown('pili')) { c.globalAlpha = alpha('pili'); HAIRS.forEach(([x, y, dx, dy], i) => { const w = 0.12 * Math.sin(t * 2 + i), l = 38 * grow('pili'); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l * (dx + w), y + l * (dy + w)); c.lineWidth = o.lit === 'pili' ? 5 : 3; c.strokeStyle = o.lit === 'pili' ? GOLD : '#bcd8ff'; c.stroke(); }); }
      if (L.tail && shown('flagellum')) { const pts = tailPts(t).slice(0, Math.max(2, Math.round(46 * grow('flagellum')))); const run = () => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); }; c.globalAlpha = alpha('flagellum'); c.lineWidth = 9; c.strokeStyle = '#5b86bd'; run(); c.lineWidth = 4; c.strokeStyle = '#d2e6ff'; run(); glow('flagellum', () => { c.lineWidth = 7; run(); }); }
      if (L.wall && shown('wall')) { c.globalAlpha = alpha('wall'); const [dark, light] = L.plainWall && (o.skip || []).includes('chloroplast') ? L.plainWall : L.wallCol; trace(c, L.shape); c.lineWidth = L.wall * 2 + 6; c.strokeStyle = dark; c.stroke(); c.lineWidth = L.wall * 2 - 4; c.strokeStyle = light; c.stroke(); c.lineWidth = L.wall * 2 - 14; c.strokeStyle = dark; c.globalAlpha *= 0.45; c.stroke(); glow('wall', () => { trace(c, L.shape); c.lineWidth = L.wall * 2; c.stroke(); }); }
      c.globalAlpha = 1; trace(c, L.shape); c.fillStyle = '#122437'; if (shown('membrane') || shown('wall')) c.fill();
      if (shown('cytoplasm')) {
        const [cx, cy] = [L.shape.reduce((s, p) => s + p[0], 0) / 140, L.shape.reduce((s, p) => s + p[1], 0) / 140], g = c.createRadialGradient(cx - 90, cy - 100, 20, cx, cy, 330);
        L.jelly.forEach((k, i) => g.addColorStop([0, 0.55, 1][i], k)); c.save(); trace(c, L.shape); c.clip(); c.globalAlpha = (o.lit && o.lit !== 'cytoplasm' ? 0.45 : 0.92) * Math.min(1, grow('cytoplasm')); c.fillStyle = g; c.fillRect(100, 0, 800, 640);
        for (let i = 0; i < 46; i++) { const x = cx + 280 * Math.sin(i * 12.9 + t * 0.06 * (1 + i % 3)), y = cy + 240 * Math.cos(i * 7.7 + t * 0.05 * (1 + i % 4)); c.beginPath(); c.arc(x, y, 1.6 + i % 3, 0, TAU); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); }
        if (o.lit === 'cytoplasm') { c.globalAlpha = 0.34 * pulse; c.fillStyle = GOLD; c.fillRect(100, 0, 800, 640); }
        c.restore();
      }
      if (shown('membrane')) { c.globalAlpha = alpha('membrane') * (o.lit && o.lit !== 'membrane' ? 1.6 : 1); trace(c, L.shape); c.lineWidth = 13; c.strokeStyle = L.edge[0]; c.stroke(); c.lineWidth = 4; c.strokeStyle = L.edge[1]; c.setLineDash([2, 9]); c.stroke(); c.setLineDash([]); glow('membrane', () => { trace(c, L.shape); c.lineWidth = 11; c.stroke(); }); }
      if (L.big && shown('vacuole')) {
        const k = grow('vacuole') * (1 + 0.006 * Math.sin(t * 1.1)); c.save(); c.globalAlpha = alpha('vacuole'); c.translate(...L.bigAt); c.scale(k, k); c.translate(-L.bigAt[0], -L.bigAt[1]); trace(c, L.big);
        const g = c.createRadialGradient(L.bigAt[0] - 60, L.bigAt[1] - 70, 10, L.bigAt[0], L.bigAt[1], 215); g.addColorStop(0, '#f0fbff'); g.addColorStop(0.5, '#a9dcf5'); g.addColorStop(1, '#4d98cb'); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = '#dcf5ff'; c.stroke(); glow('vacuole', () => { trace(c, L.big); c.lineWidth = 9; c.stroke(); }); c.restore();
      }
      [...L.items, ...(o.more ? L.more || [] : [])].forEach(([p, x, y, rot, k], i) => {
        if (!shown(p)) return; const q = grow(p); if (q <= 0.01) return;
        const bx = p === 'nucleus' || p === 'er' ? 0 : 2.4 * Math.sin(t * 0.7 + i * 2), by = p === 'nucleus' || p === 'er' ? 0 : 2.4 * Math.cos(t * 0.6 + i * 3);
        c.save(); c.globalAlpha = alpha(p); c.translate(x + bx, y + by); c.rotate(rot); c.scale(k * q, k * q);
        if (p === 'er') {
          ER.r.forEach((r, n) => { c.beginPath(); for (let j = 0; j <= 40; j++) { const a = ER.a0 + (ER.a1 - ER.a0) * j / 40, rr = r + 3.5 * Math.sin(j * 0.9 + n * 2); c.lineTo(rr * Math.cos(a), rr * Math.sin(a)); } c.lineWidth = 9; c.strokeStyle = '#2c5fa8'; c.stroke(); c.lineWidth = 5.5; c.strokeStyle = '#8ab8f2'; c.stroke();
            if (o.lit === 'er') { c.save(); c.globalAlpha = pulse; c.shadowColor = GOLD; c.shadowBlur = 20; c.strokeStyle = GOLD; c.lineWidth = 6; c.stroke(); c.restore(); } });
          if (shown('ribosome')) { c.globalAlpha = o.lit && o.lit !== 'ribosome' && o.lit !== 'er' ? 0.3 : 1; ER.r.forEach((r, n) => { for (let j = 0; j < 9; j++) { const a = ER.a0 + (ER.a1 - ER.a0) * (j + 0.5) / 9 + n * 0.05; c.beginPath(); c.arc((r + 6) * Math.cos(a), (r + 6) * Math.sin(a), 3, 0, TAU); c.fillStyle = '#7fe3e8'; c.fill(); } }); }
        } else { const s = PAINT[p](); c.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); glow(p, () => { c.beginPath(); c.ellipse(0, p === 'golgi' ? 4 : 0, R[p][0] + 5, R[p][1] + 5, 0, 0, TAU); c.lineWidth = 5 / k; c.stroke(); }); }
        c.restore();
      });
    });
  }

  // Which part is at (x, y)? Small parts win over big ones, then the edges, then the jelly.
  function hit(id, x, y, extra) {
    const L = LAYOUT[id]; let best = null;
    L.items.forEach(([p, ix, iy, rot, k]) => {
      if (M.PARTS[p].extra && !extra) return;
      const dx = x - ix, dy = y - iy; let d;
      if (p === 'er') { const r = Math.hypot(dx, dy) / k, a = Math.atan2(dy, dx); d = r > 85 && r < 130 && a > ER.a0 - 0.08 && a < ER.a1 + 0.08 ? 0.5 : 9; }
      else { const u = (dx * Math.cos(rot) + dy * Math.sin(rot)) / k, v = (-dx * Math.sin(rot) + dy * Math.cos(rot)) / k; d = Math.hypot(u / (R[p][0] + 6), v / (R[p][1] + 6)); }
      if (d <= 1 && (!best || d < best[0])) best = [d, p];
    });
    if (best) return best[1];
    if (L.tail && x > 668 && x < 806 && Math.abs(y - 330) < 44) return 'flagellum';
    const e = edgeDist(L.shape, x, y), inn = inside(L.shape, x, y);
    if (L.wall) { if (e <= (inn ? 13 : 7)) return 'membrane'; if (!inn && e <= L.wall + 6) return 'wall'; } else if (e <= 15) return 'membrane';
    if (!inn) return L.hairs && e < 60 ? 'pili' : null;
    if (L.big && inside(L.big, x, y)) return 'vacuole';
    return 'cytoplasm';
  }

  // Labels (or numbers) in a column on each side, joined to their part with a line.
  function labelSpots(id, extra, skip) {
    const all = M.partsOf(id, extra).filter(p => !(skip || []).includes(p)).map(p => { const [x, y, right] = LAYOUT[id].labels[p]; return { p, x, y, right }; }), out = [];
    [0, 1].forEach(side => { const col = all.filter(l => l.right === side).sort((a, b) => a.y - b.y), gap = Math.max(58, Math.min(100, 470 / Math.max(1, col.length)));
      let y = Math.max(96, Math.min(330 - gap * (col.length - 1) / 2, 560 - gap * (col.length - 1))); col.forEach(l => { out.push({ ...l, lx: side ? 836 : 164, ly: y }); y += gap; }); });
    return out;
  }
  const wrap = t => { if (t.length < 15) return [t]; if (t.startsWith('Endo')) return ['Endoplasmic', 'reticulum (ER)']; const w = t.split(' '), mid = Math.ceil(w.length / 2); return [w.slice(0, mid).join(' '), w.slice(mid).join(' ')]; };
  function labels(id, o) {
    labelSpots(id, o.extra, o.skip).forEach(l => {
      const hot = o.lit === l.p; on(c => { c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 4; S.line([[l.lx, l.ly], [l.x, l.y]], hot ? GOLD : '#f2f8fc', hot ? 3 : 1.8); S.dot(l.x, l.y, 4.5, hot ? GOLD : '#fff'); });
      wrap(M.PARTS[l.p].name).forEach((r, i, a) => S.text(r, l.lx + (l.right ? 8 : -8), l.ly + (i - (a.length - 1) / 2) * 20, 18, hot ? GOLD : '#fff', l.right ? 'left' : 'right', hot ? 800 : 650));
    });
  }
  // Numbered pins for the quiz: the same spots as the labels, without the names.
  const pins = (id, extra) => labelSpots(id, extra).map((l, i) => ({ ...l, n: i + 1 }));
  function drawPins(id, extra, marks) {
    pins(id, extra).forEach(l => { const m = marks && marks[l.p], col = m === 'good' ? '#6fdc8c' : m === 'bad' ? '#ff9b8a' : '#f2f8fc'; on(c => { c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 4; S.line([[l.lx, l.ly], [l.x, l.y]], col, m ? 3 : 1.6); S.dot(l.x, l.y, 4.5, col); }); const x = l.lx + (l.right ? 16 : -16); S.dot(x, l.ly, 20, col); S.text(l.n, x, l.ly + 1, 20, '#10202e', 'center', 800); });
  }
  const pinHit = (id, extra, x, y) => { const f = pins(id, extra).find(l => Math.hypot(x - l.lx - (l.right ? 16 : -16), y - l.ly) < 26); return f && f.p; };
  function icon(p, x, y, k) {
    on(c => { c.translate(x, y); c.scale(k, k);
      if (PAINT[p]) { const s = PAINT[p](); c.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); }
      else if (p === 'flagellum' || p === 'pili') { c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = '#d2e6ff'; c.beginPath(); if (p === 'pili') for (let i = 0; i < 5; i++) { c.moveTo(-32 + i * 16, 22); c.lineTo(-32 + i * 16, -22); } else for (let i = 0; i < 40; i++) c.lineTo(-60 + i * 3, 16 * Math.sin(i / 4)); c.stroke(); }
      else { c.beginPath(); c.roundRect(-46, -40, 92, 80, p === 'wall' ? 10 : 34); if (p === 'cytoplasm') { c.fillStyle = '#e9d6b8'; c.fill(); } else { c.lineWidth = p === 'wall' ? 16 : 8; c.strokeStyle = p === 'wall' ? '#9ccb5c' : '#ffc4ae'; c.stroke(); } }
    });
  }
  root.CellDraw = { on, cell, hit, labels, pins, drawPins, pinHit, icon, PAINT, LAYOUT, GOLD, PALE, sprite, ball, trace, TAU };
})(window);
