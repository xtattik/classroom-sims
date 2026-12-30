// Uncertainty Trainer model: readings with error bars, and the lines that fit them.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.FitModel = m; })(this, function () {
  'use strict';
  // m: true gradient, c: true intercept, dy: the uncertainty in every reading, label: what the gradient should be compared with.
  const SETS = {
    spring: { n: 'Stretching a spring', xl: 'force (N)', yl: 'stretch (cm)', x0: 0, x1: 6, y1: 24, dx: 1, ty: 4, xs: [1, 2, 3, 4, 5], m: 3.4, c: 0, dy: 1, dp: 1, u: 'cm N⁻¹', say: 'The packet says the spring stretches', fake: 1.35 },
    pendulum: { n: 'Timing a pendulum', xl: 'length (m)', yl: 'period² (s²)', x0: 0, x1: 1.2, y1: 5, dx: 0.2, ty: 1, xs: [0.2, 0.4, 0.6, 0.8, 1], m: 4.03, c: 0, dy: 0.22, dp: 2, u: 's² m⁻¹', say: 'If g is 9.8 m s⁻², the gradient should be' },
    resistor: { n: 'Testing a resistor', xl: 'current (A)', yl: 'voltage (V)', x0: 0, x1: 0.6, y1: 10, dx: 0.1, ty: 2, xs: [0.1, 0.2, 0.3, 0.4, 0.5], m: 15, c: 0, dy: 0.45, dp: 1, u: 'Ω', say: 'The stripes on the resistor say', fake: 1.3 },
    trolley: { n: 'Pulling a trolley', xl: 'net force (N)', yl: 'acceleration (m s⁻²)', x0: 0, x1: 3, y1: 6, dx: 0.5, ty: 1, xs: [0.5, 1, 1.5, 2, 2.5], m: 1.67, c: 0, dy: 0.28, dp: 2, u: 'kg⁻¹', say: 'From its mass, the gradient should be', fake: 0.7 },
    photo: { n: 'Photoelectric effect', xl: 'frequency (× 10¹⁴ Hz)', yl: 'maximum kinetic energy (eV)', x0: 5, x1: 10, y1: 2.5, dx: 1, ty: 0.5, xs: [5.5, 6.5, 7.5, 8.5, 9.5], m: 0.414, c: -1.9, dy: 0.1, dp: 2, u: 'eV per 10¹⁴ Hz', say: 'From Planck’s constant, the gradient should be' },
  };
  function best(p) { const n = p.length, mx = p.reduce((s, q) => s + q[0], 0) / n, my = p.reduce((s, q) => s + q[1], 0) / n; let a = 0, b = 0; p.forEach(q => { a += (q[0] - mx) * (q[1] - my); b += (q[0] - mx) ** 2; }); const m = a / b; return { m, c: my - m * mx }; }
  const errs = (p, i, e) => (Array.isArray(e) ? e[i] : e);
  // Which bars does the line miss? slack lets a line that only just touches count.
  const missed = (p, e, L, slack) => p.map((q, i) => i).filter(i => Math.abs(L.m * p[i][0] + L.c - p[i][1]) > errs(p, i, e) * (1 + (slack || 0)) + 1e-12);
  // The steepest line touches the bottom of one bar and the top of a later one. The shallowest is the other way round.
  function limits(p, e) {
    let hi = null, lo = null;
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) [1, -1].forEach(s => {
      const a = p[i][1] - s * errs(p, i, e), b = p[j][1] + s * errs(p, j, e), m = (b - a) / (p[j][0] - p[i][0]), L = { m, c: a - m * p[i][0] };
      if (missed(p, e, L, 1e-9).length) return; if (!hi || m > hi.m) hi = L; if (!lo || m < lo.m) lo = L;
    });
    return hi && { hi, lo, half: (hi.m - lo.m) / 2 };
  }
  const rnd = (v, dp) => +v.toFixed(dp);
  // Readings from the true line, each off by less than its bar. Asked again until the lines leave room to work with.
  function take(key, r) {
    const S = SETS[key], room = S.dy * 2 / (S.xs[4] - S.xs[0]);
    for (let k = 0; k < 4000; k++) {
      const p = S.xs.map(x => [x, rnd(S.m * x + S.c + (r() * 2 - 1) * 0.85 * S.dy, S.dp)]), lim = limits(p, S.dy); if (!lim || lim.half < room * 0.4 || lim.half > room * 0.8 || p.some(q => q[1] < S.dy * 0.2)) continue;
      const b = best(p), fake = S.fake && r() < 0.5, cmp = +(S.m * (fake ? S.fake : 1)).toPrecision(3), off = Math.abs(cmp - b.m) / lim.half; if (missed(p, S.dy, b).length || (fake ? off < 1.5 : off > 0.8)) continue;
      return Object.assign({ key, p, cmp, agrees: !fake, best: b, lim }, S);
    }
    throw new Error('no readings for ' + key);
  }
  // Judge a line drawn by hand.
  function judge(D, kind, L) {
    const miss = missed(D.p, D.dy, L, 0.12), span = D.lim.hi.m - D.lim.lo.m; if (miss.length) return { ok: false, miss };
    if (kind === 'best') { const mid = (D.x0 + D.x1) / 2, up = (L.m - D.best.m) * mid + L.c - D.best.c, t = (L.m - D.best.m) / span; if (Math.abs(t) > 0.22) return { ok: false, miss, why: t > 0 ? 'steep' : 'flat' }; if (Math.abs(up) > D.dy * 0.4) return { ok: false, miss, why: up > 0 ? 'high' : 'low' }; return { ok: true, miss }; }
    const gap = kind === 'hi' ? D.lim.hi.m - L.m : L.m - D.lim.lo.m; return gap > span * 0.14 ? { ok: false, miss, why: 'more' } : { ok: true, miss };
  }
  return { SETS, best, missed, limits, take, judge };
});
