// Transformer Lab model. SI units, rms values.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.TransformerModel = m; })(this, function () {
  'use strict';
  const vs = (vp, np, ns) => vp * ns / np;
  // Ideal transformer feeding lamps that each take `each` watts.
  const load = (vp, ratio, lamps, each) => { const s = vp * ratio, P = lamps * each; return { vs: s, is: P / s, ip: P / vp, P }; };
  // A real 240 V to 12 V transformer feeding a 1.2 ohm heater lamp. wind: apart or over; wire: thin or thick; core: solid or lam.
  function real(o) {
    const k = o.wind === 'over' ? 0.99 : 0.8, rw = o.wire === 'thick' ? 0.02 : 0.15, eddy = o.core === 'lam' ? 2.5 : 25, R = 1.2, V = 12 * k * R / (R + rw), I = V / R, out = V * I, cu = I * I * rw, pin = out + cu + eddy;
    return { k, V, I, out, cu, eddy, pin, eff: out / pin };
  }
  const line = (P, V, R) => { const I = P / V, loss = I * I * R; return { I, loss, frac: loss / P }; };
  return { vs, load, real, line };
});
