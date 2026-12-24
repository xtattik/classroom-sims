// Separation Lab pictures. scene() draws a technique working on any jar. shelf() draws the jars you have made.
// Solids are drawn as grains. Each grain has a place before and after the technique, and travels between them.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.SepModel, TAU = Math.PI * 2, BASE = 440;
  let c = null;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, mix = (a, b, p) => a + (b - a) * p, span = (p, a, b) => ease((p - a) / (b - a));
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const fill = f => { c.fillStyle = f; c.fill(); };
  const rect = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); fill(f); };
  const oval = (x, y, rx, ry, f, rot) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); fill(f); };
  const poly = (pts, f) => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); fill(f); };
  const stroke = (pts, col, w) => { c.beginPath(); pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const alpha = (a, fn) => { const o = c.globalAlpha; c.globalAlpha = o * clamp(a); fn(); c.globalAlpha = o; };
  const glow = (x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); alpha(a === undefined ? 1 : a, () => { c.beginPath(); c.arc(x, y, r, 0, TAU); fill(g); }); };
  const GLASS = 'rgba(200,230,248,.85)', PANE = 'rgba(160,205,235,.10)';
  function chip(t, x, y, o) {
    o = o || {}; const size = o.size || 18; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 20;
    if (o.to) { stroke([[x, y], o.to], 'rgba(255,255,255,.75)', 2); oval(o.to[0], o.to[1], 4, 4, '#fff'); }
    x = Math.max(w / 2 + 4, Math.min(996 - w / 2, x)); rect(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85, o.col || 'rgba(8,16,30,.9)'); S.text(t, x, y + 1, size, o.ink || '#fff', 'center', 700); return w;
  }
  const label = (t, x, y, to) => { if (S.on('labels')) chip(t, x, y, { to }); };

  // ---- grains ------------------------------------------------------------------------------------------------------
  const COL = { gravel: ['#9aa3ad', '#7d8791', '#b6bcc2'], clips: ['#dfe7ee', '#c4d0da', '#eef4f8'], rice: ['#f5f1e4', '#e9e2cd', '#fffdf5'], sand: ['#d9b46a', '#c79d52', '#ecca86'], iron: ['#7d8997', '#66717f', '#a3aebb'], sawdust: ['#c98a4b', '#b47637', '#dda468'],
    flour: ['#fbf8f0', '#efeadd', '#ffffff'], salt: ['#ffffff', '#e4f1fb', '#f5faff'], clay: ['#a8714a', '#94603b', '#b9835c'], cells: ['#d3202f', '#b81526', '#e8404a'], seeds: ['#6b4a26', '#54381b', '#835f36'], husks: ['#e6d08f', '#d9bf76', '#f2e2ae'],
    red: ['#ff4d5e', '#e53a4b', '#ff7684'], blue: ['#3f7cff', '#2f63d8', '#6b9bff'], yellow: ['#ffd23f', '#edbc1c', '#ffe07a'], rust: ['#c4561d', '#a84312', '#dc7236'], dough: ['#f0e4c4', '#e4d4ac', '#f7efd8'] };
  const COUNT = { gravel: 14, clips: 9, rice: 80, sand: 230, iron: 170, sawdust: 130, flour: 240, salt: 150, clay: 190, cells: 220, seeds: 90, husks: 60, red: 40, blue: 40, yellow: 40, rust: 46, dough: 30 };
  const BIG = { gravel: 1, clips: 1, dough: 1, rice: 1.1 };
  function grain(k, x, y, i, s) {
    s = (s || 1) * (BIG[k] || 1.35); const col = COL[k][i % 3], a = rnd(i * 3 + 1) * TAU;
    if (k === 'sand' || k === 'cells') { oval(x, y, (k === 'cells' ? 3.4 : 2.9) * s, 2.4 * s, col, a); return; }
    if (k === 'clay' || k === 'flour') { oval(x, y, 2.1 * s, 2 * s, col); return; }
    if (k === 'rust') { oval(x, y, 2.6 * s, 2.2 * s, col); return; }
    if (k === 'dough') { oval(x, y, 11 * s, 9 * s, col, a); return; }
    c.save(); c.translate(x, y); c.rotate(k === 'salt' ? a / 6 : a); c.scale(s, s);
    if (k === 'salt' || M.SUB[k].dye) { c.fillStyle = col; c.fillRect(-2.7, -2.7, 5.4, 5.4); if (k === 'salt') { c.fillStyle = 'rgba(120,160,200,.55)'; c.fillRect(1, -2.7, 1.7, 5.4); } }
    else if (k === 'iron') poly([[-4.2, 0], [0, -2.1], [4.2, 0], [0, 2.1]], col);
    else if (k === 'sawdust' || k === 'husks') { c.fillStyle = col; c.fillRect(-4.4, -1.4, 8.8, 2.8); }
    else if (k === 'rice' || k === 'seeds') oval(0, 0, k === 'rice' ? 7.5 : 5.5, k === 'rice' ? 2.7 : 3.6, col);
    else if (k === 'gravel') { const r = 13 + 5 * rnd(i + 9), pts = Array.from({ length: 7 }, (_, n) => { const t = n * TAU / 7, q = r * (0.78 + 0.3 * rnd(i * 7 + n)); return [Math.cos(t) * q, Math.sin(t) * q * 0.85]; }); poly(pts, col); oval(-r * 0.25, -r * 0.3, r * 0.35, r * 0.2, 'rgba(255,255,255,.22)'); }
    else if (k === 'clips') { c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); c.roundRect(-15, -5, 30, 10, 5); c.stroke(); c.beginPath(); c.roundRect(-10, -2.4, 21, 5, 2.5); c.stroke(); }
    c.restore();
  }
  // The same jar always gets the same grains, so they can be followed from one picture to the next.
  function grains(parts, only) {
    const out = [];
    M.keys(parts).forEach((k, n) => { if (!COL[k] || (only && !only(k))) return; const m = Math.max(1, Math.round(COUNT[k] * Math.min(1, parts[k] / (k === 'rust' ? 3 : M.START[k] || 30)))); for (let i = 0; i < m; i++) out.push({ k, i, id: i + n * 300 + k.charCodeAt(0) * 7, u: rnd(i * 2.3 + n * 57 + k.length), v: rnd(i * 5.1 + n * 31 + 4) }); });
    return out.sort((a, b) => rnd(a.id) - rnd(b.id));
  }
  // Places for a grain: a heap in a dish, a layer under water, floating, or hanging in the water.
  const heap = (x, y, w, h) => g => { const v = 1 - Math.sqrt(1 - g.v * 0.96), big = M.SUB[g.k].size === 'big' ? 11 : 3; return [x + (g.u - 0.5) * w * (1 - v), y - big * 0.7 - v * h]; };
  const layer = (x, y, w, h) => g => { const big = M.SUB[g.k].size === 'big' ? 11 : 3; return [x + (g.u - 0.5) * (w - big * 2.2), y - big - g.v * h * (big > 5 ? 0.8 : 1)]; };

  // ---- liquids -------------------------------------------------------------------------------------------------------
  function tint(p) { // colour of the watery layer
    const d = M.keys(p).filter(k => M.SUB[k].dye), tiny = (p.clay || 0) / 15;
    if (M.has(p, 'plasma')) return p.cells ? 'rgba(200,70,60,.85)' : 'rgba(240,205,110,.75)';
    if (M.has(p, 'dough')) return 'rgba(235,228,205,.8)';
    if (d.length > 1) return 'rgba(70,40,110,.78)'; if (d.length) return { red: 'rgba(235,70,90,.6)', blue: 'rgba(70,120,240,.6)', yellow: 'rgba(250,215,80,.6)' }[d[0]];
    if (tiny > 0.02) return `rgba(${Math.round(mix(150, 150, tiny))},${Math.round(mix(165, 108, clamp(tiny * 1.6)))},${Math.round(mix(160, 72, clamp(tiny * 1.6)))},${0.5 + 0.35 * clamp(tiny * 1.6)})`;
    return M.has(p, 'ethanol') && !M.has(p, 'water') ? 'rgba(170,190,255,.42)' : 'rgba(110,190,245,.48)';
  }
  const OIL = 'rgba(245,195,50,.85)', volume = (p, k) => (p[k] || 0), wetVol = p => volume(p, 'water') + volume(p, 'ethanol') + volume(p, 'plasma');
  // Fills a clipped shape from the bottom up. y is the bottom, and k turns mL into pixels.
  function liquid(p, x, y, w, k, wobble) {
    const a = wetVol(p) * k, b = volume(p, 'oil') * k, t = S.clock;
    const band = (y0, h, col) => { if (h < 0.5) return; c.beginPath(); c.moveTo(x - w, y0); c.lineTo(x + w, y0); for (let i = 10; i >= -10; i--) c.lineTo(x + w * i / 10, y0 - h + Math.sin(i * 0.9 + t * 1.8) * (wobble || 1.2)); c.closePath(); fill(col); };
    band(y, a, tint(p)); band(y - a, b, OIL); return y - a - b;
  }

  // ---- jars ----------------------------------------------------------------------------------------------------------
  const BW = 170, BH = 190, KB = 0.95; // beaker size, and pixels for each mL
  const beakerPath = (x, y, w, h) => { c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x - w / 2, y - 14); c.quadraticCurveTo(x - w / 2, y, x - w / 2 + 14, y); c.lineTo(x + w / 2 - 14, y); c.quadraticCurveTo(x + w / 2, y, x + w / 2, y - 14); c.lineTo(x + w / 2, y - h); };
  function glass(x, y, w, h) {
    beakerPath(x, y, w, h); fill(PANE); c.strokeStyle = GLASS; c.lineWidth = 3.5; c.lineCap = 'round'; c.stroke(); stroke([[x - w / 2 - 6, y - h - 3], [x - w / 2, y - h + 3]], GLASS, 3.5);
    for (let i = 1; i < 4; i++) stroke([[x + w / 2 - 26, y - i * h * 0.21], [x + w / 2 - 10, y - i * h * 0.21]], 'rgba(220,240,255,.4)', 2);
    alpha(0.25, () => rect(x - w / 2 + 9, y - h + 14, 7, h - 40, 3, '#fff'));
  }
  const solidH = p => { const s = M.solids(p).filter(k => !M.SUB[k].floats && M.SUB[k].size !== 'tiny'); return Math.min(74, s.reduce((n, k) => n + p[k], 0) * 0.62 + (s.length ? 6 : 0)); };
  // Where each grain sits in a beaker of liquid.
  function wetPlace(p, x, y, w, k) {
    const top = y - (wetVol(p) + volume(p, 'oil')) * k, mid = y - wetVol(p) * k, sunk = layer(x, y - 3, w - 8, solidH(p));
    return g => { const s = M.SUB[g.k]; if (s.floats) return [x + (g.u - 0.5) * (w - 22), (M.has(p, 'oil') ? mid : top) - 3 + g.v * 9 + Math.sin(S.clock * 1.6 + g.u * 9) * 1.5]; if (s.size === 'tiny' || s.soluble) return [x + (g.u - 0.5) * (w - 16) + Math.sin(S.clock * 0.7 + g.id) * 4, y - 8 - g.v * Math.max(0, wetVol(p) * k - 14) + Math.cos(S.clock * 0.6 + g.id) * 3]; return sunk(g); };
  }
  const place = (p, x, y, w) => (M.isWet(p) ? wetPlace(p, x, y, w || BW, KB) : heap(x, y - 4, 190, 86));
  function beaker(p, x, y, o) {
    o = o || {}; const w = o.w || BW, h = o.h || BH, k = KB * (o.fill === undefined ? 1 : o.fill) * (BW / w);
    c.save(); beakerPath(x, y, w, h); c.clip(); const top = liquid(o.liq || p, x, y, w, k); if (o.grains !== false) { const at = wetPlace(p, x, y, w, k); grains(p, g => !M.dissolved(p).includes(g)).forEach(g => grain(g.k, ...at(g), g.i)); } if (S.on('particles') && M.dissolved(p).includes('salt') && k > 0.2) dots(p, x, y, w, k); c.restore();
    glass(x, y, w, h); return top;
  }
  function dots(p, x, y, w, k) { const h = wetVol(p) * k; for (let i = 0; i < 34; i++) { const u = rnd(i + 3), v = rnd(i + 70); oval(x + (u - 0.5) * (w - 18) + Math.sin(S.clock + i) * 5, y - 7 - v * (h - 14) + Math.cos(S.clock * 0.9 + i) * 4, 2.6, 2.6, '#fff'); } }
  function dishShape(x, y, w) { c.beginPath(); c.moveTo(x - w / 2 - 14, y - 26); c.quadraticCurveTo(x - w / 2, y, x - w / 2 + 26, y); c.lineTo(x + w / 2 - 26, y); c.quadraticCurveTo(x + w / 2, y, x + w / 2 + 14, y - 26); }
  function dish(p, x, y, o) { o = o || {}; const w = o.w || 210; if (o.grains !== false) { const at = heap(x, y - 4, w - 20, 86); grains(p).forEach(g => grain(g.k, ...at(g), g.i)); } dishShape(x, y, w); fill('rgba(170,205,230,.16)'); c.strokeStyle = GLASS; c.lineWidth = 3.5; c.stroke(); }
  const vessel = (p, x, y, o) => (M.isWet(p) ? beaker(p, x, y, o) : dish(p, x, y, o));
  function small(p, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); if (M.keys(p).length) vessel(p, 0, 0); else dish({}, 0, 0); c.restore(); }

  // ---- bench and shelf ---------------------------------------------------------------------------------------------------
  function bench() { const g = c.createLinearGradient(0, BASE, 0, BASE + 26); g.addColorStop(0, '#4a5b70'); g.addColorStop(1, '#2a3848'); c.fillStyle = g; c.fillRect(0, BASE, 1000, 22); c.fillStyle = 'rgba(6,12,22,.55)'; c.fillRect(0, BASE + 22, 1000, 640); }
  let slots = [];
  // jars: [{ parts, letter, mark }]
  function shelf(jars, sel, title) {
    slots = []; const n = Math.max(4, jars.length), w = 1000 / n;
    if (title) S.text(title, 16, BASE + 40, 16, '#a9bdd0', 'left', 700);
    jars.forEach((j, i) => {
      const x = w * (i + 0.5), s = Math.min(M.isWet(j.parts) ? 0.41 : 0.5, w / 330); slots.push([x - w / 2, x + w / 2]);
      if (i === sel) { rect(x - w / 2 + 6, BASE + 54, w - 12, 142, 12, 'rgba(255,209,102,.14)'); c.strokeStyle = '#ffd166'; c.lineWidth = 2.5; c.stroke(); }
      small(j.parts, x, 598 - 24, s);
      if (j.letter) { oval(x - w / 2 + 24, BASE + 74, 13, 13, '#ffd166'); S.text(j.letter, x - w / 2 + 24, BASE + 75, 16, '#17202b', 'center', 800); }
      if (j.mark) { const m = j.mark === 'clean' ? ['#39b56a', '✓'] : ['#e8a33d', '~']; oval(x + w / 2 - 24, BASE + 74, 13, 13, m[0]); S.text(m[1], x + w / 2 - 24, BASE + 75, 17, '#fff', 'center', 800); }
      if (S.on('labels')) fit(j.name || M.describe(j.parts), x, 604, w - 16, 16);
    });
  }
  // Text on up to two lines, shrunk to fit.
  function fit(t, x, y, w, size, ink) {
    ink = ink || '#fff';
    c.font = `700 ${size}px system-ui, sans-serif`; if (c.measureText(t).width <= w) { S.text(t, x, y, size, ink, 'center', 700); return; }
    const words = t.split(' '); let a = '', b = ''; words.forEach(q => { if (!b && c.measureText(a + ' ' + q).width <= w) a += (a ? ' ' : '') + q; else b += (b ? ' ' : '') + q; });
    while (size > 11 && (c.font = `700 ${size}px system-ui, sans-serif`) && Math.max(c.measureText(a).width, c.measureText(b).width) > w) size--;
    S.text(a, x, y - 5, size, ink, 'center', 700); S.text(b, x, y + 13, size, ink, 'center', 700);
  }
  const hit = (x, y) => (y < BASE + 22 ? -1 : slots.findIndex(s => x >= s[0] && x < s[1]));

  // What is in the jar, as a list beside it.
  function key(p, x, y) {
    if (!S.on('labels')) return; const ks = M.keys(p), dis = M.dissolved(p); let w = 0;
    c.font = '700 18px system-ui, sans-serif'; const rows = ks.map(k => { const u = M.SUB[k].liquid ? 'mL' : 'g'; return M.cap(M.SUB[k].name) + (dis.includes(k) ? ' (dissolved)' : '') + (S.on('numbers') ? `: ${p[k] < 10 ? +p[k].toFixed(1) : Math.round(p[k])} ${u}` : ''); });
    rows.forEach(r => { w = Math.max(w, c.measureText(r).width); }); rect(x, y, w + 50, ks.length * 30 + 14, 12, 'rgba(8,16,30,.72)');
    ks.forEach((k, i) => { const yy = y + 22 + i * 30; if (COL[k]) grain(k === 'dough' ? 'flour' : k, x + 20, yy, 1, k === 'gravel' ? 0.6 : k === 'clips' ? 0.7 : 1.3); else oval(x + 20, yy, 8, 8, k === 'oil' ? '#f5c332' : k === 'plasma' ? '#f0cd6e' : k === 'ethanol' ? '#aabeff' : '#6ebef5'); S.text(rows[i], x + 38, yy + 1, 18, '#fff', 'left', 700); });
  }
  function idle(p, name) { bench(); vessel(p, 420, BASE); key(p, 560, 210); if (name) S.text(name, 420, 218, 20, '#cfe0ee', 'center', 700); }

  // ---- shared bits of equipment --------------------------------------------------------------------------------------------
  // A beaker that tips. The liquid stays level: it is clipped to the tilted glass, then filled in straight.
  function tipped(p, x, y, ang, level, o) {
    o = o || {}; const w = o.w || BW, h = o.h || BH, base = c.getTransform(), px = x + w / 2, py = y - h; // turns around its lip
    c.save(); c.translate(px, py); c.rotate(ang); c.translate(-px, -py); beakerPath(x, y, w, h); c.clip(); const tilt = c.getTransform(); c.setTransform(base);
    if (level > 0) { // the surface sits at the lip while it pours
      const k = KB * level, up = Math.abs(ang) < 0.05 ? y - (wetVol(p) + volume(p, 'oil')) * k : py + 4 + (1 - level) * h * 0.8 * (1 - Math.abs(ang) / 2), oilH = volume(p, 'oil') * k * 0.8;
      c.fillStyle = tint(p); c.fillRect(x - 300, up + oilH, 700, 600); c.fillStyle = OIL; c.fillRect(x - 300, up, 700, oilH);
    }
    c.setTransform(tilt); if (o.grains) { const at = wetPlace(p, x, y, w, KB); grains(p, o.grains).forEach(g => { const q = at(g); grain(g.k, q[0], q[1], g.i); }); }
    c.restore(); c.save(); c.translate(px, py); c.rotate(ang); c.translate(-px, -py); glass(x, y, w, h); c.restore();
  }
  const stream = (x, y1, y2, col, w) => { if (y2 > y1) stroke([[x, y1], [x + Math.sin(S.clock * 9) * 0.8, y2]], col, w || 7); };
  const drips = (x, y1, y2, col, n) => { for (let i = 0; i < (n || 3); i++) { const u = (S.clock * 1.1 + i / (n || 3)) % 1; oval(x, mix(y1, y2, u * u), 3.6, 5, col); } };
  function burner(x, y, on) {
    rect(x - 34, y - 8, 68, 8, 3, '#7c8b99'); rect(x - 9, y - 62, 18, 56, 3, '#a4b2be'); stroke([[x + 34, y - 6], [x + 90, y - 2]], '#c0603f', 7);
    if (on) { const s = Math.sin(S.clock * 4) * 2; glow(x, y - 92, 70, 'rgba(90,150,255,.35)'); [[1, 'rgba(90,150,255,.75)', 13], [0.62, 'rgba(190,225,255,.9)', 7]].forEach(([k, col, w]) => { c.beginPath(); c.moveTo(x - w, y - 64); c.quadraticCurveTo(x - w * 1.3, y - 64 - 34 * k, x + s, y - 64 - 60 * k); c.quadraticCurveTo(x + w * 1.3, y - 64 - 34 * k, x + w, y - 64); c.closePath(); fill(col); }); }
  }
  function steam(x, y, w, h, a) { for (let i = 0; i < 12; i++) { const u = (S.clock * 0.22 + i / 12) % 1; alpha(a * Math.sin(u * Math.PI) * 0.34, () => oval(x + (rnd(i) - 0.5) * w + Math.sin(S.clock + i * 2) * 12, y - u * h, 10 + 16 * u, 9 + 13 * u, '#dff0fb')); } }
  function stop(t, x, y) { alpha(0.95, () => { poly([[x, y - 46], [x + 50, y + 38], [x - 50, y + 38]], '#ffd166'); S.text('!', x, y + 10, 54, '#17202b', 'center', 900); }); chip(t, x, y + 66, { col: '#ffd166', ink: '#17202b' }); }

  // A close-up of the particles, drawn far bigger than life. Shown with the "Particles" switch.
  function lens(kind, p, q) {
    const x = 866, y = 158, r = 112, t = S.clock, salt = M.dissolved(p).length > 0; c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); fill('#10314a'); c.clip();
    const W = (a, b) => oval(a, b, 6, 6, '#6ebef5'), N = (a, b) => oval(a, b, 9, 9, '#fff');
    if (kind === 'filter') {
      for (let i = 0; i < 26; i++) { const lane = [-52, 0, 52][i % 3], u = (t * 0.25 + rnd(i)) % 1; const sx = x + lane + (rnd(i + 40) - 0.5) * mix(60, 14, 1 - Math.abs(u - 0.55) * 2), sy = y - r + u * 2 * r; if (salt && i % 5 === 0) N(sx, sy); else W(sx, sy); }
      [-104, -26, 26, 104].forEach((d, i) => { const w = i === 0 || i === 3 ? 78 : 26; rect(x + d - (i === 0 ? 40 : i === 3 ? 38 : 13), y + 4, w, 26, 10, '#efe3c6'); });
      const bits = M.solids(p); if (bits.length) [[-62, -40], [44, -46]].forEach(([a, b], i) => { c.beginPath(); c.arc(x + a, y + b + 8, 40, 0, TAU); fill(COL[bits[i % bits.length]][0]); });
    } else if (kind === 'dissolve') {
      const s = span(q, 0.35, 0.95), some = M.keys(p).some(k => M.SUB[k].soluble); for (let i = 0; i < 40; i++) W(x + (rnd(i) - 0.5) * 210 + Math.sin(t * 1.4 + i) * 7, y - 96 + rnd(i + 50) * 196 + Math.cos(t * 1.2 + i) * 7);
      if (some) for (let i = 0; i < 16; i++) { const gx = x + (i % 4 - 1.5) * 19, gy = y + 60 + (Math.floor(i / 4) - 1.5) * 19, a = clamp(s * 2 - rnd(i)); N(mix(gx, x + (rnd(i + 9) - 0.5) * 190, a), mix(gy, y - 90 + rnd(i + 21) * 180, a)); }
    } else {
      const top = y - 10; for (let i = 0; i < 34; i++) { const up = i % 3 === 0; if (up) { const u = (t * 0.3 + rnd(i)) % 1; W(x + (rnd(i + 8) - 0.5) * 180, top + 60 - u * 170); } else W(x + (rnd(i) - 0.5) * 200 + Math.sin(t * 2 + i) * 6, top + 14 + rnd(i + 30) * 100); }
      if (salt) for (let i = 0; i < 9; i++) N(x + (rnd(i + 5) - 0.5) * 180 + Math.sin(t + i) * 5, top + 22 + rnd(i + 90) * 82); stroke([[x - r, top], [x + r, top]], 'rgba(255,255,255,.4)', 2);
    }
    c.restore(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = '#ffd166'; c.lineWidth = 4; c.stroke();
    chip(kind === 'filter' ? 'Holes in the filter paper' : kind === 'dissolve' ? 'Particles in the water' : 'Only water particles leave', x, y + r + 18, { size: 16 });
  }

  // ---- the techniques. p = the jar, r = the result from the model, q = 0 to 1 through the step --------------------------------
  const outOf = (r, i) => (r.out[i] ? r.out[i].parts : {});
  // Which of the two new jars does this grain end up in?
  const goes = (r, g) => { const a = outOf(r, 0)[g.k] || 0, b = outOf(r, 1)[g.k] || 0; return a + b === 0 ? 0 : g.u * 0.999 < a / (a + b) ? 0 : 1; };
  const fly = (a, b, q, up) => [mix(a[0], b[0], q), mix(a[1], b[1], q) - Math.sin(clamp(q) * Math.PI) * (up || 0)];
  const undissolved = p => k => !M.dissolved(p).includes(k);
  const scenes = {
    sieve(p, r, q) {
      const wet = M.isWet(p), shake = q > 0.1 && q < 0.85 ? Math.sin(S.clock * 9) * 7 : 0, x = 480, sy = 232, top = heap(x, sy - 3, 270, 84), all = r.fail === 'through', gs = grains(p, undissolved(p)), under = r.status === 'none' ? (all ? p : {}) : outOf(r, 1);
      const low = wet ? wetPlace(under, x, BASE, BW, KB) : heap(x, BASE - 5, 190, 70);
      if (wet) { beaker(under, x, BASE, { fill: span(q, 0.05, 0.5), grains: false }); if (q < 0.5) drips(x, sy + 8, 380, tint(p), 5); } else dish({}, x, BASE, { w: 230 });
      gs.forEach(g => { const drop = r.status === 'none' ? all : goes(r, g) === 1, a = top(g); a[0] += shake; if (!drop) { const k = r.status === 'none' ? 0 : span(q, 0.4, 0.9); grain(g.k, mix(a[0], x + shake + (g.u - 0.5) * 240, k * 0.8), mix(a[1], sy - 14 - g.v * 16, k), g.i); return; } const w = clamp((q - 0.12 - g.v * 0.5) / 0.2), b = low(g); if (w <= 0) grain(g.k, a[0], a[1], g.i); else if (w < 1) grain(g.k, mix(a[0], b[0], w), mix(sy, b[1], w * w), g.i); else grain(g.k, b[0], b[1], g.i); });
      const L = x - 160 + shake, R = x + 160 + shake; [[L, sy - 58, L + 8, sy], [R, sy - 58, R - 8, sy]].forEach(l => stroke([[l[0], l[1]], [l[2], l[3]]], '#c98f55', 11)); for (let i = 0; i < 21; i++) rect(L + 12 + i * 14.4, sy, 9, 5, 2, '#dfe8ef');
      label('Sieve', x + 250, sy - 30, [R - 4, sy - 28]); if (q > 0.85 && r.out.length > 1) { label('Too big for the holes', x - 270, sy - 30, [x - 118, sy - 16]); label('Small enough to fall through', x + 290, BASE - 60, [x + 60, BASE - 26]); }
    },
    magnet(p, r, q) {
      const x1 = 300, x2 = 700, wet = M.isWet(p), at = place(p, x1, BASE), works = r.out.length > 1, gs = grains(p, undissolved(p)); if (wet) beaker(p, x1, BASE, { grains: false });
      const mx = q < 0.55 ? x1 + Math.sin(span(q, 0.18, 0.55) * TAU) * 46 : mix(x1, x2, span(q, 0.6, 0.82)), my = q < 0.55 ? mix(120, wet ? 300 : 322, span(q, 0, 0.2)) : mix(wet ? 300 : 322, 180, span(q, 0.55, 0.64)) + span(q, 0.8, 0.88) * 120;
      dish({}, x2, BASE); if (!wet) dish({}, x1, BASE);
      gs.forEach(g => {
        const a = at(g); if (!(works && goes(r, g) === 0)) { grain(g.k, a[0], a[1], g.i); return; }
        const k = clamp((q - 0.2 - g.u * 0.28) / 0.07), ang = Math.PI * (0.02 + 0.96 * g.v), rad = 30 + 26 * rnd(g.id + 2), on = [mx + Math.cos(ang) * rad * 1.05, my + 10 + Math.sin(ang) * rad * 0.62], d = clamp((q - 0.89 - g.v * 0.05) / 0.06), b = heap(x2, BASE - 4, 150, 50)(g);
        const z = d > 0 ? fly(on, b, d) : fly(a, on, k); grain(g.k, z[0], z[1], g.i);
      });
      c.lineCap = 'butt'; [['#e0453f', -1], ['#3f74e0', 1]].forEach(([col, s]) => { c.beginPath(); c.arc(mx, my - 62, 30, s < 0 ? Math.PI / 2 * 2 : -Math.PI / 2, s < 0 ? Math.PI * 1.5 : 0); c.strokeStyle = col; c.lineWidth = 22; c.stroke(); rect(mx + s * 30 - 11, my - 63, 22, 44, 0, col); rect(mx + s * 30 - 11, my - 20, 22, 20, 2, '#e8eef4'); });
      alpha(0.35, () => { c.beginPath(); c.roundRect(mx - 52, my - 112, 104, 122, 20); fill('#cfe6f5'); }); c.strokeStyle = 'rgba(230,245,255,.7)'; c.lineWidth = 2; c.stroke();
      label('Magnet in a plastic bag', mx + (q < 0.6 ? 190 : -190), my - 80, [mx + (q < 0.6 ? 46 : -46), my - 70]);
    },
    water(p, r, q) {
      const x = 440, out = outOf(r, 0), lv = r.status === 'none' ? 1 : span(q, 0.08, 0.42), a = M.isWet(p) ? wetPlace(p, x, BASE, BW, KB) : heap(x, BASE - 6, 158, 80), b = wetPlace(out, x, BASE, BW, KB), gone = r.status !== 'none' ? k => M.SUB[k].soluble : k => M.dissolved(p).includes(k), dye = M.dissolved(out).some(k => M.SUB[k].dye), solve = span(q, 0.4, 0.9);
      const see = Object.assign({}, out); if (r.status !== 'none' && dye && q < 0.45) ['red', 'blue', 'yellow'].forEach(k => delete see[k]);
      if (r.status !== 'none') { see.water = 100 * lv; if (lv < 0.03) delete see.water; }
      c.save(); beakerPath(x, BASE, BW, BH); c.clip(); liquid(see, x, BASE, BW, KB);
      if (r.status !== 'none' || !M.dissolved(p).length) grains(p).forEach(g => { const g2 = p.flour && g.k === 'flour' && q > 0.45 ? 'dough' : g.k; if (g2 === 'dough' && g.i % 5) return; const s = gone(g.k) ? 1 - clamp(solve * 1.7 - g.u * 0.7) : 1; if (s <= 0.02) return; const z = fly(a(g), gone(g.k) ? layer(x, BASE - 3, BW - 8, 60)(g) : b(g2 === 'dough' ? { k: 'dough', u: g.u, v: g.v, id: g.id } : g), lv); const st = q > 0.42 && q < 0.92 && !M.SUB[g.k].hard ? Math.sin(S.clock * 5 + g.id) * 6 : 0; grain(g2, z[0] + st, z[1] - Math.abs(st) * 1.3, g.i, s); });
      if (S.on('particles') && q > 0.6 && M.dissolved(out).includes('salt')) alpha(span(q, 0.6, 0.9), () => dots(out, x, BASE, BW, KB)); c.restore(); glass(x, BASE, BW, BH);
      if (q < 0.46) { const jx = 590, jy = 150, tip = 0.95 * span(q, 0, 0.08) * (1 - span(q, 0.38, 0.46)); c.save(); c.translate(jx, jy); c.rotate(-tip); c.beginPath(); c.moveTo(-58, -52); c.lineTo(-44, 58); c.lineTo(44, 58); c.lineTo(48, -52); c.closePath(); fill('rgba(110,190,245,.4)'); c.strokeStyle = GLASS; c.lineWidth = 3.5; c.stroke(); c.beginPath(); c.arc(56, 0, 26, -1.3, 1.3); c.stroke(); c.restore(); if (tip > 0.8 && r.status !== 'none') stream(516, 160, BASE - 95 * lv - 4, 'rgba(110,190,245,.8)', 9); } else if (q < 0.94) { const s = Math.sin(S.clock * 5) * 34; stroke([[x + 50 + s * 0.4, 170], [x + s, BASE - 16]], 'rgba(225,240,250,.9)', 7); label('Stirring rod', x + 180, 200, [x + 46 + s * 0.4, 190]); }
      if (S.on('particles')) lens('dissolve', p, q);
    },
    filter(p, r, q) {
      const x = 480, top = 176, tip = 318, tear = r.fail === 'tear', dry = r.fail === 'dry', two = r.out.length > 1, res = outOf(r, 0), fil = two ? outOf(r, 1) : p, wet = M.isWet(p), hold = wet ? span(q, 0.05, 0.3) * (1 - span(q, 0.3, tear ? 0.5 : 0.92)) : 0, down = wet ? span(q, 0.14, tear ? 0.55 : 0.94) : 0;
      stroke([[x + 190, BASE], [x + 190, 120]], '#8494a3', 9); stroke([[x + 190, 236], [x + 76, 236]], '#8494a3', 8); rect(x + 130, BASE - 10, 120, 10, 3, '#66788a');
      beaker(fil, x, BASE, { h: 105, fill: down * 0.72, grains: false });
      poly([[x - 112, top - 14], [x + 112, top - 14], [x + 13, tip], [x + 13, tip + 34], [x - 13, tip + 34], [x - 13, tip]], PANE);
      poly([[x - 98, top - 8], [x + 98, top - 8], [x + 3, tip - 3], [x - 3, tip - 3]], '#efe6cf'); poly([[x, top - 8], [x + 98, top - 8], [x + 3, tip - 3]], '#e0d4b6');
      if (hold > 0.01) { const y0 = tip - 8 - hold * 112, w = (tip - y0) / (tip - top) * 98; poly([[x - w, y0], [x + w, y0], [x + 3, tip - 6], [x - 3, tip - 6]], tint(p)); if (M.has(p, 'oil')) poly([[x - w, y0], [x + w, y0], [x + w * 0.75, y0 + w * 0.36], [x - w * 0.75, y0 + w * 0.36]], OIL); }
      const cone = g => { const h = 8 + g.v * Math.min(74, 26 + M.total(res) * 0.5), w = h / (tip - top) * 98 * 0.82; return [x + (g.u - 0.5) * 2 * w, tip - h - 2]; }, bot = layer(x, BASE - 3, 150, 36);
      grains(p, undissolved(p)).forEach(g => { const tiny = M.SUB[g.k].size === 'tiny', thru = tear || (two && goes(r, g) === 1), s = [x - 150 + g.u * 90, 60 + g.v * 60], a = cone(g), k = clamp((q - 0.06 - g.v * 0.2) / 0.1); if (!wet) { const z = fly(s, a, clamp((q - 0.06 - g.v * 0.3) / 0.14)); if (q > 0.06 + g.v * 0.3) grain(g.k, z[0], z[1], g.i); return; } if (k <= 0) return; if (!thru || q < 0.34 + g.u * (tear ? 0.08 : 0.4)) { const z = fly(s, a, k); grain(g.k, z[0], z[1], g.i); return; } const f = clamp((q - 0.34 - g.u * (tear ? 0.08 : 0.4)) / 0.12), b = tiny ? wetPlace(p, x, BASE, 160, KB * 0.68 * down)(g) : bot(g), z = f < 0.4 ? fly(a, [x, tip + 30], f / 0.4) : fly([x, tip + 30], b, (f - 0.4) / 0.6); grain(g.k, z[0], z[1], g.i); });
      stroke([[x - 114, top - 16], [x - 13, tip], [x - 13, tip + 34]], GLASS, 4); stroke([[x + 114, top - 16], [x + 13, tip], [x + 13, tip + 34]], GLASS, 4);
      if (tear && q > 0.32) { stroke([[x - 20, tip - 60], [x - 6, tip - 44], [x - 18, tip - 30], [x + 4, tip - 14]], '#7a2f1c', 5); chip('The paper tore!', x - 220, 270, { to: [x - 10, tip - 40], col: '#b3402a' }); }
      if (wet && q > 0.14 && q < 0.97) (tear && q < 0.55 ? stream(x, tip + 34, BASE - 20, tint(p), 12) : drips(x, tip + 36, BASE - 20 - 60 * down, tint(fil)));
      if (q < 0.36) { if (wet) { tipped(p, x - 300, 236, 1.1 * span(q, 0, 0.07) * (1 - span(q, 0.3, 0.36)), Math.max(0, 1 - span(q, 0.05, 0.3)), { h: 150 }); if (q > 0.07 && q < 0.29) stream(x - 206, 92, 100, tint(p)); if (q > 0.07 && q < 0.29) { c.beginPath(); c.moveTo(x - 210, 88); c.quadraticCurveTo(x - 70, 90, x - 46, tip - 70); c.strokeStyle = M.has(p, 'oil') ? OIL : tint(p); c.lineWidth = 9; c.stroke(); } } }
      label('Filter paper in a funnel', x - 250, top + (q < 0.4 ? 104 : 24), [x - 84, top + 6]); if (q > 0.6 && two) { label('Residue', x - 220, tip - 30, [x - 14, tip - 26]); label('Filtrate', x - 210, BASE - 40, [x - 60, BASE - 30]); }
      if (S.on('particles') && wet) lens('filter', p, q);
    },
    decant(p, r, q) {
      const x1 = 300, x2 = 610, works = r.out.length > 1, tip = works ? 1.02 * span(q, 0.28, 0.42) * (1 - span(q, 0.84, 0.95)) : 0, poured = works ? span(q, 0.38, 0.84) : 0, lift = works ? span(q, 0.2, 0.3) * (1 - span(q, 0.92, 1)) * 116 : 0, off = outOf(r, 0), left = outOf(r, 1);
      if (!M.isWet(p)) { dish(p, x1, BASE); } else if (tip < 0.02) { beaker(works && q > 0.5 ? left : p, x1 + (works ? lift * 0.4 : 0), BASE - lift); } else { const x = x1 + lift * 0.4 + 26 * tip; tipped(p, x, BASE - lift, tip, 1 - poured * 0.88, { grains: k => !M.dissolved(p).includes(k) && !(M.SUB[k].floats || M.SUB[k].size === 'tiny') }); if (poured > 0.01 && poured < 0.99) stream(x + BW / 2 + 5, BASE - lift - BH + 6, BASE - 6, tint(p), 8); }
      beaker(off, x2, BASE, { fill: works ? poured : 0, grains: works && poured > 0.4 }); if (works && q < 0.24) label('Wait for the solid to sink', x1, 208, null); if (q > 0.95 && works) label('A little liquid stays behind', x1, 208, [x1 - 30, BASE - 14]);
    },
    skim(p, r, q) {
      const x1 = 320, x2 = 690, wet = M.isWet(p), works = r.out.length > 1, at = place(p, x1, BASE), top = BASE - (wetVol(p) + volume(p, 'oil')) * KB; if (wet) beaker(p, x1, BASE, { grains: false }); else dish({}, x1, BASE); dish({}, x2, BASE);
      const n = 3, go = works ? q : Math.min(q, 0.3), f = go * n, tripN = Math.floor(f), u = f - tripN, dip = Math.min(1, u / 0.4), carry = clamp((u - 0.4) / 0.35), sx = q >= 1 ? 820 : u < 0.4 ? mix(x2 - 60, x1 + 20, ease(dip)) : mix(x1 + 20, x2, ease(carry)), sy = q >= 1 ? 200 : u < 0.4 ? mix(230, wet ? top + 6 : BASE - 60, ease(dip)) : mix(wet ? top + 6 : BASE - 60, 310, Math.sin(ease(carry) * Math.PI / 2)), pile = heap(x2, BASE - 5, 180, 62);
      grains(p, undissolved(p)).forEach(g => { const a = at(g); if (!works || goes(r, g) === 1) { grain(g.k, a[0], a[1], g.i); return; } const mine = Math.floor(g.u * n * 0.999); let z = a; if (tripN > mine || q >= 1) z = pile(g); else if (tripN === mine && u > 0.36) { const on = [sx + (g.v - 0.5) * 66, sy - 4 - rnd(g.id) * 14]; z = u > 0.76 ? fly(on, pile(g), (u - 0.76) / 0.2) : fly(a, on, (u - 0.36) / 0.06); } grain(g.k, z[0], z[1], g.i); });
      stroke([[sx + 34, sy - 4], [sx + 120, sy - 110]], '#cdd8e2', 9); c.beginPath(); c.ellipse(sx, sy, 44, 17, 0, 0, Math.PI); fill('#dbe4ec'); label('Spoon', sx + 150, sy - 118, null);
    },
    funnel(p, r, q) {
      const x = 480, y0 = 82, y1 = 318, two = r.out.length > 1, block = r.fail === 'block', wet = M.isWet(p), wat = wetVol(p), oil = volume(p, 'oil'), run = two ? span(q, 0.3, 0.86) : r.status === 'none' && wet && !block ? span(q, 0.3, 0.86) : 0, k = 1.12;
      stroke([[x + 180, BASE], [x + 180, 90]], '#8494a3', 9); stroke([[x + 180, 190], [x + 70, 190]], '#8494a3', 8); rect(x + 120, BASE - 10, 120, 10, 3, '#66788a');
      const pear = () => { c.beginPath(); c.moveTo(x - 26, y0); c.bezierCurveTo(x - 118, y0 + 50, x - 108, y0 + 118, x - 12, y1); c.lineTo(x + 12, y1); c.bezierCurveTo(x + 108, y0 + 118, x + 118, y0 + 50, x + 26, y0); c.closePath(); };
      // Work out how high the layers sit, because the funnel is narrow at the bottom.
      const height = v => { const f = clamp(v / 150); return 236 * Math.pow(f, 0.52) * 0.93; }, hw = height(wat * (1 - run)), ht = height(wat * (1 - run) + (two || block ? oil : oil * (1 - run))), swirl = 1 - span(q, 0.02, 0.24);
      pear(); fill(PANE); c.save(); pear(); c.clip();
      if (wet) { const surf = (h, col) => { c.beginPath(); c.moveTo(x - 130, y1 + 4); c.lineTo(x + 130, y1 + 4); for (let i = 8; i >= -8; i--) c.lineTo(x + i * 16, y1 - h + Math.sin(i + S.clock * 2) * (1.5 + swirl * 6)); c.closePath(); fill(col); }; if (oil) { surf(ht, OIL); if (hw > 1) { c.globalCompositeOperation = 'source-over'; surf(hw, '#4d8fc0'); if (tint(p).startsWith('rgba(150')) surf(hw, tint(p)); } } else surf(ht, tint(p)); if (swirl > 0.02 && oil) for (let i = 0; i < 30; i++) oval(x + (rnd(i) - 0.5) * 150, y1 - 30 - rnd(i + 9) * 150, 9 * swirl, 8 * swirl, i % 2 ? '#f5c332' : '#6ebef5'); }
      if (!wet || block || M.solids(p).length) grains(p, undissolved(p)).forEach(g => { const fl = M.SUB[g.k].floats && wet, h = fl ? ht - 6 + g.v * 5 : 6 + Math.pow(g.v, 0.8) * 84, w = fl ? 82 : 9 + h * 0.42, s = [x + (g.u - 0.5) * 120, y1 - 60 - g.v * 120], z = fly(s, [x + (g.u - 0.5) * 2 * w * 0.9, y1 - h], span(q, 0.02, 0.26)); grain(g.k, z[0], z[1], g.i); }); c.restore();
      pear(); c.strokeStyle = GLASS; c.lineWidth = 4; c.stroke(); if (q < 0.26) rect(x - 24, y0 - 24, 48, 22, 6, '#c98f55');
      const open = q > 0.28 && q < 0.88; stroke([[x - 9, y1], [x - 9, y1 + 42]], GLASS, 4); stroke([[x + 9, y1], [x + 9, y1 + 42]], GLASS, 4); c.save(); c.translate(x, y1 + 14); c.rotate(open ? Math.PI / 2 : 0); rect(-30, -6, 60, 12, 6, '#e0453f'); c.restore();
      const low = two ? outOf(r, 1) : p; beaker(low, x, BASE, { h: 76, fill: run * 0.62, grains: false }); if (open && run > 0.01 && run < 0.99) stream(x, y1 + 42, BASE - 5 - 60 * run, tint(low), 8);
      if (block && q > 0.3) chip('The tap is blocked!', x - 210, y1 + 10, { to: [x - 12, y1 - 6], col: '#b3402a' }); if (oil && q > 0.24) { label('Oil', x - 190, y1 - ht + 16, [x - 40, y1 - ht + 14]); if (hw > 30) label('Water', x - 200, y1 - hw + 42, [x - 34, y1 - hw + 34]); } label(open ? 'Tap open' : 'Tap closed', x + 110, y1 + 22, null);
    },
    centrifuge(p, r, q) {
      const x = 270, y = 292, two = r.out.length > 1, stopIt = r.fail === 'stop', v = stopIt ? 0 : span(q, 0.02, 0.2) * (1 - span(q, 0.78, 0.92)), wet = M.isWet(p); centr.a += v * 0.2;
      rect(x - 168, y - 148, 336, BASE - y + 148, 26, '#a9b8c6'); rect(x - 168, BASE - 46, 336, 46, 18, '#8296a8'); oval(x, y - 6, 138, 138, '#33475a'); oval(x, y - 6, 126, 126, '#1c2b3a');
      for (let i = 0; i < 6; i++) { const a = centr.a + i * TAU / 6; if (v > 0.4) for (let j = 1; j < 4; j++) alpha(0.13, () => { c.save(); c.translate(x, y - 6); c.rotate(a - j * 0.13); rect(34, -12, 78, 24, 10, '#cfe3f2'); c.restore(); }); c.save(); c.translate(x, y - 6); c.rotate(a); rect(30, -13, 84, 26, 11, '#dcebf6'); rect(40, -8, 70, 16, 8, wet ? tint(p) : '#7c8b99'); c.restore(); } oval(x, y - 6, 26, 26, '#ffd166'); oval(x, y - 6, 9, 9, '#33475a');
      const tx = 610, tb = 420, w = 96, h = 310, k = Math.min(2.1, 225 / Math.max(60, wetVol(p) + volume(p, 'oil'))), s = two ? span(q, 0.2, 0.8) : 0, clear = Object.assign({}, p); if (two) Object.keys(outOf(r, 0)).forEach(z => { if (z !== 'water') clear[z] = p[z] * (1 - s); }); if (s > 0.985) delete clear.cells;
      const tube = () => { c.beginPath(); c.moveTo(tx - w / 2, tb - h); c.lineTo(tx - w / 2, tb - w / 2); c.arc(tx, tb - w / 2, w / 2, Math.PI, 0, true); c.lineTo(tx + w / 2, tb - h); }; c.save(); tube(); c.clip(); if (wet) { if (p.cells) { c.fillStyle = 'rgba(240,205,110,.75)'; c.fillRect(tx - w, tb - volume(p, 'plasma') * k, w * 2, 400); alpha(1 - s, () => { c.fillStyle = 'rgba(190,30,45,.85)'; c.fillRect(tx - w, tb - volume(p, 'plasma') * k, w * 2, 400); }); } else liquid(clear, tx, tb, w, k); }
      grains(p, undissolved(p)).forEach(g => { const fl = M.SUB[g.k].floats, a = wet ? [tx + (g.u - 0.5) * (w - 12), tb - 8 - g.v * ((wetVol(p)) * k - 16)] : heap(tx, tb - 6, w - 10, 90)(g), yb = tb - 5 - Math.pow(g.v, 0.7) * 56, hw = tb - yb < w / 2 ? Math.sqrt(Math.max(0, (w / 2) ** 2 - (w / 2 - (tb - yb)) ** 2)) : w / 2, b = fl ? [a[0], tb - wetVol(p) * k + g.v * 8] : [tx + (g.u - 0.5) * 2 * (hw - 4), yb], z = fly(a, b, fl ? 1 : wet ? clamp(s * 1.3 - g.v * 0.3) : 0); grain(g.k, z[0], z[1], g.i, 1.15); }); if (S.on('particles') && M.dissolved(p).includes('salt')) dots(p, tx, tb, w, k); c.restore(); tube(); fill(PANE); c.strokeStyle = GLASS; c.lineWidth = 4; c.stroke();
      if (stopIt) stop('Stop!', x, y); label('Spinning tubes', x, 124, null); label('One tube, up close', tx, 92, null); if (two && q > 0.8) label('Packed at the bottom', tx + 200, tb - 24, [tx + 22, tb - 24]);
    },
    evaporate(p, r, q) {
      const x = 470, by = 268, stopIt = r.fail === 'stop', heat = !stopIt && q < 0.97, wet = M.watery(p).length > 0, lv = r.status === 'none' ? 1 : 1 - span(q, 0.12, 0.9), dis = M.dissolved(p), out = outOf(r, 0);
      stroke([[x - 105, by + 6], [x - 128, BASE]], '#8494a3', 8); stroke([[x + 105, by + 6], [x + 128, BASE]], '#8494a3', 8); stroke([[x - 120, by + 5], [x + 120, by + 5]], '#a4b2be', 6); burner(x, BASE, heat); if (heat) glow(x, by, 120, 'rgba(255,170,80,.22)');
      const bowl = () => { c.beginPath(); c.moveTo(x - 122, by - 84); c.bezierCurveTo(x - 108, by - 10, x - 60, by, x, by); c.bezierCurveTo(x + 60, by, x + 108, by - 10, x + 122, by - 84); }; bowl(); c.closePath(); fill('#dfe6ec'); c.save(); bowl(); c.closePath(); c.clip(); c.fillStyle = '#c3ced8'; c.fillRect(x - 130, by - 90, 260, 100);
      const h = 66, now = Object.assign({}, p); if (r.status !== 'none') ['water', 'plasma'].forEach(k => { if (now[k]) now[k] *= lv; }); const kk = h / Math.max(40, wetVol(p) + volume(p, 'oil')); liquid(now, x, by - 2, 130, kk, 1.6);
      const flat = g => { const e = (g.u - 0.5) * 2, w = 74 * Math.sqrt(1 - g.v * 0.5); return [x + e * w, by - 6 - g.v * 26 * (1 - e * e * 0.5) - e * e * 6]; };
      grains(p).forEach(g => { const d = dis.includes(g.k), a = d ? clamp((1 - lv - 0.4 - g.v * 0.4) / 0.2) : 1; if (a <= 0 || (d && r.status === 'none')) return; const z = flat(g); if (M.SUB[g.k].floats) z[1] = mix(z[1], by - h + 2, lv); grain(g.k, z[0], z[1], g.i, a); }); c.restore(); bowl(); c.strokeStyle = '#f4f8fb'; c.lineWidth = 5; c.stroke();
      if (wet && !stopIt && lv > 0.02 && q > 0.06) steam(x, by - 80, 170, 150, 1); if (stopIt) stop('Stop! Fire danger', x + 250, 210); label('Evaporating basin', x - 250, by - 60, [x - 114, by - 58]); label('Burner', x + 150, BASE - 50, [x + 14, BASE - 48]); if (wet && !stopIt && q > 0.1 && q < 0.9) label('Water escapes into the air', x, 92, null); if (q > 0.93 && r.status !== 'none' && M.keys(out).length) label('Left behind', x + 250, by - 40, [x + 40, by - 16]);
      if (S.on('particles') && wet && !stopIt && q < 0.94) lens('gas', p, q);
    },
    distil(p, r, q) {
      const x = 210, r0 = 84, fy = 306, two = r.out.length > 1, got = outOf(r, 0), left = two ? outOf(r, 1) : p, prog = two ? span(q, 0.14, 0.94) : 0, wet = M.watery(p).length > 0, on = wet && q > 0.1 && q < 0.96, first = M.watery(p).sort((a, b) => M.SUB[a].boils - M.SUB[b].boils)[0], dry = two && !M.isWet(left);
      rect(x - 92, BASE - 34, 184, 34, 8, '#8296a8'); rect(x - 82, BASE - 44, 164, 12, 4, on ? '#e8743d' : '#5b6d7e'); if (on) glow(x, BASE - 40, 110, 'rgba(255,130,60,.3)'); oval(x + 70, BASE - 16, 8, 8, '#ffd166');
      const flask = () => { c.beginPath(); c.arc(x, fy, r0, -1.27, Math.PI + 1.27); c.lineTo(x - 25, 150); c.lineTo(x + 25, 150); c.closePath(); }; flask(); fill(PANE); c.save(); flask(); c.clip(); const now = {}; M.keys(p).forEach(k => { now[k] = mix(p[k], two ? left[k] || 0 : p[k], prog); }); const k = 108 / Math.max(60, wetVol(p) + volume(p, 'oil')); liquid(now, x, fy + r0 - 1, 90, k, on ? 3 : 1.2);
      if (on) for (let i = 0; i < 12; i++) { const u = (S.clock * 0.8 + rnd(i)) % 1; oval(x + (rnd(i + 4) - 0.5) * 100, fy + r0 - 14 - u * wetVol(now) * k * 0.8, 4, 4, 'rgba(255,255,255,.5)'); }
      grains(p).forEach(g => { const d = M.dissolved(p).includes(g.k), a = d ? (dry ? clamp((prog - 0.55 - g.v * 0.3) / 0.15) : 0) : 1; if (a <= 0) return; const e = (g.u - 0.5) * 2, w = 60; grain(g.k, x + e * w, fy + r0 - 4 - (1 - Math.sqrt(1 - e * e * 0.5)) * r0 - g.v * 24, g.i, a); }); c.restore(); flask(); c.strokeStyle = GLASS; c.lineWidth = 4; c.stroke(); rect(x - 29, 130, 58, 24, 6, '#c98f55');
      const A = [x + 24, 186], B = [x + 390, 316], n = Math.hypot(B[0] - A[0], B[1] - A[1]), dx = (B[0] - A[0]) / n, dy = (B[1] - A[1]) / n; stroke([A, [A[0] + dx * 70, A[1] + dy * 70]], GLASS, 20); const C1 = [A[0] + dx * 74, A[1] + dy * 74], C2 = [A[0] + dx * 330, A[1] + dy * 330]; stroke([C1, C2], 'rgba(200,230,248,.9)', 58); stroke([C1, C2], '#2f6f9f', 51); alpha(0.5, () => { for (let i = 0; i < 7; i++) { const u = 1 - (S.clock * 0.12 + i / 7) % 1; oval(mix(C1[0], C2[0], u), mix(C1[1], C2[1], u) + (i % 2 ? 19 : -19), 6, 3, '#9fd4f5'); } }); stroke([A, B], '#dbeffc', 17); stroke([A, B], '#1d3b52', 11);
      if (on) for (let i = 0; i < 22; i++) { const u = (S.clock * 0.17 + i / 22) % 1; if (u < 0.3) oval(x + Math.sin(i * 2 + S.clock) * 14, mix(fy - 40, 186, u / 0.3), 5, 5, 'rgba(225,242,252,.7)'); else { const z = (u - 0.3) / 0.7, liq = z > 0.45; oval(mix(A[0], B[0], z), mix(A[1], B[1], z) + (liq ? 3 : Math.sin(i + S.clock * 3) * 3), liq ? 5.5 : 4.5, liq ? 3.6 : 4.5, liq ? '#6ebef5' : 'rgba(235,247,255,.85)'); } }
      stroke([B, [B[0] + 12, B[1] + 26]], GLASS, 12); const rx = B[0] + 14; beaker(two ? got : {}, rx, BASE, { h: 100, fill: prog * 0.72 }); if (on && prog > 0.01 && prog < 0.99) drips(rx, B[1] + 30, BASE - 8 - 60 * prog, '#6ebef5');
      stroke([[x, 90], [x, 196]], '#eef6fb', 9); const temp = !wet ? 25 : Math.round(mix(25, M.SUB[first].boils, span(q, 0, 0.14))); stroke([[x, mix(190, 110, temp / 110)], [x, 196]], '#e0453f', 4); chip(`${temp} °C`, x - 90, 112, { col: '#17202b' });
      label('Condenser (cold water outside)', x + 300, 178, [x + 222, 246]); if (q > 0.5 && two) { label('Distillate', rx + 150, BASE - 34, [rx + 56, BASE - 26]); label('Left in the flask', x - 110, 226, [x - 34, fy + 58]); } if (S.on('particles') && wet && q < 0.94) lens('gas', p, q);
    },
    chroma(p, r, q) {
      const x = 480, top = 92, y0 = 372, dyes = M.keys(p).filter(k => M.SUB[k].dye), climb = span(q, 0.12, 0.92), front = mix(BASE - 34, top + 44, climb), start = BASE - 74, go = span(q, 0.2, 0.92); oval(x, BASE - 4, 118, 10, 'rgba(0,0,0,.25)');
      rect(x - 74, top, 148, y0 - top + 46, 4, '#fbf7ea'); if (climb > 0) { c.fillStyle = 'rgba(130,190,235,.28)'; c.fillRect(x - 74, front, 148, BASE - 24 - front); stroke([[x - 74, front], [x + 74, front]], 'rgba(80,140,200,.5)', 2); } stroke([[x - 60, start], [x + 60, start]], '#8a8f98', 2);
      if (r.fail === 'smear' && dyes.length) { alpha(0.55, () => { const g = c.createLinearGradient(0, start - 240 * go, 0, start + 8); g.addColorStop(0, 'rgba(90,60,120,0)'); g.addColorStop(1, 'rgba(70,45,100,.95)'); rect(x - 22, start - 240 * go, 44, 240 * go + 8, 16, g); }); grains(p, k => !M.SUB[k].dye).slice(0, 40).forEach(g => grain(g.k, x + (g.u - 0.5) * 46, start - g.v * 26, g.i)); } else if (dyes.length) alpha(r.fail === 'faint' ? 0.13 : 0.92, () => dyes.forEach(k => { const y = start - (start - top - 44) * M.SUB[k].travel * go, rr = mix(8, 17, go); c.globalCompositeOperation = 'multiply'; oval(x, y, rr * 1.2, rr, COL[k][0]); c.globalCompositeOperation = 'source-over'; if (r.found && q > 0.95) label(M.cap(M.SUB[k].name), x + 190, y, [x + 22, y]); }));
      c.fillStyle = 'rgba(110,190,245,.5)'; c.fillRect(x - 116, BASE - 36, 232, 34); glass(x, BASE, 236, 372); label('Start line, in pencil', x - 250, start - 30, [x - 58, start]); if (climb > 0.3) label('Water climbs the paper', x - 250, Math.min(front, 330), [x - 74, front]);
    },
    winnow(p, r, q) {
      const x = 340, wet = M.isWet(p), works = r.out.length > 1, at = wet ? wetPlace(p, x, BASE, BW, KB) : heap(x, 392, 190, 44), T = q < 0.95 ? (q * 4) % 1 : 0, toss = q < 0.95 ? Math.sin(Math.min(1, T * 1.5) * Math.PI) : 0; for (let i = 0; i < 12; i++) { const u = (S.clock * 0.35 + rnd(i)) % 1; alpha(Math.sin(u * Math.PI) * 0.35, () => stroke([[u * 1100 - 60, 120 + rnd(i + 5) * 210], [u * 1100 + 20, 118 + rnd(i + 5) * 210]], '#cfe6f5', 3)); }
      if (wet) beaker(p, x, BASE, { grains: false }); grains(p, undissolved(p)).forEach(g => { const a = at(g), jump = wet ? 0 : toss * (130 + 90 * rnd(g.id)); if (works && goes(r, g) === 0) { const t0 = 0.04 + g.u * 0.62, k = clamp((q - t0) / 0.28), b = heap(800, BASE - 3, 210, 38)(g); if (k > 0) { grain(g.k, mix(a[0], b[0], k), mix(a[1], b[1], k * k) - Math.sin(k * Math.PI) * 190, g.i + Math.floor(q * 30)); return; } } grain(g.k, a[0], a[1] - jump, g.i); });
      if (!wet) { c.beginPath(); c.moveTo(x - 170, 366); c.quadraticCurveTo(x, 438, x + 170, 366); c.quadraticCurveTo(x, 470, x - 170, 366); c.closePath(); fill('#8a4f2a'); c.strokeStyle = '#5f3418'; c.lineWidth = 3; c.stroke(); for (let i = -4; i < 5; i++) stroke([[x + i * 30, 424 - i * i * 1.6], [x + i * 30 + 8, 430 - i * i * 1.6]], '#d9a066', 2); label('Coolamon', x - 200, 410, [x - 118, 396]); } label('Wind', 90, 110, null); if (works && q > 0.9) label('Light husks', 800, 350, [800, 408]);
    },
  };
  const centr = { a: 0 };
  function scene(tool, p, r, q) { bench(); scenes[tool](p, r, clamp(q)); }

  // ---- a flow chart of a finished method: one row for each step ---------------------------------------------------------------
  function flow(steps, good) {
    const n = steps.length, h = Math.min(96, 540 / Math.max(1, n)), y0 = 78; S.text('Your method', 500, 34, 27, '#ffd166', 'center', 800);
    steps.forEach((s, i) => {
      const y = y0 + i * h + h / 2; rect(24, y - h / 2 + 4, 952, h - 8, 14, 'rgba(255,255,255,.05)'); node(s.from, s.input, 150, y, h, 230); rect(292, y - 21, 196, 42, 21, '#5a4fb8'); S.text(`${i + 1}. ${M.TOOLS[s.tool].name}`, 390, y + 1, 17, '#fff', 'center', 800); stroke([[266, y], [288, y]], '#9fb4c6', 3);
      const k = s.to.length; s.to.forEach((o, j) => { const x = k > 1 ? 612 + j * 238 : 730; if (j === 0) stroke([[490, y], [k > 1 ? 502 : 580, y]], '#9fb4c6', 3); node(o.letter, o.parts, x, y, h, k > 1 ? 222 : 300, good && good[o.letter]); }); if (s.found) { rect(560, y - 21, 340, 42, 12, '#2b8a3e'); S.text('Dyes: ' + s.found.map(z => M.SUB[z].name.replace(' dye', '')).join(', '), 730, y + 1, 18, '#fff', 'center', 700); }
    });
  }
  function node(letter, p, x, y, h, w, mark) { const b = Math.min(56, h - 16); rect(x - w / 2, y - b / 2, w, b, 10, mark === 'clean' ? '#1f6b43' : mark === 'ok' ? '#7a5a1c' : '#22364a'); oval(x - w / 2 + 19, y, 12, 12, '#ffd166'); S.text(letter, x - w / 2 + 19, y + 1, 15, '#17202b', 'center', 800); fit(M.keys(p).length ? M.describe(p) : 'empty', x + 16, y + 1, w - 46, 16); }

  // ---- two plans, side by side --------------------------------------------------------------------------------------------------
  function plans(pl, runs, q, over) {
    S.line([[500, 70], [500, 620]], '#38526b', 3);
    ['a', 'b'].forEach((k, side) => {
      const x = 250 + side * 500, run = runs[k], n = run.steps.length, f = q * n, cur = Math.min(n - 1, Math.floor(f)); S.text(`Plan ${k.toUpperCase()}`, x, 78, 25, '#fff', 'center', 800);
      run.steps.forEach((s, i) => { const w = 452 / n - 8, sx = x - 226 + i * (w + 8), lit = q > 0 && i <= cur, now = q > 0 && !over && i === cur, bad = lit && (i < cur || over) && s.r.status !== 'ok'; rect(sx, 100, w, 52, 10, bad ? '#a34a22' : now ? '#ffd166' : lit ? '#2f6f8f' : '#24384c'); fit(`${i + 1}. ${M.TOOLS[s.tool].name.replace('Separating f', 'F')}`, sx + w / 2, 126, w - 8, 16.5, now ? '#17202b' : '#fff'); });
      let jars = [pl.start]; if (q > 0) { const upto = over ? n : cur; jars = root.SepModel.runPlan(pl.start, pl[k].slice(0, upto)).jars; }
      const m = jars.length, cols = Math.min(2, m), rows = Math.ceil(m / 2), s = rows > 1 ? 0.62 : 0.8; jars.forEach((j, i) => { const jx = x + ((i % 2) - (cols - 1) / 2) * 220, jy = rows > 1 ? 350 + Math.floor(i / 2) * 200 : 440; small(j, jx, jy, s); fit(M.describe(j), jx, jy + 24, 206, 17); });
      if (q > 0 && !over) { c.save(); c.translate(x, 178); S.text(M.TOOLS[run.steps[cur].tool].name + '…', 0, 0, 20, '#ffd166', 'center', 700); c.restore(); }
      if (over) { const st = M.check({ want: pl.want, start: pl.start }, run.jars).stars; chip(st === 3 ? 'Everything is clean and separate' : 'Not clean and separate', x, 180, { col: st === 3 ? '#2b8a3e' : '#a34a22' }); }
    });
  }
  const begin = () => { c = S.ctx; };
  root.SepDraw = { begin, scene, shelf, idle, key, hit, flow, plans, small, vessel, bench, chip, label, fit, heap, grain, grains, stroke, rect, oval, BASE, mix, ease };
})(window);
