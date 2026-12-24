// Microbe Lab pictures: microbes in a round close-up, food in a place, a school seen from above, and groups of people.
(function (root) {
  'use strict';
  const S = root.Stage, M = root.MicrobeModel, TAU = Math.PI * 2;
  let c = null;
  const clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); }, mix = (a, b, p) => a + (b - a) * p;
  const rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };
  const GOLD = '#ffd166', GERM = '#8dff6a', COL = { bacteria: '#7fd1ff', virus: '#ff7f9d', mould: '#9fd89a', yeast: '#f2d9a0' };
  const start = () => { c = S.ctx; };
  const fill = f => { c.fillStyle = f; c.fill(); };
  const oval = (x, y, rx, ry, f, rot) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot || 0, 0, TAU); fill(f); };
  const rect = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); fill(f); };
  const ring = (x, y, r, col, w) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.strokeStyle = col; c.lineWidth = w || 3; c.stroke(); };
  const path = (d, f, stroke, w) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 3; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } };
  const at = (x, y, s, rot, fn) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); fn(); c.restore(); };
  const alpha = (a, fn) => { const o = c.globalAlpha; c.globalAlpha = o * clamp(a); fn(); c.globalAlpha = o; };
  const glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.beginPath(); c.arc(x, y, r, 0, TAU); fill(g); };
  function chip(t, x, y, col, size, ink) { size = size || 18; c.font = `700 ${size}px system-ui, sans-serif`; const w = c.measureText(t).width + 22; rect(x - w / 2, y - size * 0.85, w, size * 1.7, size * 0.85, col || 'rgba(8,18,30,.88)'); S.text(t, x, y + 1, size, ink || '#fff', 'center', 700); }

  // ---- microbes, drawn around (0, 0). dead = grey and still -----------------------------------------------------------
  function bacterium(x, y, r, a, t, dead) {
    at(x, y, r / 20, a, () => {
      const col = dead ? '#6d7a86' : COL.bacteria, wave = dead ? 0 : t * 7;
      c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(-20 - i * 2.4, Math.sin(i * 0.9 + wave) * 4.5); c.strokeStyle = col; c.lineWidth = 2.4; c.stroke();
      rect(-22, -11, 44, 22, 11, dead ? '#54606b' : '#2f7fb3'); rect(-19, -8, 38, 16, 8, col); path('M-9 1 Q-4 -5 0 1 T9 0', null, dead ? '#54606b' : '#1c5a86', 2.6);
    });
  }
  function virus(x, y, r, t, dead, i) {
    at(x, y, r / 20, dead ? 0.4 : Math.sin(t + (i || 0)) * 0.3, () => {
      const col = dead ? '#6d7a86' : COL.virus; for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; S.line([[Math.cos(a) * 14, Math.sin(a) * 14], [Math.cos(a) * 21, Math.sin(a) * 21]], col, 3); S.dot(Math.cos(a) * 22, Math.sin(a) * 22, 3.2, col); }
      S.dot(0, 0, 15, dead ? '#54606b' : '#c23b62'); path('M-7 -3 Q-3 -9 0 -2 T7 1 Q3 8 -4 6', null, dead ? '#7d8a96' : '#ffd9e2', 2.6);
    });
  }
  function yeast(x, y, r, a) { at(x, y, r / 20, a, () => { oval(0, 0, 21, 17, '#b98d45'); oval(0, 0, 18, 14, COL.yeast); oval(17, -11, 9, 8, '#b98d45'); oval(17, -11, 7, 6, COL.yeast); S.dot(-4, 2, 5, '#9a6f2c'); }); }
  // Mould threads. size: how far they have grown, 0 to 1
  function threads(size, R, t) {
    for (let k = 0; k < 11; k++) {
      const a0 = k / 11 * TAU + rnd(k); let x = 0, y = 0, a = a0; const n = Math.floor(26 * size), pts = [[0, 0]];
      for (let i = 0; i < n; i++) { a = a0 + Math.sin(i * 0.5 + k) * 0.5; x += Math.cos(a) * R / 24; y += Math.sin(a) * R / 24; pts.push([x, y]); if (i % 5 === 3) { const b = a + (i % 2 ? 0.9 : -0.9), l = Math.min(n - i, 5) * R / 34; S.line([[x, y], [x + Math.cos(b) * l, y + Math.sin(b) * l]], '#c9e8c4', 2.5); } }
      S.line(pts, '#c9e8c4', 4); if (n > 9 && k % 2 === 0) { const [u, v] = pts[Math.floor(n * 0.7)]; S.line([[u, v], [u, v - 30]], '#c9e8c4', 3); S.dot(u, v - 34, 9, '#4d8f57'); for (let j = 0; j < 4; j++) S.dot(u + Math.sin(t + j * 2) * 18, v - 50 - ((t * 14 + j * 13) % 46), 2.6, '#7fbf85'); }
    }
  }
  function lens(x, y, r, bg, fn, from) {
    if (from) { c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(x - r * 0.5, y - r * 0.86); c.lineTo(x - r * 0.5, y + r * 0.86); c.closePath(); fill('rgba(255,240,200,.09)'); }
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = bg; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.translate(x, y); fn(); c.restore(); ring(x, y, r, '#e9e0f7', 6);
  }
  // Scatter n things in a circle of radius R. Spots never move when n changes, so growth is easy to see.
  const SPOTS = []; // each new spot is the one of 24 tries that is furthest from the others
  for (let i = 0, r = 0; i < 210; i++) { let best = null, far = -1; for (let k = 0; k < 24; k++) { const a = rnd(r++) * TAU, q = 0.93 * Math.sqrt(rnd(r++)), x = Math.cos(a) * q, y = Math.sin(a) * q, near = SPOTS.reduce((m, s) => Math.min(m, Math.hypot(s[0] - x, s[1] - y)), 9); if (near > far) { far = near; best = [x, y]; } } SPOTS.push(best); }
  const spot = (i, R) => [SPOTS[i % 210][0] * R, SPOTS[i % 210][1] * R];
  function crowd(kind, n, R, t, o) {
    o = o || {}; const size = o.size || 15;
    for (let i = 0; i < Math.min(210, Math.ceil(n)); i++) { const [x, y] = spot(i, R), s = i < Math.floor(n) ? 1 : n % 1, w = o.dead ? 0 : 3; if (kind === 'bacteria') bacterium(x + w * Math.sin(t * 1.4 + i), y + w * Math.cos(t * 1.2 + i * 2), size * s, rnd(i) * TAU, t + i, o.dead); else if (kind === 'virus') virus(x + w * Math.sin(t * 0.8 + i), y + w * Math.cos(t + i), size * s, t, o.dead, i); else yeast(x, y, size * s, rnd(i) * TAU); }
  }

  // ---- food in a place (left), close-up (right) ----------------------------------------------------------------------------
  const FX = 215, FY = 360;
  function place(k, t) {
    c.save(); c.beginPath(); c.roundRect(22, 70, 386, 480, 16); c.clip();
    const bg = (a, b) => { const g = c.createLinearGradient(0, 70, 0, 550); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(22, 70, 386, 480); };
    if (k === 'fridge' || k === 'freezer') { bg(k === 'fridge' ? '#cfe6f2' : '#a9cfe8', k === 'fridge' ? '#8fb6cc' : '#6f9fc4'); [180, 440].forEach(y => rect(22, y, 386, 9, 0, 'rgba(255,255,255,.75)')); glow(215, 90, 190, 'rgba(255,255,255,.7)'); if (k === 'fridge') { rect(60, 96, 44, 84, 6, '#fff'); rect(60, 116, 44, 24, 0, '#4f86b5'); rect(300, 120, 72, 60, 8, '#e6b35a'); } else { for (let i = 0; i < 13; i++) path(`M${30 + i * 30} 188 l9 0 l-5 ${18 + 26 * rnd(i)} Z`, '#eef9ff'); for (let i = 0; i < 26; i++) S.dot(30 + 370 * rnd(i), 80 + 460 * rnd(i + 50), 3, 'rgba(255,255,255,.8)'); } }
    if (k === 'bench') { bg('#efe3cc', '#dcc9a6'); rect(60, 100, 150, 130, 6, '#fff'); rect(68, 108, 134, 114, 3, '#9fd3ee'); rect(131, 108, 8, 114, 0, '#fff'); rect(22, 440, 386, 110, 0, '#8a6a48'); rect(22, 440, 386, 14, 0, '#a98660'); }
    if (k === 'bag') { bg('#ffcf7a', '#e39a4a'); S.dot(352, 124, 34, '#fff3b8'); glow(352, 124, 100, 'rgba(255,243,184,.8)'); path('M150 170 Q215 100 280 170', null, '#234a70', 16); rect(72, 160, 286, 372, 52, '#2f6496'); rect(92, 236, 246, 274, 34, '#1c3f61'); path('M100 214 L330 214', null, '#9fc4e6', 6); for (let i = 0; i < 3; i++) path(`M${130 + i * 80} ${150 + 6 * Math.sin(t * 2 + i)} q12 -14 0 -28 t0 -28`, null, 'rgba(255,90,60,.55)', 5); }
    if (k === 'oven') { bg('#2a2a30', '#17171b'); rect(48, 120, 334, 390, 12, '#3b2018'); glow(215, 480, 230, `rgba(255,110,40,${0.6 + 0.1 * Math.sin(t * 2)})`); [140, 490].forEach(y => path(`M70 ${y} L360 ${y}`, null, '#ff8a3c', 8)); for (let i = 0; i < 9; i++) path(`M${62 + i * 38} 440 l0 14`, null, '#aaa', 4); path('M52 440 L378 440', null, '#aaa', 4); }
    if (k === 'cell') { bg('#5a2a34', '#3d1a22'); path('M22 70 L190 70 Q200 200 262 330 Q300 410 236 420 Q240 470 200 480 L22 550 Z', '#e0a884'); oval(222, 402, 22, 9, '#6a2f2a', -0.2); S.dot(112, 178, 15, '#fff'); S.dot(118, 180, 8, '#2b1d18'); for (let i = 0; i < 4; i++) { const p = (t * 0.25 + i / 4) % 1; alpha(1 - p, () => virus(mix(370, 226, p), 480 - 78 * p + 12 * Math.sin(i * 3), 9, t, false, i)); } }
    c.restore();
  }
  const YT = { freezer: 440, fridge: 440, bench: 440, bag: 470, oven: 440, cell: 0 };
  function food(kind, k, damp, v, t) {
    const y = YT[k] - 6, x = FX; if (k === 'cell') return;
    if (kind === 'bacteria') { oval(x, y, 112, 16, '#f4f6f8'); oval(x, y - 5, 92, 11, '#dde4ea'); at(x, y - 48, 1, -0.25, () => { rect(42, -9, 74, 18, 9, '#f3ead6'); S.dot(116, -9, 12, '#f3ead6'); S.dot(116, 9, 12, '#f3ead6'); oval(-6, 0, 68, 44, k === 'oven' ? '#a35a22' : '#c98442'); oval(-16, -12, 40, 18, 'rgba(255,255,255,.18)'); }); }
    if (kind === 'mould') { path(`M${x - 86} ${y} L${x - 86} ${y - 112} Q${x - 110} ${y - 172} ${x - 40} ${y - 172} L${x + 40} ${y - 172} Q${x + 110} ${y - 172} ${x + 86} ${y - 112} L${x + 86} ${y} Z`, '#f0d9ac', '#b0793a', 9); c.save(); c.beginPath(); c.rect(x - 82, y - 166, 164, 162); c.clip(); const n = 14, r = Math.sqrt(v / 100) * 46; if (v > 0.1) for (let i = 0; i < n; i++) { const px = x + (rnd(i) - 0.5) * 156, py = y - 84 + (rnd(i + 30) - 0.5) * 150; oval(px, py, r * (0.7 + 0.6 * rnd(i + 9)), r * 0.9, i % 3 ? '#5d9a63' : '#7a8f86'); oval(px, py, r * 0.4, r * 0.36, '#dfeede'); } c.restore(); }
    if (kind === 'virus') { rect(x - 90, y - 150, 180, 150, 12, '#7a5433'); rect(x - 62, y - 130, 34, 108, 14, '#aab4be'); rect(x - 56, y - 92, 126, 24, 12, '#dfe5ea'); rect(x - 56, y - 90, 126, 8, 4, '#fff'); }
    if (kind === 'yeast') { const h = 58 * v; c.save(); c.beginPath(); c.rect(x - 100, y - 220, 200, 176); c.clip(); oval(x, y - 48, 84, h, '#f3e3bd'); oval(x - 20, y - 48 - h * 0.5, 34, h * 0.24, 'rgba(255,255,255,.5)'); c.restore(); path(`M${x - 98} ${y - 54} L${x + 98} ${y - 54} Q${x + 84} ${y} ${x + 40} ${y} L${x - 40} ${y} Q${x - 84} ${y} ${x - 98} ${y - 54} Z`, '#5b86a8'); }
    if (damp) for (let i = 0; i < 9; i++) { const px = x + (rnd(i + 3) - 0.5) * 150, py = y - 22 - 100 * rnd(i + 14); path(`M${px} ${py - 9} q8 11 0 15 q-8 -4 0 -15`, '#58b7e8', '#fff', 1.5); }
  }
  function growView(o) { // { kind, place, damp, hours: total, h: so far, t, labels }
    start(); const v = M.grow(o.kind, o.place, o.damp, o.h), X = 700, Y = 300, R = 214, t = o.t; place(o.place, t); food(o.kind, o.place, o.damp, v, t);
    const dead = o.kind !== 'mould' && M.PLACES[o.place].T >= 60 && o.h > 0;
    lens(X, Y, R, o.place === 'cell' ? '#5b2430' : { bacteria: '#33261f', mould: '#3a3122', yeast: '#4a3c22', virus: '#27313b' }[o.kind], () => {
      if (o.kind === 'bacteria') crowd('bacteria', dead ? 8 : 8 * Math.pow(v / 100, 0.18), R, t, { dead, size: v > 1e8 ? 13 : 17 });
      if (o.kind === 'mould') { if (v > 0.1) threads(clamp(0.1 + Math.sqrt(v / 60)), R, t); else for (let i = 0; i < 6; i++) { const [x, y] = spot(i, R * 0.8); S.dot(x, y, 9, dead ? '#6d7a86' : '#4d8f57'); ring(x, y, 9, '#a8d8ad', 2); } }
      if (o.kind === 'yeast') { crowd('yeast', 9 + 26 * (v - 1), R, t, { size: 17 }); for (let i = 0; i < Math.floor(16 * (v - 1)); i++) { const [x, y] = spot(i + 90, R); ring(x, y, 17 + 13 * rnd(i) + 2 * Math.sin(t * 2 + i), 'rgba(255,255,255,.75)', 3); } }
      if (o.kind === 'virus' && o.place !== 'cell') { const n = 8 * v / 100; for (let i = 0; i < 8; i++) { const [x, y] = spot(i * 3, R * 0.85); virus(x, y, 22, t, i >= n - 0.25, i); } }
      if (o.kind === 'virus' && o.place === 'cell') {
        const p = clamp(o.h / 10), burst = ease((o.h - 10) / 3), beat = o.h > 48, r = 150;
        if (beat) { oval(-30, 10, 90, 78, '#e8eef6'); [[-60, 0], [-20, 26], [6, -12]].forEach(([x, y]) => S.dot(x, y, 24, '#7a6bc4')); virus(140, -80, 16, t, true); virus(110, 100, 16, t, true); }
        else { alpha(1 - 0.75 * burst, () => { oval(0, 0, r, r * 0.88, '#e8a49a'); ring(0, 0, r * 0.94, '#fbd3cb', 4); oval(26, 14, 46, 40, '#a65b7a'); }); if (o.h === 0) for (let i = 0; i < 3; i++) virus(-150 + 18 * i, -120 + 60 * i, 20, t, false, i); const n = Math.floor(26 * p); for (let i = 0; i < n; i++) { const [x, y] = spot(i, 120), k = 1 + burst * 0.85; virus(x * k, y * k, 13, t, false, i); } }
      }
    }, o.place === 'cell' ? [226, 402] : [FX + 30, YT[o.place] - 60]);
    if (o.labels) {
      const N = { bacteria: 'Bacteria, about 4000 times bigger', mould: 'Mould threads', yeast: o.h ? 'Yeast and gas bubbles' : 'Yeast cells', virus: o.place === 'cell' ? (o.h === 0 ? 'A nose cell' : o.h < 10 ? 'The cell is building copies' : o.h > 48 ? 'The immune system has won' : 'The cell bursts') : 'Viruses, about 80 000 times bigger' }[o.kind];
      chip(dead ? (o.kind === 'virus' ? 'Broken by the heat' : 'Killed by the heat') : N, X, 486, null, 18); chip(M.PLACES[o.place].name + (o.place === 'cell' ? '' : `, ${M.PLACES[o.place].T} °C`), FX, 100, null, 18);
    }
    S.text(M.report(o.kind, o.place, o.damp, o.h), X, 556, 32, '#fff', 'center', 800);
    const lab = o.h === 0 ? 'At the start' : o.hours <= 6 ? `After ${o.h.toFixed(1)} hours` : o.hours <= 24 ? `After ${Math.round(o.h)} hours` : `After ${(o.h / 24).toFixed(1)} days`; S.text(lab, X, 594, 21, '#c9bfe0', 'center', 650);
    rect(X - 200, 616, 400, 9, 5, 'rgba(255,255,255,.15)'); rect(X - 200, 616, 400 * clamp(o.h / o.hours), 9, 5, GOLD);
  }

  // ---- people -----------------------------------------------------------------------------------------------------------------
  const SKIN = ['#f0c6a0', '#c98e62', '#8d5a3a', '#e3b088', '#6f432b'], HAIR = ['#2b1d18', '#5a3a22', '#1c1a22', '#a8743a', '#33241c'], SHIRT = '#6f8fd8';
  function person(x, y, u, s) { // s: { i, sick, hands, mask, new }
    const k = s.i || 0, skin = SKIN[k * 7 % 5];
    at(x, y, u, 0, () => {
      rect(-9, 6, 18, 20, 7, s.sick ? '#d9534f' : SHIRT); S.dot(-11, 18, 4, skin); S.dot(11, 18, 4, skin); S.dot(0, -2, 10.5, skin); c.beginPath(); c.arc(0, -4, 10.5, Math.PI * 1.02, Math.PI * 1.98); c.closePath(); fill(HAIR[k * 3 % 5]);
      if (s.sick) { S.line([[-6, -1], [-2, -1]], '#2b1d18', 1.8); S.line([[2, -1], [6, -1]], '#2b1d18', 1.8); } else { S.dot(-4, -1, 1.5, '#2b1d18'); S.dot(4, -1, 1.5, '#2b1d18'); }
      if (s.mask) rect(-7, 1, 14, 8, 3, '#e9f6ff'); else { c.beginPath(); if (s.sick) c.arc(0, 7, 3, Math.PI * 1.1, Math.PI * 1.9); else c.arc(0, 2.5, 3.4, 0.2, Math.PI - 0.2); c.strokeStyle = '#7a3b30'; c.lineWidth = 1.5; c.stroke(); }
      if (s.hands) [-11, 11].forEach(q => { glow(q, 18, 11, 'rgba(141,255,106,.9)'); S.dot(q, 18, 4.5, GERM); });
      if (s.new) ring(0, 8, 22, GOLD, 3);
    });
  }

  // ---- the school -----------------------------------------------------------------------------------------------------------------
  const ROOMS = { class: [16, 52, 388, 270, 'Classroom', '#2b3f57'], taps: [412, 52, 188, 270, 'Taps', '#2c4a55'], lunch: [608, 52, 376, 270, 'Lunch', '#3a4252'], change: [16, 330, 388, 190, 'Change room', '#2f4653'], oval: [412, 330, 572, 190, 'Oval and creek', '#2f5a3c'] };
  function pos(where, i, seat, d) {
    const s = seat[i];
    if (where === 'class') { const tb = Math.floor(s / 4), k = s % 4; return [92 + (tb % 3) * 118 + (k % 2 ? 28 : -28), 138 + Math.floor(tb / 3) * 116 + (k > 1 ? 24 : -26)]; }
    if (where === 'taps') { const tap = (s + Math.floor(s / 4) * d + d) % 4; let row = 0; for (let j = 0; j < s; j++) if ((j + Math.floor(j / 4) * d + d) % 4 === tap) row++; return [444 + tap * 41, 140 + row * 29]; }
    if (where === 'lunch') { const tb = Math.floor(s / 6), k = s % 6; return [706 + (tb % 2) * 180 + ((k % 3) - 1) * 42, 138 + Math.floor(tb / 2) * 116 + (k > 2 ? 28 : -26)]; }
    if (where === 'change') return [50 + (s % 8) * 45, 386 + Math.floor(s / 8) * 46];
    return [450 + (s % 12) * 44 + 12 * rnd(s), 378 + Math.floor(s / 12) * 50 + 16 * rnd(s + 40)];
  }
  function mozzie(x, y, t, i) { at(x, y, 1, 0, () => { const f = Math.sin(t * 40 + i) * 3; oval(-3, -5 + f * 0.4, 6, 2.4, 'rgba(255,255,255,.75)', -0.5); oval(4, -5 - f * 0.4, 6, 2.4, 'rgba(255,255,255,.75)', 0.5); oval(0, 0, 6, 2.2, '#1a1410'); S.line([[-5, 0], [-11, 4]], '#1a1410', 1.4); S.dot(2, 0, 2.6, GERM); }); }
  // run: from the model. at: which step, with a fraction (2.4 = part of the way through step 2)
  function school(run, atStep, o) {
    start(); o = o || {}; const F = run.frames, n = Math.max(0, Math.min(F.length - 1, Math.floor(atStep))), q = clamp(atStep - n), f = F[n], was = F[Math.max(0, n - 1)], go = n ? ease(q / 0.45) : 1, there = q > 0.45 || !n, on = k => run.on.includes(k), t = o.t || 0, germs = o.germs !== false;
    Object.entries(ROOMS).forEach(([k, [x, y, w, h, name, col]]) => { rect(x, y, w, h, 12, col); if (k === f.where) { c.beginPath(); c.roundRect(x, y, w, h, 12); c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke(); } if (o.labels !== false) S.text(name, x + 12, y + 18, 17, k === f.where ? GOLD : '#b9c9d8', 'left', 750); });
    for (let i = 0; i < 6; i++) rect(92 + (i % 3) * 118 - 40, 138 + Math.floor(i / 3) * 116 - 8, 80, 26, 6, '#a98660'); for (let i = 0; i < 4; i++) rect(706 + (i % 2) * 180 - 68, 138 + Math.floor(i / 2) * 116 - 8, 136, 30, 6, '#8fa3b5');
    if (on('mask')) [[60, 'class'], [660, 'lunch']].forEach(([x]) => { for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; alpha(Math.sin(p * Math.PI), () => path(`M${x + 190 + p * 90} ${70 + i * 5} q14 -9 28 0 t28 0`, null, '#bfe9ff', 3)); } });
    for (let i = 0; i < 4; i++) { const x = 444 + i * 41; if (germs && f.taps[i]) glow(x, 100, 26, 'rgba(141,255,106,.95)'); rect(x - 13, 98, 26, 14, 5, '#eef4f8'); path(`M${x} 98 L${x} 86 L${x + 9} 86`, null, germs && f.taps[i] ? GERM : '#c3ced8', 5); }
    if (on('soap')) [640, 960].forEach(x => { rect(x - 11, 176, 22, 28, 5, '#ff9ecb'); rect(x - 4, 166, 8, 12, 2, '#fff'); });
    alpha(0.8, () => { for (let i = 0; i < 9; i++) oval(54 + i * 38, 424 + 60 * rnd(i), 26, 9, 'rgba(120,200,235,.4)'); }); if (germs && f.floor > 0.02) alpha(0.25 + 0.6 * f.floor, () => { for (let i = 0; i < 9; i++) glow(58 + i * 38, 424 + 48 * rnd(i + 5), 40, 'rgba(141,255,106,.75)'); });
    path('M412 500 Q520 480 640 498 T860 494 T984 500 L984 508 Q984 520 972 520 L424 520 Q412 520 412 508 Z', '#3b7ea8'); [[470, 478], [936, 474]].forEach(([x, y]) => { oval(x, y, 15, 10, '#a37b52'); oval(x + 14, y - 12, 6, 8, '#a37b52'); path(`M${x + 12} ${y - 18} l-2 -9 M${x + 17} ${y - 18} l3 -9 M${x - 13} ${y + 3} q-12 6 -18 2`, null, '#a37b52', 4); });
    const list = [...Array(M.N).keys()].map(i => { const a = was.away[i], b = f.away[i], A = pos(was.where, i, run.seat, was.day), B = pos(f.where, i, run.seat, f.day), k = f.away.slice(0, i).filter(Boolean).length, home = [124 + (k % 10) * 28, 556 + Math.floor(k / 10) * 40]; const from = a ? home : A, to = b ? home : B; return { i, x: mix(from[0], to[0], go), y: mix(from[1], to[1], go), b, hit: f.hit.includes(i) }; }).sort((a, b) => a.y - b.y);
    if (run.dis === 'flu' && germs && there) list.forEach(p => { if (f.sheds[p.i] && !p.b && f.where !== 'oval') { const r = on('mask') ? 17 : 48; alpha(0.65 + 0.2 * Math.sin(t * 3 + p.i), () => glow(p.x, p.y + 4, r, 'rgba(141,255,106,.8)')); for (let j = 0; j < (on('mask') ? 1 : 5); j++) { const e = (t * 0.6 + j / 5) % 1; S.dot(p.x + Math.cos(j * 2.4) * r * e, p.y + 4 + Math.sin(j * 2.4) * r * e, 2.6, GERM); } } });
    list.forEach(p => person(p.x, p.y, p.b ? 0.8 : 0.95, { i: p.i, sick: f.got[p.i] && !(p.hit && !there), hands: germs && f.hands[p.i] && there, mask: on('mask') && !p.b, new: p.hit && there }));
    if (on('thongs') && f.where === 'change') list.forEach(p => { if (!p.b) { rect(p.x - 9, p.y + 24, 7, 4, 2, '#ffd166'); rect(p.x + 2, p.y + 24, 7, 4, 2, '#ffd166'); } });
    if (germs && run.dis === 'ross') for (let i = 0; i < (on('repel') ? 2 : 8); i++) mozzie(450 + ((i * 71 + 30 * Math.sin(t * 0.9 + i * 2)) % 500), 418 + 50 * Math.sin(t * 0.7 + i * 1.7), t, i);
    rect(16, 528, 968, 102, 12, 'rgba(255,255,255,.06)'); S.text('At home', 28, 546, 17, '#b9c9d8', 'left', 700); if (!f.away.some(Boolean)) S.text('nobody', 28, 570, 16, '#8496a8', 'left', 600);
    const total = there ? f.total : was.total; S.text(`Day ${f.day + 1} of ${M.DAYS}`, 500, 556, 23, '#fff', 'center', 800); S.text(M.STEPS[f.step][1], 500, 584, 18, '#c9bfe0', 'center', 650); S.text(`Caught it: ${total} of ${M.N}`, 500, 612, 21, '#ff9a94', 'center', 800);
    if (o.graph) { const X = 672, Y = 616, W = 290, H = 72; S.line([[X, Y - H], [X, Y], [X + W, Y]], '#9fb4c6', 2); S.text('24', X - 8, Y - H + 4, 15, '#b9c9d8', 'right'); S.text('0', X - 8, Y - 2, 15, '#b9c9d8', 'right'); const line = (r, last, col, w, dash) => { const P = [[X, Y - H / M.N]]; for (let i = 0; i < last; i++) P.push([X + W * (i + 1) / M.DAYS, Y - H * r.perDay[i] / M.N]); if (P.length > 1) S.line(P, col, w, dash); }; if (o.old) line(o.old, M.DAYS, '#8b98a5', 3, [6, 6]); line(run, atStep >= F.length - 1 ? M.DAYS : f.day, '#ff9a94', 4); if (o.old) S.text('no protection', X + W - 4, Y - H + 2, 15, '#b9c9d8', 'right'); }
  }

  // ---- detective -------------------------------------------------------------------------------------------------------------------
  function groups(cs, ppl, key, old, p) {
    start(); const spotOf = (k, who) => { if (!k) { const i = who.i; return [165 + (i % 10) * 75, 250 + Math.floor(i / 10) * 120]; } const side = ppl.filter(q => q.yes[k] === who.yes[k]).sort((a, b) => b.sick - a.sick), n = side.indexOf(who); return [(who.yes[k] ? 80 : 570) + (n % 5) * 82, 190 + Math.floor(n / 5) * 78]; };
    if (key) { [[36, 'Yes', '#2c4a7a'], [526, 'No', '#3c3f55']].forEach(([x, l, col]) => { rect(x, 104, 438, 400, 16, col); S.text(l, x + 219, 132, 26, '#fff', 'center', 800); }); S.text(cs.clues.find(x => x[0] === key)[1], 500, 76, 24, GOLD, 'center', 800); } else S.text(`${cs.sick} of 20 people are sick`, 500, 100, 28, GOLD, 'center', 800);
    ppl.forEach(who => { const a = spotOf(old, who), b = spotOf(key, who), e = ease(p); person(mix(a[0], b[0], e), mix(a[1], b[1], e), 1.7, { i: who.i, sick: who.sick }); });
    if (key && p >= 1) { const s = M.share(cs, key); [[36, s.a, s.yes], [526, s.sickNo, s.no]].forEach(([x, a, n]) => { if (!n) { S.text('Nobody said no', x + 219, 300, 24, '#fff', 'center', 700); return; } S.text(`${a} of ${n} are sick`, x + 219, 536, 27, '#fff', 'center', 800); rect(x + 20, 562, 398, 24, 8, 'rgba(255,255,255,.13)'); rect(x + 20, 562, 398 * a / n, 24, 8, '#e0605a'); S.text(`${Math.round(100 * a / n)}%`, x + 219, 610, 24, '#ffb3ad', 'center', 800); }); } else if (!key) { S.text('Red shirt: sick', 380, 540, 22, '#ff9a94', 'center', 700); S.text('Blue shirt: well', 620, 540, 22, '#a9bff2', 'center', 700); }
  }
  function london(seen, t) {
    start(); rect(30, 60, 940, 400, 16, '#3a3630'); path('M30 270 L970 270 M330 60 L330 460 M680 60 L680 460', null, '#5d564b', 34); S.text('Broad Street', 230, 271, 18, '#d8cfbd', 'center', 700);
    const X = { work: 180, beer: 505, factory: 825 }; M.LONDON.forEach(([k, name, dead, n, why]) => { const x = X[k], y = k === 'factory' ? 370 : 160, on = seen.includes(k); rect(x - 78, y - 44, 156, 96, 5, on ? '#a8744f' : '#6b5545'); path(`M${x - 88} ${y - 42} L${x} ${y - 82} L${x + 88} ${y - 42} Z`, on ? '#7a4a30' : '#4d3d33'); for (let i = 0; i < 4; i++) rect(x - 62 + i * 34, y - 24, 20, 24, 2, on ? '#ffe3a3' : '#4a4038'); S.text(name, x, y + 26, 20, '#fff', 'center', 800); if (!on) return; const px = x, yy = 508; rect(px - 140, 482, 280, 146, 12, 'rgba(255,255,255,.08)'); S.text(`${dead} of ${n} died`, px, yy, 24, '#ffb3ad', 'center', 800); rect(px - 120, 528, 240, 18, 6, 'rgba(255,255,255,.13)'); rect(px - 120, 528, 240 * dead / n, 18, 6, '#e0605a'); S.text(`${dead ? (100 * dead / n).toFixed(0) : 0}%`, px, 564, 20, '#fff', 'center', 750); why.forEach((w, i) => S.text(w, px, 590 + i * 22, 16, '#d8cfbd', 'center', 600)); });
    at(600, 338, 1.3, 0, () => { rect(-8, -42, 16, 74, 4, '#8d9aa5'); path('M8 -34 L30 -52 M-8 -14 L-26 -14 L-26 -6', null, '#c3ced8', 6); oval(0, 34, 30, 8, '#4a4a4a'); S.dot(-26, 2 + ((t * 30) % 26), 3, '#9be8f5'); }); S.text('The pump', 600, 408, 20, GOLD, 'center', 800);
  }

  // ---- pictures for predict and test -------------------------------------------------------------------------------------------------
  function hands(p) {
    start(); [['Not washed', M.WASH.none, 180, 0], ['Rinsed in water', M.WASH.water, 500, 0.2], ['Washed with soap', M.WASH.soap, 820, 0.55]].forEach(([t, n, x, at0]) => {
      const e = at0 ? clamp((p - at0) / 0.3) : 1, now = Math.round(mix(M.WASH.none, n, ease(e))); alpha(at0 ? clamp((p - at0 + 0.12) / 0.12) : 1, () => { S.text(t, x, 100, 25, '#fff', 'center', 800);
        for (let i = 0; i < 100; i++) { const hx = x - 126 + (i % 10) * 28, hy = 150 + Math.floor(i / 10) * 34, g = (i * 37) % 100 < now; rect(hx - 8, hy - 4, 16, 16, 5, g ? '#d7f7c4' : '#c98e62'); for (let k = 0; k < 4; k++) rect(hx - 8 + k * 4.2, hy - 12, 3.4, 11, 1.7, g ? '#d7f7c4' : '#c98e62'); if (g) S.dot(hx, hy + 3, 5, '#3fae2a'); }
        S.text(`${now} of 100`, x, 520, 32, '#b9f59f', 'center', 800); S.text('still have gut bacteria', x, 554, 19, '#c9bfe0'); }); });
  }
  function bars(rows, p, title) { start(); S.text(title, 500, 96, 24, '#fff', 'center', 750); rows.forEach(([name, v, hide], i) => { const y = 150 + i * 108, e = ease(clamp((p - i * 0.16) / 0.4)); S.text(name, 330, y + 30, 23, '#fff', 'right', 700); rect(350, y, 560, 60, 10, 'rgba(255,255,255,.08)'); if (hide && p === 0) { S.text('?', 380, y + 31, 34, GOLD, 'center', 800); return; } rect(350, y, 560 * v / 24 * e, 60, 10, '#e0605a'); if (e > 0.9) S.text(v < 10 ? v.toFixed(1) : Math.round(v), 366 + 560 * v / 24, y + 31, 26, '#fff', 'left', 800); }); }

  // ---- medicine --------------------------------------------------------------------------------------------------------------------------
  function medicine(kind, med, works, t, note) {
    start(); const p = med ? ease(t / 3) : 0, R = 214;
    lens(500, 320, R, '#3a2230', () => { const dead = works && p > 0.6; if (kind === 'fungus') { alpha(works ? 1 - 0.85 * p : 1, () => threads(0.95, R, t)); } else crowd(kind === 'virus' ? 'virus' : 'bacteria', works ? 22 * (1 - 0.8 * p) + 0.01 : 22 + 24 * p, R, t, { dead, size: 19 }); if (med === 'pill' || med === 'cream') for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.2, d = mix(R + 30, 60 + 90 * rnd(i), p); at(Math.cos(a) * d, Math.sin(a) * d, 1, a, () => { rect(-15, -7, 30, 14, 7, med === 'pill' ? '#ff8a5c' : '#7fd8c4'); rect(-15, -7, 15, 14, 7, '#fff'); }); } if (med === 'rest') for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 0.3, d = mix(R + 50, 110, p); oval(Math.cos(a) * d, Math.sin(a) * d, 34, 31, '#e8eef6'); S.dot(Math.cos(a) * d, Math.sin(a) * d, 14, '#7a6bc4'); } });
    if (note) chip(note, 500, 572, null, 20);
  }
  root.MicrobeDraw = { start, clamp, ease, mix, rnd, GOLD, COL, GERM, bacterium, virus, yeast, threads, lens, crowd, spot, growView, person, school, groups, london, hands, bars, medicine, chip, rect, oval, ring, path, at, alpha, glow };
})(window);
