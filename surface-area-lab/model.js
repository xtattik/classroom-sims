// Surface Area to Volume Lab: the sums. Lengths in cm, times in minutes.
(function (root) {
  'use strict';
  const box = (l, w, h, n) => { const sa = 2 * (l * w + l * h + w * h) * (n || 1), v = l * w * h * (n || 1); return { sa, v, ratio: sa / v, furthest: Math.min(l, w, h) / 2 }; };
  const cube = s => box(s, s, s);
  // How far acid soaks into agar: the same for every size of cube.
  const depth = t => 0.16 * Math.sqrt(t);
  // Fraction of a cube of side s that the acid has reached.
  const reached = (s, t) => 1 - Math.pow(Math.max(0, s - 2 * depth(t)) / s, 3);
  // Every shape has the same 64 cm³ of material.
  const SHAPES = [
    { key: 'cube', name: 'One 4 cm cube', l: 4, w: 4, h: 4, n: 1 },
    { key: 'brick', name: 'Brick 8 × 4 × 2', l: 8, w: 4, h: 2, n: 1 },
    { key: 'rod', name: 'Long rod 16 × 2 × 2', l: 16, w: 2, h: 2, n: 1 },
    { key: 'slab', name: 'Flat slab 8 × 8 × 1', l: 8, w: 8, h: 1, n: 1 },
    { key: 'sheet', name: 'Thin sheet 16 × 8 × 0.5', l: 16, w: 8, h: 0.5, n: 1 },
    { key: 'eight', name: 'Cut into eight 2 cm cubes', l: 2, w: 2, h: 2, n: 8 },
    { key: 'many', name: 'Cut into sixty-four 1 cm cubes', l: 1, w: 1, h: 1, n: 64 },
  ];
  const shape = key => { const s = SHAPES.find(x => x.key === key); return Object.assign({}, s, box(s.l, s.w, s.h, s.n)); };
  const api = { box, cube, depth, reached, SHAPES, shape };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SavModel = api;
})(typeof window === 'undefined' ? globalThis : window);
