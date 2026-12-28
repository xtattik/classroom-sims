// Collision Track: two carts on a straight, friction-free track. Right is positive; cart 1 starts on the left.
// e is the bounciness: 1 = elastic, 0 = the carts stick together.
(function (root) {
  'use strict';
  const collide = (m1, u1, m2, u2, e) => {
    if (u1 <= u2) return { hit: false, v1: u1, v2: u2 };
    const P = m1 * u1 + m2 * u2, M = m1 + m2, gap = e * (u1 - u2);
    return { hit: true, v1: (P - m2 * gap) / M, v2: (P + m1 * gap) / M };
  };
  // two carts at rest (or moving together at u) pushed apart by a spring that releases E joules
  const explode = (m1, m2, E, u) => {
    u = u || 0;
    const rel = Math.sqrt(2 * E * (m1 + m2) / (m1 * m2));
    return { hit: true, v1: u - rel * m2 / (m1 + m2), v2: u + rel * m1 / (m1 + m2) };
  };
  const momentum = (m1, a, m2, b) => m1 * a + m2 * b;
  const kinetic = (m1, a, m2, b) => 0.5 * m1 * a * a + 0.5 * m2 * b * b;
  const classify = (m1, u1, m2, u2, v1, v2) => {
    const K = kinetic(m1, u1, m2, u2), after = kinetic(m1, v1, m2, v2);
    if (Math.abs(after - K) <= 0.001 * Math.max(1, K)) return 'elastic';
    return Math.abs(v1 - v2) < 1e-6 ? 'stick' : 'inelastic';
  };
  const api = { collide, explode, momentum, kinetic, classify };
  if (typeof module !== 'undefined') module.exports = api; else root.CollisionModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
