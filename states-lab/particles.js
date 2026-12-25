// A box of particles. The page decides which particles are held in place, sliding or flying; this file moves them.
// Every particle gets its speed from the same temperature, so solids, liquids and gases at one temperature have the same average speed.
(function (root) {
  'use strict';
  const STEP = 1 / 240, HOLD = 1700, PUSH = 4200, GRAVITY = 900;

  function rng(seed) {
    let a = seed >>> 0 || 1;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), a | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // o: { x0, x1, y0, y1 (walls), r, speed, gravity, gap (closest distance between centres), seed }
  function box(o) {
    const b = Object.assign({ r: 10, speed: 45, gravity: GRAVITY, gap: 2 * (o.r || 10), open: false, p: [], late: 0 }, o), rand = rng(o.seed || 7);
    const gauss = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand());
    b.rand = rand;
    b.add = (x, y, mode) => { const q = { x, y, vx: gauss() * b.speed, vy: gauss() * b.speed, mode: mode || 'slide', hx: x, hy: y }; b.p.push(q); return q; };
    const force = q => {
      q.fx = 0; q.fy = 0;
      if (q.mode === 'site') { q.fx = Math.max(-9000, Math.min(9000, (q.hx - q.x) * HOLD)); q.fy = Math.max(-9000, Math.min(9000, (q.hy - q.y) * HOLD)); }
      if (q.mode === 'slide') q.fy += b.gravity;
      const R = b.r; if (q.x < b.x0 + R) q.fx += (b.x0 + R - q.x) * PUSH; if (q.x > b.x1 - R) q.fx -= (q.x - b.x1 + R) * PUSH;
      if (q.y > b.y1 - R) q.fy -= (q.y - b.y1 + R) * PUSH; if (!b.open && q.y < b.y0 + R) q.fy += (b.y0 + R - q.y) * PUSH;
    };
    b.step = dt => {
      b.late = Math.min(0.05, b.late + dt);
      while (b.late >= STEP) {
        b.late -= STEP; const P = b.p, n = P.length;
        for (let i = 0; i < n; i++) force(P[i]);
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const u = P[i], v = P[j], g = u.mode === 'site' && v.mode === 'site' ? 0 : u.mode === 'fly' || v.mode === 'fly' ? 2 * b.r : b.gap, dx = v.x - u.x; if (dx > g || dx < -g) continue;
          const dy = v.y - u.y, d2 = dx * dx + dy * dy; if (d2 >= g * g || d2 < 1e-6) continue;
          const d = Math.sqrt(d2), f = (g - d) * PUSH / d; u.fx -= f * dx; u.fy -= f * dy; v.fx += f * dx; v.fy += f * dy;
        }
        for (let i = 0; i < n; i++) {
          const q = P[i], drag = q.mode === 'fly' ? 1.2 : 5, kick = b.speed * Math.sqrt(2 * drag * STEP);
          q.vx += q.fx * STEP - drag * q.vx * STEP + kick * gauss(); q.vy += q.fy * STEP - drag * q.vy * STEP + kick * gauss();
          q.x += q.vx * STEP; q.y += q.vy * STEP;
        }
      }
    };
    b.meanSquare = () => b.p.reduce((s, q) => s + q.vx * q.vx + q.vy * q.vy, 0) / b.p.length;
    return b;
  }

  // One set of particles that can melt and boil (ice, water and steam, unless o.tight is on). set(solid, gas) takes the fraction that is solid and the fraction that is gas.
  function water(o) {
    const b = box(o), d = b.r * 2.06, w = d * Math.sqrt(3), cx = (b.x0 + b.x1) / 2, cols = o.cols || 5, rows = o.rows || 6, sites = [];
    if (o.tight) for (let j = 0; j < 7; j++) for (let i = 0; i < 8; i++) sites.push([cx + (i - 3.75 + (j % 2 ? 0.5 : 0)) * d, b.y1 - b.r - 2 - j * d * 0.87]); // most solids are packed like this
    // Ice has an open pattern of six-sided rings.
    else for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const y = b.y1 - b.r - 2 - Math.floor(j / 2) * 3 * d - (j % 2 ? 1.5 * d : 0), x = cx + (i - (cols - 1) / 2 + (j % 2 ? 0.25 : -0.25)) * w;
      sites.push([x - w / 4, y], [x + w / 4, y - d / 2]);
    }
    const my = sites.reduce((s, q) => s + q[1], 0) / sites.length;
    sites.sort((p, q) => Math.hypot(p[0] - cx, p[1] - my) - Math.hypot(q[0] - cx, q[1] - my));
    sites.forEach(([x, y]) => b.add(x, y, 'site')); b.p.forEach((q, i) => { q.site = i; });
    b.count = m => b.p.filter(q => q.mode === m).length;
    b.set = (solid, gas) => {
      const N = b.p.length, wantS = solid >= 1 ? N : solid <= 0 ? 0 : Math.max(1, Math.min(N - 1, Math.round(solid * N))), wantG = gas >= 1 ? N : gas <= 0 ? 0 : Math.max(1, Math.min(N - 1, Math.round(gas * N)));
      let s = b.count('site'), g = b.count('fly');
      while (g > wantG) { const q = b.p.filter(p => p.mode === 'fly').sort((p, r) => r.y - p.y)[0]; q.mode = 'slide'; g--; }
      while (s > wantS) { const q = b.p.filter(p => p.mode === 'site').sort((p, r) => r.site - p.site)[0]; q.mode = 'slide'; q.site = null; s--; }
      while (s < wantS) {
        const used = new Set(b.p.map(p => (p.mode === 'site' ? p.site : -1))), k = sites.findIndex((_, i) => !used.has(i)), [x, y] = sites[k];
        const free = b.p.filter(p => p.mode === 'slide'); if (!free.length) break; const q = free.sort((p, r) => Math.hypot(p.x - x, p.y - y) - Math.hypot(r.x - x, r.y - y))[0]; Object.assign(q, { mode: 'site', site: k, hx: x, hy: y }); s++;
      }
      while (g < wantG) { const free = b.p.filter(p => p.mode === 'slide'); if (!free.length) break; const q = free.sort((p, r) => p.y - r.y)[0]; q.mode = 'fly'; q.vy = -Math.abs(q.vy); g++; }
    };
    return b;
  }

  // One state on its own, filling a box: 'solid' (rows), 'liquid' (jumbled) or 'gas'.
  function fill(o, state, n) {
    const b = box(Object.assign({ gravity: 0 }, o)), W = b.x1 - b.x0, H = b.y1 - b.y0, d = b.r * 2.05;
    if (state === 'gas') { n = n || Math.max(4, Math.round(W * H / (d * d * 12))); const c = Math.ceil(Math.sqrt(n * W / H)), rows = Math.ceil(n / c); for (let i = 0; i < n; i++) b.add(b.x0 + (i % c + 0.5) * W / c, b.y0 + (Math.floor(i / c) + 0.5) * H / rows, 'fly'); return b; }
    const rows = Math.floor((H - 2 * b.r) / (d * 0.87)) + 1, cols = Math.floor((W - 2.5 * b.r) / d) + 1, ox = (W - (cols - 0.5) * d) / 2 + d / 4, oy = (H - (rows - 1) * d * 0.87) / 2;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      if (state === 'liquid' && b.rand() < 0.06) continue; // a few less, so that they have room to slide
      b.add(b.x0 + ox + i * d + (j % 2 ? d / 2 : 0) - d / 4, b.y0 + oy + j * d * 0.87, state === 'solid' ? 'site' : 'slide');
    }
    if (state === 'liquid') { const s = b.speed; b.speed = 100; for (let i = 0; i < 50; i++) b.step(0.04); b.speed = s; } // mix them up first
    return b;
  }

  // The student's own model, in a container from x0 to x0 + w with its lid at y0. space: touch, gaps, far. order: rows, jumble. move: vibrate, slide, fly.
  const GAPS = { touch: 1.02, gaps: 1.55, far: 2.9 };
  function build(o, c) {
    const b = box(o), d = 2 * b.r * GAPS[c.space], W = b.x1 - b.x0, H = b.y1 - b.y0, cols = Math.max(1, Math.floor((W - 2 * b.r) / d + 1.001)), rows = Math.max(1, Math.floor((H - 2 * b.r) / d + 1.001));
    const sx = cols > 1 ? (W - 2 * b.r) / (cols - 1) : 0, sy = rows > 1 ? (H - 2 * b.r) / (rows - 1) : 0, mode = { vibrate: 'site', slide: 'slide', fly: 'fly' }[c.move];
    b.gap = c.space === 'touch' ? 2 * b.r : d * 0.94; b.choice = c; b.gap0 = b.gap; b.top0 = b.y0;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) b.add(b.x0 + b.r + i * sx, b.y1 - b.r - j * sy, mode);
    if (c.order === 'jumble') shake(b, c.space === 'touch' ? 0.9 : 1);
    if (c.move === 'fly') b.gap = 2 * b.r;
    return b;
  }
  // Break up the rows: take out a few, let the others tumble, then hold them where they end up.
  function shake(b, keep) {
    const mode = b.p[0].mode, s = b.speed; if (keep < 1) b.p = b.p.filter(() => b.rand() < keep);
    b.p.forEach(q => { q.x += (b.rand() - 0.5) * b.gap * 0.9; q.y += (b.rand() - 0.5) * b.gap * 0.9; q.mode = 'slide'; });
    const g = b.gravity; b.gravity = 0; b.speed = 60; for (let i = 0; i < 40; i++) b.step(0.04); b.gravity = g; b.speed = s;
    b.p.forEach(q => { q.mode = mode; q.hx = q.x; q.hy = q.y; });
  }
  // Push the lid down to y. Held particles are squeezed together evenly, as long as there are gaps to squeeze.
  function press(b, y) {
    const k = (b.y1 - y) / (b.y1 - b.top0), old = b.k || 1; b.y0 = y; b.k = k;
    b.p.forEach(q => { if (q.mode === 'site') q.hy = b.y1 - b.r - (b.y1 - b.r - q.hy) * (k * (b.y1 - b.top0) - 2 * b.r) / (old * (b.y1 - b.top0) - 2 * b.r); });
    if (b.choice.move === 'slide') b.gap = Math.max(2 * b.r, b.gap0 * Math.sqrt(k));
  }

  const api = { box, water, fill, build, press, rng, GAPS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StatesParticles = api;
})(typeof window !== 'undefined' ? window : globalThis);
