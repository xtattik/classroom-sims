// Rock Cycle Lab pictures: close-ups of every rock (drawn as crystals or grains), the slice of land, and the rock cycle map.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.RockModel, TAU = Math.PI * 2, N = 360;
  let c = null;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, mix = (a, b, p) => a + (b - a) * p;
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const start = () => { c = S.ctx; };
  const fill = f => { c.fillStyle = f; c.fill(); };
  const oval = (x, y, rx, ry, f, rot) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); fill(f); };
  const rect = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); fill(f); };
  const alpha = (a, fn) => { const o = c.globalAlpha; c.globalAlpha = o * clamp(a); fn(); c.globalAlpha = o; };
  const glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.beginPath(); c.arc(x, y, r, 0, TAU); fill(g); };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function chip(t, x, y, col, size, ink) { size = size || 18; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 20; rect(x - w / 2, y - size * 0.82, w, size * 1.64, size * 0.82, col || 'rgba(8,18,30,.86)'); S.text(t, x, y + 1, size, ink || '#fff', 'center', 700); return w; }

  // ---- close-ups ---------------------------------------------------------------------------------------------------
  // Each texture is a field of cells. nx, ny: how many across and down (fewer = bigger crystals). pal: [colour, share].
  // gap: 0 means locked crystals; more leaves room for glue or water. round: shaded like a ball. warp: wavy layers. band: light and dark stripes.
  const FEL = [['#e3b6a0', 34], ['#d9d6d0', 34], ['#f0e6dc', 12], ['#35323a', 20]], DARKP = [['#3b4440', 40], ['#20262a', 30], ['#77807c', 22], ['#4d5c4a', 8]], MUDP = [['#8d7a66', 50], ['#79685a', 50]], SANDP = [['#e2b36c', 40], ['#d79f55', 25], ['#efd3a0', 25], ['#b9793f', 10]], LIMEP = [['#e9dfc6', 60], ['#d9cbab', 40]];
  const TEX = {
    granite: { nx: 11, ny: 11, pal: FEL, gap: 0.035, edge: '#4a4144' },
    gabbro: { nx: 11, ny: 11, pal: DARKP, gap: 0.035, edge: '#0f1315' },
    basalt: { nx: 74, ny: 74, pal: [['#3d4147', 50], ['#2f3338', 35], ['#5a6068', 15]], gap: 0, holes: 9 },
    pumice: { nx: 60, ny: 60, pal: [['#dcd6ca', 60], ['#cfc8ba', 40]], gap: 0, holes: 95 },
    sandstone: { nx: 19, ny: 19, pal: SANDP, gap: 0.1, edge: '#a5622e', round: 1, layers: 0.16 },
    sand: { nx: 19, ny: 19, pal: SANDP, gap: 0.3, edge: '#24506e', round: 1 },
    shale: { nx: 16, ny: 74, pal: [['#857a70', 45], ['#746a63', 40], ['#978b7f', 15]], gap: 0.03, edge: '#5b534e', layers: 0.3 },
    mud: { nx: 34, ny: 62, pal: MUDP, gap: 0.3, edge: '#2d5168', round: 1 },
    limestone: { nx: 50, ny: 50, pal: LIMEP, gap: 0.05, edge: '#c5b591', shells: 15 },
    shells: { nx: 30, ny: 30, pal: LIMEP, gap: 0.34, edge: '#24607c', round: 1, shells: 26 },
    quartzite: { nx: 19, ny: 19, pal: [['#eadfd2', 45], ['#dccbbd', 35], ['#f5efe8', 20]], gap: 0.03, edge: '#b39c8d', facet: 1 },
    marble: { nx: 15, ny: 15, pal: [['#f4f3f0', 60], ['#e6e6e6', 30], ['#dcdfe3', 10]], gap: 0.025, edge: '#b9bec5', facet: 1, veins: 1 },
    slate: { nx: 5, ny: 60, pal: [['#5c6b7a', 40], ['#526070', 40], ['#6a7a8a', 20]], gap: 0.04, edge: '#36424f', tilt: 0.45 },
    schist: { nx: 13, ny: 44, pal: [['#a9b0b2', 34], ['#7d8688', 30], ['#d8dcd8', 16], ['#5a5f64', 20]], gap: 0.03, edge: '#4b5055', warp: 0.028, facet: 1, glitter: 1 },
    gneiss: { nx: 13, ny: 28, pal: FEL, gap: 0.03, edge: '#4a4144', warp: 0.035, band: 1 },
    greenstone: { nx: 17, ny: 34, pal: [['#3f6b52', 40], ['#2f5240', 35], ['#5c8a6b', 15], ['#22352c', 10]], gap: 0.03, edge: '#1a2c24', warp: 0.02, facet: 1 },
    light: { nx: 9, ny: 9, liquid: ['#ffb14a', '#e8501f', '#8f1d10'] },
    dark: { nx: 9, ny: 9, liquid: ['#ffe27a', '#ff8a1f', '#c23a0c'] },
  };
  const cache = {};
  function pick(pal, v) { let t = v * pal.reduce((a, p) => a + p[1], 0); for (const p of pal) { t -= p[1]; if (t <= 0) return p[0]; } return pal[0][0]; }
  // A shell: a fan, a spiral or a broken piece.
  function shell(g, x, y, r, kind, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.lineWidth = Math.max(1.2, r * 0.09); g.strokeStyle = '#8a6f4d'; g.fillStyle = '#f7ecd6';
    if (kind < 0.4) { g.beginPath(); g.moveTo(0, r * 0.8); g.arc(0, 0, r, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.fill(); g.stroke(); for (let i = 1; i < 6; i++) { const a = Math.PI * (0.95 + 1.1 * i / 6); g.beginPath(); g.moveTo(0, r * 0.8); g.lineTo(r * Math.cos(a), r * Math.sin(a)); g.stroke(); } }
    else if (kind < 0.7) { g.beginPath(); g.arc(0, 0, r * 0.85, 0, TAU); g.fill(); g.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.27, q = r * 0.85 * (1 - i / 62); g[i ? 'lineTo' : 'moveTo'](q * Math.cos(a), q * Math.sin(a)); } g.stroke(); }
    else { g.beginPath(); g.arc(0, 0, r, 0.3, 2.4); g.arc(0, -r * 0.25, r * 0.95, 2.2, 0.5, true); g.closePath(); g.fill(); g.stroke(); }
    g.restore();
  }
  // key: a rock, or "bits:granite". Returns { cv, px, th }. th says when each spot changes, so new crystals grow outwards from their centres.
  function tex(key) {
    if (cache[key]) return cache[key];
    const [kind, src] = key.split(':'), o = kind === 'bits' ? Object.assign({}, TEX[src || 'granite'], { nx: 6, ny: 6, gap: 0.2, edge: '#101a24', round: 0, holes: 0, shells: 0, warp: 0, band: 0, tilt: 0, layers: 0, chunk: src || 'granite' }) : TEX[kind];
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d', { willReadFrequently: true }), img = g.createImageData(N, N), px = img.data, th = new Float32Array(N * N);
    const sd = [...key].reduce((a, x) => a + x.charCodeAt(0) * 7, 0), W = o.nx + 4, H = o.ny + 4, seed = [];
    for (let i = 0; i < W * H; i++) seed.push([0.1 + 0.8 * rnd(i + sd), 0.1 + 0.8 * rnd(i * 1.7 + sd + 999), rnd(i * 2.3 + sd + 55)]);
    const base = o.chunk ? tex(o.chunk).px : null, col = o.pal && !base ? seed.map(q => rgb(pick(o.pal, q[2]))) : null, edge = o.edge ? rgb(o.edge) : null, liq = o.liquid && o.liquid.map(rgb);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let u = x / N, v = y / N; const k = y * N + x, i4 = k * 4;
      if (liq) { const q = clamp(0.5 + 0.28 * Math.sin(u * 9 + 3 * Math.sin(v * 6)) + 0.26 * Math.sin(v * 11 + 2.5 * Math.sin(u * 7 + 1))), a = q < 0.5 ? liq[2] : liq[1], b = q < 0.5 ? liq[1] : liq[0], f = q < 0.5 ? q * 2 : q * 2 - 1; for (let j = 0; j < 3; j++) px[i4 + j] = mix(a[j], b[j], f); px[i4 + 3] = 255; th[k] = q; continue; }
      if (o.tilt) { const a = v + (u - 0.5) * o.tilt; u += 0.1 * v; v = a + 0.25; v *= 0.75; }
      if (o.warp) v += o.warp * Math.sin(u * 9 + 1.3 * Math.sin(v * 5)) + o.warp * 0.4 * Math.sin(u * 21);
      const X = u * o.nx + 1, Y = v * o.ny + 1, ix = Math.floor(X), iy = Math.floor(Y); let d1 = 9, d2 = 9, id = 0, dx = 0, dy = 0;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const n = ((iy + j + H) % H) * W + ((ix + i + W) % W), q = seed[n], ax = ix + i + q[0] - X, ay = iy + j + q[1] - Y, d = Math.sqrt(ax * ax + ay * ay); if (d < d1) { d2 = d1; d1 = d; id = n; dx = ax; dy = ay; } else if (d < d2) d2 = d; }
      let cr; if (base) cr = [base[i4], base[i4 + 1], base[i4 + 2]]; else cr = col[id];
      if (o.band) { const b = Math.sin(v * 34 + 2 * Math.sin(u * 3)); const q = seed[id][2]; cr = rgb(b > 0.15 ? (q < 0.5 ? '#e8c9b6' : q < 0.92 ? '#e4e0da' : '#8a8078') : (q < 0.75 ? '#38353d' : '#8b7d78')); }
      let s = 0.9 + 0.2 * seed[id][0]; if (o.round) s *= 1.22 - 0.55 * d1 + 0.18 * (dx + dy); else s += 0.13 * (dx + dy) * (o.nx < 30 ? 1 : 0.4);
      if (o.facet) s += 0.07 * Math.sin(seed[id][1] * 40 + X * 5); if (o.glitter && seed[id][2] < 0.12) s += 0.35;
      if (o.layers) s *= 1 - o.layers * (0.5 + 0.5 * Math.sin(v * 22 + 0.8 * Math.sin(u * 5)));
      const e = edge && o.gap ? Math.max(1 - clamp((d2 - d1 - o.gap) / 0.06 + 0.5), o.round ? clamp((d1 - 0.5) / 0.07) : 0) : 0, vein = o.veins ? 0.3 * Math.max(0, 1 - Math.abs(Math.sin(u * 4 + v * 5 + 0.7 * Math.sin(v * 11))) * 9) : 0;
      for (let j = 0; j < 3; j++) px[i4 + j] = mix(cr[j] * s, edge ? edge[j] : 0, e) * (1 - vein); px[i4 + 3] = 255; th[k] = clamp(d1 * 0.85 + 0.35 * (seed[id][1] - 0.5));
    }
    g.putImageData(img, 0, 0);
    if (o.holes) for (let i = 0; i < o.holes; i++) { const r = (o.holes > 20 ? 4 + 15 * rnd(i + 9) ** 2 : 3 + 5 * rnd(i + 9)) * N / 360, x = N * rnd(i * 3 + 1), y = N * rnd(i * 5 + 2); g.beginPath(); g.ellipse(x, y, r * 1.15, r, rnd(i) * 3, 0, TAU); g.fillStyle = o.holes > 20 ? '#7d766b' : '#15181c'; g.fill(); g.beginPath(); g.ellipse(x + r * 0.18, y + r * 0.2, r * 0.9, r * 0.75, rnd(i) * 3, 0, TAU); g.fillStyle = o.holes > 20 ? '#9a9286' : '#24282d'; g.fill(); }
    if (o.shells) for (let i = 0; i < o.shells; i++) { const a = i * 2.4, q = Math.sqrt((i + 0.4) / o.shells) * 0.47; shell(g, N * (0.5 + q * Math.cos(a)), N * (0.5 + q * Math.sin(a)), 13 + 15 * rnd(i + 3), rnd(i * 7 + 5), rnd(i * 3) * 6); }
    return (cache[key] = { cv, px: g.getImageData(0, 0, N, N).data, th });
  }
  const keyOf = s => (typeof s === 'string' ? s : s.k === 'bits' ? 'bits:' + s.src : s.k);
  const blends = {};
  // A picture part of the way from one texture to another. slot keeps two lenses apart.
  function blend(a, b, p, slot) {
    if (p <= 0 || a === b) return tex(a).cv; if (p >= 1) return tex(b).cv;
    const m = blends[slot || 0] || (blends[slot || 0] = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); return { cv, g, img: g.createImageData(N, N) }; })()), id = a + b + Math.round(p * 200);
    if (m.id === id) return m.cv; m.id = id;
    const A = tex(a).px, B = tex(b), px = m.img.data, q = p * 1.16; for (let k = 0; k < N * N; k++) { const f = clamp((q - B.th[k]) / 0.14), i = k * 4; px[i] = A[i] + (B.px[i] - A[i]) * f; px[i + 1] = A[i + 1] + (B.px[i + 1] - A[i + 1]) * f; px[i + 2] = A[i + 2] + (B.px[i + 2] - A[i + 2]) * f; px[i + 3] = 255; }
    m.g.putImageData(m.img, 0, 0); return m.cv;
  }
  // The round close-up. o: { to, p, press 0-1, load 0-1, heat 0-1, slot }
  function lens(x, y, r, from, o) {
    o = o || {}; const a = keyOf(from), b = o.to ? keyOf(o.to) : a, p = o.p === undefined ? 1 : o.p, hot = M.type(a.split(':')[0]) === 'mag' && (p < 1 || a === b) || (M.type(b.split(':')[0]) === 'mag' && p > 0.5);
    if (o.heat || hot) glow(x, y, r * 1.5, `rgba(255,110,40,${0.5 * (hot ? 0.8 + 0.2 * Math.sin(S.clock * 2) : o.heat)})`);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); const sq = 1.12 - 0.12 * (o.press || 0) * Math.sin(Math.PI * clamp(p));
    c.drawImage(blend(a, b, p, o.slot), x - r * sq, y - r, 2 * r * sq, 2 * r); if (o.heat) { c.fillStyle = `rgba(255,90,20,${0.22 * o.heat})`; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const sh = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.2, x, y, r); sh.addColorStop(0, 'rgba(255,255,255,.10)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = sh; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.strokeStyle = o.ring || '#dbe7f0'; c.lineWidth = r > 70 ? 5 : 3; c.stroke();
    const arrow = (ax, ay, dx, dy, col) => { const w = 15; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax - dx * 26 + dy * w, ay - dy * 26 + dx * w); c.lineTo(ax - dx * 26 - dy * w, ay - dy * 26 - dx * w); c.closePath(); fill(col); rect(ax - dx * 38 - (dx ? 13 : 7), ay - dy * 38 - (dy ? 13 : 7), dx ? 26 : 14, dy ? 26 : 14, 2, col); };
    const wob = 5 * Math.sin(S.clock * 4);
    if (o.press) alpha(o.press, () => { arrow(x - r - 5 + wob, y, 1, 0, '#c58bff'); arrow(x + r + 5 - wob, y, -1, 0, '#c58bff'); });
    if (o.load) alpha(o.load, () => [-0.5, 0, 0.5].forEach(k => arrow(x + k * r, y - r * Math.sqrt(1 - k * k) - 4 + wob, 0, 1, '#ffd166')));
  }

  // ---- the slice of land, 0 to 560 across ------------------------------------------------------------------------------
  const TOP = [[0, 222], [34, 205], [84, 116], [106, 116], [152, 202], [184, 208], [240, 108], [262, 116], [300, 176], [345, 222], [392, 246], [430, 284], [480, 330], [562, 346]];
  const SPOT = { top: [250, 104], vent: [142, 186], beach: [396, 240], sea: [510, 334], under: [430, 420], deep: [390, 520], pluton: [232, 500], chamber: [112, 584] };
  let land = null;
  function build() {
    const cv = document.createElement('canvas'); cv.width = 1124; cv.height = 1280; const o = c; c = cv.getContext('2d'); c.scale(2, 2);
    const sky = c.createLinearGradient(0, 0, 0, 260); sky.addColorStop(0, '#16314d'); sky.addColorStop(1, '#5b8aa8'); rect(0, 0, 562, 350, 0, sky);
    [[330, 80, 44], [368, 88, 32], [470, 130, 40], [505, 136, 28]].forEach(([x, y, r]) => alpha(0.25, () => oval(x, y, r, r * 0.36, '#fff')));
    const sea = c.createLinearGradient(0, 246, 0, 350); sea.addColorStop(0, '#3c93b8'); sea.addColorStop(1, '#134a6b'); rect(386, 246, 176, 110, 0, sea);
    c.save(); c.beginPath(); TOP.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.lineTo(562, 640); c.lineTo(0, 640); c.closePath(); c.clip();
    const g = c.createLinearGradient(0, 100, 0, 640); [[0, '#8a7a64'], [0.25, '#6d5a49'], [0.5, '#593f35'], [0.75, '#5c2c24'], [1, '#7a2416']].forEach(q => g.addColorStop(q[0], q[1])); c.fillStyle = g; c.fillRect(0, 90, 562, 550);
    for (let i = 0; i < 12; i++) { c.beginPath(); for (let x = 0; x <= 562; x += 8) c[x ? 'lineTo' : 'moveTo'](x, 236 + i * 34 + 12 * Math.sin(x / 70 + i * 0.5) + (x > 380 ? (x - 380) * 0.28 * Math.max(0, 1 - i / 6) : 0)); c.strokeStyle = i % 2 ? 'rgba(255,235,205,.13)' : 'rgba(0,0,0,.22)'; c.lineWidth = 3 + (i % 3) * 2; c.stroke(); }
    for (let i = 0; i < 260; i++) alpha(0.18, () => oval(562 * rnd(i), 230 + 400 * rnd(i + 500), 2 + 4 * rnd(i + 90), 1.5 + 2 * rnd(i + 70), i % 2 ? '#000' : '#fff', rnd(i) * 3));
    [['#d8b06a', 0], ['#b98a4e', 12], ['#97704a', 24]].forEach(([col, d]) => { c.beginPath(); c.moveTo(372, 238 + d); TOP.slice(10).forEach(p => c.lineTo(p[0], p[1] + d)); c.lineTo(562, 358 + d); TOP.slice(10).reverse().forEach(p => c.lineTo(p[0], p[1] + d + 13)); c.closePath(); fill(col); });
    c.beginPath(); c.moveTo(80, 100); c.lineTo(110, 100); c.quadraticCurveTo(100, 300, 128, 560); c.lineTo(88, 560); c.quadraticCurveTo(92, 300, 80, 100); fill('#3a1a12'); c.restore();
    c.beginPath(); TOP.slice(0, 11).forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.strokeStyle = '#7fa05a'; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(226, 133); c.lineTo(240, 106); c.lineTo(262, 114); c.lineTo(277, 140); c.lineTo(262, 131); c.lineTo(250, 143); c.lineTo(240, 128); c.closePath(); fill('#eef4f8');
    c = o; land = cv;
  }
  // o: { hot: 0-1 (eruption), rain: 0-1, labels, numbers }
  function scene(o) {
    o = o || {}; if (!land) build(); const t = S.clock; c.save(); c.beginPath(); c.rect(0, 0, 560, 640); c.clip(); c.drawImage(land, 0, 0, 562, 640);
    const g = c.createLinearGradient(0, 120, 0, 580); g.addColorStop(0, `rgba(255,120,40,${0.15 + 0.85 * (o.hot || 0)})`); g.addColorStop(1, '#ff7a2a'); c.beginPath(); c.moveTo(90, 112); c.lineTo(100, 112); c.quadraticCurveTo(97, 300, 122, 566); c.lineTo(96, 566); c.quadraticCurveTo(95, 300, 90, 112); fill(g);
    glow(112, 588, 170, `rgba(255,100,30,${0.42 + 0.06 * Math.sin(t * 1.3)})`); oval(112, 588, 100, 40, '#d8431a'); oval(112, 586, 86, 31, '#ff8a2e'); oval(100 + 10 * Math.sin(t * 0.7), 582, 50, 15, '#ffc65a');
    c.beginPath(); for (let x = 392; x <= 562; x += 6) c[x > 392 ? 'lineTo' : 'moveTo'](x, 247 + 2.2 * Math.sin(x / 11 + t * 2)); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 2.5; c.stroke();
    c.beginPath(); c.moveTo(262, 124); c.lineTo(300, 180); c.lineTo(345, 225); c.lineTo(394, 248); c.strokeStyle = '#58b4dc'; c.lineWidth = 6; c.lineCap = 'round'; c.stroke(); c.setLineDash([7, 16]); c.lineDashOffset = -t * 26; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 6; i++) { const q = (t * 0.12 + i / 6) % 1, h = 1 + 1.4 * (o.hot || 0); alpha(0.35 * (1 - q), () => oval(95 + 16 * Math.sin(q * 5 + i) + q * 26, 104 - q * 92, (8 + q * 26) * h, (6 + q * 16) * h, o.hot ? '#8d8f94' : '#c9d2d8')); }
    if (o.hot) { glow(95, 112, 80, `rgba(255,140,50,${0.8 * o.hot})`); for (let i = 0; i < 16; i++) { const q = (t * 0.8 + rnd(i)) % 1, d = (rnd(i + 40) - 0.5) * 130; oval(95 + d * q, 112 - 150 * q * (1 - q) * (0.6 + rnd(i + 9)) * 1.6, 4, 4, '#ffcf6a'); } c.beginPath(); c.moveTo(101, 116); c.lineTo(150, 201); c.strokeStyle = '#ff7a2a'; c.lineWidth = 9 * o.hot; c.stroke(); }
    if (o.rain) alpha(o.rain, () => { oval(o.rx, 46, 62, 17, '#8b9aa8'); oval(o.rx + 30, 38, 40, 15, '#a3b0bc'); for (let i = 0; i < 16; i++) { const q = (t * 1.4 + rnd(i)) % 1, x = o.rx - 52 + 104 * rnd(i + 20); S.line([[x, 58 + 90 * q], [x - 3, 70 + 90 * q]], '#a9dcf5', 2.5); } });
    if (o.labels) [['Mountain', 334, 100], ['Volcano', 42, 92], ['River', 342, 186], ['Beach', 384, 276], ['Sea', 508, 276], ['Magma', 112, 622]].forEach(([l, x, y]) => chip(l, x, y, 'rgba(8,18,30,.7)', 17));
    if (o.numbers) [[232, 'Surface: about 20 °C'], [420, 'About 5 km down: 150 °C'], [520, 'About 20 km down: 550 °C'], [608, 'Magma: 700 to 1200 °C']].forEach(([y, l], i) => { if (!i) return chip(l, 250, 236, 'rgba(8,18,30,.8)', 16); chip(l, i === 3 ? 330 : i === 2 ? 430 : 200, i === 1 ? 372 : i === 2 ? 566 : y, 'rgba(8,18,30,.8)', 16); });
    c.restore();
  }
  // The way the rock moves for each process.
  function route(tool, from, to) {
    const a = SPOT[from], b = SPOT[to]; if (from === to) return [a, b];
    if (tool === 'erupt') return [a, [97, 380], [95, 112], b];
    if (tool === 'beach' || tool === 'sea') { const p = from === 'vent' ? [a, [184, 206], [250, 214]] : [a, [300, 176]]; p.push([345, 218], SPOT.beach); if (to === 'sea') p.push([440, 262], b); return p; }
    if (tool === 'lift') return [a, [mix(a[0], 262, 0.6), 330], b];
    return [a, b];
  }
  function alongPath(p, q) { const d = p.slice(1).map((b, i) => Math.hypot(b[0] - p[i][0], b[1] - p[i][1])), all = d.reduce((x, y) => x + y, 0); let r = clamp(q) * all; for (let i = 0; i < d.length; i++) { if (r <= d[i] || i === d.length - 1) { const f = d[i] ? Math.min(1, r / d[i]) : 1; return [mix(p[i][0], p[i + 1][0], f), mix(p[i][1], p[i + 1][1], f)]; } r -= d[i]; } }
  const LUMP = [[-1, 0.1], [-0.72, -0.62], [-0.1, -0.86], [0.62, -0.7], [1, -0.05], [0.72, 0.66], [0, 0.84], [-0.7, 0.68]];
  function piece(x, y, r, key, o) {
    const loose = M.type(key.split(':')[0]) === 'loose', liquid = M.type(key.split(':')[0]) === 'mag'; o = o || {};
    const shape = (px, py, s, k) => { c.save(); c.beginPath(); if (liquid) c.ellipse(px, py, s * 1.1, s * 0.85, 0, 0, TAU); else { LUMP.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](px + q[0] * s * (0.9 + 0.2 * rnd(i + k)), py + q[1] * s * (0.9 + 0.2 * rnd(i + k + 5)))); c.closePath(); } c.save(); c.clip(); const z = loose ? 1.5 : 2.2; c.drawImage(tex(key).cv, px - s * z, py - s * z, s * 2 * z, s * 2 * z); c.restore(); c.strokeStyle = '#fff'; c.lineWidth = loose ? 1.5 : 3; c.stroke(); c.restore(); };
    glow(x, y, r * 2.2, `rgba(255,255,255,${0.28 + 0.1 * Math.sin(S.clock * 3)})`);
    if (loose) for (let i = 0; i < 11; i++) { const row = i < 5 ? 0 : i < 9 ? 1 : 2; shape(x + (i - [2, 6.5, 9.5][row]) * r * 0.5, y + r * (0.42 - row * 0.42), r * 0.34, i); } else shape(x, y, r, 1);
  }

  // ---- the rock cycle map ------------------------------------------------------------------------------------------------
  const TCOL = { ig: '#e8705a', sed: '#e0b04c', met: '#a98bf0', loose: '#5fb2d6', mag: '#ff7a2a' };
  const NODE = { loose: [782, 416], sed: [914, 480], met: [866, 596], mag: [672, 596], ig: [640, 480] }, LABEL = { loose: 'Sediment', sed: 'Sedimentary', met: 'Metamorphic', mag: 'Magma', ig: 'Igneous' };
  const EDGE = { 'loose>sed>': -26, 'sed>loose>': -16, 'ig>loose>': -16, 'met>loose>': 22, 'ig>met>': 14, 'sed>met>': -14, 'ig>mag>': 6, 'sed>mag>': 14, 'met>mag>': -12, 'mag>ig>slow': 34, 'mag>ig>erupt': 58 };
  const ECOL = e => { const [a, b] = e.split('>'); return b === 'loose' ? '#6cc3ea' : b === 'sed' ? '#ffd166' : b === 'met' ? '#c58bff' : b === 'mag' ? '#ff5a3c' : '#ffa552'; };
  function map(found, now, fresh, p) {
    rect(572, 384, 420, 248, 14, 'rgba(5,13,22,.72)');
    found.forEach(e => {
      const [a, b] = e.split('>'), A = NODE[a], B = NODE[b], col = ECOL(e), hot = e === fresh, w = hot ? 6 : 3.5, q = hot ? ease(p) : 1;
      c.save(); c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w; if (hot) { c.shadowColor = col; c.shadowBlur = 14; }
      if (a === b) { c.beginPath(); c.arc(A[0] + 82, A[1] - 26, 15, Math.PI * 0.95, Math.PI * (0.95 + 1.45 * q)); c.stroke(); if (q >= 1) head(A[0] + 80, A[1] - 11, Math.PI * 0.9, col); c.restore(); return; }
      const L = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L, off = EDGE[e] || 0, mx = (A[0] + B[0]) / 2 - uy * off, my = (A[1] + B[1]) / 2 + ux * off;
      // trim to the edges of the name boxes
      const trim = (P, k) => { const dx = mx - P[0], dy = my - P[1], s = Math.min((k.length * 5.2 + 16) / Math.max(1e-6, Math.abs(dx)), 20 / Math.max(1e-6, Math.abs(dy))); return [P[0] + dx * Math.min(1, s), P[1] + dy * Math.min(1, s)]; }, s = trim(A, LABEL[a]), f = trim(B, LABEL[b]);
      c.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24 * q, x = (1 - u) ** 2 * s[0] + 2 * u * (1 - u) * mx + u * u * f[0], y = (1 - u) ** 2 * s[1] + 2 * u * (1 - u) * my + u * u * f[1]; c[i ? 'lineTo' : 'moveTo'](x, y); } c.stroke();
      if (q >= 1) head(f[0], f[1], Math.atan2(f[1] - my, f[0] - mx), col); c.restore();
    });
    Object.keys(NODE).forEach(k => { const [x, y] = NODE[k], on = k === now, w = LABEL[k].length * 10.4 + 26; if (on) { c.beginPath(); c.roundRect(x - w / 2 - 5, y - 22, w + 10, 44, 22); fill('#fff'); } rect(x - w / 2, y - 17, w, 34, 17, TCOL[k]); S.text(LABEL[k], x, y + 1, 18, '#0d1824', 'center', 800); });
  }
  function head(x, y, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(2, 0); c.lineTo(-13, -8); c.lineTo(-13, 8); c.closePath(); fill(col); c.restore(); }

  // The chocolate version of the rock cycle, for the walkthrough.
  function choc(i, x, y, r, t) {
    const B = '#6b3d22', H = '#8a5632', D = '#4a2814';
    if (i === 0) for (let k = 0; k < 60; k++) { const a = rnd(k) * TAU, q = Math.sqrt(rnd(k + 70)), py = y + r * 0.45 - Math.abs(Math.cos(a)) * r * 0.75 * (1 - q); c.save(); c.translate(x + Math.sin(a) * r * q, py + rnd(k + 7) * 12); c.rotate(rnd(k + 9) * 3); rect(-9, -2.5, 18, 5, 2, k % 3 ? B : H); c.restore(); }
    if (i === 1) { rect(x - r * 0.8, y - r * 0.4, r * 1.6, r * 0.9, 8, D); for (let k = 0; k < 70; k++) { c.save(); c.translate(x + (rnd(k) - 0.5) * r * 1.45, y + r * 0.05 + (rnd(k + 70) - 0.5) * r * 0.75); c.rotate((rnd(k + 9) - 0.5) * 0.7); rect(-9, -2.5, 18, 5, 2, k % 3 ? B : H); c.restore(); } }
    if (i === 2) { c.save(); c.beginPath(); c.roundRect(x - r * 0.95, y - r * 0.28, r * 1.9, r * 0.66, 12); c.clip(); rect(x - r, y - r, 2 * r, 2 * r, 0, B); for (let k = 0; k < 6; k++) { c.beginPath(); for (let u = -r; u <= r; u += 6) c[u > -r ? 'lineTo' : 'moveTo'](x + u, y - r * 0.24 + k * r * 0.12 + 5 * Math.sin(u / 16 + k)); c.strokeStyle = k % 2 ? H : D; c.lineWidth = 6; c.stroke(); } c.restore(); }
    if (i === 3) { oval(x, y + r * 0.2, r, r * 0.42, D); oval(x, y + r * 0.15, r * 0.94, r * 0.36, B); oval(x - r * 0.3 + 6 * Math.sin(t), y + r * 0.05, r * 0.36, r * 0.08, 'rgba(255,255,255,.35)'); }
  }

  root.RockDraw = { start, lens, scene, route, alongPath, piece, map, chip, rect, oval, glow, alpha, choc, keyOf, tex, SPOT, TCOL, ease, clamp, mix };
})(window);
