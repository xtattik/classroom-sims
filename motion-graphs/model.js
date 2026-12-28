// Motion Graphs: straight-line motion made of parts with constant acceleration. No drawing, so it can be tested.
(function (root) {
  'use strict';
  // parts: [[seconds, acceleration], ...], starting at position x0 with velocity u.
  function trip(x0, u, parts) {
    let t = 0, x = x0, v = u;
    const list = parts.map(([T, a]) => { const s = { t0: t, T, a, x0: x, v0: v }; t += T; x += v * T + a * T * T / 2; v += a * T; return s; });
    return { x0, u, T: t, list };
  }
  function at(tr, t) {
    const s = tr.list.find(p => t < p.t0 + p.T - 1e-9) || tr.list[tr.list.length - 1], w = Math.max(0, Math.min(s.T, t - s.t0));
    return { x: s.x0 + s.v0 * w + s.a * w * w / 2, v: s.v0 + s.a * w, a: s.a };
  }
  // Displacement and distance travelled from time 0 to time t. Distance counts both directions as positive.
  function travel(tr, t) {
    let distance = 0;
    for (const s of tr.list) {
      const w = Math.max(0, Math.min(s.T, t - s.t0)); if (!w) continue;
      const stop = s.a ? -s.v0 / s.a : -1, cut = stop > 0 && stop < w ? [0, stop, w] : [0, w];
      for (let i = 1; i < cut.length; i++) { const f = u => s.v0 * u + s.a * u * u / 2; distance += Math.abs(f(cut[i]) - f(cut[i - 1])); }
    }
    return { displacement: at(tr, t).x - tr.x0, distance };
  }
  // Positions read every dt seconds, and what can be worked out from them.
  function table(tr, dt) {
    const n = Math.round(tr.T / dt), x = [], v = [], a = [];
    for (let i = 0; i <= n; i++) x.push(+at(tr, i * dt).x.toFixed(4));
    for (let i = 0; i < n; i++) v.push(+((x[i + 1] - x[i]) / dt).toFixed(4));
    for (let i = 0; i < n - 1; i++) a.push(+((v[i + 1] - v[i]) / dt).toFixed(4));
    return { dt, x, v, a };
  }
  const M = { trip, at, travel, table };
  if (typeof module !== 'undefined') module.exports = M; else root.MotionModel = M;
})(this);
