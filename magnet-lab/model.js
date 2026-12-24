// Magnets and Fields Lab: the numbers behind the pictures. No drawing here, so it can be tested with node.
//
// Magnets: each bar magnet has a north and a south pole near its ends. Each pole pushes and pulls with an inverse square law,
// so the field, the field lines, the compasses, the filings and the forces all come from the same sums. Distances are in
// screen units (about 1 unit = 1 mm on the bench). The strength is made up. The pattern is real.
// Clips held through card and lifted by a nail match the sample results in the Stage 4 site and its workbook.
(function (root) {
  'use strict';
  const INSET = 0.43, WIDTH = 46, SOFT = 90, EARTH = 0.008, K = 1e4;
  const magnet = (x, y, a, L, q) => ({ x, y, a, L: L || 180, q: q || 1 });

  // The poles of one magnet: each end is three small points, so that the field comes from the whole end and not one dot.
  function poles(m) {
    const c = Math.cos(m.a), s = Math.sin(m.a), out = [];
    [1, -1].forEach(sign => [-0.32, 0, 0.32].forEach(w => { const along = sign * INSET * m.L, across = w * WIDTH; out.push({ x: m.x + c * along - s * across, y: m.y + s * along + c * across, q: sign * m.q / 3 }); }));
    return out;
  }
  // The field at a point. Its direction is the way that the north end of a compass needle points. Screen y goes down.
  function field(mags, x, y) {
    let bx = 0, by = 0;
    for (const m of mags) for (const p of (m.poles || poles(m))) { const dx = x - p.x, dy = y - p.y, r2 = dx * dx + dy * dy + SOFT, k = K * p.q / (r2 * Math.sqrt(r2)); bx += k * dx; by += k * dy; }
    return [bx, by];
  }
  // Earth's own field points up the screen (north). It only wins a long way from the magnet.
  const compass = (mags, x, y) => { const [bx, by] = field(mags, x, y); return Math.atan2(by - EARTH, bx); };
  const strength = (mags, x, y) => Math.hypot(...field(mags, x, y));
  const ready = mags => mags.map(m => Object.assign({}, m, { poles: poles(m) }));

  // The push or pull on magnet b from magnet a.
  function force(a, b) {
    let fx = 0, fy = 0;
    for (const p of poles(a)) for (const q of poles(b)) { const dx = q.x - p.x, dy = q.y - p.y, r2 = dx * dx + dy * dy + SOFT, k = K * p.q * q.q / (r2 * Math.sqrt(r2)); fx += k * dx; fy += k * dy; }
    return [fx, fy];
  }
  // More than 0: they pull together. Less than 0: they push apart.
  function pull(a, b) { const [fx, fy] = force(a, b), dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1; return (fx * dx + fy * dy) / d; }

  // Field lines go from north poles to south poles. Follow one until it reaches a pole or leaves the picture.
  function trace(mags, x, y, dir, box) {
    const pts = [[x, y]], all = mags.flatMap(m => m.poles || poles(m)); let end = 'out';
    for (let i = 0; i < 900; i++) {
      let [bx, by] = field(mags, x, y), n = Math.hypot(bx, by); if (n < 1e-7) { end = 'stop'; break; }
      const h = 5, mx = x + dir * bx / n * h / 2, my = y + dir * by / n * h / 2; [bx, by] = field(mags, mx, my); n = Math.hypot(bx, by) || 1;
      x += dir * bx / n * h; y += dir * by / n * h; pts.push([x, y]);
      if (x < box[0] || y < box[1] || x > box[2] || y > box[3]) break;
      if (i > 3 && all.some(p => p.q * dir < 0 && Math.hypot(p.x - x, p.y - y) < 9)) { end = 'pole'; break; }
    }
    return { pts, end };
  }
  function lines(mags, box, count) {
    const M = ready(mags), n = count || 14, out = [];
    M.forEach(m => [1, -1].forEach(sign => {
      const px = m.x + Math.cos(m.a) * INSET * m.L * sign, py = m.y + Math.sin(m.a) * INSET * m.L * sign;
      for (let i = 0; i < n; i++) {
        const t = m.a + (sign > 0 ? 0 : Math.PI) + (i + 0.5) / n * Math.PI * 2, l = trace(M, px + Math.cos(t) * 24, py + Math.sin(t) * 24, sign, box);
        // Lines that reach another pole were already drawn from their north end.
        if (sign > 0 || l.end === 'out') out.push(sign > 0 ? l.pts : l.pts.reverse());
      }
    }));
    return out;
  }

  // Two carts with magnets on a smooth track. gap is the distance between the ends that face each other.
  const CART = { L: 180, start: 90, max: 420, k: 260, drag: 1.1 };
  function carts(left, right) { return { left, right, gap: CART.start, v: 0, t: 0, over: false }; }
  function cartPull(c, gap) {
    const a = magnet(0, 0, c.left === 'N' ? 0 : Math.PI, CART.L), b = magnet(CART.L + gap, 0, c.right === 'N' ? Math.PI : 0, CART.L);
    return pull(a, b);
  }
  function stepCarts(c, dt) {
    if (c.over) return; const n = Math.max(1, Math.ceil(dt / 0.005)), h = dt / n;
    for (let i = 0; i < n && !c.over; i++) {
      c.v += (-CART.k * cartPull(c, c.gap) - CART.drag * c.v) * h; c.gap += c.v * h; c.t += h;
      if (c.gap <= 0) { c.gap = 0; c.over = true; } if (c.gap >= CART.max || c.t > 6) c.over = true;
    }
  }
  const FACES = [['N', 'S'], ['N', 'N'], ['S', 'N'], ['S', 'S']], attract = (a, b) => a !== b;

  // What sticks to a magnet?
  const THINGS = [
    { k: 'nail', name: 'Iron nail', sticks: true, of: 'iron' },
    { k: 'drink', name: 'Drink can', sticks: false, of: 'aluminium' },
    { k: 'clip', name: 'Paper clip', sticks: true, of: 'steel, which is mostly iron' },
    { k: 'ring', name: 'Gold ring', sticks: false, of: 'gold' },
    { k: 'food', name: 'Baked beans can', sticks: true, of: 'steel, which is mostly iron' },
    { k: 'coin', name: '20 cent coin', sticks: false, of: 'copper mixed with some nickel. Pure nickel does stick to a magnet, but not when it is mixed with this much copper' },
    { k: 'wire', name: 'Copper wire', sticks: false, of: 'copper' },
    { k: 'peg', name: 'Wooden peg', sticks: false, of: 'wood' },
  ];
  // Three wrapped bars. The near end of the hidden magnet is its south pole.
  const bar = (kind, end) => (kind === 'aluminium' ? 'nothing' : kind === 'iron' ? 'pull' : end === 'N' ? 'pull' : 'push');

  // Paper clips held through card: 0 to 5 mm.
  const HELD = [12, 7, 4, 2, 1, 0];
  const trials = (mm, order) => (HELD[mm] ? order : [0, 0, 0]).map(d => HELD[mm] + d);
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;

  // Electromagnet: clips lifted go up with turns x current. Iron makes the field much stronger. It levels off when nearly all of the iron is lined up.
  const CORES = { iron: ['Iron nail', 1], wood: ['Wooden stick', 0.04], alu: ['Aluminium rod', 0.04] };
  function lifted(turns, cells, core) { const x = 0.3 * turns * cells * CORES[core][1]; return Math.round(x / Math.sqrt(1 + (x / 60) * (x / 60))); }

  // Ring magnets on a pencil, like poles facing. The gap under a magnet is where the push equals the weight above it.
  const ringGap = above => 150 / Math.sqrt(above) - 20;

  // Three invisible forces: what each source does to a thing that hangs on a thread.
  const SOURCES = { balloon: 'Rubbed balloon', magnet: 'Magnet', earth: 'Earth' }, HANGS = { paper: 'Bit of paper', clip: 'Steel clip', balloon2: 'Second rubbed balloon' };
  const EFFECT = { balloon: { paper: 'pull', clip: 'pull', balloon2: 'push' }, magnet: { paper: 'nothing', clip: 'pull', balloon2: 'nothing' }, earth: { paper: 'pull', clip: 'pull', balloon2: 'pull' } };

  // Hidden magnets, each with fewer compasses to find it with.
  const HIDDEN = [{ x: 330, y: 360, a: 0, compasses: 10 }, { x: 640, y: 330, a: -Math.PI / 2, compasses: 8 }, { x: 420, y: 300, a: Math.PI * 0.75, compasses: 6 }];
  const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  function judge(guess, real) {
    const off = Math.hypot(guess.x - real.x, guess.y - real.y), t = turn(guess.a, real.a);
    if (off < 60 && t < 0.45) return 'found'; if (off < 60 && t > Math.PI - 0.45) return 'flipped'; if (off < 60) return 'turned'; return 'place';
  }

  const api = { WIDTH, INSET, EARTH, magnet, poles, field, compass, strength, ready, force, pull, trace, lines, CART, carts, cartPull, stepCarts, FACES, attract, THINGS, bar, HELD, trials, mean, CORES, lifted, ringGap, SOURCES, HANGS, EFFECT, HIDDEN, judge, turn };
  if (typeof module !== 'undefined') module.exports = api; else root.MagnetModel = api;
})(typeof window === 'undefined' ? globalThis : window);
