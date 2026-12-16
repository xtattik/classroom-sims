/*
 * Inclined plane with friction: physics only (no drawing). Year 11 Physics, Fundamentals of mechanics.
 *
 * x is measured DOWN the slope from the top of the ramp. Positive forces point down the slope.
 *   F_parallel = mg sin(theta)   (down the slope)
 *   F_perp     = mg cos(theta)   (into the slope), balanced by the normal force N
 *   applied    = F_app, along the slope, positive UP the slope (so it adds -F_app)
 *   at rest:   static friction holds the block if |mg sin(theta) - F_app| <= mu_s N
 *   sliding:   kinetic friction mu_k N acts against the velocity
 *   a = g sin(theta) - mu_k g cos(theta) when sliding down with no applied force.
 */
(function (root) {
  'use strict';
  var G = 9.8;

  // Typical textbook values. Real values vary a lot with how clean, dry and smooth the surfaces are.
  var PAIRS = [
    { id: 'wood-wood', object: 'Wooden block', surface: 'wooden ramp', mus: 0.50, muk: 0.30 },
    { id: 'steel-steel', object: 'Steel block', surface: 'steel ramp (dry)', mus: 0.74, muk: 0.57 },
    { id: 'alu-steel', object: 'Aluminium block', surface: 'steel ramp', mus: 0.61, muk: 0.47 },
    { id: 'copper-steel', object: 'Copper block', surface: 'steel ramp', mus: 0.53, muk: 0.36 },
    { id: 'glass-glass', object: 'Glass block', surface: 'glass ramp', mus: 0.94, muk: 0.40 },
    { id: 'rubber-concrete', object: 'Rubber block', surface: 'dry concrete', mus: 1.00, muk: 0.80 },
    { id: 'rubber-wet', object: 'Rubber block', surface: 'wet concrete', mus: 0.60, muk: 0.45 },
    { id: 'ski-snow', object: 'Waxed ski', surface: 'snow', mus: 0.14, muk: 0.10 },
    { id: 'ice-ice', object: 'Ice block', surface: 'ice', mus: 0.10, muk: 0.03 },
    { id: 'teflon', object: 'Teflon block', surface: 'Teflon ramp', mus: 0.04, muk: 0.04 },
    { id: 'trolley', object: 'Dynamics trolley', surface: 'track (rolling, almost no friction)', mus: 0.01, muk: 0.01 },
    { id: 'none', object: 'Block', surface: 'frictionless ramp', mus: 0, muk: 0 },
    // mystery surfaces: the page never shows their μ values (students find them from the slip angle)
    { id: 'mystery-a', object: 'Wooden block', surface: 'mystery surface A', mus: 0.25, muk: 0.18, mystery: true },
    { id: 'mystery-b', object: 'Wooden block', surface: 'mystery surface B', mus: 0.42, muk: 0.32, mystery: true },
    { id: 'mystery-c', object: 'Wooden block', surface: 'mystery surface C', mus: 0.70, muk: 0.55, mystery: true }
  ];

  function rad(deg) { return deg * Math.PI / 180; }

  /** Forces for the current set-up. v = current velocity down the slope (m/s). */
  function forces(o, v) {
    var th = rad(o.angle), m = o.mass;
    var W = m * G;
    var par = W * Math.sin(th), perp = W * Math.cos(th), N = perp;
    var app = o.applied || 0;               // + up the slope
    var drive = par - app;                  // net force down the slope without friction
    var fsMax = o.mus * N, fk = o.muk * N;
    var friction, state;
    if (Math.abs(v || 0) < 1e-9) {
      if (Math.abs(drive) <= fsMax + 1e-9) { friction = -drive; state = 'static'; }
      else { friction = -Math.sign(drive) * fk; state = drive > 0 ? 'down' : 'up'; }
    } else {
      friction = -Math.sign(v) * fk; state = v > 0 ? 'down' : 'up';
    }
    var net = drive + friction;
    return { W: W, par: par, perp: perp, N: N, applied: app, drive: drive, fsMax: fsMax, fk: fk,
      friction: friction, net: net, a: net / m, state: state };
  }

  /** Predicted acceleration for a block sliding down from rest with no applied force. */
  function slideAcceleration(angleDeg, muk) { var t = rad(angleDeg); return G * (Math.sin(t) - muk * Math.cos(t)); }

  /** Angle (degrees) at which a block at rest starts to slide: tan(theta) = mu_s. */
  function slipAngle(mus) { return Math.atan(mus) * 180 / Math.PI; }

  /**
   * Step the motion forward by dt seconds. s = { x, v, t }. Returns the new state.
   * If the velocity would change sign inside the step, the block stops (and may stick).
   */
  function step(o, s, dt, length) {
    var f = forces(o, s.v);
    var v = s.v + f.a * dt;
    if (s.v !== 0 && Math.sign(v) !== Math.sign(s.v)) {
      // kinetic friction has brought it to rest inside this step
      var tStop = -s.v / f.a;
      var x = s.x + s.v * tStop + 0.5 * f.a * tStop * tStop;
      return clampEnds({ x: x, v: 0, t: s.t + dt }, length);
    }
    var x2 = s.x + s.v * dt + 0.5 * f.a * dt * dt;
    return clampEnds({ x: x2, v: v, t: s.t + dt }, length);
  }

  function clampEnds(s, length) {
    if (s.x >= length) { s.x = length; if (s.v > 0) { s.v = 0; s.hitEnd = 'bottom'; } }
    if (s.x <= 0) { s.x = 0; if (s.v < 0) { s.v = 0; s.hitEnd = 'top'; } }
    return s;
  }

  var api = { G: G, PAIRS: PAIRS, forces: forces, slideAcceleration: slideAcceleration, slipAngle: slipAngle, step: step };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.InclineModel = api;
})(this);
