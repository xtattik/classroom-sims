// Distillation Lab: the numbers.
(function (root) {
  'use strict';
  // ethanol and water at 101.3 kPa: [fraction of ethanol in the liquid, boiling temperature, fraction in the vapour] (by moles)
  const VLE = [[0, 100, 0], [0.019, 95.5, 0.17], [0.0721, 89, 0.3891], [0.0966, 86.7, 0.4375], [0.1238, 85.3, 0.4704], [0.1661, 84.1, 0.5089], [0.2337, 82.7, 0.5445], [0.2608, 82.3, 0.558],
    [0.3273, 81.5, 0.5826], [0.3965, 80.7, 0.6122], [0.5079, 79.8, 0.6564], [0.5732, 79.3, 0.6841], [0.6763, 78.74, 0.7385], [0.7472, 78.41, 0.7815], [0.8943, 78.15, 0.8943], [1, 78.3, 1]];
  function at(x, col) {
    x = Math.max(0, Math.min(1, x));
    for (let i = 1; i < VLE.length; i++) if (x <= VLE[i][0]) { const a = VLE[i - 1], b = VLE[i]; return a[col] + (b[col] - a[col]) * (x - a[0]) / (b[0] - a[0]); }
    return VLE[VLE.length - 1][col];
  }
  const boil = x => at(x, 1), vapour = x => at(x, 2);
  // a column with n stages: each stage condenses the vapour and boils it again, so it gets richer each time
  // the liquid that would give off vapour with fraction y: used to read the thermometer at the top
  function liquidFor(y) { let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (vapour(mid) < y) lo = mid; else hi = mid; } return lo; }
  function top(x, n) {
    let liquid = x; for (let i = 1; i < n; i++) liquid = vapour(liquid);
    let y = vapour(liquid);
    // a column can't stay full of ethanol vapour once the flask has almost run out
    if (n > 1) y = Math.max(vapour(x), y * Math.min(1, x / 0.04));
    return { y, T: boil(liquidFor(y)) };
  }
  const COLUMNS = { none: { stages: 1, label: 'no column (simple distillation)' }, short: { stages: 4, label: 'short column' }, tall: { stages: 12, label: 'tall column' } };
  // Distil 100 portions of a mixture that starts with fraction x0 of ethanol. Stops when 6 portions are left.
  // rows[i] is the moment when i portions have been collected.
  function run(x0, stages) {
    let e = 100 * x0, all = 100;
    const rows = [], h = 0.05;
    for (let i = 0; i <= 94; i++) {
      const x = e / all, t = top(x, stages);
      rows.push({ x, y: t.y, T: t.T, collected: i });
      for (let k = 0; k < 1 / h; k++) { const y = Math.min(top(e / all, stages).y, e / h / all); const take = Math.min(e, y * h); e -= take; all -= h; }
    }
    return rows;
  }
  // average fraction of ethanol collected between two moments of a run
  const average = (rows, from, to) => (to <= from ? 0 : (rows[from].x * (100 - from) - rows[to].x * (100 - to)) / (to - from));

  // a few molecules found in crude oil, with their boiling points in °C
  const OIL = [
    { key: 'propane', name: 'propane', carbons: 3, boil: -42, cut: 'gas' },
    { key: 'octane', name: 'octane', carbons: 8, boil: 126, cut: 'petrol' },
    { key: 'dodecane', name: 'dodecane', carbons: 12, boil: 216, cut: 'kerosene' },
    { key: 'hexadecane', name: 'hexadecane', carbons: 16, boil: 287, cut: 'diesel' },
    { key: 'c25', name: 'a 25-carbon chain', carbons: 25, boil: 400, cut: 'oil' },
    { key: 'c45', name: 'a 45-carbon chain', carbons: 45, boil: 540, cut: 'bitumen' },
  ];
  // outlets of the tower from the top down, each with the temperature there
  const CUTS = [
    { key: 'gas', name: 'refinery gas', T: 25, use: 'bottled gas for barbecues' },
    { key: 'petrol', name: 'petrol', T: 100, use: 'cars' },
    { key: 'kerosene', name: 'kerosene', T: 180, use: 'jet fuel' },
    { key: 'diesel', name: 'diesel', T: 260, use: 'trucks and tractors' },
    { key: 'oil', name: 'heavy oil', T: 370, use: 'lubricants and ship fuel' },
    { key: 'bitumen', name: 'bitumen', T: 420, use: 'road surfaces' },
  ];
  // vapour enters near the bottom at about 370 °C. It rises until the tower is cool enough for it to condense.
  function outlet(boilsAt) {
    if (boilsAt >= 420) return 'bitumen';
    for (let i = CUTS.length - 2; i >= 1; i--) if (boilsAt > CUTS[i].T) return CUTS[i].key;
    return 'gas';
  }

  // the sand and salt practical: what the balance says, given what the student did
  function practical(sample, sandShare, done) {
    const sand = sample * sandShare, salt = sample - sand;
    const stuck = done.rinse ? 0.004 * salt : 0.11 * salt;       // salt left soaked into the sand
    const water = done.dry ? 0 : 0.22 * sand;                    // water left in damp sand
    const sandMass = sand - 0.004 * sand + stuck + water, saltMass = salt - stuck - 0.006 * salt;
    return { sand: +sandMass.toFixed(2), salt: +saltMass.toFixed(2), truth: { sand: +(100 * sandShare).toFixed(1), salt: +(100 - 100 * sandShare).toFixed(1) } };
  }
  const percent = (part, whole) => 100 * part / whole;
  const api = { boil, vapour, top, run, average, COLUMNS, OIL, CUTS, outlet, practical, percent };
  if (typeof module !== 'undefined') module.exports = api; else root.DistilModel = api;
})(this);
