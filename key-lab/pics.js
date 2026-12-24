// Dichotomous Key Lab: pictures of everything that can be sorted. Each is drawn around (0, 0) in a space 200 by 200.
(function (root) {
  'use strict';
  const M = root.KeyModel, TAU = Math.PI * 2;
  const fill = (c, f, s, w) => { c.fillStyle = f; c.fill(); if (s) { c.strokeStyle = s; c.lineWidth = w || 3; c.stroke(); } };
  const oval = (c, x, y, a, b, r) => { c.beginPath(); c.ellipse(x, y, a, b, r || 0, 0, TAU); };
  const path = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); };
  const line = (c, pts, col, w) => { path(c, pts); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); };
  const shade = (c, x, y, r, a, b) => { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const both = (c, f) => { [1, -1].forEach(s => { c.save(); c.scale(s, 1); f(s); c.restore(); }); };
  const leg = (c, x1, y1, x2, y2, x3, y3, col, w) => line(c, [[x1, y1], [x2, y2], [x3, y3]], col, w);
  const eye = (c, x, y, r) => { oval(c, x, y, r, r); fill(c, '#fff', '#26313a', 2.5); oval(c, x + r * 0.15, y + r * 0.1, r * 0.48, r * 0.48); fill(c, '#1a2229'); oval(c, x - r * 0.05, y - r * 0.15, r * 0.16, r * 0.16); fill(c, '#fff'); };

  // ---- bugs, seen from above (the snail from the side) ------------------------------------------------------
  const P = {
    worm(c) {
      const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push([-84 + u * 168, 34 * Math.sin(u * 7.2 - 0.6)]); }
      line(c, pts, '#8f4a45', 25); line(c, pts, '#d98a80', 20);
      pts.forEach((p, i) => { if (i % 3 === 0 && i > 1 && i < 59) { const q = pts[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2; line(c, [[p[0] - 9 * Math.cos(a), p[1] - 9 * Math.sin(a)], [p[0] + 9 * Math.cos(a), p[1] + 9 * Math.sin(a)]], 'rgba(130,60,55,.45)', 1.8); } });
      line(c, pts.slice(39, 46), '#eab0a2', 23);
    },
    snail(c) {
      c.beginPath(); c.moveTo(-92, 60); c.quadraticCurveTo(-50, 38, 10, 40); c.quadraticCurveTo(50, 36, 58, 4); c.quadraticCurveTo(66, -22, 84, -8); c.quadraticCurveTo(100, 8, 82, 34); c.quadraticCurveTo(72, 62, 40, 62); c.closePath(); fill(c, '#d9c29a', '#8a7248');
      line(c, [[74, -10], [70, -48]], '#8a7248', 6); line(c, [[84, -6], [94, -42]], '#8a7248', 6); oval(c, 70, -50, 6, 6); fill(c, '#2b2b2b'); oval(c, 95, -44, 6, 6); fill(c, '#2b2b2b');
      oval(c, -14, -2, 56, 52); fill(c, shade(c, -14, -2, 58, '#e0a05e', '#8c4f22'), '#5e3414', 4);
      c.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU * 2.6, r = 48 * (1 - i / 128); c.lineTo(-14 + r * Math.cos(a + 0.6), 0 + r * 0.93 * Math.sin(a + 0.6)); } c.strokeStyle = '#5e3414'; c.lineWidth = 4.5; c.stroke();
    },
    ant(c) {
      const k = '#3a2320'; both(c, () => { leg(c, 8, -16, 40, -34, 60, -66, k, 5); leg(c, 8, -8, 46, -2, 74, 14, k, 5); leg(c, 6, 0, 38, 24, 58, 66, k, 5); line(c, [[8, -62], [24, -78], [40, -94]], k, 4); });
      oval(c, 0, 52, 27, 38); fill(c, shade(c, 0, 52, 40, '#8a5347', '#3b1d19'), '#25110f'); oval(c, 0, 9, 7, 7); fill(c, k); oval(c, 0, -14, 14, 21); fill(c, shade(c, 0, -14, 22, '#8a5347', '#3b1d19'), '#25110f');
      oval(c, 0, -52, 21, 19); fill(c, shade(c, 0, -52, 22, '#8a5347', '#3b1d19'), '#25110f'); both(c, () => { oval(c, 13, -54, 4, 6); fill(c, '#0c0808'); });
    },
    ladybird(c) {
      const k = '#1c1c20'; both(c, () => { leg(c, 40, -28, 70, -40, 84, -56, k, 7); leg(c, 50, 8, 78, 10, 92, 22, k, 7); leg(c, 42, 40, 68, 54, 78, 76, k, 7); line(c, [[10, -78], [22, -94]], k, 4); });
      oval(c, 0, -60, 27, 22); fill(c, k); oval(c, 0, -44, 42, 24); fill(c, k); both(c, () => { oval(c, 26, -50, 9, 7); fill(c, '#f5f1e4'); });
      oval(c, 0, 14, 60, 62); fill(c, shade(c, 0, 14, 66, '#ff6a50', '#b81f16'), '#5f0f0b', 4); line(c, [[0, -46], [0, 75]], '#5f0f0b', 4);
      both(c, () => [[24, -18], [36, 18], [20, 46]].forEach(([x, y]) => { oval(c, x, y, 11, 11); fill(c, k); }));
    },
    dragonfly(c) {
      const k = '#22424a'; both(c, () => { [[-0.2, -40, 96, 15], [0.22, -24, 90, 18]].forEach(([a, y, l, w]) => { c.save(); c.translate(4, y); c.rotate(a); oval(c, l / 2, 0, l / 2, w); fill(c, 'rgba(150,205,230,.6)', '#4c7f95', 2.5); line(c, [[4, 0], [l - 6, 0]], 'rgba(60,110,130,.6)', 1.6); for (let i = 1; i < 6; i++) line(c, [[i * l / 6, -w * 0.75], [i * l / 6 + 5, w * 0.75]], 'rgba(60,110,130,.4)', 1.2); oval(c, l - 12, -w * 0.5, 6, 3); fill(c, k); c.restore(); }); });
      both(c, () => { leg(c, 8, -50, 26, -66, 34, -92, k, 5); leg(c, 8, -40, 40, -42, 56, -62, k, 5); leg(c, 8, -28, 34, -4, 50, 22, k, 5); });
      for (let i = 0; i < 8; i++) { c.beginPath(); c.roundRect(-6, -12 + i * 13, 12, 14, 4); fill(c, i % 2 ? '#2f9aa0' : '#1e6f7d', '#174f59', 2); }
      oval(c, 0, -34, 13, 24); fill(c, shade(c, 0, -34, 24, '#58c4bf', '#1e6f7d'), '#174f59'); both(c, () => { oval(c, 9, -66, 11, 12); fill(c, shade(c, 9, -66, 13, '#d5f06a', '#5f8a1f'), '#38520f', 2); });
    },
    spider(c) {
      const k = '#4b3626'; both(c, () => { leg(c, 12, -30, 42, -62, 48, -94, k, 6); leg(c, 14, -24, 58, -42, 84, -66, k, 6); leg(c, 14, -14, 58, 2, 88, 26, k, 6); leg(c, 12, -6, 44, 34, 58, 82, k, 6); });
      oval(c, 0, 34, 34, 42); fill(c, shade(c, 0, 34, 44, '#a37c58', '#523a26'), '#2e1f13'); [14, 32, 50].forEach((y, i) => line(c, [[-14 + i * 3, y - 5], [0, y + 4], [14 - i * 3, y - 5]], 'rgba(255,235,200,.55)', 4));
      oval(c, 0, -22, 23, 23); fill(c, shade(c, 0, -22, 24, '#a37c58', '#523a26'), '#2e1f13'); [[-9, -36, 4], [9, -36, 4], [-3.5, -40, 3], [3.5, -40, 3]].forEach(([x, y, r]) => { oval(c, x, y, r, r); fill(c, '#0c0a08'); });
      both(c, () => line(c, [[8, -42], [12, -54]], k, 5));
    },
    slater(c) {
      const k = '#4a525c'; both(c, () => { for (let i = 0; i < 7; i++) line(c, [[34, -44 + i * 16], [58, -42 + i * 17 + (i - 3) * 3]], k, 5); line(c, [[12, -72], [34, -84], [44, -98]], k, 4); line(c, [[8, 78], [14, 92]], k, 5); });
      oval(c, 0, 2, 47, 80); fill(c, shade(c, 0, 2, 82, '#aab4c0', '#5b6572'), '#363e48'); c.save(); oval(c, 0, 2, 47, 80); c.clip();
      for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-52, -54 + i * 15.5); c.quadraticCurveTo(0, -66 + i * 15.5 + i * 1.5, 52, -54 + i * 15.5); c.strokeStyle = 'rgba(40,48,58,.65)'; c.lineWidth = 3; c.stroke(); } c.restore(); both(c, () => { oval(c, 15, -66, 4, 4); fill(c, '#14181c'); });
    },
    centipede(c) {
      c.save(); c.rotate(-0.55); const k = '#a4541c', y = x => 13 * Math.sin(x / 24);
      for (let i = 0; i < 15; i++) { const x = -78 + i * 11; line(c, [[x, y(x)], [x - 4, y(x) - 20], [x - 11, y(x) - 30]], k, 3.6); line(c, [[x, y(x)], [x - 4, y(x) + 20], [x - 11, y(x) + 30]], k, 3.6); }
      for (let i = 0; i < 15; i++) { const x = -78 + i * 11; oval(c, x, y(x), 8.5, 10); fill(c, i % 2 ? '#d9772e' : '#c4611f', '#7a3a10', 2); }
      line(c, [[90, y(86) - 6], [104, y(86) - 26]], k, 3.6); line(c, [[92, y(86) + 4], [112, y(86) + 14]], k, 3.6); oval(c, 85, y(85), 13, 12); fill(c, '#a43f14', '#5e220a'); oval(c, 89, y(85) - 5, 2.6, 2.6); fill(c, '#111'); oval(c, 89, y(85) + 5, 2.6, 2.6); fill(c, '#111'); c.restore();
    },
  };

  // ---- space critters, built from their features ----------------------------------------------------------------
  const CRIT = {
    zib: { eyes: 1, legs: 2, horns: 1, tail: 0, skin: 'spots', col: ['#8fe0c0', '#2f9c7c'] }, plonk: { eyes: 1, legs: 2, horns: 0, tail: 1, skin: 'stripes', col: ['#ffd98a', '#d2902a'], sq: 1 },
    mervo: { eyes: 1, legs: 4, horns: 0, tail: 0, skin: 'spots', col: ['#c9b6f5', '#7a5ccb'], sq: 1 }, tazzle: { eyes: 1, legs: 4, horns: 1, tail: 1, skin: 'plain', col: ['#ffb3a0', '#d2583f'] },
    quib: { eyes: 3, legs: 0, horns: 1, tail: 0, skin: 'stripes', col: ['#a9d8ff', '#3f86c9'] }, snorf: { eyes: 3, legs: 0, horns: 0, tail: 1, skin: 'plain', col: ['#d8ec9a', '#7f9f2c'], sq: 1 },
    dribbit: { eyes: 2, legs: 2, horns: 0, tail: 0, skin: 'spots', col: ['#ffc4e2', '#cb5b98'] }, wumple: { eyes: 2, legs: 4, horns: 1, tail: 1, skin: 'stripes', col: ['#c8d3dc', '#66798a'], sq: 1 },
    stranger: { ...M.STRANGER, col: ['#ffcf9a', '#c9772a'] },
  };
  Object.keys(CRIT).forEach(id => { P[id] = c => {
    const o = CRIT[id], ink = '#26313a', y0 = -8, w = 54, h = 50, body = () => { c.beginPath(); if (o.sq) c.roundRect(-w, y0 - h, w * 2, h * 2, 26); else c.ellipse(0, y0, w, h + 4, 0, 0, TAU); };
    if (o.tail) { [[ink, 17], [o.col[1], 11]].forEach(([col, lw]) => { c.beginPath(); c.moveTo(46, 20); c.bezierCurveTo(86, 34, 98, 0, 78, -16); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); }); oval(c, 77, -20, 11, 11); fill(c, o.col[0], ink); }
    const xs = o.legs === 2 ? [-24, 24] : o.legs === 4 ? [-40, -15, 15, 40] : []; xs.forEach(x => { c.beginPath(); c.roundRect(x - 7, 26, 14, 52, 6); fill(c, o.col[1], ink); oval(c, x + 3, 80, 13, 8); fill(c, o.col[1], ink); });
    if (!o.legs) { oval(c, 0, 46, 60, 10); fill(c, o.col[1], ink); }
    if (o.horns) both(c, () => { path(c, [[14, y0 - 46], [30, y0 - 84], [40, y0 - 36]]); c.closePath(); fill(c, '#fff3d6', ink); });
    body(); fill(c, shade(c, 0, y0, 66, ...o.col), ink, 4); c.save(); body(); c.clip();
    if (o.skin === 'stripes') for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-60, y0 + 10 + i * 14); c.quadraticCurveTo(0, y0 + 20 + i * 14, 60, y0 + 10 + i * 14); c.strokeStyle = 'rgba(30,40,55,.6)'; c.lineWidth = 5; c.stroke(); }
    if (o.skin === 'spots') [[-36, 12, 8], [-14, 34, 7], [12, 30, 9], [37, 14, 8], [-42, -26, 6], [42, -22, 6], [-34, 36, 5], [34, 36, 5]].forEach(([x, y, r]) => { oval(c, x, y + y0 + 4, r, r); fill(c, 'rgba(30,40,55,.6)'); });
    c.restore(); body(); c.strokeStyle = ink; c.lineWidth = 4; c.stroke();
    if (o.eyes === 1) eye(c, 0, y0 - 16, 21); if (o.eyes === 2) both(c, () => eye(c, 20, y0 - 16, 15)); if (o.eyes === 3) [[-28, -10], [0, -24], [28, -10]].forEach(([x, y]) => eye(c, x, y0 + y, 13));
    c.beginPath(); c.arc(0, y0 + 6, 13, 0.3, Math.PI - 0.3); c.strokeStyle = ink; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
  }; });

  // ---- leaves -------------------------------------------------------------------------------------------------------
  const GR = ['#8fc763', '#3c7d34'], EDGE = '#24531f', VEIN = 'rgba(225,245,200,.75)';
  const blade = (c, l, w) => { c.beginPath(); c.moveTo(0, -l); c.bezierCurveTo(w * 1.3, -l * 0.4, w * 1.3, l * 0.5, 0, l); c.bezierCurveTo(-w * 1.3, l * 0.5, -w * 1.3, -l * 0.4, 0, -l); };
  Object.assign(P, {
    gum(c) { c.rotate(0.12); c.beginPath(); c.moveTo(-26, 72); c.bezierCurveTo(-38, 20, -24, -50, 40, -94); c.bezierCurveTo(18, -40, 14, 30, -26, 72); fill(c, shade(c, 0, 0, 100, '#a9c98f', '#4c7f5b'), '#2b5238'); line(c, [[-30, 94], [-26, 72]], '#a8553d', 6); c.beginPath(); c.moveTo(-26, 72); c.bezierCurveTo(-24, 20, -14, -40, 38, -90); c.strokeStyle = '#e4c9a0'; c.lineWidth = 3; c.stroke(); },
    grass(c) { c.rotate(0.1); c.beginPath(); c.moveTo(-9, 95); c.bezierCurveTo(-13, 10, -6, -50, 8, -96); c.bezierCurveTo(14, -40, 14, 20, 9, 95); c.closePath(); fill(c, '#7fbf4b', EDGE); [-5, 0, 5].forEach(x => { c.beginPath(); c.moveTo(x, 92); c.bezierCurveTo(x * 1.5, 10, x + 1, -40, 6 + x * 0.2, -76); c.strokeStyle = 'rgba(235,250,200,.8)'; c.lineWidth = 2; c.stroke(); }); },
    banksia(c) { const e = [], n = 11; const w = u => 12 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.09)); for (let i = 0; i < n; i++) { const u = i / n; e.push([w(u) + 1, -88 + u * 158], [w(u) + 7, -94 + (u + 1 / n) * 158], [w(u + 1 / n), -86 + (u + 1 / n) * 158]); } path(c, [[-7, -90], ...e, [5, 76], [-5, 76], ...e.map(([x, y]) => [-x, y]).reverse(), [7, -90]].filter((p, i, a) => i && i < a.length - 1)); c.closePath(); fill(c, shade(c, 0, 0, 90, ...GR), EDGE); line(c, [[0, 96], [0, -84]], '#e6e3a8', 5); for (let i = 0; i < 9; i++) both(c, () => line(c, [[0, -60 + i * 15], [9, -65 + i * 15]], VEIN, 1.6)); },
    clover(c) { line(c, [[0, 10], [5, 60], [0, 96]], '#5d9440', 7); [0, -2.09, 2.09].forEach(a => { c.save(); c.translate(0, 4); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-48, -20, -46, -88, 0, -74); c.bezierCurveTo(46, -88, 48, -20, 0, 0); fill(c, shade(c, 0, -44, 50, ...GR), EDGE); c.beginPath(); c.moveTo(-26, -40); c.quadraticCurveTo(0, -64, 26, -40); c.strokeStyle = 'rgba(235,250,215,.8)'; c.lineWidth = 5; c.stroke(); line(c, [[0, -4], [0, -70]], VEIN, 2); c.restore(); }); },
    wattle(c) { c.scale(0.86, 0.94); line(c, [[0, 97], [0, -84]], '#6b7f4a', 5); for (let i = 0; i < 8; i++) { const y = 62 - i * 20, l = 74 * Math.sin(0.55 + i * 0.27) + 8; both(c, () => { c.save(); c.translate(0, y); c.rotate(-0.45); line(c, [[0, 0], [l, 0]], '#6b7f4a', 2.5); for (let j = 1; j * 7 < l; j++) [-1, 1].forEach(s => { oval(c, j * 7, s * 6, 2.7, 6.2, 0); fill(c, j % 2 ? '#7fae8b' : '#6a9f7c'); }); c.restore(); }); } },
    oak(c) { const R = [[8, 74], [26, 56], [18, 44], [42, 36], [40, 18], [24, 12], [52, -2], [50, -24], [28, -26], [44, -46], [34, -62], [18, -58], [20, -78], [0, -90]]; c.beginPath(); c.moveTo(0, 78); const go = pts => { for (let i = 0; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; c.quadraticCurveTo(...pts[i], ...m); } }; go(R); c.lineTo(0, -88); go(R.map(([x, y]) => [-x, y]).reverse()); c.closePath(); fill(c, shade(c, 0, 0, 90, ...GR), EDGE); line(c, [[0, 97], [0, -76]], '#dfe6a6', 5); [[40, 26, 50], [46, -14, 14], [34, -54, -26]].forEach(([x, y, f]) => both(c, () => line(c, [[0, f], [x - 8, y]], VEIN, 2.6))); },
    ivy(c) { const R = [[0, 50], [22, 66], [46, 60], [30, 38], [90, 14], [34, -8], [36, -26], [0, -92]]; path(c, [...R, ...R.slice(1, -1).map(([x, y]) => [-x, y]).reverse()]); c.closePath(); c.lineJoin = 'round'; fill(c, shade(c, 0, 0, 90, '#5fa35a', '#1f5a34'), '#123a20', 4); line(c, [[0, 97], [0, 48]], '#7d6a45', 6); [[0, -78], [74, 12], [-74, 12], [38, 54], [-38, 54]].forEach(p => line(c, [[0, 46], p], 'rgba(235,250,220,.8)', 3)); },
    lily(c) { c.beginPath(); c.moveTo(0, 6); c.arc(0, 0, 86, Math.PI / 2 - 0.2, Math.PI / 2 + 0.2, true); c.closePath(); fill(c, shade(c, 0, 0, 92, ...GR), EDGE, 4); for (let i = 0; i < 13; i++) { const a = Math.PI / 2 + 0.42 + i * 0.454; line(c, [[0, 4], [74 * Math.cos(a), 74 * Math.sin(a)]], VEIN, 2.4); } },
  });

  // ---- lab equipment ---------------------------------------------------------------------------------------------------
  const GL = 'rgba(190,225,240,.55)', GE = '#5b8299', LQ = 'rgba(80,165,220,.65)';
  const marks = (c, x, y1, y2, n, l) => { for (let i = 0; i <= n; i++) line(c, [[x, y1 + (y2 - y1) * i / n], [x + (i % 2 ? l * 0.6 : l), y1 + (y2 - y1) * i / n]], '#25485a', 2.6); };
  Object.assign(P, {
    beaker(c) { c.beginPath(); c.roundRect(-50, 0, 100, 72, [0, 0, 12, 12]); fill(c, LQ); c.beginPath(); c.moveTo(-66, -66); c.quadraticCurveTo(-53, -62, -53, -46); c.lineTo(-53, 62); c.quadraticCurveTo(-53, 74, -41, 74); c.lineTo(41, 74); c.quadraticCurveTo(53, 74, 53, 62); c.lineTo(53, -66); c.closePath(); fill(c, GL, GE, 5); marks(c, 14, 48, -36, 6, 26); },
    flask(c) { path(c, [[-42, 18], [42, 18], [66, 76], [-66, 76]]); c.closePath(); fill(c, LQ); c.beginPath(); c.moveTo(-18, -88); c.lineTo(-18, -34); c.lineTo(-68, 68); c.quadraticCurveTo(-72, 80, -58, 80); c.lineTo(58, 80); c.quadraticCurveTo(72, 80, 68, 68); c.lineTo(18, -34); c.lineTo(18, -88); c.closePath(); fill(c, GL, GE, 5); c.beginPath(); c.roundRect(-24, -94, 48, 10, 5); fill(c, '#d7ecf5', GE); marks(c, -12, 56, -4, 4, 24); },
    cylinder(c) { c.beginPath(); c.rect(-15, 0, 30, 76); fill(c, LQ); c.beginPath(); c.moveTo(-26, -92); c.quadraticCurveTo(-17, -88, -17, -78); c.lineTo(-17, 78); c.lineTo(17, 78); c.lineTo(17, -92); c.closePath(); fill(c, GL, GE, 5); c.beginPath(); c.roundRect(-24, 78, 48, 13, 5); fill(c, '#7fb0c8', GE); marks(c, -2, 62, -66, 14, 15); },
    tube(c) { const t = () => { c.beginPath(); c.moveTo(-15, -86); c.lineTo(-15, 74); c.arc(0, 74, 15, Math.PI, 0, true); c.lineTo(15, -86); c.closePath(); }; c.save(); t(); c.clip(); c.fillStyle = 'rgba(235,110,140,.6)'; c.fillRect(-20, 20, 40, 80); c.restore(); t(); fill(c, GL, GE, 5); c.beginPath(); c.roundRect(-20, -93, 40, 9, 4); fill(c, '#d7ecf5', GE); line(c, [[-7, -70], [-7, 60]], 'rgba(255,255,255,.8)', 4); },
    thermo(c) { c.rotate(0.18); c.beginPath(); c.roundRect(-9, -94, 18, 172, 9); fill(c, 'rgba(225,240,247,.85)', GE, 4); line(c, [[0, 74], [0, -20]], '#d4322b', 5); oval(c, 0, 82, 11, 12); fill(c, '#d4322b', '#8a1a15'); marks(c, 1, 56, -80, 17, 8); },
    bunsen(c) { c.beginPath(); c.moveTo(-10, -42); c.bezierCurveTo(-24, -66, -4, -74, 0, -98); c.bezierCurveTo(5, -74, 24, -66, 10, -42); c.closePath(); fill(c, 'rgba(70,140,240,.75)'); c.beginPath(); c.moveTo(-5, -42); c.quadraticCurveTo(-8, -60, 0, -70); c.quadraticCurveTo(8, -60, 5, -42); fill(c, 'rgba(200,235,255,.95)'); c.beginPath(); c.rect(-9, -42, 18, 104); fill(c, '#b9c2ca', '#5d6871', 4); c.beginPath(); c.roundRect(-14, 18, 28, 20, 3); fill(c, '#8f9aa4', '#5d6871'); oval(c, 0, 28, 5, 5); fill(c, '#2b3238'); c.beginPath(); c.moveTo(9, 56); c.bezierCurveTo(44, 50, 58, 76, 96, 58); c.strokeStyle = '#c66b32'; c.lineWidth = 12; c.stroke(); path(c, [[-20, 60], [20, 60], [44, 84], [-44, 84]]); c.closePath(); c.lineJoin = 'round'; fill(c, '#5b646d', '#343b42', 4); },
    tripod(c) { [[-26, -50, -62, 84], [0, -46, 4, 92], [26, -50, 62, 84]].forEach(([a, b, x, y]) => { line(c, [[a, b], [x, y]], '#2f363d', 12); line(c, [[a, b], [x, y]], '#7c8791', 6); }); oval(c, 0, -52, 58, 17); c.strokeStyle = '#2f363d'; c.lineWidth = 15; c.stroke(); c.strokeStyle = '#8c98a3'; c.lineWidth = 8; c.stroke(); },
    basin(c) { c.beginPath(); c.moveTo(-86, -20); c.quadraticCurveTo(-60, 56, -22, 58); c.lineTo(22, 58); c.quadraticCurveTo(60, 56, 78, -20); c.closePath(); fill(c, shade(c, 0, 0, 100, '#ffffff', '#c3c9cf'), '#7d868e', 4); c.beginPath(); c.ellipse(0, -20, 78, 21, 0, 0, TAU); fill(c, '#e9edf0', '#7d868e', 4); c.beginPath(); c.moveTo(-70, -30); c.lineTo(-96, -26); c.lineTo(-72, -10); fill(c, '#f3f5f7', '#7d868e', 4); oval(c, 2, -14, 56, 11); fill(c, 'rgba(80,165,220,.55)'); },
  });

  // Every picture is drawn once at a good size, then reused on the canvas and in the side panel.
  const cache = {}, SIZE = 320;
  function sprite(id) {
    if (cache[id]) return cache[id];
    const cv = document.createElement('canvas'); cv.width = cv.height = SIZE; const c = cv.getContext('2d');
    c.translate(SIZE / 2, SIZE / 2); c.scale(SIZE / 212, SIZE / 212); P[id](c); return (cache[id] = cv);
  }
  const urls = {};
  const img = (id, size, alt) => `<img src="${urls[id] || (urls[id] = sprite(id).toDataURL())}" width="${size}" height="${size}" alt="${alt || ''}">`;
  root.KeyPics = { sprite, img, draw: (c, id, x, y, s) => c.drawImage(sprite(id), x - s / 2, y - s / 2, s, s), ids: Object.keys(P) };
})(window);
