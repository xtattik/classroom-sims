// Equilibrium systems and the maths behind them, shared by the Equilibrium Sandbox and the ICE Table Trainer.
// Concentrations in mol/L, amounts in mol, temperatures in °C (kelvin inside).
// K changes with temperature by the van 't Hoff equation; K0 at T0 are rounded textbook values.
(function (root) {
  'use strict';
  const R = 8.314e-3, kelvin = c => c + 273.15;
  // sp: [name, coefficient] with negative coefficients for reactants. start: usual starting amounts (mol). u: mol per drawn particle.
  const SYS = {
    n2o4: { name: 'N₂O₄ ⇌ 2NO₂', sp: [['N₂O₄', -1], ['NO₂', 2]], dH: 57, K0: 0.0060, T0: 25, T: [20, 100], Tstart: 75, start: [0.10, 0], V: [0.5, 1, 2], u: 0.0025, add: 0.02, look: 'N₂O₄ is colourless and NO₂ is brown.' },
    hi: { name: 'H₂ + I₂ ⇌ 2HI', sp: [['H₂', -1], ['I₂', -1], ['HI', 2]], dH: -12.5, K0: 55, T0: 450, T: [300, 700], Tstart: 450, start: [1, 1, 0], V: [0.5, 1, 2], u: 0.04, add: 0.4, look: 'I₂ gas is purple. The others are colourless.' },
    nh3: { name: 'N₂ + 3H₂ ⇌ 2NH₃', sp: [['N₂', -1], ['H₂', -3], ['NH₃', 2]], dH: -92, K0: 0.50, T0: 400, T: [300, 600], Tstart: 400, start: [1, 3, 0], V: [0.5, 1, 2], u: 0.05, add: 0.5, look: 'All three gases are colourless.' },
    so3: { name: '2SO₂ + O₂ ⇌ 2SO₃', sp: [['SO₂', -2], ['O₂', -1], ['SO₃', 2]], dH: -197, K0: 280, T0: 727, T: [650, 850], Tstart: 750, start: [0.4, 0.2, 0], V: [0.5, 1, 2], u: 0.01, add: 0.1, look: 'All three gases are colourless.' },
    pcl5: { name: 'PCl₅ ⇌ PCl₃ + Cl₂', sp: [['PCl₅', -1], ['PCl₃', 1], ['Cl₂', 1]], dH: 88, K0: 0.042, T0: 250, T: [200, 320], Tstart: 260, start: [0.10, 0, 0], V: [0.5, 1, 2], u: 0.0025, add: 0.02, look: 'Cl₂ is pale yellow-green. The others are colourless.' },
    co: { name: 'CO + H₂O ⇌ CO₂ + H₂', sp: [['CO', -1], ['H₂O', -1], ['CO₂', 1], ['H₂', 1]], dH: -41, K0: 1.0, T0: 830, T: [400, 900], Tstart: 600, start: [0.6, 0.6, 0, 0], V: [0.5, 1, 2], u: 0.02, add: 0.2, look: 'All four gases are colourless (the water is steam).' },
    fescn: { name: 'Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺', sp: [['Fe³⁺', -1], ['SCN⁻', -1], ['FeSCN²⁺', 1]], dH: -20, K0: 120, T0: 25, T: [5, 60], Tstart: 25, start: [0.0005, 0.0003, 0], V: [0.1, 0.2], u: 0.00001, add: 0.0001, aq: true, look: 'Fe³⁺ is pale yellow, SCN⁻ is colourless and FeSCN²⁺ is blood red.' },
  };
  Object.keys(SYS).forEach(k => { SYS[k].key = k; });
  const exo = s => s.dH < 0;
  const K = (s, T) => s.K0 * Math.exp(-s.dH / R * (1 / kelvin(T) - 1 / kelvin(s.T0)));
  // the temperature at which a system has a given K
  const tempFor = (s, k) => 1 / (1 / kelvin(s.T0) - R * Math.log(k / s.K0) / s.dH) - 273.15;
  const prod = (s, c, sign) => s.sp.reduce((p, [, v], i) => (Math.sign(v) === sign ? p * Math.pow(Math.max(0, c[i]), Math.abs(v)) : p), 1);
  function Q(s, c) { const top = prod(s, c, 1), bottom = prod(s, c, -1); return bottom === 0 ? (top === 0 ? NaN : Infinity) : top / bottom; }
  // furthest the reaction can go each way before something runs out
  function limits(s, c) {
    let lo = -Infinity, hi = Infinity;
    s.sp.forEach(([, v], i) => { if (v < 0) hi = Math.min(hi, c[i] / -v); else lo = Math.max(lo, -c[i] / v); });
    return [lo, hi];
  }
  function root1(f, lo, hi) { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; }
  const shift = (s, c, x) => c.map((v, i) => Math.max(0, v + s.sp[i][1] * x));
  // x (mol/L of a coefficient-1 substance that reacts, forwards positive) that brings c to equilibrium
  function extent(s, c, k) { const [lo, hi] = limits(s, c); return root1(x => { const d = shift(s, c, x); return prod(s, d, 1) - k * prod(s, d, -1); }, lo, hi); }
  const settle = (s, c, k) => shift(s, c, extent(s, c, k));

  // A sealed container you can disturb. One-step rate laws, so forward rate = kf[A]^a[B]^b.
  function reactor(key, o) {
    o = o || {};
    const s = SYS[key], T0 = o.T === undefined ? s.Tstart : o.T;
    const r = { s, n: (o.n || s.start).slice(), V: o.V || (s.aq ? s.V[0] : 1), T: T0, cat: false, t: 0, hist: [], marks: [], since: 0, fwd: 0, rev: 0 };
    // pick kf and kr so that a normal mixture settles in a few seconds
    const kRef = K(s, T0), ce = settle(s, r.n.map(v => v / r.V), kRef);
    const slope = (() => { const e = Math.max(...ce) * 1e-4, f = x => { const d = shift(s, ce, x); return kRef * prod(s, d, -1) - prod(s, d, 1); }; return (f(-e) - f(e)) / (2 * e); })();
    const kr0 = (o.speed || 0.45) / slope;
    r.conc = () => r.n.map(v => v / r.V);
    r.K = () => K(s, r.T);
    r.Q = () => Q(s, r.conc());
    // both directions speed up when heated; the endothermic one speeds up more
    r.ks = () => {
      const g = Math.exp(20 / R * (1 / kelvin(T0) - 1 / kelvin(r.T))) * (r.cat ? 4 : 1), ratio = r.K() / kRef;
      return exo(s) ? [kRef * kr0 * g, kr0 * g / ratio] : [kRef * kr0 * g * ratio, kr0 * g];
    };
    r.rates = () => { const [kf, kr] = r.ks(), c = r.conc(); return [kf * prod(s, c, -1), kr * prod(s, c, 1)]; };
    r.log = () => { const [f, b] = r.rates(); r.hist.push({ t: r.t, c: r.conc(), f, b }); if (r.hist.length > 1500) r.hist.shift(); };
    r.step = dt => {
      if (!(dt > 0)) return;
      const [kf, kr] = r.ks(), [lo, hi] = limits(s, r.n), [f0, b0] = r.rates();
      // backward Euler: steady however fast the reaction is
      const x = root1(y => { const c = shift(s, r.n, y).map(v => v / r.V); return y - dt * r.V * (kf * prod(s, c, -1) - kr * prod(s, c, 1)); }, lo, hi);
      r.n = shift(s, r.n, x); r.t += dt; r.since += dt;
      const same = Math.min(f0, b0) * r.V * dt;     // turnover: reactions that cancel out
      r.fwd = Math.max(0, x) + same; r.rev = Math.max(0, -x) + same;
      if (!r.hist.length || r.t - r.hist[r.hist.length - 1].t > 0.08) r.log();
    };
    r.settled = () => { const q = r.Q(); return q > 0 && q < Infinity && Math.abs(Math.log(q / r.K())) < 0.015; };
    r.run = secs => { for (let t = 0; t < secs; t += 0.05) r.step(0.05); };
    r.change = (label, fn) => { r.log(); fn(); r.log(); const m = r.marks[r.marks.length - 1]; if (!(m && m.label === label && r.since < 1)) r.marks.push({ t: r.t, label }); r.since = 0; };
    r.add = (i, amount) => r.change(`${amount > 0 ? 'added' : 'removed'} ${s.sp[i][0]}`, () => { r.n[i] = Math.max(0, r.n[i] + amount); });
    r.volume = V => r.change(s.aq ? 'water added' : V < r.V ? 'volume made smaller' : 'volume made bigger', () => { r.V = V; });
    r.temp = T => r.change(T > r.T ? 'heated' : 'cooled', () => { r.T = T; });
    r.catalyst = on => r.change(on ? 'catalyst added' : 'catalyst removed', () => { r.cat = on; });
    r.log();
    return r;
  }

  // ---- showing numbers -----------------------------------------------------------------------------
  const sup = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]);
  function sf(v, n) {
    n = n || 2; if (v === Infinity) return 'infinitely large'; if (!v) return '0'; if (Number.isNaN(v)) return 'not defined';
    let e = Math.floor(Math.log10(Math.abs(v))); if (+(Math.abs(v) / Math.pow(10, e)).toPrecision(n) >= 10) e++;
    if (e < -3 || e > 4) return `${(v / Math.pow(10, e)).toFixed(n - 1)} × 10${sup(e)}`;
    return e >= n ? String(Math.round(+v.toPrecision(n))) : v.toFixed(Math.max(0, n - 1 - e));
  }
  const frac = (top, bottom) => `<span class="frac"><span>${top}</span><span>${bottom}</span></span>`;
  const term = ([name, v], val) => { const p = Math.abs(v); return `${val === undefined ? `[${name}]` : val}${p > 1 ? `<sup>${p}</sup>` : ''}`; };
  // the equilibrium expression as HTML, with symbols or with numbers
  function expr(s, vals) {
    const side = sign => s.sp.map((x, i) => [x, i]).filter(([x]) => Math.sign(x[1]) === sign).map(([x, i]) => term(x, vals && vals[i])).join(vals ? ' × ' : ' ');
    return frac(side(1), side(-1));
  }
  const api = { SYS, K, Q, tempFor, exo, limits, extent, settle, shift, reactor, sf, sup, frac, expr, kelvin };
  if (typeof document !== 'undefined') {
    const st = document.createElement('style');
    st.textContent = '.frac { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; margin: 0 4px; line-height: 1.5; } .frac > span:first-child { border-bottom: 2px solid currentColor; padding: 0 6px 1px; } .frac > span:last-child { padding: 1px 6px 0; } .frac sup { line-height: 0; }';
    document.head.appendChild(st);
  }
  if (typeof module !== 'undefined') module.exports = api; else root.Equil = api;
})(this);
