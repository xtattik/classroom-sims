// Heat Transfer Lab pictures. Everything draws on the 1000 x 640 stage.
(function (root) {
  'use strict';
  const S = root.Stage, K = root.Kit, M = root.HeatModel, { TAU, clamp, ease, rnd, grad, glow, put, path, oval, tube, chip, arrow } = K;
  const WAY = { conduction: '#ff9a5a', convection: '#6cc3ff', radiation: '#ffd84d' }, SKIN = ['#e0ac84', '#c98d63'];
  const deg = v => `${String(Math.round(v)).replace('-', '−')} °C`, deg1 = v => `${v.toFixed(1).replace('-', '−')} °C`;

  // ---- the heat camera: one colour scale, cool to hot ----
  const SCALE = [[0, 28, 32, 92], [0.2, 74, 40, 140], [0.42, 176, 42, 120], [0.62, 232, 86, 48], [0.82, 252, 176, 44], [1, 255, 246, 178]];
  function heatRGB(k) { k = clamp(k); let i = 0; while (i < SCALE.length - 2 && k > SCALE[i + 1][0]) i++; const a = SCALE[i], b = SCALE[i + 1], f = (k - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(n => Math.round(a[n] + (b[n] - a[n]) * f)); }
  const heat = (T, lo, hi) => `rgb(${heatRGB((T - lo) / (hi - lo)).join()})`;
  function scale(x, y, h, lo, hi) { for (let i = 0; i < 40; i++) S.box(x, y + h - (i + 1) * h / 40, 16, h / 40 + 0.6, 0, `rgb(${heatRGB(i / 39).join()})`); S.text(deg(hi), x + 8, y - 13, 15, '#fff'); S.text(deg(lo), x + 8, y + h + 14, 15, '#fff'); }

  // ---- lab gear ----
  function thermometer(x, y0, y1, T, lo, hi, o) { // o.was: an earlier reading to mark. o.col: the liquid
    o = o || {}; const k = clamp((T - lo) / (hi - lo)), Y = v => y1 - v * (y1 - y0 - 6), col = o.col || '#e5484d';
    S.box(x - 10, y0 - 8, 20, y1 - y0 + 12, 10, 'rgba(236,245,252,.94)'); S.dot(x, y1 + 9, 16, 'rgba(236,245,252,.94)'); S.dot(x, y1 + 9, 12, col); S.box(x - 4, Y(k), 8, y1 - Y(k) + 8, 4, col);
    for (let i = 0; i <= 5; i++) S.line([[x + 3, Y(i / 5)], [x + 9, Y(i / 5)]], '#5a6b7a', 1.5);
    if (o.was !== undefined) { const y = Y(clamp((o.was - lo) / (hi - lo))); S.line([[x - 20, y], [x + 20, y]], '#fff', 3); }
  }
  // A small sensor: a bead on a wire.
  function bead(x, y, col, wire) { if (wire) S.line(wire, '#8fa3b3', 4); S.dot(x, y, 13, '#0b1420'); S.dot(x, y, 10, col); S.dot(x - 3, y - 3, 3, 'rgba(255,255,255,.7)'); }
  function heater(x, y, k, clock) { // k: 0 cold to 1 glowing
    if (k > 0) { glow(x, y, 150, `rgba(255,110,40,${0.34 * k})`); glow(x, y, 70, `rgba(255,190,90,${0.4 * k})`); }
    S.box(x - 9, y + 34, 18, 142, 3, grad(x - 9, 0, x + 9, 0, '#5b6774', '#aeb9c4', '#4d5864')); S.box(x - 60, y + 168, 120, 14, 5, '#5b6774');
    const col = k > 0 ? `rgb(${Math.round(90 + 165 * k)},${Math.round(80 + 50 * k + 12 * Math.sin(clock * 3) * k)},${Math.round(80 - 20 * k)})` : '#5d5350';
    S.dot(x, y, 38, k > 0 ? '#7a2c14' : '#3b3533'); S.ctx.lineCap = 'round'; for (let i = -2; i <= 2; i++) { const w = Math.sqrt(36 * 36 - (i * 14) ** 2) - 5; S.line([[x - w, y + i * 14 + 3], [x + w, y + i * 14 - 3]], col, 8); } S.ctx.lineCap = 'butt';
  }
  function fan(x, y, on, clock) { S.box(x - 5, y, 10, 90, 3, '#77868f'); S.box(x - 28, y + 86, 56, 10, 4, '#77868f'); S.dot(x, y, 40, 'rgba(20,34,46,.9)'); for (let i = 0; i < 4; i++) put(x, y, i * TAU / 4 + (on ? clock * 13 : 0), () => oval(18, 0, 17, 8, '#a9d3e6')); S.ctx.beginPath(); S.ctx.arc(x, y, 42, 0, TAU); S.ctx.strokeStyle = '#cfdde6'; S.ctx.lineWidth = 4; S.ctx.stroke(); S.dot(x, y, 7, '#e8f1f6'); }
  const shinyFill = (x0, x1) => grad(x0, 0, x1, 0, '#8d9aa6', '#f6fafd', '#a9b6c1', '#ffffff', '#8996a2');
  function wave(x0, y0, x1, y1, clock, col, w) { // a wavy ray with an arrow head, moving along
    const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), pts = []; if (L < 24) return;
    put(x0, y0, a, () => { for (let s = 0; s <= L - 14; s += 3) pts.push([s, Math.sin(s * 0.28 - clock * 9) * 6]); S.line(pts, col, w || 3.5); path([[L, 0], [L - 16, -8], [L - 16, 8]], col); });
  }
  // Warm air: soft puffs that rise from (x, y0) to y1. bend: a fan pushes them sideways.
  function plume(x, y0, y1, clock, bend, k) {
    for (let i = 0; i < 16; i++) { const t = (clock * 0.32 + i / 16) % 1, y = y0 + (y1 - y0) * t, b = bend ? Math.max(0, t - 0.25) ** 1.4 * 560 : 0; glow(x + Math.sin(i * 2.4 + clock * 1.3) * 16 + b, y + (bend ? b * 0.12 : 0), 24 + 26 * t, `rgba(255,150,90,${(k * 0.34 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.08))).toFixed(3)})`); }
  }
  function hand(x, y, s, flip) { put(x, y, 0, () => { const c = S.ctx; c.scale((flip ? -1 : 1) * (s || 1), s || 1); tube([[70, -150], [30, -62]], '#3d6fb5', 60); tube([[36, -74], [10, -26]], SKIN[0], 42); oval(-6, -16, 48, 17, SKIN[0]); tube([[-20, -12], [-72, -8]], SKIN[0], 17); tube([[8, -8], [-52, -4]], SKIN[1], 7); }); }

  // ---- particles ----
  const ball = (x, y, r, col) => { S.dot(x, y, r, col || '#8fb7d6'); S.dot(x - r * 0.3, y - r * 0.32, r * 0.34, 'rgba(255,255,255,.65)'); };
  // Each particle jiggles around its own place. T(x) gives the temperature where it sits.
  function lattice(x0, y0, cols, rows, gap, r, clock, amp, mark, col) {
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const n = j * cols + i, a = amp(i / Math.max(1, cols - 1)), hx = x0 + i * gap, hy = y0 + j * gap, x = hx + a * (Math.sin(clock * 17 + n * 2.7) + Math.sin(clock * 23 + n * 5.1)) / 2, y = hy + a * (Math.sin(clock * 19 + n * 3.9) + Math.sin(clock * 14 + n * 1.3)) / 2;
      ball(x, y, r, n === mark ? '#ffd166' : col); if (n === mark) { S.ctx.beginPath(); S.ctx.arc(hx, hy, r + 9, 0, TAU); S.ctx.strokeStyle = '#ffd166'; S.ctx.lineWidth = 3; S.ctx.setLineDash([5, 5]); S.ctx.stroke(); S.ctx.setLineDash([]); }
    }
  }
  function round(x, y, R, fn, label, to) { if (to) { S.line([[x, y], to], 'rgba(255,255,255,.5)', 2); S.dot(to[0], to[1], 4, '#fff'); } const c = S.ctx; c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = '#0a1522'; c.fill(); c.clip(); fn(); c.restore(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.78)'; c.lineWidth = 4; c.stroke(); if (label && S.on('labels')) chip(label, x, y + R + 17, { size: 15 }); }
  // The three ways, up close.
  const up = {
    conduction(x, y, R, clock) { lattice(x - R + 12, y - R + 12, Math.ceil(R / 11), Math.ceil(R / 11), 22, 10, clock, f => 7 * (1 - f) + 1); },
    convection(x, y, R, clock) { const n = 13, H = 2 * R + 30; for (let i = 0; i < n; i++) { const yy = ((i * 0.618 * H - clock * 60) % H + H) % H; ball(x + (rnd(i) - 0.5) * 1.6 * R + 4 * Math.sin(clock * 9 + i * 2), y - R - 15 + yy, 10); } },
    radiation(x, y, R, clock) { for (let i = -1; i <= 1; i++) wave(x - R, y + i * R * 0.45, x + R - 6, y + i * R * 0.45, clock, WAY.radiation); },
  };

  // ---- fluid picture ----
  const pics = {};
  // t: a tank from fluid.js. o: { cam, lo, hi, dye: [r, g, b], base: [r, g, b, alpha] }
  function fluid(id, t, x, y, w, h, o) {
    let p = pics[id]; if (!p || p.cv.width !== t.W) { const cv = document.createElement('canvas'); cv.width = t.W; cv.height = t.H; p = pics[id] = { cv, g: cv.getContext('2d') }; p.im = p.g.createImageData(t.W, t.H); }
    const d = p.im.data, b = o.base || [70, 150, 215, 110], q = o.dye || [150, 60, 190];
    for (let j = 0; j < t.H; j++) for (let i = 0; i < t.W; i++) {
      const k = (i + 1) + (t.W + 2) * (j + 1), n = 4 * (j * t.W + i), D = clamp(t.dye[k]); let r = b[0], g = b[1], u = b[2], a = b[3];
      if (o.cam) { [r, g, u] = heatRGB((t.T[k] - o.lo) / (o.hi - o.lo)); a = 235; }
      d[n] = r + (q[0] - r) * D; d[n + 1] = g + (q[1] - g) * D; d[n + 2] = u + (q[2] - u) * D; d[n + 3] = a + (245 - a) * D;
    }
    p.g.putImageData(p.im, 0, 0); S.ctx.imageSmoothingEnabled = true; S.ctx.imageSmoothingQuality = 'high'; S.ctx.drawImage(p.cv, x, y, w, h);
  }

  // ---- graph ---- o: { x, y, w, h, x1, y0, y1, xStep, yStep, xLabel, yLabel }; lines: [{ pts: [[x, y]], col, dash, name }]
  function graph(o, lines) {
    const X = v => o.x + v / o.x1 * o.w, Y = v => o.y + o.h - (v - o.y0) / (o.y1 - o.y0) * o.h; S.box(o.x - 62, o.y - 46, o.w + 84, o.h + 106, 12, 'rgba(8,18,30,.78)');
    for (let v = o.y0; v <= o.y1 + 1e-6; v += o.yStep) { S.line([[o.x, Y(v)], [o.x + o.w, Y(v)]], 'rgba(255,255,255,.13)', 1); S.text(String(v).replace('-', '−'), o.x - 9, Y(v), 15, '#cfe0ec', 'right'); }
    for (let v = 0; v <= o.x1 + 1e-6; v += o.xStep) S.text(String(v), X(v), o.y + o.h + 16, 15, '#cfe0ec');
    S.line([[o.x, o.y], [o.x, o.y + o.h], [o.x + o.w, o.y + o.h]], '#dbe8f1', 2.5); S.text(o.yLabel || 'Temperature (°C)', o.x - 52, o.y - 28, 16, '#dbe8f1', 'left', 700); S.text(o.xLabel, o.x + o.w / 2, o.y + o.h + 40, 16, '#dbe8f1', 'center', 700);
    if (o.goal !== undefined) { S.line([[o.x, Y(o.goal)], [o.x + o.w, Y(o.goal)]], '#8ff0b8', 2.5, [8, 6]); S.text(o.goalText || 'goal', o.x + 8, Y(o.goal) + 13, 15, '#8ff0b8', 'left', 700); }
    lines.forEach(l => { if (l.pts.length > 1) { S.ctx.lineJoin = 'round'; S.line(l.pts.map(p => [X(p[0]), Y(p[1])]), l.col, 4.5, l.dash); S.ctx.lineJoin = 'miter'; } const p = l.pts[l.pts.length - 1]; if (p) { S.dot(X(p[0]), Y(p[1]), 7, l.col); S.dot(X(p[0]), Y(p[1]), 3, '#fff'); } });
    return { X, Y };
  }

  // ---- cans, cups and containers ----
  function can(x, y, w, h, kind) { // x, y: middle of the base
    const fill = { shiny: shinyFill(x - w / 2, x + w / 2), black: grad(x - w / 2, 0, x + w / 2, 0, '#0c0e11', '#33383e', '#15181b'), white: grad(x - w / 2, 0, x + w / 2, 0, '#c9cdd0', '#ffffff', '#c3c7ca') }[kind];
    oval(x, y + 3, w / 2 + 10, 11, 'rgba(0,0,0,.35)'); S.box(x - w / 2, y - h, w, h, 9, fill); oval(x, y - h + 3, w / 2, 10, kind === 'black' ? '#3d434a' : '#dfe6eb'); if (kind === 'black') { S.ctx.strokeStyle = 'rgba(255,255,255,.35)'; S.ctx.lineWidth = 2; S.ctx.beginPath(); S.ctx.roundRect(x - w / 2, y - h, w, h, 9); S.ctx.stroke(); }
  }
  function steam(x, y, clock, k) { for (let i = 0; i < 9; i++) { const t = (clock * 0.25 + i / 9) % 1; glow(x + Math.sin(i * 2.4 + clock) * 18, y - t * 90, 14 + 22 * t, `rgba(255,255,255,${(k * 0.28 * Math.sin(Math.PI * t)).toFixed(3)})`); } }
  const speck = (x, y, w, h, n, fn) => { for (let i = 0; i < n; i++) fn(x + rnd(i * 3 + 1) * w, y + rnd(i * 3 + 2) * h, i); };
  // A container cut in half. d: the design. o: { job, melted, T, L (leaks to draw as arrows), clock }
  function container(x, y, d, o) { // x: middle, y: base
    const w = 170, h = 270, wall = 11, gap = d.gap === 'none' ? 0 : 34, L = x - w / 2, R = x + w / 2, top_ = y - h, wc = d.wall === 'steel' ? '#b4c0ca' : '#4f86b8';
    const outer = [L - gap - wall, top_, w + 2 * (gap + wall), h + gap + wall];
    S.ctx.beginPath(); S.ctx.ellipse(outer[0] + 4, y - 130, 38, 66, 0, Math.PI * 0.5, Math.PI * 1.5); S.ctx.strokeStyle = '#3b4650'; S.ctx.lineWidth = 17; S.ctx.lineCap = 'round'; S.ctx.stroke(); S.ctx.lineCap = 'butt'; // the handle
    S.box(...outer, 16, wc); if (gap) { S.box(L - gap, top_ + 8, w + 2 * gap, h + gap - 8, 12, d.gap === 'vacuum' ? '#05080d' : '#1a2b3a'); }
    if (d.gap === 'wool' || d.gap === 'foam') { const c = S.ctx; c.save(); c.beginPath(); c.roundRect(L - gap, top_ + 8, w + 2 * gap, h + gap - 8, 12); c.clip(); c.fillStyle = d.gap === 'wool' ? '#b98f6a' : '#e9e3f5'; c.fill(); speck(L - gap, top_, w + 2 * gap, h + gap, 260, (px, py, i) => { if (d.gap === 'wool') { c.beginPath(); c.arc(px, py, 7 + 5 * rnd(i), i, i + 3.6); c.strokeStyle = i % 2 ? '#d9b48f' : '#8f6846'; c.lineWidth = 2.5; c.stroke(); } else { S.dot(px, py, 3 + 4 * rnd(i), '#fff'); S.dot(px + 1, py + 1, 2 + 3 * rnd(i), '#cfc6e4'); } }); c.restore(); }
    if (gap) S.box(L - wall, top_ + 4, w + 2 * wall, h + wall - 4, 10, wc);
    if (d.foil) { const f = gap ? wall : 0; S.ctx.strokeStyle = shinyFill(L - 40, R + 40); S.ctx.lineWidth = 6; S.ctx.beginPath(); if (gap) S.ctx.roundRect(L - f - 3, top_ + 4, w + 2 * f + 6, h + f, 11); else S.ctx.roundRect(outer[0] - 3, outer[1], outer[2] + 6, outer[3] + 3, 17); S.ctx.stroke(); }
    S.box(L, top_, w, h, 8, '#13202c');
    if (o.job === 'soup') { S.box(L + 3, top_ + 40, w - 6, h - 43, 7, grad(0, top_, 0, y, '#f0913c', '#c9571c')); [[-50, 90], [30, 120], [-10, 190], [55, 215], [-60, 170]].forEach(([a, b], i) => oval(x + a, top_ + b, 13, 9, i % 2 ? '#8fbf4d' : '#ffd27a')); }
    else { const m = o.melted || 0, H = (h - 60) * (1 - 0.75 * m); if (m > 0.01) S.box(L + 3, y - 3 - 90 * m, w - 6, 90 * m, 7, '#e86aa0'); [-52, 0, 52].forEach((a, i) => { S.box(x + a - 5, y - H - 40, 10, 50, 4, '#dcb888'); S.box(x + a - 20, y - H - 6, 40, H, [18, 18, 5, 5], ['#ff7fae', '#ffb347', '#7fd3f0'][i]); S.box(x + a - 12, y - H + 10, 7, Math.max(4, H - 40), 3, 'rgba(255,255,255,.4)'); }); }
    if (d.lid === 'plastic') S.box(outer[0] - 6, top_ - 12, outer[2] + 12, 14, 5, '#7fb6dc'); if (d.lid === 'foam') { S.box(outer[0] - 6, top_ - 40, outer[2] + 12, 42, 8, '#ece6f7'); speck(outer[0], top_ - 36, outer[2], 32, 50, (px, py) => S.dot(px, py, 3, '#cfc6e4')); }
    if (d.lid === 'none' && o.job === 'soup') steam(x, top_ + 20, o.clock, 1);
    if (o.L) { // heat goes from hot to cool: out of the soup, into the icy poles
      const out = o.job === 'soup' ? 1 : -1, side = [['conduction', 0.32], ['convection', 0.55], ['radiation', 0.78]], x0 = outer[0] + outer[2] - 10, x1 = x0 + 88;
      side.forEach(([k, f]) => { const v = o.L[k]; if (v < 0.004) return; const yy = top_ + h * f, wd = 3 + 26 * Math.sqrt(v), a = out > 0 ? [x0, x1] : [x1, x0]; if (k === 'radiation') wave(a[0], yy, a[1], yy, o.clock, WAY[k], Math.min(9, wd)); else arrow(a[0], yy, a[1], yy, WAY[k], wd); if (S.on('labels')) S.text(k, x1 + 8, yy, 16, WAY[k], 'left', 800); });
    }
  }
  function cup(x, y, kind, T, clock, tw) { // tw: top width
    const h = 130, b = tw * 0.72, P = [[x - tw / 2, y - h], [x + tw / 2, y - h], [x + b / 2, y], [x - b / 2, y]]; oval(x, y + 3, b / 2 + 16, 9, 'rgba(0,0,0,.35)');
    if (kind === 'wool') { path([[x - tw / 2 - 15, y - h + 12], [x + tw / 2 + 15, y - h + 12], [x + b / 2 + 15, y], [x - b / 2 - 15, y]], '#b98f6a'); for (let i = 0; i < 34; i++) { const f = Math.floor(i / 2) / 17, s = i % 2 ? 1 : -1, W = (tw + (b - tw) * f) / 2 + 9; S.ctx.beginPath(); S.ctx.arc(x + s * W, y - h + 18 + f * (h - 20), 7, i, i + 4); S.ctx.strokeStyle = '#dcb994'; S.ctx.lineWidth = 2.5; S.ctx.stroke(); } }
    path(P, kind === 'foil' ? shinyFill(x - tw / 2, x + tw / 2) : grad(x - tw / 2, 0, x + tw / 2, 0, '#d9d2c5', '#fbf7ee', '#cfc8ba')); if (kind === 'wool') { path([[x - tw / 2 - 4, y - h + 18], [x + tw / 2 + 4, y - h + 18], [x + b / 2 + 4, y], [x - b / 2 - 4, y]], '#b98f6a'); speck(x - b / 2, y - h + 24, b, h - 32, 46, (px, py, i) => { S.ctx.beginPath(); S.ctx.arc(px, py, 6, i, i + 4); S.ctx.strokeStyle = i % 2 ? '#dcb994' : '#8f6846'; S.ctx.lineWidth = 2.2; S.ctx.stroke(); }); }
    S.box(x - tw / 2 - 6, y - h - 11, tw + 12, 14, 5, '#58483c');
  }
  function snowman(x, y, k, coat) { // k: size left, 1 to 0
    const s = 0.35 + 0.65 * k; oval(x, y, 70 + 60 * (1 - k), 9, 'rgba(150,205,240,.75)'); put(x, y, 0, () => { S.ctx.scale(s, s); S.dot(0, -62, 62, '#f3f8fc'); S.dot(0, -150, 44, '#f8fbfe'); S.dot(0, -214, 31, '#ffffff'); if (coat) { path([[-34, -186], [34, -186], [66, -30], [-66, -30]], '#b3323f'); S.line([[0, -184], [0, -32]], '#7d1f2a', 4); [-150, -110, -70].forEach(b => S.dot(10, b, 5, '#ffe08a')); tube([[-34, -170], [-72, -104]], '#b3323f', 24); tube([[34, -170], [72, -104]], '#b3323f', 24); } else { [-160, -130].forEach(b => S.dot(0, b, 4, '#333')); S.line([[-40, -156], [-88, -186]], '#6d4a2c', 6); S.line([[40, -156], [88, -186]], '#6d4a2c', 6); } S.dot(-10, -220, 4, '#222'); S.dot(10, -220, 4, '#222'); path([[0, -214], [30, -207], [0, -204]], '#f08a2c'); S.box(-26, -262, 52, 22, 3, '#2b3036'); S.box(-38, -243, 76, 8, 3, '#2b3036'); });
  }
  function ice(x, y, s, k) { if (k < 0.99) oval(x, y, s * (0.6 + 0.8 * (1 - k)), 7 + 5 * (1 - k), 'rgba(130,200,245,.7)'); const z = s * Math.sqrt(Math.max(0.02, k)); S.box(x - z / 2, y - z * 0.9, z, z * 0.9, z * 0.16, 'rgba(222,242,255,.85)'); S.ctx.strokeStyle = '#fff'; S.ctx.lineWidth = 2.5; S.ctx.beginPath(); S.ctx.roundRect(x - z / 2, y - z * 0.9, z, z * 0.9, z * 0.16); S.ctx.stroke(); }

  root.HeatDraw = { WAY, deg, deg1, heat, heatRGB, scale, thermometer, bead, heater, fan, shinyFill, wave, plume, hand, ball, lattice, round, up, fluid, graph, can, cup, container, steam, snowman, ice, M };
})(window);
