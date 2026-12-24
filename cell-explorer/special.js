// Cell Explorer: pictures of six specialised cells, each drawn around (0, 0) in a space about 300 wide and 230 tall.
(function (root) {
  'use strict';
  const D = root.CellDraw, { PAINT, TAU, ball } = D;
  const part = (c, p, x, y, k, rot) => { const s = PAINT[p](); c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(k, k); c.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h); c.restore(); };
  const skin = c => { c.fillStyle = '#f0b49d'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#ffe2d6'; c.stroke(); };
  const PICS = {
    red(c, t) { [[-62, 22, 0.75], [52, -14, 1.05]].forEach(([x, y, k], i) => { c.save(); c.translate(x, y + 4 * Math.sin(t + i * 2)); c.scale(k, k); c.beginPath(); c.ellipse(0, 0, 78, 62, 0, 0, TAU); c.fillStyle = ball(c, 78, '#ff8d80', '#d63a34', '#8f1512'); c.fill(); c.beginPath(); c.ellipse(0, 2, 38, 27, 0, 0, TAU); const g = c.createRadialGradient(0, 4, 4, 0, 2, 38); g.addColorStop(0, '#a51d1a'); g.addColorStop(1, 'rgba(214,58,52,0)'); c.fillStyle = g; c.fill(); c.restore(); }); },
    nerve(c, t) {
      c.lineCap = c.lineJoin = 'round'; const body = [-105, -18];
      const twig = (x, y, a, l, w, n) => { const x2 = x + l * Math.cos(a), y2 = y + l * Math.sin(a); c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.lineWidth = w; c.strokeStyle = '#f0b49d'; c.stroke(); if (n) { twig(x2, y2, a - 0.5, l * 0.6, w * 0.6, n - 1); twig(x2, y2, a + 0.5, l * 0.6, w * 0.6, n - 1); } };
      [-2.6, -1.7, -0.9, 1.5, 2.3, 3.2].forEach(a => twig(...body, a, 42, 9, 2)); twig(118, 28, -0.7, 24, 6, 1); twig(118, 28, 0.1, 26, 6, 1); twig(118, 28, 0.9, 24, 6, 1);
      const pt = u => [-85 + u * 203, -14 + u * 42 + 12 * Math.sin(u * 6)]; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(...pt(i / 30)); c.lineWidth = 9; c.strokeStyle = '#f0b49d'; c.stroke();
      c.beginPath(); c.arc(...body, 32, 0, TAU); skin(c); part(c, 'nucleus', ...body, 0.2);
      const u = (t * 0.45) % 1; c.shadowColor = '#ffd166'; c.shadowBlur = 16; c.beginPath(); c.arc(...pt(u), 8, 0, TAU); c.fillStyle = '#ffd166'; c.fill();
    },
    muscle(c, t) {
      const s = 1 - 0.09 * (0.5 + 0.5 * Math.sin(t * 1.6)); c.scale(s, 2 - s); c.beginPath(); c.roundRect(-142, -46, 284, 92, 24); c.fillStyle = '#d9665c'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#ffd0c4'; c.stroke();
      c.save(); c.clip(); for (let i = -13; i < 14; i++) { c.beginPath(); c.moveTo(i * 11, -60); c.lineTo(i * 11, 60); c.lineWidth = 3; c.strokeStyle = 'rgba(120,20,20,.45)'; c.stroke(); } c.restore();
      [[-84, -32], [4, 32], [92, -32]].forEach(([x, y]) => part(c, 'nucleus', x, y, 0.17)); [[-112, 8], [-82, 26], [-70, -4], [-42, -26], [-36, 14], [-8, -8], [24, -26], [34, 8], [62, 26], [68, -8], [104, 14]].forEach(([x, y], i) => part(c, 'mitochondria', x, y, 0.33, i % 2 ? 0.3 : -0.2));
    },
    sperm(c, t) {
      c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 50; i++) c.lineTo(-52 + i * 3.7, 16 * Math.min(1, i / 10) * Math.sin(i * 0.27 - t * 7)); c.lineWidth = 6; c.strokeStyle = '#ffe2d6'; c.stroke();
      c.beginPath(); c.roundRect(-62, -10, 40, 20, 9); skin(c); part(c, 'mitochondria', -42, 0, 0.36); c.beginPath(); c.ellipse(-94, 0, 42, 25, 0, 0, TAU); skin(c); part(c, 'nucleus', -94, 0, 0.22);
    },
    root(c, t) {
      c.lineJoin = 'round';      c.beginPath(); c.moveTo(-135, -92); c.lineTo(-45, -92); c.lineTo(-45, -26); c.quadraticCurveTo(60, -32, 128, 4); c.quadraticCurveTo(146, 20, 124, 30); c.quadraticCurveTo(40, 14, -45, 32); c.lineTo(-45, 92); c.lineTo(-135, 92); c.closePath(); c.fillStyle = '#dcecc0'; c.fill(); c.lineWidth = 11; c.strokeStyle = '#a5c86a'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fff6d5'; c.stroke();
      c.beginPath(); c.moveTo(-120, -28); c.lineTo(-64, -28); c.quadraticCurveTo(-40, -6, 98, 12); c.quadraticCurveTo(-40, 6, -64, 78); c.lineTo(-120, 78); c.closePath(); c.fillStyle = '#9fd4f0'; c.fill(); part(c, 'nucleus', -90, -58, 0.22);
      for (let i = 0; i < 5; i++) { const u = (t * 0.3 + i / 5) % 1, x = 10 + i * 26, up = i % 2 ? 1 : -1; c.globalAlpha = Math.min(1, u * 5, (1 - u) * 5); c.beginPath(); c.arc(x, up * (72 - u * 58) + 8, 5, 0, TAU); c.fillStyle = '#4fb3f0'; c.fill(); } c.globalAlpha = 1;
    },
    palisade(c) {
      c.beginPath(); c.roundRect(-52, -106, 104, 212, 16); c.fillStyle = '#dff0b8'; c.fill(); c.lineWidth = 11; c.strokeStyle = '#8fbf4f'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fff6d5'; c.stroke(); c.beginPath(); c.roundRect(-18, -66, 36, 132, 16); c.fillStyle = '#9fd4f0'; c.fill(); part(c, 'nucleus', 0, 82, 0.2);
      [-84, -56, -28, 0, 28, 56, 84].forEach(y => { part(c, 'chloroplast', -33, y, 0.36, 1.5); part(c, 'chloroplast', 33, y, 0.36, 1.6); }); part(c, 'chloroplast', 0, -86, 0.36);
    },
  };
  root.CellSpecial = (id, x, y, k, t) => D.on(c => { c.translate(x, y); c.scale(k, k); PICS[id](c, t); });
})(window);
