// Magnets and Fields Lab pictures. North is always red, south is always blue, and both are always labelled with a letter.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.MagnetModel, Z = root.MagnetMaze, TAU = Math.PI * 2, RED = '#e5484d', BLUE = '#3f7fe0', STEEL = '#c3ced8', GOLD = '#ffd166';
  let c = null; const begin = () => { c = S.ctx; };
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const grad = (x0, y0, x1, y1, ...cols) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
  const glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const put = (x, y, a, fn) => { c.save(); c.translate(x, y); if (a) c.rotate(a); fn(); c.restore(); };
  const path = (pts, close) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (close) c.closePath(); };

  function chip(t, x, y, o) {
    o = o || {}; const size = o.size || 17; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 20;
    x = Math.max(w / 2 + 4, Math.min(996 - w / 2, x)); if (o.to) { S.line([[x, y], o.to], 'rgba(255,255,255,.8)', 2); S.dot(o.to[0], o.to[1], 4, '#fff'); }
    S.box(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85, o.col || 'rgba(8,16,30,.9)'); S.text(t, x, y + 1, size, o.ink || '#fff', 'center', 700);
  }
  function arrow(x0, y0, x1, y1, col, w) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return; w = w || 6; const h = Math.min(L, w * 2.6), bx = x1 - Math.cos(a) * h * 0.8, by = y1 - Math.sin(a) * h * 0.8;
    S.line([[x0, y0], [bx, by]], col, w); path([[x1, y1], [x1 - Math.cos(a - 0.5) * h, y1 - Math.sin(a - 0.5) * h], [x1 - Math.cos(a + 0.5) * h, y1 - Math.sin(a + 0.5) * h]], true); c.fillStyle = col; c.fill();
  }
  const bench = y => { c.fillStyle = grad(0, y, 0, 640, '#26394b', '#16232f'); c.fillRect(0, y, 1000, 640 - y); S.line([[0, y], [1000, y]], 'rgba(255,255,255,.18)', 2); };

  // A bar magnet, north end pointing along its angle. ghost: a dashed outline for a guess.
  function bar(m, o) {
    o = o || {}; const L = m.L, W = o.w || M.WIDTH;
    put(m.x, m.y, m.a, () => {
      c.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
      if (!o.ghost) { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 5; }
      c.fillStyle = BLUE; c.beginPath(); c.roundRect(-L / 2, -W / 2, L / 2 + 1, W, [7, 0, 0, 7]); c.fill(); c.shadowColor = 'transparent'; c.fillStyle = RED; c.beginPath(); c.roundRect(0, -W / 2, L / 2, W, [0, 7, 7, 0]); c.fill();
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-L / 2 + 5, -W / 2 + 4, L - 10, W * 0.2);
      if (o.ghost || o.sel) { c.beginPath(); c.roundRect(-L / 2 - 5, -W / 2 - 5, L + 10, W + 10, 10); c.strokeStyle = GOLD; c.lineWidth = 3; c.setLineDash(o.ghost ? [9, 6] : []); c.stroke(); c.setLineDash([]); }
    });
    if (!o.blank) [['N', 1], ['S', -1]].forEach(([t, s]) => { c.globalAlpha = o.alpha === undefined ? 1 : Math.max(o.alpha, 0.8); S.text(t, m.x + Math.cos(m.a) * s * L * 0.36, m.y + Math.sin(m.a) * s * L * 0.36 + 1, W * 0.6, '#fff', 'center', 800); });
    c.globalAlpha = 1;
  }
  function compass(x, y, r, a, o) {
    o = o || {}; put(x, y, 0, () => {
      c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8; S.dot(0, 0, r, '#b9975b'); c.shadowColor = 'transparent'; S.dot(0, 0, r * 0.86, '#f5f1e6');
      for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; S.line([[Math.cos(t) * r * 0.7, Math.sin(t) * r * 0.7], [Math.cos(t) * r * 0.82, Math.sin(t) * r * 0.82]], '#9a927e', 1.5); }
      if (o.guess !== undefined) { c.save(); c.rotate(o.guess); S.line([[-r * 0.72, 0], [r * 0.72, 0]], 'rgba(20,20,20,.4)', 2, [4, 3]); c.restore(); }
      c.rotate(a); path([[r * 0.74, 0], [0, -r * 0.17], [0, r * 0.17]], true); c.fillStyle = RED; c.fill(); path([[-r * 0.74, 0], [0, -r * 0.17], [0, r * 0.17]], true); c.fillStyle = '#4a5866'; c.fill(); S.dot(0, 0, r * 0.08, '#fff');
    });
    if (o.sel) { c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke(); }
  }
  const needle = (x, y, a, col) => arrow(x - Math.cos(a) * 22, y - Math.sin(a) * 22, x + Math.cos(a) * 24, y + Math.sin(a) * 24, col || '#9fe0c0', 5);

  // Iron filings: each one lines up with the field, and more of them collect where the field is strong.
  const sheet = document.createElement('canvas'); sheet.width = 1000; sheet.height = 640; let made = '';
  function filings(mags, box, part) {
    const n = Math.round(9000 * (part === undefined ? 1 : part)), key = JSON.stringify([mags, box, n]);
    if (key !== made) {
      made = key; const g = sheet.getContext('2d'), R = M.ready(mags); g.clearRect(0, 0, 1000, 640); g.lineCap = 'round'; const [x0, y0, x1, y1] = box, bins = [[], [], []];
      for (let i = 0; i < n; i++) {
        const x = x0 + rnd(i) * (x1 - x0), y = y0 + rnd(i + 20000) * (y1 - y0), [bx, by] = M.field(R, x, y), b = Math.hypot(bx, by), k = clamp(Math.sqrt(b) * 0.68); if (rnd(i + 40000) > 0.2 + k * 1.15) continue;
        const a = Math.atan2(by, bx) + (rnd(i + 60000) - 0.5) * (0.25 + 0.8 * (1 - clamp(k * 2.5))), l = 3 + 4.5 * k; bins[k > 0.5 ? 2 : k > 0.2 ? 1 : 0].push(x - Math.cos(a) * l, y - Math.sin(a) * l, x + Math.cos(a) * l, y + Math.sin(a) * l);
      }
      bins.forEach((q, i) => { g.beginPath(); for (let j = 0; j < q.length; j += 4) { g.moveTo(q[j], q[j + 1]); g.lineTo(q[j + 2], q[j + 3]); } g.strokeStyle = ['rgba(170,186,200,.42)', 'rgba(195,208,220,.68)', 'rgba(228,236,243,.92)'][i]; g.lineWidth = [1.1, 1.4, 1.8][i]; g.stroke(); });
    }
    c.drawImage(sheet, 0, 0, 1000, 640);
  }
  let lineKey = '', lineSet = [];
  function lines(mags, box, o) {
    o = o || {}; const key = JSON.stringify([mags, box, o.n]); if (key !== lineKey) { lineKey = key; lineSet = M.lines(mags, box, o.n); }
    c.save(); c.beginPath(); c.rect(box[0], box[1], box[2] - box[0], box[3] - box[1]); c.clip(); c.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
    lineSet.forEach(p => { S.line(p, o.col || '#7ff0c8', 2.2); const inside = p.filter(q => q[0] > box[0] + 12 && q[0] < box[2] - 12 && q[1] > box[1] + 12 && q[1] < box[3] - 12), i = Math.floor(inside.length * 0.5); if (inside.length < 12) return; const a = inside[i], b = inside[Math.min(inside.length - 1, i + 2)], t = Math.atan2(b[1] - a[1], b[0] - a[0]); path([[a[0] + Math.cos(t) * 9, a[1] + Math.sin(t) * 9], [a[0] - Math.cos(t - 0.6) * 9, a[1] - Math.sin(t - 0.6) * 9], [a[0] - Math.cos(t + 0.6) * 9, a[1] - Math.sin(t + 0.6) * 9]], true); c.fillStyle = o.col || '#7ff0c8'; c.fill(); });
    c.restore();
  }

  // ---- things -------------------------------------------------------------------------------------------------------------
  function clip(x, y, a, s) { put(x, y, a, () => { s = s || 1; c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(4, -8); c.lineTo(4, 9); c.arc(0, 9, 4, 0, Math.PI); c.lineTo(-4, -11); c.arc(1, -11, 5, Math.PI, 0); c.lineTo(6, 12); c.arc(0.5, 12, 5.5, 0, Math.PI); c.lineTo(-5, 0); c.strokeStyle = '#dfe8f0'; c.lineWidth = 1.9; c.stroke(); }); }
  function nail(x, y, a, L, o) { o = o || {}; put(x, y, a, () => { const g = grad(0, -8, 0, 8, '#f0f5f9', '#8b99a6', '#5a6772'); c.fillStyle = g; c.fillRect(-L / 2, -7, L - 14, 14); path([[L / 2 - 14, -7], [L / 2, 0], [L / 2 - 14, 7]], true); c.fill(); c.beginPath(); c.roundRect(-L / 2 - 6, -15, 9, 30, 3); c.fill(); }); }
  function thing(k, x, y) {
    put(x, y, 0, () => {
      if (k === 'nail') nail(0, 0, 0, 110); if (k === 'clip') clip(0, 0, 0.5, 2.6);
      if (k === 'drink' || k === 'food') { const w = k === 'drink' ? 27 : 36, h = k === 'drink' ? 50 : 42; c.fillStyle = grad(-w, 0, w, 0, '#6d7b88', '#f1f6fa', '#8896a3'); c.beginPath(); c.roundRect(-w, -h, 2 * w, 2 * h, 7); c.fill(); c.fillStyle = k === 'drink' ? grad(-w, 0, w, 0, '#0f8a62', '#38d39b', '#0c6f4f') : grad(-w, 0, w, 0, '#0f7d8a', '#3fc6d3', '#0d6570'); c.fillRect(-w, -h + 14, 2 * w, 2 * h - 28); S.text(k === 'drink' ? 'FIZZ' : 'BEANS', 0, 0, k === 'drink' ? 17 : 18, '#fff', 'center', 800); if (k === 'food') for (let i = -1; i < 2; i += 2) S.line([[-w, i * (h - 7)], [w, i * (h - 7)]], 'rgba(60,70,80,.5)', 2); }
      if (k === 'ring') { c.beginPath(); c.ellipse(0, 0, 32, 26, 0, 0, TAU); c.strokeStyle = grad(-32, -26, 32, 26, '#fff0a8', '#e0a92e', '#a87412'); c.lineWidth = 10; c.stroke(); }
      if (k === 'coin') { path(Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * TAU) * 38, Math.sin(i / 24 * TAU) * 38]), true); c.fillStyle = grad(-38, -38, 38, 38, '#f2f5f8', '#a5b0ba', '#dfe5ea'); c.fill(); c.strokeStyle = '#7e8a95'; c.lineWidth = 3; c.stroke(); S.text('20', 0, 0, 32, '#56636f', 'center', 800); }
      if (k === 'wire') { c.lineCap = 'round'; for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(-36 + i * 12, 0, 9, 28, 0, 0, TAU); c.strokeStyle = i % 2 ? '#e08a4a' : '#c46f33'; c.lineWidth = 4; c.stroke(); } }
      if (k === 'peg') { c.fillStyle = grad(0, -12, 0, 12, '#e9c48c', '#b98a4e'); c.beginPath(); c.roundRect(-55, -15, 110, 13, 4); c.fill(); c.beginPath(); c.roundRect(-55, 2, 110, 13, 4); c.fill(); c.beginPath(); c.arc(-8, 0, 11, 0, TAU); c.strokeStyle = '#8b99a6'; c.lineWidth = 4; c.stroke(); }
    });
  }
  function cart(x, y, face, other, left) { // the magnet on a cart: face is the end that points at the other cart
    const m = M.magnet(x, y - 46, (face === 'N') === left ? 0 : Math.PI, 180); S.box(x - 84, y - 22, 168, 20, 6, '#6c7f91'); [-52, 52].forEach(d => { S.dot(x + d, y + 4, 14, '#101820'); S.dot(x + d, y + 4, 6, '#9fb0be'); }); bar(m); return m;
  }
  function balloon(x, y, r, o) { o = o || {}; c.save(); c.beginPath(); c.ellipse(x, y, r * 0.88, r, 0, 0, TAU); const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#ffd9ec'); g.addColorStop(0.35, o.col || '#f277b0'); g.addColorStop(1, '#a83a72'); c.fillStyle = g; c.fill(); path([[x, y + r - 2], [x - 7, y + r + 9], [x + 7, y + r + 9]], true); c.fillStyle = '#a83a72'; c.fill(); c.restore(); if (o.charge) for (let i = 0; i < 7; i++) S.text('−', x + Math.cos(i * 0.9 + 0.3) * r * 0.55, y + Math.sin(i * 0.9 + 0.3) * r * 0.62, r * 0.4, '#fff', 'center', 800); }
  function battery(x, y, n, flip) { for (let i = 0; i < n; i++) { const X = x + i * 78; S.box(X, y - 19, 66, 38, 5, '#2b3946'); S.box(flip ? X : X + 44, y - 19, 22, 38, 5, '#d8963a'); S.box(flip ? X - 6 : X + 66, y - 8, 7, 16, 2, STEEL); S.text('+', flip ? X + 11 : X + 55, y, 22, '#fff', 'center', 800); S.text('−', flip ? X + 52 : X + 14, y, 22, '#fff', 'center', 800); if (i) S.line([[X - 12, y], [X, y]], '#e08a4a', 4); } }
  // An upright electromagnet: a rod with a coil. Its tip is at (x, y). north: which pole is at the tip.
  function coil(x, y, turns, core, on, north) {
    const H = 250, col = { iron: ['#eef4f8', '#7d8b98'], wood: ['#e5c08a', '#a5773e'], alu: ['#fbfdff', '#b4bfc9'] }[core]; if (on) glow(x, y - H / 2, 170, 'rgba(255,209,102,.16)');
    c.fillStyle = grad(x - 15, 0, x + 15, 0, col[1], col[0], col[1]); c.beginPath(); c.roundRect(x - 15, y - H, 30, H, 5); c.fill(); if (core === 'iron') { c.beginPath(); c.roundRect(x - 30, y - H - 10, 60, 13, 4); c.fill(); }
    const n = turns / 2, gap = Math.min(9, 190 / n), y0 = y - 40 - n * gap; c.lineCap = 'round'; for (let i = 0; i <= n; i++) S.line([[x - 21, y0 + i * gap], [x + 21, y0 + i * gap + 4]], on ? '#ffb35c' : '#c0713a', 5);
    if (on) { S.text(north ? 'N' : 'S', x, y - 17, 24, north ? RED : BLUE, 'center', 800); S.text(north ? 'S' : 'N', x + 48, y - H + 4, 24, north ? BLUE : RED, 'center', 800); } return [[x - 21, y0], [x + 21, y - 36]];
  }
  // n clips hanging from the point (x, y) in chains.
  function hang(n, x, y, wob) { const wide = Math.min(8, Math.max(1, Math.ceil(n / 3.4))); for (let i = 0; i < n; i++) { const k = i % wide, d = Math.floor(i / wide), f = wide > 1 ? k / (wide - 1) - 0.5 : 0; clip(x + f * (28 + d * 15) + Math.sin((wob || 0) + k) * 0.8 * d, y + 17 + d * 30 - Math.abs(f) * 14, f * 0.5, 1.05); } }
  const card = (x, y, w, n) => { for (let i = 0; i < n; i++) S.box(x - w / 2, y + i * 9, w, 7, 1, i % 2 ? '#cdb58a' : '#e4cfa4'); };

  // ---- maze ------------------------------------------------------------------------------------------------------------------
  const TINT = { S: '63,127,224', N: '229,72,77' };
  function disc(x, y, pole, s, o) {
    o = o || {}; if (!pole) { S.dot(x, y, 19, 'rgba(255,255,255,.07)'); c.beginPath(); c.arc(x, y, 18, 0, TAU); c.setLineDash([5, 4]); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]); S.text(o.k || '', x, y + 1, 18, '#fff', 'center', 800); return; }
    S.dot(x, y, 21, o.fixed ? '#8e4ec6' : o.coil ? '#d08442' : '#dfe6ec'); if (o.fixed === 'N') S.dot(x, y, 21, '#e88a2a'); if (o.coil) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; S.line([[x + Math.cos(a) * 16, y + Math.sin(a) * 16], [x + Math.cos(a + 0.12) * 21, y + Math.sin(a + 0.12) * 21]], '#8a4f1f', 2); }
    S.dot(x, y, 16, pole === 'N' ? RED : BLUE); S.text(pole, x, y + 1, 19, '#fff', 'center', 800); if (s) for (let i = 0; i < s; i++) S.dot(x + (i - (s - 1) / 2) * 9, y + 23, 3.4, GOLD);
  }
  function maze(p, set, o) {
    const l = p.l, { CELL, X0, Y0 } = Z, W = 18 * CELL, H = 11 * CELL; c.save(); c.beginPath(); c.roundRect(X0, Y0, W, H, 12); c.clip(); c.fillStyle = '#0f1c2b'; c.fillRect(X0, Y0, W, H);
    l.solid.forEach((r, j) => r.forEach((w, i) => { if (!w) { c.fillStyle = (i + j) % 2 ? '#1b3044' : '#1e354b'; c.fillRect(X0 + i * CELL, Y0 + j * CELL, CELL, CELL); } }));
    const all = [...l.sites.filter(m => set[m.k]).map(m => Object.assign({}, m, set[m.k])), ...l.fixed]; c.globalCompositeOperation = 'lighter';
    if (o.reach) all.forEach(m => { const r = Z.reach(m.s), g = c.createRadialGradient(m.x, m.y, 10, m.x, m.y, r), t = TINT[m.pole]; g.addColorStop(0, `rgba(${t},.55)`); g.addColorStop(0.4, `rgba(${t},.2)`); g.addColorStop(0.97, `rgba(${t},.07)`); g.addColorStop(1, `rgba(${t},0)`); c.fillStyle = g; c.beginPath(); c.arc(m.x, m.y, r, 0, TAU); c.fill(); });
    c.globalCompositeOperation = 'source-over';
    l.solid.forEach((r, j) => r.forEach((w, i) => { if (!w) return; const x = X0 + i * CELL, y = Y0 + j * CELL, open = (a, b) => l.solid[b] && l.solid[b][a] === false; c.fillStyle = 'rgba(108,79,48,.9)'; c.fillRect(x, y, CELL + 0.5, CELL + 0.5); c.fillStyle = `rgba(255,220,170,${0.03 + 0.05 * rnd(i * 31 + j * 7)})`; c.fillRect(x, y + CELL * 0.3, CELL, 5); if (open(i, j + 1)) { c.fillStyle = 'rgba(48,31,15,.95)'; c.fillRect(x, y + CELL - 7, CELL, 7); } if (open(i, j - 1)) { c.fillStyle = 'rgba(224,180,120,.8)'; c.fillRect(x, y, CELL, 3); } if (open(i - 1, j)) { c.fillStyle = 'rgba(224,180,120,.45)'; c.fillRect(x, y, 3, CELL); } if (open(i + 1, j)) { c.fillStyle = 'rgba(48,31,15,.7)'; c.fillRect(x + CELL - 3, y, 3, CELL); } }));
    c.restore();
    l.holes.forEach(([x, y]) => { const g = c.createRadialGradient(x, y + 3, 4, x, y, 25); g.addColorStop(0, '#000'); g.addColorStop(0.8, '#04080d'); g.addColorStop(1, '#3a4d60'); S.dot(x, y, 25, g); });
    const [gx, gy] = l.goal, R = 21 + Math.sin(S.clock * 2) * 1.5; glow(gx, gy, 46, 'rgba(255,209,102,.4)'); path(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; return [gx + Math.cos(a) * r, gy + Math.sin(a) * r]; }), true); c.fillStyle = GOLD; c.fill();
    if (o.trail && o.trail.length > 1) S.line(o.trail, 'rgba(255,255,255,.45)', 3, [3, 7]);
    l.sites.forEach(m => { const q = set[m.k]; disc(m.x, m.y, q && q.pole, l.strengths && l.strengths.length > 1 && q ? q.s : 0, { k: m.k.toUpperCase(), coil: l.kind === 'live' }); if (q) S.text(m.k.toUpperCase(), m.x + 24, m.y - 18, 14, '#fff', 'center', 800); if (o.sel === m.k) { c.beginPath(); c.arc(m.x, m.y, 26, 0, TAU); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke(); } });
    l.fixed.forEach(m => disc(m.x, m.y, m.pole, 0, { fixed: m.pole }));
    const k = p.end === 'hole' ? Math.max(0, 1 - p.fall * 2) : 1, r = Z.R * k;
    if (r > 0.5) { const [hx, hy] = p.end === 'hole' ? l.holes.reduce((a, b) => (Math.hypot(b[0] - p.x, b[1] - p.y) < Math.hypot(a[0] - p.x, a[1] - p.y) ? b : a)) : [p.x, p.y], x = p.x + (hx - p.x) * (1 - k), y = p.y + (hy - p.y) * (1 - k); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 9; c.shadowOffsetY = 5; S.dot(x, y, r, '#e8eef4'); c.shadowColor = 'transparent'; S.dot(x, y, r * 0.72, RED); S.text('N', x, y + 1, 17 * k, '#fff', 'center', 800); }
    if (o.forces && !p.end) { const [fx, fy] = Z.net(l, set, p.x, p.y), F = Math.hypot(fx, fy); if (F > 0.3) { const L = Math.min(95, 26 + 34 * Math.log2(1 + F)); arrow(p.x, p.y, p.x + fx / F * L, p.y + fy / F * L, F > 1 ? '#fff' : 'rgba(255,255,255,.4)', 5); } }
  }
  root.MagnetDraw = { begin, clamp, ease, rnd, glow, grad, put, path, chip, arrow, bench, bar, compass, needle, filings, lines, clip, nail, thing, cart, balloon, battery, coil, hang, card, maze, disc, RED, BLUE, GOLD, STEEL };
})(window);
