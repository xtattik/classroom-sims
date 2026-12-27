// Graphs for the Wave Properties Lab. The rope and slinky pictures come from ../wave-lab/draw.js.
(function (root) {
  'use strict';
  const G = root.Stage, { text, line, box, dot } = G;
  const PALE = '#cfe3ef';
  // o: { x, y, w, h, xmax, xstep, ymax, ystep, xlabel, ylabel, title, curves: [[fn, colour, width]], points: [[x, fn, colour, letter]] }
  function plot(o) {
    box(o.x, o.y, o.w, o.h, 12, '#1a2f43');
    const l = o.left === undefined ? o.x + 66 : o.left, r = o.right === undefined ? o.x + o.w - 22 : o.right, top = o.y + 36, bot = o.y + o.h - 44, mid = (top + bot) / 2;
    const X = v => l + (v / o.xmax) * (r - l), Y = v => mid - (v / o.ymax) * (bot - top) / 2;
    for (let i = 0; i * o.xstep <= o.xmax + 1e-9; i++) { const v = i * o.xstep; line([[X(v), top], [X(v), bot]], 'rgba(255,255,255,.1)', 1); text(String(+v.toFixed(2)), X(v), bot + 14, 14, PALE); }
    for (let j = -Math.floor(o.ymax / o.ystep); j * o.ystep <= o.ymax + 1e-9; j++) { const v = j * o.ystep; line([[l, Y(v)], [r, Y(v)]], j ? 'rgba(255,255,255,.12)' : '#a9c6d8', j ? 1 : 2); text(String(v).replace('-', '−'), l - 8, Y(v), 13, PALE, 'right'); }
    text(o.title, l, o.y + 18, 17, '#ffd166', 'left', 800);
    text(o.xlabel, (l + r) / 2, bot + 32, 15, PALE);
    text(o.ylabel, r, o.y + 18, 14, PALE, 'right');
    (o.curves || []).forEach(([fn, colour, width]) => { const pts = []; for (let i = 0; i <= 400; i++) { const v = (i / 400) * o.xmax; pts.push([X(v), Y(fn(v))]); } line(pts, colour, width || 4); });
    (o.points || []).forEach(([v, fn, colour, letter]) => { const px = X(v), py = Y(fn(v)); dot(px, py, 8, colour); G.ctx.strokeStyle = '#fff'; G.ctx.lineWidth = 2; G.ctx.beginPath(); G.ctx.arc(px, py, 8, 0, 7); G.ctx.stroke(); if (letter) { box(px - 14, py - 40, 28, 24, 6, 'rgba(8,18,30,.9)'); text(letter, px, py - 28, 17, '#fff', 'center', 800); } });
    return { X, Y };
  }
  root.WPDraw = { plot };
})(window);
