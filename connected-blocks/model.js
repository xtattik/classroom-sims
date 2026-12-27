// Connected Blocks: a line of blocks on a flat floor, with no drawing, so that it can be tested.
// A force F drives to the right and a force R pushes or pulls back to the left. mu is the same for every block.
(function (root) {
  'use strict';
  const g = 9.8;
  // o: { masses:[kg, left to right], F, R, mu }
  function solve(o) {
    const mu = o.mu || 0, R = o.R || 0, M = o.masses.reduce((s, m) => s + m, 0), grip = mu * g * M, drive = o.F - R;
    const moves = Math.abs(drive) > grip + 1e-9, dir = moves ? Math.sign(drive) : 0;
    const a = moves ? (drive - dir * grip) / M : 0;
    const friction = o.masses.map(m => (moves ? mu * m * g : null));
    // Force passed along between block i and block i + 1. Pushing: F on the first block, R on the last.
    // Pulling (strings): F on the last block, R on the first. With no motion and friction, it isn't decided by these rules.
    const known = moves || mu === 0;
    let left = 0;
    const links = o.masses.slice(0, -1).map(m => { left += m; const k = left / M; return known ? { push: o.F * (1 - k) + R * k, pull: o.F * k + R * (1 - k) } : null; });
    return { M, a, moves, grip, friction, links };
  }
  const B = { g, solve };
  if (typeof module !== 'undefined') module.exports = B; else root.BlockModel = B;
})(this);
