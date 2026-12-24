// Digestion Lab pictures. body() draws the person with the gut, on the left. zoom() draws the round close-up, on the right.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.GutModel, TAU = Math.PI * 2;
  let c = null;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, mix = (a, b, p) => a + (b - a) * p;
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
  const start = () => { c = S.ctx; };
  const fill = f => { c.fillStyle = f; c.fill(); };
  const oval = (x, y, rx, ry, f, rot) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); fill(f); };
  const rect = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); fill(f); };
  const path = (d, f, stroke, w) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 3; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } };
  const stroke = (pts, col, w, cap) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap || 'round'; c.lineJoin = 'round'; c.stroke(); };
  const at = (x, y, s, rot, fn) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); fn(); c.restore(); };
  const alpha = (a, fn) => { const o = c.globalAlpha; c.globalAlpha = o * a; fn(); c.globalAlpha = o; };
  const glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.beginPath(); c.arc(x, y, r, 0, TAU); fill(g); };
  // A smooth curve through some points.
  function smooth(p, n) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3))); }
    }
    out.push(p[p.length - 1]); return out;
  }
  function chip(t, x, y, col, size) { size = size || 19; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 22; rect(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85, col || 'rgba(8,18,30,.88)'); S.text(t, x, y + 1, size, '#fff', 'center', 700); }

  // ---- food molecules -------------------------------------------------------------------------------------------
  const COL = { starch: '#6fb7ff', glucose: '#6fb7ff', lactose: '#c9b3ff', protein: '#ff8fb1', fat: '#ffd34d', fibre: '#7fcf6a', water: '#9be8f5' };
  const DARK = { starch: '#1f5f9f', glucose: '#1f5f9f', lactose: '#6a4fb0', protein: '#a3325a', fat: '#a87900', fibre: '#3d7a2c', water: '#2f8fa3' };
  // One small molecule. Shape and colour both tell you what it is.
  function bit(k, x, y, r) {
    c.beginPath();
    if (k === 'protein') c.rect(x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
    else if (k === 'fat') { c.moveTo(x, y - r * 1.1); c.lineTo(x + r, y + r * 0.8); c.lineTo(x - r, y + r * 0.8); c.closePath(); }
    else if (k === 'water') c.arc(x, y, r * 0.62, 0, TAU);
    else for (let i = 0; i < 6; i++) { const a = i * TAU / 6; c[i ? 'lineTo' : 'moveTo'](x + r * Math.cos(a), y + r * Math.sin(a)); }
    if (k !== 'protein' && k !== 'water') c.closePath();
    fill(COL[k]); c.strokeStyle = DARK[k]; c.lineWidth = Math.max(1, r * 0.2); c.stroke();
  }
  // A large molecule: a chain, a blob of fat, or a tough strand of fibre.
  function big(k, x, y, r, t, n) {
    n = n || 6; t = t || 0;
    if (k === 'fat') { oval(x, y, r * 2.5, r * 2.2, COL.fat); oval(x - r * 0.8, y - r * 0.8, r * 0.7, r * 0.45, 'rgba(255,255,255,.55)', -0.5); return; }
    if (k === 'water' || k === 'glucose') { bit(k, x, y, r); return; }
    const pts = Array.from({ length: n }, (_, i) => [x + (i - (n - 1) / 2) * r * 1.9, y + Math.sin(i * 1.1 + t * 1.5) * r * (k === 'protein' ? 1.3 : 0.7)]);
    if (k === 'fibre') { stroke(pts, DARK.fibre, r * 1.5); stroke(pts, COL.fibre, r * 0.9); return; }
    if (k === 'lactose') { bit('lactose', x - r, y, r); bit('glucose', x + r, y, r); return; }
    stroke(pts, DARK[k], r * 0.5); pts.forEach(p => bit(k, p[0], p[1], r));
  }
  function scissors(x, y, s, open, rot, col) { at(x, y, s, rot || 0, () => { [1, -1].forEach(d => { c.save(); c.rotate(d * (0.12 + 0.3 * open)); stroke([[0, 0], [30, 0]], '#e8eef5', 6); stroke([[0, 0], [-16, d * 4]], col || '#c58bff', 6); c.beginPath(); c.arc(-24, d * 6, 9, 0, TAU); c.strokeStyle = col || '#c58bff'; c.lineWidth = 6; c.stroke(); c.restore(); }); }); }

  // ---- the person --------------------------------------------------------------------------------------------------
  const X0 = 14; // the body sits a little in from the edge
  const G = {
    mouth: [[176, 118], [200, 112], [226, 116]],
    oeso: smooth([[226, 116], [240, 136], [240, 180], [241, 236], [252, 272]], 10),
    stomach: smooth([[252, 272], [288, 292], [282, 326], [248, 346], [216, 346]], 10),
    duo: smooth([[216, 346], [190, 352], [184, 380], [200, 400], [236, 396], [262, 408]], 8),
    small: smooth([[262, 408], [276, 424], [220, 430], [178, 432], [172, 450], [222, 455], [276, 454], [284, 472], [230, 478], [178, 477], [172, 495], [222, 500], [274, 499], [280, 516], [226, 524], [184, 522], [152, 520]], 8),
    large: smooth([[150, 528], [142, 512], [138, 460], [138, 408], [158, 394], [220, 404], [288, 394], [312, 390], [320, 416], [318, 470], [314, 520], [286, 550], [248, 548], [226, 562]], 8),
    rectum: smooth([[226, 562], [220, 578], [222, 596]], 6),
    anus: [[222, 596], [222, 612]],
  };
  const ROUTE = [], PARTS = {}; // one long path for food to follow
  ['mouth', 'oeso', 'stomach', 'duo', 'small', 'large', 'rectum', 'anus'].forEach(k => { const a = ROUTE.length; G[k].forEach(p => ROUTE.push(p)); PARTS[k] = [a, ROUTE.length - 1]; });
  function along(k, p) { const [a, b] = PARTS[k], f = a + clamp(p) * (b - a), i = Math.floor(f), q = ROUTE[Math.min(i + 1, b)], o = ROUTE[i]; return [mix(o[0], q[0], f - i) + X0, mix(o[1], q[1], f - i)]; }
  // Where the marker for each organ sits, and where its line ends.
  const MARK = { mouth: [[40, 128], [186, 116]], oeso: [[400, 200], [241, 200]], stomach: [[414, 300], [284, 306]], small: [[414, 476], [262, 476]], large: [[40, 440], [138, 440]], rectum: [[40, 580], [222, 578]], anus: [[320, 614], [222, 610]], liver: [[40, 290], [160, 290]], gall: [[40, 352], [174, 334]], pancreas: [[414, 372], [270, 366]] };
  const HIT = { liver: [170, 288, 46], gall: [176, 336, 17], pancreas: [262, 366, 26] };

  const SKIN = '#2c4257', EDGE = '#49657f';
  const BODY = 'M168 60 Q172 14 226 12 Q286 14 288 72 Q288 108 270 128 L270 156 Q276 172 318 182 Q376 196 384 246 L392 420 Q394 452 376 452 L366 452 L352 300 L350 420 Q356 520 366 640 L84 640 Q94 520 98 420 L96 300 L82 452 L72 452 Q54 452 56 420 L64 246 Q72 196 130 182 Q190 172 196 158 L196 150 Q178 154 172 146 Q168 138 172 130 L166 126 L172 118 L166 112 Q168 106 168 102 L154 96 Q152 92 168 72 Z';
  function tube(pts, w, col, dark, inner) { stroke(pts, dark, w + 5); stroke(pts, col, w); if (inner) stroke(pts, inner, w * 0.34); }
  // o: { hi: organ to light up, dim: true to fade the others, empty: true hides food }
  function body(o) {
    start(); o = o || {};
    const lit = k => !o.hi || o.hi === k || (Array.isArray(o.hi) && o.hi.includes(k)), a = k => (lit(k) ? 1 : 0.34), t = o.t || 0;
    c.save(); c.translate(X0, 0);
    path(BODY, SKIN, EDGE, 3); oval(206, 74, 6, 5, '#0f1c29'); path('M172 118 Q184 113 196 113', null, '#0f1c29', 3);
    alpha(a('mouth'), () => { path('M174 116 Q198 98 228 110 Q234 122 224 130 Q196 134 176 122 Z', '#a8434f', '#e58a90', 3); path('M184 124 Q204 114 224 124 Q212 131 190 128 Z', '#ef9a9f'); [[180, 112], [188, 108], [196, 106]].forEach(q => rect(q[0], q[1], 6, 8, 2, '#fff')); });
    alpha(a('oeso'), () => tube(G.oeso, 13, '#e79a86', '#9c4a3d', '#7c3329'));
    alpha(a('liver'), () => { path('M116 262 Q122 240 180 240 Q250 240 276 258 Q250 276 226 292 Q200 312 178 322 Q146 338 126 334 Q110 308 116 262 Z', '#9a4a35', '#c97a5e', 3); path('M196 244 Q204 268 190 300', null, '#7c3626', 3); });
    alpha(a('pancreas'), () => { path('M206 374 Q220 356 250 362 Q284 366 306 348 Q316 350 308 362 Q286 382 250 380 Q222 390 206 374 Z', '#f0c26b', '#a87a26', 3); });
    alpha(a('stomach'), () => { path('M246 266 Q262 246 290 254 Q318 268 312 306 Q304 346 256 362 Q226 366 208 358 L208 338 Q232 340 246 328 Q262 312 254 288 Z', '#ec9384', '#a4473c', 4); path('M268 268 Q296 278 290 310 Q282 334 254 346', null, '#c0665a', 3); });
    alpha(a('gall'), () => { path('M166 318 Q182 314 188 332 Q190 350 176 352 Q162 346 162 330 Z', '#4fae62', '#24693a', 3); stroke([[186, 334], [196, 352]], '#4fae62', 4); });
    alpha(a('small'), () => { tube(G.duo, 15, '#f2a58a', '#a5543c', '#d97f66'); tube(G.small, 15, '#f2a58a', '#a5543c', '#d97f66'); });
    alpha(a('large'), () => { tube(G.large, 27, '#8fb27a', '#41663a'); G.large.forEach((p, i) => { if (i % 6 === 3 && i < G.large.length - 2) { const q = G.large[i + 1], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d; stroke([[p[0] + nx * 12, p[1] + ny * 12], [p[0] - nx * 12, p[1] - ny * 12]], '#5d8350', 3); } }); path('M136 530 Q132 548 142 556', null, '#5d8350', 6); });
    alpha(a('rectum'), () => tube(G.rectum, 25, '#6f9a86', '#355c4c')); alpha(a('anus'), () => { stroke(G.anus, '#355c4c', 15); stroke(G.anus, '#a3c7b6', 8); });
    if (o.hi && !o.quiet) { const k = Array.isArray(o.hi) ? null : o.hi; if (k && MARK[k]) glow(MARK[k][1][0], MARK[k][1][1], 34 + 5 * Math.sin(t * 3), 'rgba(255,230,150,.55)'); }
    c.restore();
  }
  function markers(show, o) { // show: { organ: text }, o.right / o.wrong: organ keys
    M.ORGANS.forEach(g => { const [[x, y], [u, v]] = MARK[g.k], txt = show[g.k]; if (!txt) return; stroke([[x + X0, y], [u + X0, v]], 'rgba(255,255,255,.75)', 2); S.dot(u + X0, v, 4, '#fff'); const col = o && o.right === g.k ? '#2b8a3e' : o && o.wrong === g.k ? '#b3472a' : undefined;
      if (txt.length === 1) { S.dot(x + X0, y, 19, col || '#fff'); S.text(txt, x + X0, y + 1, 21, col ? '#fff' : '#16262b', 'center', 800); } else { c.font = '700 16px system-ui, sans-serif'; const w = c.measureText(txt).width / 2 + 12, edge = ZX - Math.sqrt(Math.max(0, ZR * ZR - (y - ZY) * (y - ZY))) - 8; chip(txt, x > 206 ? Math.min(x + X0, edge - w) : Math.max(w + 2, x + X0), y, col, 16); } });
  }
  function hit(x, y) {
    x -= X0; for (const k in MARK) if (Math.hypot(x - MARK[k][0][0], y - MARK[k][0][1]) < 26) return k;
    if (Math.hypot(x - 176, y - 336) < HIT.gall[2]) return 'gall';
    let best = null, bd = 17; [['mouth', G.mouth], ['oeso', G.oeso], ['stomach', G.stomach], ['small', G.duo], ['small', G.small], ['large', G.large], ['rectum', G.rectum], ['anus', G.anus]].forEach(([k, pts]) => pts.forEach(p => { const d = Math.hypot(x - p[0], y - p[1]) - (k === 'stomach' ? 14 : 0); if (d < bd) { bd = d; best = k; } }));
    if (best) return best; for (const k of ['pancreas', 'liver']) if (Math.hypot(x - HIT[k][0], y - HIT[k][1]) < HIT[k][2]) return k; return null;
  }
  // Food inside the body, glowing at a point on the route
  function meal(k, p, list, t) { const [x, y] = along(k, p); glow(x, y, 30, 'rgba(255,236,170,.75)'); (list || ['starch', 'protein', 'fat', 'fibre']).forEach((q, i) => { const a = i * 1.7 + t; bit(q === 'fibre' ? 'starch' : q, x + 6 * Math.cos(a), y + 5 * Math.sin(a), 4.5); }); S.dot(x, y, 2, '#fff'); }

  // ---- the close-up window -------------------------------------------------------------------------------------------
  const ZX = 716, ZY = 326, ZR = 246;
  function zoom(from, name, o) {
    start(); o = o || {}; const t = o.t || 0;
    if (from) { const [x, y] = from; c.beginPath(); c.moveTo(x, y); c.lineTo(ZX - ZR * 0.5, ZY - ZR * 0.86); c.lineTo(ZX - ZR * 0.5, ZY + ZR * 0.86); c.closePath(); fill('rgba(255,240,200,.09)'); }
    c.save(); c.beginPath(); c.arc(ZX, ZY, ZR, 0, TAU); c.clip(); c.translate(ZX, ZY);
    (SCENE[name] || SCENE.blank)(t, o); c.restore();
    c.beginPath(); c.arc(ZX, ZY, ZR, 0, TAU); c.strokeStyle = '#f0dcc4'; c.lineWidth = 7; c.stroke();
  }
  // A label inside the round window. It is pushed in from the edge so that no letters are cut off.
  const note = (o, t, x, y, col) => { if (o.labels === false) return; c.font = '700 18px system-ui, sans-serif'; const far = Math.abs(y) + 16, room = Math.sqrt(Math.max(0, ZR * ZR - far * far)) - c.measureText(t).width / 2 - 18; chip(t, room > 0 ? Math.max(-room, Math.min(room, x)) : 0, y, col, 18); };
  const wash = (a, b) => { const g = c.createLinearGradient(0, -ZR, 0, ZR); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(-ZR, -ZR, 2 * ZR, 2 * ZR); };
  const FOODSET = ['starch', 'protein', 'starch', 'fat', 'fibre', 'protein'];
  // villi: h = height (0 to 1). Returns the y of the top of the wall at x.
  function villi(t, h, o) {
    const w = 62, base = 96, H = 150 * h;
    c.fillStyle = '#8f2f3c'; c.fillRect(-ZR, base + 26, 2 * ZR, ZR);
    for (let i = -4; i <= 4; i++) {
      const x = i * w, sway = Math.sin(t * 1.2 + i) * 5 * h;
      path(`M${x - w / 2} ${base + 44} L${x - w / 2} ${base} Q${x - 22} ${base - 4} ${x - 21 + sway * 0.5} ${base - H * 0.55} Q${x - 20 + sway} ${base - H - 8} ${x + sway} ${base - H - 10} Q${x + 20 + sway} ${base - H - 8} ${x + 21 + sway * 0.5} ${base - H * 0.55} Q${x + 22} ${base - 4} ${x + w / 2} ${base} L${x + w / 2} ${base + 44} Z`, '#f0a08c', '#b8574a', 3);
      if (h > 0.4) { path(`M${x - 9} ${base + 40} Q${x - 10 + sway * 0.5} ${base - H * 0.6} ${x + sway} ${base - H + 8} Q${x + 10 + sway * 0.5} ${base - H * 0.6} ${x + 9} ${base + 40}`, null, '#c02b3b', 6); }
    }
    stroke([[-ZR, base + 62], [ZR, base + 62]], '#c02b3b', 34, 'butt'); stroke([[-ZR, base + 62], [ZR, base + 62]], '#e2505c', 20, 'butt');
    for (let i = 0; i < 7; i++) oval(((i * 80 + t * 60) % 560) - 280, base + 62, 11, 7, '#a81f2e');
    note(o, 'Blood', 0, base + 104);
  }
  function lumps(t, n, size, spread, y) { for (let i = 0; i < n; i++) at((rnd(i) - 0.5) * spread * 2, y + (rnd(i + 40) - 0.5) * spread * 0.7 + Math.sin(t * 2 + i) * 4, 1, rnd(i + 9) * 6, () => { rect(-size, -size * 0.7, size * 2, size * 1.4, size * 0.3, ['#d9a860', '#c98f4a', '#e7c184'][i % 3]); oval(-size * 0.3, 0, size * 0.2, size * 0.14, '#a87434'); }); }

  const SCENE = {
    blank() { wash('#1b2c3d', '#12202e'); },
    // Mouth: teeth close on a piece of sandwich. o.p = 0 to 1 how well it has been chewed
    mouth(t, o) {
      const p = o.p === undefined ? clamp(t / 6) : o.p, bite = o.still ? 0.5 : Math.abs(Math.sin(t * 2.4)); wash('#7c2a33', '#5c1c26');
      oval(0, 150, 220, 74, '#e88a8f'); oval(0, 136, 170, 40, '#f3a5a8');
      if (o.gulp) { rect(-86, -10, 172, 120, 16, '#c98f4a'); rect(-86, 28, 172, 20, 0, '#7fcf6a'); rect(-86, 48, 172, 16, 0, '#ff8fb1'); note(o, 'One huge lump', 0, 134, '#8a3a24'); }
      else lumps(o.still ? 0 : t, Math.round(mix(3, 34, p)), mix(46, 9, p), mix(60, 130, p), 74);
      const up = -92 + 26 * bite, lo = 176 - 26 * bite; path(`M-250 -260 L250 -260 L250 ${up - 44} Q0 ${up - 74} -250 ${up - 44} Z`, '#d9666f'); path(`M-250 260 L250 260 L250 ${lo + 34} Q0 ${lo + 62} -250 ${lo + 34} Z`, '#d9666f');
      for (let i = -4; i <= 4; i++) { const q = 5 * Math.abs(i); rect(i * 50 - 23, up - 70 + q * 1.4, 46, 72 - q, 12, '#fffdf4'); rect(i * 50 - 23, lo + q * 0.4, 46, 66, 12, '#f2efe2'); }
      for (let i = 0; i < 10; i++) { const y = ((t * 70 + rnd(i) * 260) % 260) - 110; alpha(0.7, () => oval(-190 + i * 42, y, 5, 8, COL.water)); }
      note(o, 'Teeth', -120, -196); note(o, 'Saliva', 150, -30);
    },
    // Oesophagus: a wave of squeezing. o.flip = upside down
    oeso(t, o) {
      const y = mix(-300, 330, (t * 0.24) % 1); wash('#7c2a33', '#7c2a33'); c.save(); if (o.flip) c.rotate(Math.PI);
      const w = v => { const d = v - y; return 58 + 46 * Math.exp(-(d * d) / 5200) - 46 * Math.exp(-((d + 104) * (d + 104)) / 2800); };
      [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 260, -260); for (let v = -260; v <= 260; v += 10) c.lineTo(s * w(v), v); c.lineTo(s * 260, 260); c.closePath(); fill('#e79a86'); c.strokeStyle = '#f8c3b3'; c.lineWidth = 6; c.stroke(); for (let v = -240; v <= 260; v += 34) oval(s * (w(v) + 40), v, 13, 9, '#c4604f'); });
      at(0, y, 1, 0, () => { oval(0, 0, 84, 62, '#d9a860'); for (let i = 0; i < 16; i++) oval((rnd(i) - 0.5) * 130, (rnd(i + 30) - 0.5) * 80, 8, 6, ['#c98f4a', '#7fcf6a', '#ff8fb1', '#ffd34d'][i % 4]); });
      [-1, 1].forEach(s => path(`M${s * 190} ${y - 104} L${s * 112} ${y - 104} M${s * 130} ${y - 118} L${s * 108} ${y - 104} L${s * 130} ${y - 90}`, null, '#ffe08a', 7)); c.restore();
      if (o.flip) { path('M150 -40 L150 -140 M132 -116 L150 -142 L168 -116', null, '#fff', 7); note(o, 'To the stomach', 130, -168); } else note(o, 'Muscles squeeze', o.labels === false ? 0 : -130, 188);
    },
    // Stomach: churns, acid, and one enzyme for protein
    stomach(t, o) {
      const w = i => 14 * Math.sin(t * 1.6 + i); wash('#5c1c26', '#5c1c26');
      path(`M-150 -170 Q-250 ${-30 + w(0)} -170 130 Q-60 ${230 + w(1)} 90 180 Q220 120 ${200 + w(2)} -20 Q190 -190 40 -196 Q-80 -210 -150 -170 Z`, '#d97a6c', '#f0a898', 22);
      path(`M-162 -20 Q-90 ${-44 + w(3)} 0 -20 Q100 ${6 + w(4)} 176 -20 Q190 110 80 160 Q-60 206 -148 112 Q-184 60 -162 -20 Z`, '#c8a94e');
      for (let i = 0; i < 26; i++) S.dot(-140 + 290 * rnd(i) + 8 * Math.sin(t * 2 + i), 10 + 130 * rnd(i + 20) + 8 * Math.cos(t * 1.7 + i), 3.4, '#f1ff9a');
      const s = (t * 0.4) % 2, cut = clamp(s - 0.6) * 1.6; big('starch', -84, 34 + w(1) * 0.6, 11, t); big('fibre', -40, 132, 10, t); big('fat', 128, 34 + w(0) * 0.6, 12);
      at(18, 84, 1, 0, () => { const g = Math.min(1, cut) * 40; for (let i = 0; i < 7; i++) bit('protein', (i - 3) * 22 + (i > 3 ? g : -g * 0.4), Math.sin(i * 1.1 + t) * 9, 10); scissors(12 + g * 0.3, -34 + 18 * clamp(s), 0.9, 0.5 + 0.5 * Math.sin(t * 5), Math.PI / 2); });
      note(o, 'Acid', -150, -60); note(o, o.enz ? 'Enzyme: pepsin' : o.solved ? 'Enzyme cuts protein' : 'Enzyme', 60, -100);
    },
    // Fat, before and after bile. o.add = null, 'bile', 'saliva', 'acid'
    bile(t, o) {
      wash('#e9a18b', '#c97865'); rect(-250, -120, 500, 270, 0, '#8d5a38'); alpha(0.35, () => { for (let i = 0; i < 30; i++) S.dot((rnd(i) - 0.5) * 480, -110 + 250 * rnd(i + 60), 5, COL.water); });
      const p = o.add === 'bile' ? ease((o.tt || 0) / 4) : 0, base = [[-100, 0, 62], [40, 30, 74], [140, -36, 48]];
      base.forEach(([x, y, r], j) => { if (p < 0.12) { oval(x, y + 4 * Math.sin(t + j), r, r * 0.86, COL.fat); oval(x - r * 0.3, y - r * 0.34, r * 0.25, r * 0.15, 'rgba(255,255,255,.6)', -0.5); } else { const n = 13; for (let i = 0; i < n; i++) { const a = i * 2.4 + j, d = Math.sqrt(i) * mix(10, 25, p); oval(x + d * Math.cos(a) + 4 * Math.sin(t + i), y + d * Math.sin(a) * 0.85 + 3 * Math.cos(t * 1.2 + i), mix(20, 9.5, p), mix(18, 9, p), COL.fat); } } });
      if (o.add) { const col = { bile: '#58c36c', saliva: COL.water, acid: '#f1ff9a' }[o.add]; for (let i = 0; i < 34; i++) { const q = clamp((o.tt || 0) * 0.7 - rnd(i) * 1.2); if (q > 0) S.dot(mix(-190, -210 + 420 * rnd(i + 5), q), mix(-250, -100 + 230 * rnd(i + 80), ease(q)), 6, col); } note(o, { bile: 'Bile', saliva: 'Saliva', acid: 'Acid' }[o.add], -150, -170); }
      note(o, p > 0.6 ? 'Tiny drops' : 'Blobs of fat', 30, 180);
    },
    // Enzymes from the pancreas cut everything except fibre
    enzymes(t, o) {
      wash('#e9a18b', '#c97865'); rect(-250, -150, 500, 310, 0, '#8d5a38'); const cyc = (t % 6) / 6, p = ease((cyc - 0.25) * 2);
      [['starch', -76, 'Starch', 'amylase'], ['protein', 0, 'Protein', 'protease'], ['fat', 72, 'Fat', 'lipase']].forEach(([k, y, nm, en], j) => {
        if (k === 'fat' && p < 0.1) { [-90, -30, 30, 90].forEach(x => oval(x, y, 15, 13, COL.fat)); } else for (let i = 0; i < 8; i++) { const dx = (i - 3.5) * mix(19, 34, p) + 18; bit(k, dx, y + Math.sin(i * 1.7 + t) * mix(4, 13, p), 10); }
        const pull = 1 - Math.abs(2 * clamp((cyc - 0.1) * 1.8) - 1); scissors(12 + j * 8, y - mix(64, 26, pull), 0.8, 0.5 + 0.5 * Math.sin(t * 7), Math.PI / 2); note(o, o.enz ? en : nm, -176, y);
      });
      big('fibre', 0, 134, 11, t, 12); note(o, o.solved ? 'Fibre stays whole' : 'Fibre', 90, 188);
    },
    // Villi. o.try = 'all', or a single nutrient trying to get in. o.h = villi height
    villi(t, o) {
      wash('#6b3a22', '#6b3a22'); const h = o.h === undefined ? 1 : o.h; villi(t, h, o); const top = 96 - 150 * h;
      if (o.try && o.try !== 'all') {
        const good = ['glucose', 'protein', 'fat', 'water'].includes(o.try), s = (o.tt || 0) % 4 / 2.2;
        for (let i = 0; i < 4; i++) { const x = -124 + i * 82; if (good) { const q = clamp(s - i * 0.12); const xx = x + (q > 0.8 ? (q - 0.8) * 200 : 0); bit(o.try, mix(x, Math.round(x / 62) * 62, ease(q * 2)), mix(-190, 158, ease(q)), 11); } else if (i < 2) { const q = clamp(s - i * 0.1), hop = q < 0.5 ? ease(q * 2) : 1 - 0.5 * ease((q - 0.5) * 2); big(o.try === 'chain' ? 'starch' : 'fibre', -90 + i * 180, mix(-190, top - 32, hop), 13, t, 6); } }
      } else {
        for (let i = 0; i < 26; i++) { const k = ['glucose', 'protein', 'fat', 'water', 'glucose'][i % 5], q = (t * 0.17 + rnd(i)) % 1, x = Math.round((-220 + 440 * rnd(i + 7)) / 62) * 62, inn = rnd(i + 90) < h * 0.95; const x1 = x + (rnd(i + 3) - 0.5) * 70; if (inn) bit(k, mix(x1 - 60, x, ease(q * 1.6)), mix(-230, 160, q), 9); else bit(k, -260 + ((t * 70 + i * 60) % 520), mix(-200, top - 30, rnd(i + 11)), 9); }
        big('fibre', ((t * 50) % 700) - 350, -150 + 10 * Math.sin(t), 12, t, 7);
      }
      if (h > 0.5) note(o, 'Villi', 176, 20);
    },
    // Large intestine: water leaves through the wall and bacteria live here
    large(t, o) {
      const dry = o.dry === undefined ? 1 : o.dry; wash('#7a9c66', '#5c8049'); [-170, 170].forEach(y => { for (let x = -240; x <= 240; x += 96) oval(x + 20, y, 60, 48, '#9dc487'); }); rect(-250, -124, 500, 248, 0, '#4c3a24');
      for (let i = 0; i < 9; i++) { const x = ((i * 74 + t * 16) % 600) - 300, y = (rnd(i) - 0.5) * 110 + 10; oval(x, y, mix(24, 40, dry), mix(15, 27, dry), ['#7a5430', '#6b4826', '#86603a'][i % 3], 0.1); } big('fibre', ((t * 16 + 200) % 640) - 320, 30, 9, t, 7); big('fibre', ((t * 16 + 520) % 640) - 320, -40, 9, t + 1, 6);
      if (dry < 0.5) { alpha(0.55, () => rect(-250, -124, 500, 248, 0, '#7cc4d4')); note(o, 'Still full of water', 0, -4, '#1f5a6b'); }
      const nW = dry > 0.5 ? 26 : 3; for (let i = 0; i < nW; i++) { const q = (t * 0.22 + rnd(i)) % 1, up = i % 2 ? 1 : -1; bit('water', -210 + 420 * rnd(i + 5), up * mix(20, 236, q), 13); }
      for (let i = 0; i < 12; i++) at(-200 + 400 * rnd(i + 31) + 12 * Math.sin(t + i), -96 + 192 * rnd(i + 77), 1, i + Math.sin(t * 2 + i) * 0.4, () => rect(-13, -5, 26, 10, 5, ['#ff9f5a', '#c58bff', '#ffd34d'][i % 3]));
      if (dry > 0.5) note(o, 'Water goes back', 0, -186); note(o, 'Helpful bacteria', 0, 184);
    },
    // Rectum: stored, then out
    rectum(t, o) { wash('#355c4c', '#24453a'); path('M-90 -260 Q-150 -60 -110 60 Q-70 140 -34 170 L-34 260 L-260 260 L-260 -260 Z', '#6f9a86', '#a3c7b6', 6); path('M90 -260 Q150 -60 110 60 Q70 140 34 170 L34 260 L260 260 L260 -260 Z', '#6f9a86', '#a3c7b6', 6);
      const y = 6 * Math.sin(t); [[0, -150, 66, 44], [-6, -78, 80, 48], [8, 0, 84, 50], [0, 74, 62, 42]].forEach(([x, v, a, b], i) => oval(x, v + y, a, b, i % 2 ? '#7a5430' : '#6b4826')); [[-40, -80], [30, -10], [-20, 60], [20, -150]].forEach(([x, v]) => stroke([[x, v + y], [x + 26, v + 8 + y]], COL.fibre, 5)); note(o, 'Stored here', 0, -196); note(o, 'Ring of muscle', 128, 196); },
    helper(t, o) { wash('#24384c', '#16283a'); const k = o.organ;
      if (k === 'liver') { path('M-200 -70 Q-180 -130 -30 -130 Q140 -130 206 -84 Q130 -20 60 24 Q-30 90 -90 100 Q-180 110 -196 50 Z', '#9a4a35', '#c97a5e', 6); }
      else if (k === 'gall') { path('M-30 -120 Q60 -130 84 -10 Q90 110 0 120 Q-86 104 -78 -10 Z', '#4fae62', '#24693a', 8); path('M20 -118 Q40 -190 120 -200', null, '#4fae62', 18); }
      else path('M-200 20 Q-150 -60 -60 -30 Q60 0 190 -80 Q226 -60 180 0 Q90 80 -40 60 Q-150 100 -200 20 Z', '#f0c26b', '#a87a26', 6);
      const col = k === 'pancreas' ? null : '#7fe08f'; for (let i = 0; i < 14; i++) { const q = (t * 0.2 + rnd(i)) % 1, x = -120 + 240 * rnd(i + 4); if (col) alpha(1 - q, () => S.dot(x, mix(20, 190, q), 7, col)); else if (i < 6) alpha(1 - q * 0.7, () => scissors(x, mix(30, 190, q), 0.7, 0.6, 1)); }
      note(o, k === 'liver' ? 'Makes bile' : k === 'gall' ? 'Stores bile' : 'Makes enzymes', 0, 206); },
    // ---- patients
    watery(t, o) { SCENE.large(t * 2.4, { dry: 0, labels: false }); [-187, 187].forEach(y => alpha(0.6, () => rect(-250, y - 63, 500, 126, 0, '#d8383a'))); note(o, 'Red, sore walls', 0, -180); note(o, 'Water rushes past', 0, 170); },
    flatvilli(t, o) { SCENE.villi(t, { h: 0.16, labels: o.labels }); note(o, 'Almost no villi', 0, 20); },
    slow(t, o) { wash('#7a9c66', '#5c8049'); rect(-250, -110, 500, 220, 0, '#4c3a24'); [-190, -110, -30, 56, 140, 216].forEach((x, i) => { oval(x + 3 * Math.sin(t * 0.6), 6, 46, 40, i % 2 ? '#5b3b1e' : '#6b4826'); path(`M${x - 18} -8 L${x - 4} 8 L${x - 12} 24`, null, '#3b2411', 3); }); note(o, 'Hard, dry lumps', 0, -160); note(o, 'Hardly moving', 0, 160); },
    gas(t, o) { SCENE.large(t, { labels: false }); for (let i = 0; i < 16; i++) { const q = (t * 0.2 + rnd(i)) % 1; c.beginPath(); c.arc(-200 + 400 * rnd(i + 3), mix(100, -110, q), 8 + 16 * q, 0, TAU); fill('rgba(255,255,255,.28)'); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); } for (let i = 0; i < 6; i++) big('lactose', -190 + i * 76, 60 + 16 * Math.sin(t + i), 10, t); note(o, 'Gas', 0, -180); note(o, 'Milk sugar', 0, 170); },
    stone(t, o) { wash('#6b3a2c', '#4c281e'); path('M-170 -210 Q-40 -220 -50 -90 Q-60 0 -130 -10 Q-220 -30 -210 -120 Z', '#4fae62', '#24693a', 6); path('M-76 -30 Q0 40 60 60 Q120 84 130 160', null, '#24693a', 46); path('M-76 -30 Q0 40 60 60', null, '#4fae62', 32); path('M84 76 Q120 100 130 160', null, '#8a6a58', 32); at(66, 66, 1, 0.3 + 0.03 * Math.sin(t * 2), () => { oval(0, 0, 32, 26, '#d8c89a'); oval(-8, -8, 10, 6, '#f1e7c6'); }); path('M-250 210 Q0 130 250 200 L250 260 L-250 260 Z', '#f2a58a', '#a5543c', 6); note(o, 'Gall bladder', -120, -100); note(o, 'Stone', 140, 40); note(o, 'Small intestine', 0, 212); },
    mucus(t, o) { wash('#3a3346', '#2a2434'); path('M-220 -90 Q-160 -190 -20 -150 Q110 -120 190 -190 Q236 -150 170 -90 Q60 -20 -60 -50 Q-170 0 -220 -90 Z', '#f0c26b', '#a87a26', 6); path('M0 -60 Q10 40 -10 150', null, '#a87a26', 74); path('M0 -60 Q10 40 -10 150', null, '#6d5a3a', 58); for (let i = 0; i < 14; i++) oval(4 + (rnd(i) - 0.5) * 34, -30 + i * 12, 21, 13, i % 2 ? '#c8cf8a' : '#dde3a6'); [-60, 0, 54].forEach((x, i) => scissors(x, -100 + 6 * Math.sin(t * 2 + i), 0.8, 0.5, 1.5)); path('M-250 180 Q0 130 250 180 L250 260 L-250 260 Z', '#f2a58a', '#a5543c', 6); note(o, 'Thick mucus', 120, 40); note(o, 'Enzymes are stuck', -20, -196); },
  };

  // ---- villi test: 100 nutrients float past a wall --------------------------------------------------------------------
  function wall(i, p, t) {
    start(); const base = 420, food = [];
    const top = x => { let y = base; if (i >= 1) y -= 58 * (0.5 + 0.5 * Math.sin(x / 62)); if (i >= 2) y -= 46 * Math.pow(Math.abs(Math.sin(x / 13)), 0.7); return y; };
    rect(0, 70, 1000, 470, 0, '#6b3a22'); c.beginPath(); c.moveTo(0, 540); for (let x = 0; x <= 1000; x += 2) c.lineTo(x, top(x)); c.lineTo(1000, 540); c.closePath(); fill('#f0a08c'); c.strokeStyle = '#b8574a'; c.lineWidth = 3; c.stroke();
    if (i >= 3) { c.beginPath(); for (let x = 0; x <= 1000; x += 3) { const y = top(x); c.moveTo(x, y); c.lineTo(x + (x % 2 ? 2 : -2), y - 8); } c.strokeStyle = '#ffd9cc'; c.lineWidth = 1.6; c.stroke(); }
    rect(0, 474, 1000, 54, 0, '#c02b3b'); rect(0, 484, 1000, 34, 0, '#e2505c'); S.text('Blood', 70, 502, 22, '#fff', 'center', 800);
    const n = M.caught(i); let inBlood = 0;
    for (let k = 0; k < 100; k++) {
      const rank = (k * 37) % 100, hitX = 90 + 860 * rnd(k + 200), x = -30 - 900 * rnd(k) + p * 2100, y = 110 + 170 * rnd(k + 50) + 8 * Math.sin(t * 2 + k), kind = ['glucose', 'protein', 'fat'][k % 3];
      if (rank < n && x > hitX) { const q = clamp((x - hitX) / 170); if (q >= 1) inBlood++; if (x - hitX < 1000) bit(kind, hitX + (q >= 1 ? (x - hitX - 170) * 0.7 : 0), mix(y, 501, ease(q)), 8); } else if (x < 1040) bit(kind, x, y, 8);
    }
    S.text(`In the blood: ${p >= 1 ? n : inBlood} out of 100`, 500, 590, 34, '#ffe08a', 'center', 800);
  }

  // ---- the bench for the classroom model ---------------------------------------------------------------------------------
  function bench(sel, p, t, now) { // sel: { part: option key }, p: 0 to 1 while the model runs (or null)
    start(); rect(0, 500, 1000, 140, 0, '#7a5a3c'); rect(0, 500, 1000, 8, 0, '#a37d57');
    const spot = { teeth: 105, bag: 290, juice: 420, gut: 580, towel: 780, end: 910 }, run = p !== null && p !== undefined;
    M.PARTS.forEach(q => { const on = now === q.k; if (on) glow(spot[q.k], 380, 130, 'rgba(255,224,138,.28)'); S.text(q.part === 'Rectum and anus' ? 'Rectum' : q.part, spot[q.k], 96, q.k === 'juice' ? 17 : 19, on ? '#ffe08a' : '#dbe8f1', 'center', 700); if (!sel[q.k]) { c.setLineDash([8, 8]); c.beginPath(); c.roundRect(spot[q.k] - 52, 330, 104, 150, 14); c.strokeStyle = '#6f8aa3'; c.lineWidth = 3; c.stroke(); c.setLineDash([]); S.text('?', spot[q.k], 406, 50, '#6f8aa3', 'center', 800); } });
    // plate of food and the fork
    oval(105, 492, 84, 16, '#e7edf2'); const m = run ? ease(p * 8) : 0; if (!run || p < 0.16) { const s = mix(24, 10, m); for (let i = 0; i < 3 + 7 * m; i++) at(60 + (i * 31) % 96, 478 - (i % 2) * 14, 1, rnd(i), () => rect(-s, -s * 0.5, s * 2, s, 4, i % 2 ? '#f3dc8a' : '#d9a860')); }
    const T = sel.teeth; if (T === 'fork') { const y = 390 + (run && p < 0.14 ? 40 * Math.abs(Math.sin(p * 120)) : 0); stroke([[105, y - 150], [105, y]], '#c4d0da', 10); [-18, -6, 6, 18].forEach(d => stroke([[105 + d, y], [105 + d, y + 48]], '#c4d0da', 5)); stroke([[87, y], [123, y]], '#c4d0da', 9); }
    if (T === 'sieve') { path('M46 400 A60 60 0 0 0 166 400 Z', 'rgba(196,208,218,.35)', '#c4d0da', 5); for (let i = 0; i < 6; i++) stroke([[60 + i * 18, 404], [70 + i * 14, 444]], '#c4d0da', 1.5); } if (T === 'funnel') path('M50 340 L160 340 L116 410 L116 466 L96 466 L96 410 Z', 'rgba(120,190,230,.6)', '#9fd3f0', 4);
    // stomach bag and its juice
    const B = sel.bag, wet = sel.juice, inn = run && p > 0.14 ? ease((p - 0.14) * 9) * (1 - ease((p - 0.42) * 6)) : 0, sq = run && p > 0.2 && p < 0.44 ? 12 * Math.sin(t * 9) : 0;
    if (B === 'jar') { rect(240, 340, 100, 150, 14, 'rgba(190,225,240,.3)'); c.strokeStyle = '#cfe6f2'; c.lineWidth = 4; c.stroke(); } if (B === 'paper') { path('M236 340 L250 326 L264 340 L278 326 L292 340 L306 326 L320 340 L342 332 L338 490 L240 490 Z', '#b98b57', '#8a6236', 4); path('M262 490 L276 452 L290 490 Z', '#142739'); }
    if (B === 'zip') { path(`M232 330 L348 330 L${352 - sq} 410 L350 486 Q290 496 230 486 L${228 + sq} 410 Z`, 'rgba(200,230,245,.3)', '#cfe6f2', 4); rect(230, 326, 120, 10, 4, '#5aa0e0'); }
    if (inn > 0.02) path(`M${238 + sq * 0.7} ${484 - 78 * inn} Q290 ${478 - 84 * inn} ${344 - sq * 0.7} ${484 - 78 * inn} L346 484 L236 484 Z`, '#d7b15c');
    if (run && p > 0.2 && p < 0.44) [-1, 1].forEach(s => path(`M${290 + s * 120} 400 L${290 + s * 78 - s * Math.abs(sq)} 400 M${290 + s * 94 - s * Math.abs(sq)} 386 L${290 + s * 74 - s * Math.abs(sq)} 400 L${290 + s * 94 - s * Math.abs(sq)} 414`, null, '#ffe08a', 6));
    if (wet) { const col = { vinegar: '#f1ff9a', water: COL.water, oil: '#e0b02c' }[wet]; at(420, 420, 1, run && p > 0.15 && p < 0.22 ? -0.9 : 0, () => { path('M-22 70 L-22 -10 Q-22 -30 -9 -40 L-9 -72 L9 -72 L9 -40 Q22 -30 22 -10 L22 70 Z', 'rgba(220,240,250,.25)', '#cfe6f2', 4); rect(-18, 0, 36, 66, 4, col); rect(-11, -84, 22, 13, 3, '#e8705a'); }); }
    // the small intestine, over a tray
    path('M486 470 L500 496 L676 496 L690 470 Z', '#9fb4c6', '#d5e2ec', 4); const q1 = run ? clamp((p - 0.46) / 0.24) : 0, gut = smooth([[500, 210], [560, 250], [640, 262], [660, 310], [590, 340], [510, 350], [500, 390], [570, 412], [670, 410]], 8);
    const U = sel.gut; if (U) { if (U === 'stocking') { stroke(gut, '#7a5a48', 40); stroke(gut, '#c99f86', 34); c.setLineDash([2, 7]); stroke(gut, '#8f6a54', 26, 'butt'); c.setLineDash([]); } if (U === 'hose') { stroke(gut, '#1f6b3a', 40); stroke(gut, '#37a55c', 30); stroke(gut, '#9fe0b4', 4); } if (U === 'net') { stroke(gut, '#d9772e', 40); stroke(gut, '#142739', 33); c.setLineDash([4, 14]); stroke(gut, '#d9772e', 34, 'butt'); c.setLineDash([]); } }
    if (q1 > 0 && q1 < 1) { const g = gut[Math.min(gut.length - 1, Math.floor(q1 * gut.length))]; glow(g[0], g[1], 46, 'rgba(255,224,138,.5)'); oval(g[0], g[1], 24, 14, '#b98a44'); }
    if (q1 > 0.05) { for (let i = 0; i < 16; i++) { const a = rnd(i); if (a < q1 && q1 < 1) { const g = gut[Math.floor(a * (gut.length - 1))], f = (t * 1.1 + rnd(i + 8)) % 1; oval(g[0], mix(g[1] + 18, 476, f), 3.5, 6, '#f2c84b'); } } const lv = 16 * q1; path(`M${488 + (16 - lv) * 0.5} ${492 - lv} L${688 - (16 - lv) * 0.5} ${492 - lv} L678 493 L498 493 Z`, '#f2c84b'); }
    // towels, then the cup
    const W = sel.towel, q2 = run ? clamp((p - 0.72) / 0.12) : 0; if (W === 'paper') { for (let i = 0; i < 4; i++) rect(728 + i * 3, 474 - i * 9, 104, 8, 3, i % 2 ? '#e4ecf2' : '#fff'); if (q2) alpha(q2, () => oval(783, 446, 46, 7, '#c9b27a')); } if (W === 'plastic') path('M724 480 Q750 430 784 450 Q820 420 838 480 Z', 'rgba(200,230,245,.35)', '#cfe6f2', 3); if (W === 'cup') { path('M744 400 L820 400 L810 488 L754 488 Z', 'rgba(120,200,225,.6)', '#cfe6f2', 4); }
    if (q2 > 0 && p < 0.88) oval(783, 432, mix(40, 30, q2), mix(18, 14, q2), '#a8783c');
    const E = sel.end, q3 = run ? clamp((p - 0.88) / 0.1) : 0; if (E === 'hole') { path('M868 360 L952 360 L938 452 L882 452 Z', '#eef3f7', '#b9c8d4', 4); rect(900, 446, 20, 10, 2, '#142739'); } if (E === 'lid') { rect(866, 372, 88, 80, 8, '#b98b57'); rect(860, 358, 100, 18, 6, '#8a6236'); } if (E === 'colander') { path('M858 370 A52 70 0 0 0 962 370 Z', '#c4d0da', '#8fa3b5', 4); for (let i = 0; i < 9; i++) S.dot(880 + (i % 5) * 15, 386 + Math.floor(i / 5) * 18, 4, '#142739'); }
    if (q3 > 0) { oval(910, mix(456, 486, q3), 17, mix(8, 13, q3), '#7a5430'); if (q3 < 1) oval(910, 352, 30, 12, '#7a5430'); }
  }

  root.GutDraw = { start, body, markers, hit, meal, along, zoom, wall, bench, bit, big, scissors, chip, rect, oval, path, at, glow, ease, clamp, mix, COL, DARK, X0 };
})(window);
