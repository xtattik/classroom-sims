// Tension Lab: the physics, with no drawing, so that it can be tested. SI units, g = 9.8.
(function (root) {
  'use strict';
  const g = 9.8, RAD = Math.PI / 180;
  // Three masses: m1 hangs from a knot, m2 and m3 hang over pulleys at the same height on the left and right.
  // Returns the settled rope angles from vertical (degrees), or what goes wrong.
  function knot(m1, m2, m3) {
    if (m1 >= m2 + m3 - 1e-9) return { state: 'falls' };
    if (m1 * m1 + m2 * m2 <= m3 * m3 + 1e-9) return { state: 'right' }; // the knot is dragged up to the right pulley
    if (m1 * m1 + m3 * m3 <= m2 * m2 + 1e-9) return { state: 'left' };
    const a = Math.acos((m1 * m1 + m2 * m2 - m3 * m3) / (2 * m1 * m2)) / RAD;
    const b = Math.acos((m1 * m1 + m3 * m3 - m2 * m2) / (2 * m1 * m3)) / RAD;
    return { state: 'ok', a, b };
  }
  // Tensions in two ropes holding a weight W, at angles a (left) and b (right) from vertical.
  function ropes(W, a, b) {
    const s = Math.sin((a + b) * RAD);
    return { left: W * Math.sin(b * RAD) / s, right: W * Math.sin(a * RAD) / s };
  }
  // Atwood machine: two masses over one pulley.
  const atwood = (m1, m2) => ({ a: Math.abs(m1 - m2) * g / (m1 + m2), T: 2 * m1 * m2 * g / (m1 + m2) });
  // A block on a smooth table pulled by a hanging mass.
  const table = (block, hang) => ({ a: hang * g / (block + hang), T: block * hang * g / (block + hang) });
  // A lift cable: a is positive when the acceleration is upwards.
  const lift = (m, a) => m * (g + a);
  const T = { g, RAD, knot, ropes, atwood, table, lift };
  if (typeof module !== 'undefined') module.exports = T; else root.TensionModel = T;
})(this);
