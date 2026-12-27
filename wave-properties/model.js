// Wave Properties Lab (Stage 6): a travelling wave, moving right, and the two graphs you can draw of it.
(function (root) {
  'use strict';
  const TAU = 2 * Math.PI;
  // Displacement of the particle whose rest position is x (m), at time t (s). Positive is up, or forward.
  const y = (w, x, t) => w.A * Math.sin(TAU * (t / w.T - x / w.L) + (w.p || 0));
  const speed = w => w.L / w.T;
  // How squashed a longitudinal wave is at x: positive in a compression (neighbours crowd in).
  const squash = (w, x, t) => -(y(w, x + 0.001, t) - y(w, x - 0.001, t)) / 0.002;
  const velocity = (w, x, t) => (y(w, x, t + 0.0005) - y(w, x, t - 0.0005)) / 0.001;
  const slope = (w, x, t) => -squash(w, x, t);
  // Which way is the particle moving right now?
  const direction = (w, x, t) => { const v = velocity(w, x, t); return Math.abs(v) < 0.02 * TAU * w.A / w.T ? 'still' : v > 0 ? 'up' : 'down'; };
  // Positions between 0 and len where the displacement is zero and crossing downwards (compressions) or upwards.
  function crossings(w, t, len, down) {
    const out = [];
    for (let x = 0.0005; x < len; x += 0.001) { const a = y(w, x, t), b = y(w, x + 0.001, t); if (down ? a > 0 && b <= 0 : a < 0 && b >= 0) out.push(+(x + 0.0005).toFixed(2)); }
    return out;
  }
  const api = { y, speed, squash, velocity, slope, direction, crossings };
  root.WPModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
