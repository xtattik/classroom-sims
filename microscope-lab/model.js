// Microscope Lab: the numbers behind the picture. No drawing here, so it can be tested with node.
//
// Slide positions are in millimetres. The picture down the microscope is turned right round (180 degrees).
// "Height" is how far the stage is above (+) or below (-) the height where the ×4 lens is in focus, in mm.
(function (root) {
  'use strict';
  const EYE = 10, FIELD = 18; // ×10 eyepiece with an 18 mm field number: a common school microscope
  // focus: stage height that is sharp. soft: how fast the picture blurs (pixels per mm). crash: height where the lens hits the slide. light: best light setting.
  const LENSES = {
    4: { mag: 4, focus: 0, soft: 32, crash: Infinity, light: 2, name: 'low power' },
    10: { mag: 10, focus: 0.08, soft: 110, crash: Infinity, light: 3, name: 'medium power' },
    40: { mag: 40, focus: 0.03, soft: 280, crash: 0.5, light: 5, name: 'high power' },
  };
  const POWERS = [4, 10, 40], COARSE = 0.3, FINE = 0.01, TOP = 1.95, BOTTOM = -4.05, LIGHTS = [1, 2, 3, 4, 5];
  const total = obj => EYE * obj;
  const field = obj => FIELD / obj; // width of the circle in mm
  const round = v => Math.round(v * 1000) / 1000;
  const blur = (obj, z) => Math.min(90, Math.abs(z - LENSES[obj].focus) * LENSES[obj].soft);
  const sharp = (obj, z) => blur(obj, z) <= 3.6;
  const visible = (obj, z) => blur(obj, z) < 16;
  // -1 far too dark ... 0 good ... +1 far too bright
  const glare = (obj, light) => Math.max(-1, Math.min(1, (light - LENSES[obj].light) / 4));
  const lightOk = (obj, light) => Math.abs(glare(obj, light)) <= 0.25;
  // Turn a knob: dir +1 raises the stage. Returns the new height, and whether the lens hit the slide.
  function turn(obj, z, knob, dir) {
    const next = round(Math.max(BOTTOM, Math.min(TOP, z + dir * (knob === 'coarse' ? COARSE : FINE))));
    return { z: next, crash: next >= LENSES[obj].crash, stop: next === TOP && dir > 0 };
  }

  // ---- repeatable "random" numbers, so a slide looks the same every time ---------------------
  function hash(a, b, c) { let h = (a * 374761393 + b * 668265263 + (c || 0) * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }

  // ---- slides. Sizes in mm -------------------------------------------------------------------
  const ONION = { L: 0.26, H: 0.062 }, WEED = { L: 0.11, H: 0.038 }, CHEEK = { gap: 0.13, R: 0.03 };
  // Brick-like cells: row r, cell i. Returns { x0, x1, y0, y1 }.
  function brick(kind, r, i) {
    const edge = n => (n + hash(r, 7) + (hash(r, n, 3) - 0.5) * 0.35) * kind.L;
    return { x0: edge(i), x1: edge(i + 1), y0: r * kind.H, y1: (r + 1) * kind.H };
  }
  function brickAt(kind, x, y) {
    const r = Math.floor(y / kind.H); let i = Math.floor(x / kind.L - hash(r, 7)) - 1;
    while (brick(kind, r, i).x1 <= x) i++;
    return { r, i, ...brick(kind, r, i) };
  }
  function onionNucleus(r, i) {
    const b = brick(ONION, r, i), up = hash(r, i, 11) > 0.5;
    return { x: b.x0 + (b.x1 - b.x0) * (0.18 + 0.64 * hash(r, i, 12)), y: up ? b.y0 + 0.016 : b.y1 - 0.016, r: 0.0085 };
  }
  // Cheek cells lie scattered about, not in rows. null means an empty space.
  function cheekCell(r, i) {
    if (hash(r, i, 21) < 0.3) return null;
    const x = (i + 0.5 + (hash(r, i, 22) - 0.5) * 0.7) * CHEEK.gap, y = (r + 0.5 + (hash(r, i, 23) - 0.5) * 0.7) * CHEEK.gap;
    const R = CHEEK.R * (0.85 + 0.35 * hash(r, i, 24)), a = hash(r, i, 25) * 6.28;
    const pts = Array.from({ length: 9 }, (_, k) => { const t = a + k * 6.283 / 9, q = R * (0.8 + 0.34 * hash(r * 31 + i, k, 26)); return [x + Math.cos(t) * q, y + Math.sin(t) * q * 0.9]; });
    return { x, y, R, pts, nx: x + (hash(r, i, 27) - 0.5) * R * 0.5, ny: y + (hash(r, i, 28) - 0.5) * R * 0.5, nr: 0.0045 };
  }
  // Chloroplasts drift slowly around the edge of each pondweed cell. t in seconds.
  function chloroplast(r, i, k, t) {
    const b = brick(WEED, r, i), m = 0.0055, w = b.x1 - b.x0 - 2 * m, h = b.y1 - b.y0 - 2 * m, len = 2 * (w + h);
    const inner = k % 3 === 0;
    let s = ((k / GREENS + hash(r, i, 40 + k) * 0.04 + (t || 0) * 0.012) % 1) * len;
    if (inner) return { x: b.x0 + m + w * (0.15 + 0.7 * hash(r, i, 60 + k)), y: b.y0 + m + h * (0.2 + 0.6 * hash(r, i, 80 + k)) };
    if (s < w) return { x: b.x0 + m + s, y: b.y0 + m }; s -= w;
    if (s < h) return { x: b.x1 - m, y: b.y0 + m + s }; s -= h;
    if (s < w) return { x: b.x1 - m - s, y: b.y1 - m };
    return { x: b.x0 + m, y: b.y1 - m - (s - w) };
  }
  const GREENS = 27;
  const CREATURES = [{ x: 0.7, y: -0.3, a: 0.5, b: 0.35, w: 0.21, p: 0 }, { x: -0.8, y: 0.5, a: 0.45, b: 0.4, w: 0.17, p: 2 }, { x: 0, y: 0.9, a: 0.7, b: 0.25, w: 0.14, p: 4 }];
  function creature(n, t) {
    const c = CREATURES[n], u = c.w * t + c.p, x = c.x + c.a * Math.sin(u), y = c.y + c.b * Math.sin(2 * u + 1);
    return { x, y, dir: Math.atan2(2 * c.b * Math.cos(2 * u + 1), c.a * Math.cos(u)), len: 0.24 };
  }
  const BUBBLES = { onion: [[1.15, -0.7, 0.17], [-1.5, 0.95, 0.24], [0.2, 1.7, 0.12]], cheek: [[-0.9, -0.75, 0.13], [1.4, 0.6, 0.2]], weed: [[1.3, 1.0, 0.16]], e: [], hair: [[0.9, 0.5, 0.11]], pond: [[-1.7, -0.8, 0.2]], ruler: [] };
  const hairY = x => 0.12 * Math.sin(x * 0.9), HAIR = 0.075;

  const near = (x, y, a, b, r) => (x - a) ** 2 + (y - b) ** 2 <= r * r;
  // What is at this place on the slide? Returns a list of names. slack: extra room for a finger, in mm.
  function whatIsAt(spec, x, y, slack, t) {
    const found = [];
    if ((BUBBLES[spec] || []).some(b => near(x, y, b[0], b[1], b[2] + slack * 0.3))) return ['bubble'];
    if (spec === 'onion') {
      const c = brickAt(ONION, x, y);
      for (let r = c.r - 1; r <= c.r + 1; r++) for (let i = c.i - 2; i <= c.i + 2; i++) { const n = onionNucleus(r, i); if (near(x, y, n.x, n.y, n.r + slack)) found.push('nucleus'); }
      if (Math.min(x - c.x0, c.x1 - x, y - c.y0, c.y1 - y) < 0.004 + slack * 0.35) found.push('wall');
      found.push('cell');
    }
    if (spec === 'cheek') {
      const r0 = Math.floor(y / CHEEK.gap), i0 = Math.floor(x / CHEEK.gap);
      for (let r = r0 - 1; r <= r0 + 1; r++) for (let i = i0 - 1; i <= i0 + 1; i++) { const c = cheekCell(r, i); if (!c) continue; if (near(x, y, c.nx, c.ny, c.nr + slack)) found.push('nucleus'); if (near(x, y, c.x, c.y, c.R)) found.push('cell'); }
    }
    if (spec === 'weed') {
      const c = brickAt(WEED, x, y);
      for (let r = c.r - 1; r <= c.r + 1; r++) for (let i = c.i - 1; i <= c.i + 1; i++) for (let k = 0; k < GREENS; k++) { const p = chloroplast(r, i, k, t); if (near(x, y, p.x, p.y, 0.003 + slack)) { found.push('chloroplast'); r = i = 1e9; break; } }
      if (Math.min(x - c.x0, c.x1 - x, y - c.y0, c.y1 - y) < 0.002 + slack * 0.2) found.push('wall');
      found.push('cell');
    }
    if (spec === 'pond') CREATURES.forEach((_, n) => { const c = creature(n, t || 0); if (near(x, y, c.x, c.y, c.len * 0.5 + slack)) found.push('creature'); });
    if (spec === 'hair' && Math.abs(y - hairY(x)) < HAIR / 2 + slack * 0.5) found.push('hair');
    return found;
  }

  // ---- parts of the microscope ------------------------------------------------------------------
  const PARTS = [
    { id: 'eyepiece', name: 'eyepiece', job: 'You look into this. It has a lens that magnifies ×10.' },
    { id: 'objectives', name: 'objective lenses', job: 'Three lenses of different strengths. You turn them to change the magnification.' },
    { id: 'stage', name: 'stage', job: 'The flat shelf that holds the slide.' },
    { id: 'clips', name: 'clips', job: 'These stop the slide from sliding around.' },
    { id: 'coarse', name: 'coarse focus', job: 'The big knob. It moves the stage a long way, to find the picture.' },
    { id: 'fine', name: 'fine focus', job: 'The small knob. It moves the stage a tiny bit, to make the picture sharp.' },
    { id: 'light', name: 'light', job: 'It shines up through the slide so that you can see it.' },
    { id: 'arm', name: 'arm', job: 'You hold this with one hand when you carry the microscope.' },
    { id: 'base', name: 'base', job: 'You put your other hand under this when you carry the microscope.' },
  ];
  const part = id => PARTS.find(p => p.id === id);

  // ---- making a slide -----------------------------------------------------------------------------
  // choice: { cut: 'thin'|'thick', drop: 'none'|'water'|'iodine', cover: 'slow'|'flat'|'none' }
  const SAMPLES = {
    onion: { name: 'onion skin', want: 'iodine', cut: 'thin' },
    weed: { name: 'pondweed leaf', want: 'water', cut: 'thin' },
  };
  function slideProblems(sample, c) {
    const out = [];
    if (c.cut === 'thick') out.push(['thick', '<b>Too thick.</b> There are many layers of cells on top of each other, and hardly any light gets through.']);
    if (c.drop === 'none') out.push(['dry', '<b>Too dry.</b> With no liquid, the cells dry out and shrivel.']);
    if (c.drop === 'water' && sample === 'onion') out.push(['pale', '<b>Hard to see.</b> Onion cells have almost no colour. What could you add to make the parts stand out?']);
    if (c.drop === 'iodine' && sample === 'weed') out.push(['killed', '<b>The stain hides the green.</b> It also kills the cells, so nothing moves. This leaf already has its own colour.']);
    if (c.cover === 'flat') out.push(['bubbles', '<b>Air bubbles.</b> Air was trapped when the cover slip fell flat. Lower one edge first.']);
    if (c.cover === 'none') out.push(['open', '<b>No cover slip.</b> The top of the drop is curved, so only part of the picture can be sharp. The lens could get wet too.']);
    return out;
  }

  // ---- questions -------------------------------------------------------------------------------------
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const num = v => String(+v.toFixed(4));
  const QUESTIONS = [
    r => { const obj = pick(r, POWERS), eye = pick(r, [5, 10, 15]); return { kind: 'total', obj, eye, title: 'Total magnification', story: `The eyepiece says ×${eye}. The objective lens says ×${obj}.`, ask: 'What is the total magnification?', unit: 'times', answer: eye * obj, tip: 'The eyepiece makes the picture bigger. Then the objective makes <b>that</b> picture bigger. So multiply the two numbers.', work: `${eye} × ${obj} = <b>×${eye * obj}</b>` }; },
    r => { const obj = pick(r, [4, 10, 40]), t = EYE * obj; return { kind: 'back', obj, eye: EYE, title: 'Which lens was it?', story: `A label under a photo says ×${t}. The eyepiece was ×10.`, ask: 'Which objective lens was used?', unit: 'times', answer: obj, tip: 'eyepiece × objective = total. So 10 times what number makes the total?', work: `10 × <b>${obj}</b> = ${t}, so it was the ×${obj} lens.` }; },
    () => ({ kind: 'ruler', obj: 4, title: 'How wide is the circle?', story: 'You put a clear plastic ruler on the stage with the ×4 lens. The gap from one line to the next is 1 mm.', ask: 'How wide is the circle at its widest?', unit: 'mm', answer: 4.5, tol: 0.26, tip: 'Count the <b>gaps</b> between the lines, and not the lines. Then add the part gaps at each end.', work: 'There are 4 whole gaps and about half of one more: <b>4.5 mm</b>. (Anything from 4.3 to 4.7 is a good reading.)' }),
    r => { const n = pick(r, [6, 9]); return { kind: 'cells', obj: 10, n, title: 'How long is one cell?', story: 'With the ×10 lens, the circle is 1.8 mm wide. Look at the cells along the yellow line.', ask: 'Count them. How long is one cell?', unit: 'mm', answer: 1.8 / n, tol: 0.012, tip: `Count the cells that the line crosses, then share the 1.8 mm between them: 1.8 ÷ the number of cells.`, work: `There are ${n} cells in a line: 1.8 ÷ ${n} = <b>${num(1.8 / n)} mm</b>` }; },
    r => { const n = pick(r, [5, 6]); return { kind: 'hair', obj: 40, n, title: 'How thick is a hair?', story: `With the ×40 lens, the circle is only 0.45 mm wide. About ${n} hairs would fit side by side across it.`, ask: 'How thick is the hair?', unit: 'mm', answer: 0.45 / n, tol: 0.0021, tip: `Share the width of the circle between ${n} hairs.`, work: `0.45 ÷ ${n} = <b>${num(0.45 / n)} mm</b>` }; },
    r => { const v = pick(r, [0.06, 0.05, 0.2, 0.26]); return { kind: 'micro', obj: 40, v, title: 'Challenge: micrometres', story: `Cells are so small that scientists measure them in <b>micrometres</b> (µm). There are 1000 µm in 1 mm. A cell is ${v} mm long.`, ask: 'How long is it in micrometres?', unit: 'µm', answer: v * 1000, tol: 0.01, tip: 'There are 1000 micrometres in every millimetre, so the number gets bigger. Multiply by 1000.', work: `${v} × 1000 = <b>${num(v * 1000)} µm</b>` }; },
  ];

  const api = { EYE, FIELD, LENSES, POWERS, COARSE, FINE, TOP, BOTTOM, LIGHTS, total, field, blur, sharp, visible, glare, lightOk, turn, hash, ONION, WEED, CHEEK, HAIR, hairY, brick, brickAt, onionNucleus, cheekCell, chloroplast, creature, GREENS, CREATURES, BUBBLES, whatIsAt, PARTS, part, SAMPLES, slideProblems, QUESTIONS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ScopeModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
