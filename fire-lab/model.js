// Fire Regime Lab model: a grid of vegetation ages, planned burns, lightning and three kinds of plant.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.FireModel = m; })(this, function () {
  'use strict';
  const W = 36, H = 22, N = W * H, YEARS = 40;
  const mean = l => l.reduce((a, b) => a + b, 0) / (l.length || 1);
  const fuel = age => Math.max(0, Math.min(1, (age - 1) / 8));
  const near = i => { const x = i % W, y = Math.floor(i / W), o = []; if (x) o.push(i - 1); if (x < W - 1) o.push(i + 1); if (y) o.push(i - W); if (y < H - 1) o.push(i + W); return o; };
  const land = r => ({ year: 0, age: Array.from({ length: N }, () => 6 + Math.floor((r || Math.random)() * 5)), log: [], r: r || Math.random });
  const WEATHER = [['mild', 0.42], ['hot and dry', 0.64], ['extreme', 0.92]];
  // regime: 'none' (only wildfire), 'big' (a few large planned burns) or 'patch' (many small cool burns).
  function year(L, regime) {
    const r = L.r, cool = new Set(), hot = new Set(); L.year++; L.age = L.age.map(a => a + 1);
    if (regime === 'big' && L.year % 2 === 1) { const w = 13, h = 11, x0 = Math.floor(r() * (W - w + 1)), y0 = Math.floor(r() * 2) * (H - h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y0 + y) * W + x0 + x; if (L.age[i] > 1) cool.add(i); } }
    if (regime === 'patch') for (let k = 0; k < 13; k++) { let i = Math.floor(r() * N); for (let t = 0; t < 8 && L.age[i] < 7; t++) i = Math.floor(r() * N); if (L.age[i] < 7) continue; const q = [i]; cool.add(i); for (let t = 0; t < 7; t++) { const n = near(q[Math.floor(r() * q.length)]).filter(j => !cool.has(j) && L.age[j] >= 5); if (n.length) { const j = n[Math.floor(r() * n.length)]; cool.add(j); q.push(j); } } }
    cool.forEach(i => { L.age[i] = 0; });
    const u = r(), w = WEATHER[u < 0.68 ? 0 : u < 0.9 ? 1 : 2], s = Math.floor(r() * N), burnt = new Set();
    if (r() < fuel(L.age[s])) { const q = [s]; burnt.add(s); while (q.length) for (const j of near(q.pop())) if (!burnt.has(j) && !cool.has(j) && r() < w[1] * fuel(L.age[j])) { burnt.add(j); q.push(j); } }
    burnt.forEach(i => { if (fuel(L.age[i]) * w[1] > 0.5) hot.add(i); L.age[i] = 0; });
    const e = { year: L.year, weather: w[0], cool, burnt, hot, size: burnt.size / N * 100, homes: homes(L.age), mix: mix(L.age) }; L.log.push(e); return e;
  }
  const mix = age => { const c = [0, 0, 0]; age.forEach(a => c[a < 4 ? 0 : a < 12 ? 1 : 2]++); return c.map(v => v / N * 100); };
  // A home for a small mammal: old plants for shelter (8 years or more) with fresh growth (4 years or less) within 2 cells.
  function homes(age) { let n = 0; for (let i = 0; i < N; i++) { if (age[i] < 8) continue; const x = i % W, y = Math.floor(i / W); let ok = false; for (let b = -2; b <= 2 && !ok; b++) for (let a = -2; a <= 2; a++) if (x + a >= 0 && x + a < W && y + b >= 0 && y + b < H && age[(y + b) * W + x + a] <= 4) { ok = true; break; } if (ok) n++; } return n / N * 100; }
  const sum = L => ({ biggest: Math.max(...L.log.map(e => e.size)), hot: mean(L.log.map(e => e.hot.size / N * 100)), homes: mean(L.log.slice(10).map(e => e.homes)) });
  function runs(regime, k, r) { const l = Array.from({ length: k }, () => { const L = land(r); for (let i = 0; i < YEARS; i++) year(L, regime); return sum(L); }); return { biggest: mean(l.map(x => x.biggest)), hot: mean(l.map(x => x.hot)), homes: mean(l.map(x => x.homes)) }; }

  // Three plants with a fire every T years, for 120 years. Each list holds how much there is (0 to 1).
  const SPAN = 120, cl = v => Math.max(0, Math.min(1, v));
  const seed = a => cl(a <= 40 ? (a - 3) / 6 : 1 - (a - 40) / 25);
  function plants(T) {
    const out = { shrub: [], sprout: [], flower: [], fires: [] }; let age = Math.min(T, 10), stand = 1, res = 1, fl = 1;
    for (let y = 0; y <= SPAN; y++) {
      if (y && age >= T) { out.fires.push(y); stand = Math.min(1, stand * 1.5 * seed(age)); res = Math.max(0, res - 0.25); fl = Math.min(1, fl * 1.5 * cl(age < 2 ? 0.4 : 1 - (age - 30) / 40)); if (stand < 0.02) stand = 0; age = 0; }
      out.shrub.push(stand * cl(age / 6) * (age > 40 ? cl(1 - (age - 40) / 30) : 1)); out.sprout.push(res <= 0 ? 0 : res * cl(0.25 + age / 5)); out.flower.push(fl * (age < 1 ? 0.3 : Math.exp(-(age - 1) / 7)));
      age++; res = res <= 0 ? 0 : Math.min(1, res + 0.045);
    }
    out.alive = { shrub: stand > 0.25 && !(T > 45), sprout: res > 0.25, flower: fl > 0.25 }; return out;
  }
  return { W, H, N, YEARS, SPAN, fuel, near, land, year, mix, homes, sum, runs, plants, mean };
});
