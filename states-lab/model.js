// States of Matter Lab: heat, temperature and state, plus the rules for the build-a-model tests.
// Plain JavaScript, no build. Works in the browser (window.StatesModel) and in Node (module.exports).
(function (root) {
  'use strict';

  // m, b: melting and boiling points at sea level (°C). cs, cl, cg: joules to warm 1 g of solid, liquid or gas by 1 °C.
  // Lf, Lv: joules to melt or boil 1 g.
  const SUBS = {
    water: { name: 'Water', m: 0, b: 100, cs: 2.1, cl: 4.18, cg: 2.0, Lf: 334, Lv: 2256 },
    ethanol: { name: 'Ethanol', m: -114, b: 78, cs: 2.4, cl: 2.4, cg: 1.6, Lf: 104, Lv: 854 },
    mercury: { name: 'Mercury', m: -39, b: 357, cs: 0.14, cl: 0.14, cg: 0.1, Lf: 11.4, Lv: 295 },
    naphthalene: { name: 'Naphthalene (mothballs)', m: 80, b: 218, cs: 1.3, cl: 1.7, cg: 1.5, Lf: 148, Lv: 338 },
    oxygen: { name: 'Oxygen', m: -219, b: -183 },
    gallium: { name: 'Gallium', m: 30, b: 2229 },
    copper: { name: 'Copper', m: 1085, b: 2560 },
  };
  const START = -20, POWER = 3; // the ice starts at -20 °C; each gram gets 3 J every second (300 W for 100 g)

  // The state of 1 g that starts as a solid at t0 after q joules. solid + liquid + gas = 1.
  // speeding: heat that raised the temperature. apart: heat that pulled particles apart.
  function heat(sub, t0, q) {
    const s = typeof sub === 'string' ? SUBS[sub] : sub, out = { T: t0, solid: 1, liquid: 0, gas: 0, phase: 'solid', speeding: 0, apart: 0 };
    let left = q;
    const warm = (to, c, phase) => { const need = (to - out.T) * c, use = Math.min(left, need); out.phase = phase; out.T += use / c; out.speeding += use; left -= use; return left > 0; };
    const change = (L, a, b, phase) => { const use = Math.min(left, L); out.phase = phase; out[b] = use / L; out[a] = 1 - use / L; out.apart += use; left -= use; return left > 0; };
    if (!warm(s.m, s.cs, 'solid')) return out;
    if (!change(s.Lf, 'solid', 'liquid', 'melting')) return out;
    if (!warm(s.b, s.cl, 'liquid')) return out;
    if (!change(s.Lv, 'liquid', 'gas', 'boiling')) return out;
    out.phase = 'gas'; out.T += left / s.cg; out.speeding += left;
    return out;
  }
  // Heat needed to reach each corner of the heating curve: start of melting, end of melting, start of boiling, end of boiling.
  function corners(sub, t0) {
    const s = typeof sub === 'string' ? SUBS[sub] : sub, a = (s.m - t0) * s.cs, b = a + s.Lf, c = b + (s.b - s.m) * s.cl;
    return [a, b, c, c + s.Lv];
  }
  const stateAt = (key, T) => (T < SUBS[key].m ? 'solid' : T < SUBS[key].b ? 'liquid' : 'gas');

  // How fast to draw the particles (pixels per second, along each direction). It depends only on temperature, never on the state.
  // Real particles speed up by about 17% from 0 °C to 100 °C. The change is bigger here so that it can be seen.
  const speed = T => Math.max(12, Math.min(110, 43 + 0.32 * T));

  // An imaginary substance: a stronger pull between its particles means higher melting and boiling points.
  const pullPoints = e => ({ m: -200 + 120 * e, b: -60 + 160 * e });
  const pullState = (e, T) => { const p = pullPoints(e); return T < p.m ? 'solid' : T < p.b ? 'liquid' : 'gas'; };

  // ---- build a particle model ----
  const REAL = {
    copper: { state: 'solid', room: 'keeps', squash: 'no', lid: 'stays' },
    water: { state: 'liquid', room: 'bottom', squash: 'no', lid: 'stays' },
    air: { state: 'gas', room: 'fills', squash: 'lots', lid: 'leaves' },
  };
  const BEST = { copper: { space: 'touch', order: 'rows', move: 'vibrate' }, water: { space: 'touch', order: 'jumble', move: 'slide' }, air: { space: 'far', order: 'jumble', move: 'fly' } };
  const TESTS = ['room', 'squash', 'lid'];
  // What a model does in each test follows from the student's choices.
  function behave(c) {
    return { room: { vibrate: 'keeps', slide: 'bottom', fly: 'fills' }[c.move], squash: { touch: 'no', gaps: 'bit', far: 'lots' }[c.space], lid: c.move === 'fly' ? 'leaves' : 'stays' };
  }
  function judge(kind, c) {
    const got = behave(c), real = REAL[kind], fails = TESTS.filter(t => got[t] !== real[t]);
    return { got, fails, order: c.order === BEST[kind].order, solved: !fails.length && c.order === BEST[kind].order };
  }

  // Mystery curves. dir -1 is cooling. stop: joules per gram shown.
  const CURVES = [
    { key: 'ethanol', dir: 1, from: -150, stop: 1000, ymin: -160, ymax: 120, step: 20 },
    { key: 'naphthalene', dir: -1, from: 20, stop: 847, ymin: 0, ymax: 260, step: 20 },
    { key: 'mercury', dir: 1, from: -100, stop: 135, ymin: -120, ymax: 400, step: 40 },
  ];
  // Points [joules, °C] along a curve.
  function curve(c, n) {
    const out = []; n = n || 240;
    for (let i = 0; i <= n; i++) { const q = c.stop * i / n; out.push([q, heat(c.key, c.from, c.dir > 0 ? q : c.stop - q).T]); }
    return out;
  }

  const api = { SUBS, START, POWER, REAL, BEST, TESTS, CURVES, heat, corners, stateAt, speed, pullPoints, pullState, behave, judge, curve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StatesModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
