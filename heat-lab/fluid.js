// A tank of water, or a room full of air, on a grid. Warm fluid is less dense, so it is pushed up, and cool fluid sinks.
// Nothing here says "make a loop": the currents come from the heating, and heating from the top makes none.
(function (root) {
  'use strict';
  // o: { cols, rows, T0, sources: [{ x, y, w, h (0 to 1 across the tank), T (temperature of the heater or cooler) }], loss (heat lost, mostly from the top), lift, drag }
  function tank(o) {
    const W = o.cols || 44, H = o.rows || 28, n = (W + 2) * (H + 2), at = (i, j) => i + (W + 2) * j, make = v => new Float32Array(n).fill(v || 0);
    const t = { W, H, u: make(), v: make(), T: make(o.T0), dye: make(), T0: o.T0, clock: 0, sources: o.sources || [], loss: o.loss || 0 };
    const p = make(), div = make(), tmp = make(), lift = o.lift || 0.9, thick = o.thick || 6, STEP = 1 / 30;
    const walls = (a, kind) => { // kind 1: sideways speed, 2: up and down speed, 0: anything else
      for (let j = 1; j <= H; j++) { a[at(0, j)] = kind === 1 ? -a[at(1, j)] : a[at(1, j)]; a[at(W + 1, j)] = kind === 1 ? -a[at(W, j)] : a[at(W, j)]; }
      for (let i = 0; i <= W + 1; i++) { a[at(i, 0)] = kind === 2 ? -a[at(i, 1)] : a[at(i, 1)]; a[at(i, H + 1)] = kind === 2 ? -a[at(i, H)] : a[at(i, H)]; }
    };
    const sample = (a, x, y) => { x = Math.max(0.5, Math.min(W + 0.5, x)); y = Math.max(0.5, Math.min(H + 0.5, y)); const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, k = at(i, j); return (1 - g) * ((1 - f) * a[k] + f * a[k + 1]) + g * ((1 - f) * a[k + W + 2] + f * a[k + W + 3]); };
    function carry(a, kind, u, v, dt) { tmp.set(a); for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) { const k = at(i, j); a[k] = sample(tmp, i - dt * u[k], j - dt * v[k]); } walls(a, kind); }
    function spread(a, kind, k) { tmp.set(a); const s = W + 2; for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) { const q = at(i, j); a[q] = tmp[q] + k * (tmp[q - 1] + tmp[q + 1] + tmp[q - s] + tmp[q + s] - 4 * tmp[q]); } walls(a, kind); }
    function project() { // the fluid can't pile up, so whatever flows into a square has to flow out
      const s = W + 2, { u, v } = t;
      for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) { const k = at(i, j); div[k] = -0.5 * (u[k + 1] - u[k - 1] + v[k + s] - v[k - s]); }
      walls(div, 0);
      for (let r = 0; r < 24; r++) { for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) { const k = at(i, j); p[k] += 1.6 * ((div[k] + p[k - 1] + p[k + 1] + p[k - s] + p[k + s]) / 4 - p[k]); } walls(p, 0); }
      for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) { const k = at(i, j); u[k] -= 0.5 * (p[k + 1] - p[k - 1]); v[k] -= 0.5 * (p[k + s] - p[k - s]); }
      walls(u, 1); walls(v, 2);
    }
    function once(dt) {
      const { u, v, T, dye } = t;
      t.sources.forEach(q => { for (let j = Math.max(1, Math.round(q.y * H)); j <= Math.min(H, Math.round((q.y + q.h) * H)); j++) for (let i = Math.max(1, Math.round(q.x * W)); i <= Math.min(W, Math.round((q.x + q.w) * W)); i++) { const k = at(i, j); T[k] += (q.T - T[k]) * Math.min(1, 5 * dt); } });
      if (t.loss) for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) { const k = at(i, j); T[k] -= (T[k] - t.T0) * (j < 3 ? t.loss : t.loss * 0.02) * dt; }
      let mean = 0; for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) mean += T[at(i, j)]; mean /= W * H;
      const slow = 1 - (o.drag || 0.35) * dt; for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) { const k = at(i, j); u[k] *= slow; v[k] = v[k] * slow - lift * (T[k] - mean) * dt; }
      walls(u, 1); walls(v, 2); for (let r = 0; r < thick; r++) { spread(u, 1, 0.2); spread(v, 2, 0.2); } project();
      const u0 = Float32Array.from(u), v0 = Float32Array.from(v); carry(u, 1, u0, v0, dt); carry(v, 2, u0, v0, dt); project();
      carry(T, 0, u, v, dt); spread(T, 0, 0.004); carry(dye, 0, u, v, dt); spread(dye, 0, 0.002); t.clock += dt;
    }
    let late = 0;
    t.step = dt => { late = Math.min(0.1, late + dt); while (late >= STEP) { late -= STEP; once(STEP); } };
    // x and y run from 0 to 1 across the tank and down it.
    const gx = x => x * W + 0.5, gy = y => y * H + 0.5;
    t.temp = (x, y) => sample(t.T, gx(x), gy(y)); t.speed = (x, y) => [sample(t.u, gx(x), gy(y)) / W, sample(t.v, gx(x), gy(y)) / H];
    t.pour = (x, y, r, amount) => { for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) if (Math.hypot(i - gx(x), j - gy(y)) < r) t.dye[at(i, j)] = Math.min(1.5, t.dye[at(i, j)] + amount); };
    t.average = (y0, y1, x0, x1) => { let s = 0, m = 0; for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) { const x = (i - 0.5) / W, y = (j - 0.5) / H; if (y >= y0 && y <= y1 && x >= (x0 || 0) && x <= (x1 || 1)) { s += t.T[at(i, j)]; m++; } } return s / m; };
    t.flow = () => { let s = 0; for (let j = 1; j <= H; j++) for (let i = 1; i <= W; i++) s += Math.hypot(t.u[at(i, j)], t.v[at(i, j)]); return s / (W * H); };
    return t;
  }
  // The heater positions in activity 3.
  const SPOTS = { left: { x: 0.12, y: 0.95, w: 0.12, h: 0.05, T: 80 }, middle: { x: 0.44, y: 0.95, w: 0.12, h: 0.05, T: 80 }, right: { x: 0.76, y: 0.95, w: 0.12, h: 0.05, T: 80 }, top: { x: 0.44, y: 0.02, w: 0.12, h: 0.05, T: 80 } };
  const water = spot => tank({ T0: 20, sources: [SPOTS[spot]], loss: 4 });

  // A hot room with an air conditioner on the left wall, near the ceiling or near the floor.
  const room = where => tank({ T0: 32, lift: 2, thick: 4, sources: [{ x: 0.02, y: where === 'high' ? 0.1 : 0.84, w: 0.2, h: 0.12, T: 14 }] });

  const api = { tank, water, room, SPOTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HeatFluid = api;
})(typeof window !== 'undefined' ? window : globalThis);
