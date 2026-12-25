// States of Matter Lab pictures. A particle keeps its size and colour in every state.
(function (root) {
  'use strict';
  const S = root.Stage, P = root.StatesParticles, M = root.StatesModel, TAU = Math.PI * 2, GOLD = '#ffd166';
  const COL = { water: '#5ab4f0', copper: '#e08a4f', air: '#b9c8d8', chocolate: '#a8693f', other: '#8fd3a5', co2: '#c9a6f0' };
  let c = null;
  const begin = () => { c = S.ctx; };
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const grad = (x0, y0, x1, y1, ...cols) => { const g = c.createLinearGradient(x0, y0, x1, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
  const glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
  const title = t => S.text(t, 500, 30, 26, GOLD, 'center', 800);
  const bench = y => { c.fillStyle = grad(0, y, 0, 640, '#26394b', '#16232f'); c.fillRect(0, y, 1000, 640 - y); S.line([[0, y], [1000, y]], 'rgba(255,255,255,.18)', 2); };

  function chip(t, x, y, o) {
    o = o || {}; const size = o.size || 17; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 20;
    x = Math.max(w / 2 + 4, Math.min(996 - w / 2, x)); if (o.to) { S.line([[x, y], o.to], 'rgba(255,255,255,.8)', 2); S.dot(o.to[0], o.to[1], 4, '#fff'); }
    S.box(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85, o.col || 'rgba(8,16,30,.9)'); S.text(t, x, y + 1, size, o.ink || '#fff', 'center', 700);
  }
  function arrow(x0, y0, x1, y1, col, w) {
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return; w = w || 6; const h = Math.min(L, w * 2.6);
    S.line([[x0, y0], [x1 - Math.cos(a) * h * 0.8, y1 - Math.sin(a) * h * 0.8]], col, w);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(a - 0.5) * h, y1 - Math.sin(a - 0.5) * h); c.lineTo(x1 - Math.cos(a + 0.5) * h, y1 - Math.sin(a + 0.5) * h); c.closePath(); c.fillStyle = col; c.fill();
  }

  // ---- particles ----
  const sprites = {};
  function sprite(col, r) {
    const key = col + r; if (sprites[key]) return sprites[key];
    const s = document.createElement('canvas'), R = r * 3; s.width = s.height = R * 2; const g = s.getContext('2d'), f = g.createRadialGradient(R * 0.7, R * 0.62, R * 0.08, R, R, R);
    f.addColorStop(0, '#fff'); f.addColorStop(0.32, col); f.addColorStop(1, 'rgba(0,0,0,.72)'); g.beginPath(); g.arc(R, R, R - 1, 0, TAU); g.fillStyle = col; g.fill(); g.globalAlpha = 0.7; g.fillStyle = f; g.fill();
    return (sprites[key] = s);
  }
  const ball = (x, y, r, col) => c.drawImage(sprite(col, r), x - r, y - r, 2 * r, 2 * r);
  // Attraction: a short line joins particles that are close enough to hold each other. Draw it on top of the balls.
  function pulls(b, k) {
    const max = 2 * b.r * 1.42, ps = b.p; c.lineCap = 'round';
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const d = Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y); if (d > max) continue;
      c.globalAlpha = clamp((max - d) / (max * 0.18)) * 0.85; const ax = ps[i].x, ay = ps[i].y, dx = ps[j].x - ax, dy = ps[j].y - ay; S.line([[ax + dx * 0.24, ay + dy * 0.24], [ax + dx * 0.76, ay + dy * 0.76]], '#ffe39a', (k || 1) * 3.4);
    }
    c.globalAlpha = 1; c.lineCap = 'butt';
  }
  const balls = (b, col) => b.p.forEach(q => ball(q.x, q.y, b.r, col));

  // A round close-up of one state, kept moving in its own small box.
  const views = {};
  function zoom(id, x, y, R, state, T, col, o) {
    o = o || {}; const key = id + state + R + (o.r || 11); let b = views[key];
    if (!b) b = views[key] = P.fill({ x0: -R - 6, x1: R + 6, y0: -R - 6, y1: R + 6, r: o.r || 11, speed: M.speed(T), seed: id.length * 7 + R }, state, o.n);
    b.speed = M.speed(T); if (b.at !== S.clock) { b.step(Math.min(0.05, Math.max(0, S.clock - (b.at || S.clock)))); b.at = S.clock; }
    if (o.to) { S.line([[x, y], o.to], 'rgba(255,255,255,.55)', 2); S.dot(o.to[0], o.to[1], 4, '#fff'); }
    c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = '#0a1522'; c.fill(); c.clip(); c.translate(x, y); balls(b, col); if (o.pulls) pulls(b, o.pulls); c.restore();
    c.beginPath(); c.arc(x, y, R, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.stroke();
    if (o.label && S.on('labels')) chip(o.label, x, y + R + 20, { size: 17 });
    return b;
  }

  // ---- lab gear ----
  function glass(x, y, w, h, o) { // open at the top; x, y is the top left inside corner
    o = o || {}; c.beginPath(); c.moveTo(x - 9, y - 4); c.quadraticCurveTo(x, y - 2, x, y + 10); c.lineTo(x, y + h - 14); c.quadraticCurveTo(x, y + h, x + 14, y + h); c.lineTo(x + w - 14, y + h); c.quadraticCurveTo(x + w, y + h, x + w, y + h - 14); c.lineTo(x + w, y + 10); c.quadraticCurveTo(x + w, y - 2, x + w + 9, y - 4);
    c.strokeStyle = 'rgba(214,234,247,.75)'; c.lineWidth = 4; c.stroke(); S.box(x + 9, y + 18, 6, h - 40, 3, 'rgba(255,255,255,.16)');
    if (o.marks) for (let i = 1; i < 5; i++) S.line([[x + w - 26, y + h - i * h / 5.4], [x + w - 4, y + h - i * h / 5.4]], 'rgba(255,255,255,.4)', 2);
  }
  const liquid = (x, y, w, h, col) => { if (h < 1) return; c.beginPath(); c.roundRect(x + 2, y, w - 4, h - 2, [0, 0, 12, 12]); c.fillStyle = col || grad(0, y, 0, y + h, 'rgba(96,180,240,.62)', 'rgba(40,110,190,.72)'); c.fill(); S.line([[x + 2, y], [x + w - 2, y]], 'rgba(225,244,255,.8)', 2.5); };
  function hotplate(x, y, w, on, cold) {
    if (on) glow(x + w / 2, y, w * 0.62, cold ? 'rgba(90,170,255,.30)' : 'rgba(255,110,40,.42)');
    S.box(x, y, w, 14, 4, on ? (cold ? '#79b8f2' : '#ff7a3c') : '#59636e'); S.box(x - 12, y + 14, w + 24, 46, 8, grad(0, y + 14, 0, y + 60, '#aab6c1', '#6d7a86')); S.dot(x + 26, y + 37, 11, '#2b3640'); S.box(x + w - 46, y + 31, 34, 12, 4, on ? (cold ? '#79b8f2' : '#ff7a3c') : '#2b3640');
  }
  function thermometer(x, y0, y1, T, lo, hi) {
    const k = clamp((T - lo) / (hi - lo)); S.box(x - 9, y0 - 8, 18, y1 - y0 + 12, 9, 'rgba(236,245,252,.92)'); S.dot(x, y1 + 8, 15, 'rgba(236,245,252,.92)'); S.dot(x, y1 + 8, 11, '#e5484d'); S.box(x - 4, y1 - k * (y1 - y0 - 6), 8, k * (y1 - y0 - 6) + 8, 4, '#e5484d');
    for (let i = 0; i <= 6; i++) S.line([[x + 2, y1 - i * (y1 - y0 - 6) / 6], [x + 9, y1 - i * (y1 - y0 - 6) / 6]], '#5a6b7a', 1.5);
  }
  function ice(x, y, s, a, k) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, s * (0.14 + 0.3 * (1 - (k === undefined ? 1 : k)))); c.fillStyle = 'rgba(222,242,255,.72)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.5; c.stroke(); S.line([[-s * 0.28, s * 0.1], [s * 0.06, -s * 0.26]], 'rgba(255,255,255,.7)', 3); c.restore(); }
  // Bubbles rising from the bottom of a liquid. rate: 0 to 1.
  function bubbles(x, y, w, h, rate, clock) { const n = Math.round(26 * rate); for (let i = 0; i < n; i++) { const t = (clock * (0.55 + 0.5 * rnd(i)) + rnd(i + 50)) % 1, r = 3 + 9 * t * (0.6 + 0.6 * rnd(i + 9)), px = x + 16 + rnd(i + 100 + Math.floor(clock * (0.55 + 0.5 * rnd(i)) + rnd(i + 50)) * 7) * (w - 32) + Math.sin(clock * 5 + i) * 3; c.beginPath(); c.arc(px, y + h - 10 - t * (h - 14), r, 0, TAU); c.fillStyle = 'rgba(235,248,255,.28)'; c.fill(); c.strokeStyle = 'rgba(240,250,255,.85)'; c.lineWidth = 1.8; c.stroke(); } }
  const puff = (x, y, r, a, rgb) => glow(x, y, r, `rgba(${rgb || '255,255,255'},${Math.max(0, a).toFixed(3)})`); // a soft-edged puff
  // The white cloud: tiny drops of water, with a clear gap of invisible steam below it.
  function cloud(x, y, w, k, clock) { for (let i = 0; i < 16; i++) { const t = (clock * 0.22 + i / 16) % 1; puff(x + Math.sin(i * 2.4 + clock * 0.6) * w * (0.2 + 0.4 * t), y - t * 120, 26 + 44 * t, k * Math.sin(t * Math.PI) * 0.45); } }
  // A balance. mass is the text on its screen.
  function balance(x, y, w, text) { S.box(x, y, w, 10, 4, '#d5dee6'); S.box(x + w / 2 - 22, y + 9, 44, 10, 2, '#8b99a5'); S.box(x - 8, y + 18, w + 16, 46, 8, grad(0, y + 18, 0, y + 64, '#b8c4ce', '#7f8d99')); S.box(x + w / 2 - 62, y + 26, 124, 30, 5, '#14242c'); S.text(text, x + w / 2, y + 42, 21, '#8cf0b4', 'center', 800); }

  // The three-test container. s: { w (inside width), lid (y of the plunger), off (0 to 1, lid lifted) }
  function chamber(x, y1, s, top) {
    const wall = 'rgba(214,234,247,.85)'; S.line([[x, top - 50], [x, y1], [x + s.w, y1], [x + s.w, top - 50]], wall, 5);
    const ly = s.lid - s.off * 150, a = 1 - 0.75 * s.off; c.globalAlpha = a; S.box(x + 3, ly - 16, s.w - 6, 16, 4, '#dfe7ee'); S.box(x + 3, ly - 6, s.w - 6, 6, 2, '#39424c'); if (s.rod) S.box(x + s.w / 2 - 6, ly - 76, 12, 62, 3, '#aebac5'); c.globalAlpha = 1;
  }

  // A graph. o: { x, y, w, h, x1 (largest x), y0, y1, yStep, xStep, xLabel, yLabel, xf }
  function graph(o, lines) {
    const X = v => o.x + v / o.x1 * o.w, Y = v => o.y + o.h - (v - o.y0) / (o.y1 - o.y0) * o.h; S.box(o.x - 66, o.y - 36, o.w + 86, o.h + 92, 12, 'rgba(8,18,30,.72)');
    for (let v = o.y0; v <= o.y1 + 1e-6; v += o.yStep) { S.line([[o.x, Y(v)], [o.x + o.w, Y(v)]], v === 0 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.13)', v === 0 ? 1.8 : 1); if (!o.every || Math.round((v - o.y0) / o.yStep) % o.every === o.from) S.text(String(v).replace('-', '−'), o.x - 9, Y(v), 15, '#cfe0ec', 'right', 600); }
    if (o.xStep) for (let v = 0; v <= o.x1 + 1e-6; v += o.xStep) S.text(String(v), X(v), o.y + o.h + 16, 15, '#cfe0ec', 'center', 600);
    S.line([[o.x, o.y], [o.x, o.y + o.h], [o.x + o.w, o.y + o.h]], '#dbe8f1', 2.5); S.text(o.yLabel || 'Temperature (°C)', o.x - 56, o.y - 20, 16, '#dbe8f1', 'left', 700); S.text(o.xLabel, o.x + o.w / 2, o.y + o.h + 38, 16, '#dbe8f1', 'center', 700);
    (lines || []).forEach(l => { if (l.pts.length > 1) { c.lineJoin = 'round'; S.line(l.pts.map(p => [X(p[0]), Y(p[1])]), l.col, l.w || 4, l.dash); c.lineJoin = 'miter'; } if (l.end && l.pts.length) { const p = l.pts[l.pts.length - 1]; S.dot(X(p[0]), Y(p[1]), 7, '#fff'); } });
    return { X, Y };
  }

  root.StatesDraw = { begin, COL, GOLD, clamp, ease, rnd, grad, glow, title, bench, chip, arrow, ball, balls, pulls, zoom, glass, liquid, hotplate, thermometer, ice, bubbles, puff, cloud, balance, chamber, graph };
})(window);
