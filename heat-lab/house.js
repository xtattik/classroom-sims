// The "go further" physics: a tent in the sun, and a house through a day. Works in the browser (window.HeatHouse) and in Node.
// Every surface balances the heat it gains against the heat it loses. Flows are in watts, temperatures in °C.
(function (root) {
  'use strict';
  // Solves a small set of equations (Gaussian elimination). A: rows of numbers, b: right-hand sides.
  function solve(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    const x = new Array(n); for (let r = n - 1; r >= 0; r--) { x[r] = M[r][n]; for (let k = r + 1; k < n; k++) x[r] -= M[r][k] * x[k]; x[r] /= M[r][r]; } return x;
  }
  // A network of points that swap heat. links: [i, j, W/K]. outside: [i, W/K, temperature]. gains: [i, W].
  function balance(n, links, outside, gains) {
    const A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
    links.forEach(([i, j, k]) => { A[i][i] += k; A[j][j] += k; A[i][j] -= k; A[j][i] -= k; });
    outside.forEach(([i, k, T]) => { A[i][i] += k; b[i] += k * T; }); gains.forEach(([i, q]) => { b[i] += q; });
    return solve(A, b);
  }

  // ---- the tent: 1 m² of tent roof at midday ----
  const NOON = { air: 32, sun: 900 }, SOAK = 0.6, SKY = 20; // SKY: how well the top surface loses heat to the breeze and the sky (W/m²·K)
  const FLIES = { none: 'No tarp', touching: 'Tarp lying on the tent', above: 'Tarp half a metre above', shiny: 'Shiny tarp half a metre above' };
  // Returns the temperature of the tarp (null without one), the tent roof and the air inside. blown: heat the moving air in the gap carries off.
  function tent(fly) {
    const To = NOON.air, sun = SOAK * NOON.sun, IN = 8, OUT = 6;
    if (fly === 'none') { const [s, a] = balance(2, [[0, 1, IN]], [[0, SKY, To], [1, OUT, To]], [[0, sun]]); return { tarp: null, roof: s, air: a, blown: 0, across: 0 }; }
    const gap = fly !== 'touching', wind = gap ? 10 : 0, link = gap ? 6 * (fly === 'shiny' ? 0.08 : 0.85) : 15, soak = fly === 'shiny' ? 0.15 * NOON.sun : sun;
    const [t, s, a] = balance(3, [[0, 1, link], [1, 2, IN]], [[0, SKY + wind, To], [1, wind, To], [2, OUT, To]], [[0, soak]]);
    return { tarp: t, roof: s, air: a, blown: wind * (t - To + s - To), across: link * (t - s) };
  }

  // ---- the house ----
  const AREA = { roof: 100, wall: 90, window: 18, floor: 100 };
  const BASE = { colour: 'dark', roof: 'closed', foil: false, batts: false, wall: 'light', wallBatts: false, glass: 'single', shade: false, night: false };
  // Each change: what it sets, what it costs in tokens, and the way of travelling that it mostly blocks.
  const CHANGES = {
    colour: { name: 'Paint the roof white', set: { colour: 'white' }, cost: 2 },
    vents: { name: 'Vents in the roof space', set: { roof: 'vents' }, cost: 1 },
    double: { name: 'Second roof, raised above the first', set: { roof: 'double' }, cost: 5 },
    foil: { name: 'Shiny foil under the roof', set: { foil: true }, cost: 2 },
    batts: { name: 'Insulation above the ceiling', set: { batts: true }, cost: 3 },
    wallBatts: { name: 'Insulation in the walls', set: { wallBatts: true }, cost: 3 },
    brick: { name: 'Thick brick walls inside', set: { wall: 'brick' }, cost: 6 },
    glass: { name: 'Double glazing', set: { glass: 'double' }, cost: 5 },
    shade: { name: 'Shade over the windows', set: { shade: true }, cost: 2 },
    night: { name: 'Open the windows on cool nights', set: { night: true }, cost: 0 },
  };
  const build = list => Object.assign({}, BASE, ...list.map(k => CHANGES[k].set));
  const price = list => list.reduce((s, k) => s + CHANGES[k].cost, 0);
  const clash = list => (list.includes('vents') && list.includes('double') ? 'Pick vents or a second roof, not both. The second roof already has fresh air moving under it.' : '');
  // The weather. sun: on the roof. window: average sunlight on the windows (the low winter sun comes in under the shade).
  const DAYS = {
    summer: { low: 20, high: 39, rise: 6, set: 20, sun: 950, window: 110, shaded: 0.2 },
    winter: { low: 5, high: 15, rise: 7, set: 17, sun: 450, window: 130, shaded: 0.7 },
  };
  function weather(day, h) {
    const d = DAYS[day], up = h > d.rise && h < d.set ? Math.sin(Math.PI * (h - d.rise) / (d.set - d.rise)) : 0, mid = (d.low + d.high) / 2, half = (d.high - d.low) / 2;
    return { T: mid + half * Math.cos(2 * Math.PI * (h - 15) / 24), sun: d.sun * up, window: d.window * up };
  }
  const HEAVY = 25e6, LIGHT = 9e6; // J for each degree: brick inner walls, and the air, lining and furniture
  // The roof at one moment, for a room at temperature Ti. Returns the watts that come down through the ceiling (negative: heat going up).
  function roofFlow(d, w, Ti) {
    const A = AREA.roof, soak = (d.colour === 'white' ? 0.25 : 0.85) * w.sun, down = 3, vent = d.roof === 'vents' ? 8 : 2, rad = d.foil ? 0.4 : 5.2, up = d.batts ? 0.24 : 2.8;
    // 0: roof sheet, 1: air in the roof space, 2: top of the ceiling, 3: the raised roof
    const links = [[0, 1, down], [2, 1, down], [0, 2, rad]], out = [[1, vent, w.T], [2, up, Ti]], gains = [];
    let n = 3; if (d.roof === 'double') { n = 4; links.push([3, 0, 5]); out.push([3, SKY + 10, w.T], [0, 10, w.T]); gains.push([3, soak]); } else { out.push([0, SKY, w.T]); gains.push([0, soak]); }
    const T = balance(n, links, out, gains); return { into: A * up * (T[2] - Ti), sheet: T[0], space: T[1], top: n === 4 ? T[3] : null };
  }
  // One day, after enough days the same for the house to settle. heatTo: a heater keeps the room at least this warm.
  function day(d, name, heatTo) {
    const wallU = d.wallBatts ? 0.5 : d.wall === 'brick' ? 1.8 : 2.4, glassU = d.glass === 'double' ? 2.8 : 5.8, let_ = d.glass === 'double' ? 0.62 : 0.76, dt = 300, LINK = 700;
    let T = 25, B = 25, out = [], used = 0; if (name === 'winter') T = B = 14;
    for (let round = 0; round < 8; round++) {
      out = []; used = 0;
      for (let i = 0; i <= 288; i++) {
        const h = i / 12, w = weather(name, h % 24), R = roofFlow(d, w, T), skin = w.T + 0.5 * w.window / SKY; // sunlight warms the outside of the walls too
        const cool = d.night && name === 'summer' && (h >= 19 || h <= 8) && w.T < T, flow = { roof: R.into, sun: AREA.window * let_ * w.window * (d.shade ? DAYS[name].shaded : 1), glass: AREA.window * glassU * (w.T - T), wall: AREA.wall * wallU * (skin - (d.wall === 'brick' ? B : T)), air: (90 + (cool ? 1200 : 0)) * (w.T - T), floor: 60 * (w.T - T) };
        out.push({ h, T, B, out: w.T, sheet: R.sheet, space: R.space, top: R.top, flow, heater: 0 }); if (i === 288) break;
        let q = flow.roof + flow.sun + flow.glass + flow.air + flow.floor; if (d.wall === 'brick') { const x = LINK * (B - T); q += x; B += (flow.wall - x) * dt / HEAVY; } else q += flow.wall;
        T += q * dt / LIGHT; if (heatTo !== undefined && T < heatTo) { const J = (heatTo - T) * LIGHT; used += J; out[out.length - 1].heater = J / dt; T = heatTo; }
      }
    }
    const temps = out.map(p => p.T), hot = Math.max(...temps); return { points: out, hot, cold: Math.min(...temps), at: out[temps.indexOf(hot)].h, kWh: used / 3.6e6 };
  }
  const summer = list => day(build(list), 'summer'), WARM = 18, winter = list => day(build(list), 'winter', WARM);
  const TOKENS = 12, GOAL = { hot: 35, kWh: 55 };

  const api = { solve, balance, NOON, FLIES, tent, BASE, CHANGES, DAYS, build, price, clash, weather, roofFlow, day, summer, winter, WARM, TOKENS, GOAL };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HeatHouse = api;
})(typeof window !== 'undefined' ? window : globalThis);
