// Right-Hand Rule Lab: the physics. Axes: x to the right, y up, z out of the page towards you.
(function (root) {
  'use strict';
  const MU0 = 4 * Math.PI * 1e-7;
  const EARTH = 50e-6; // Earth's field, roughly, in tesla
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const norm = a => mul(a, 1 / (len(a) || 1));

  const DIRS = { right: [1, 0, 0], left: [-1, 0, 0], up: [0, 1, 0], down: [0, -1, 0], out: [0, 0, 1], in: [0, 0, -1] };
  const NAMES = { right: 'to the right', left: 'to the left', up: 'up the page', down: 'down the page', out: 'out of the page ⊙', in: 'into the page ⊗' };
  const dirName = v => Object.keys(DIRS).find(k => dot(DIRS[k], v) > 0.999);
  const opposite = k => dirName(mul(DIRS[k], -1));

  const wireB = (I, r) => MU0 * I / (2 * Math.PI * r);
  const solenoidB = (N, I, L) => MU0 * N * I / L;
  // field direction around a straight wire: current direction d, point at offset p from the wire
  const wireDir = (d, p) => norm(cross(d, p));

  // How the hand is turned: local y is the thumb, local z points back along the forearm. Always a rotation, never a mirror.
  function basis(thumb) {
    const y = norm(thumb);
    let z = Math.abs(y[1]) > 0.9 ? (y[1] > 0 ? [0.956, 0, 0.29] : [-0.18, 0, 0.98]) : Math.abs(y[0]) > 0.9 ? [0, y[0] > 0 ? -0.76 : 0.76, 0.65] : [0.6, -0.8, 0];
    z = norm(sub(z, mul(y, dot(z, y))));
    return { x: cross(y, z), y, z };
  }

  // ---- coils: rings around the x axis, current circulating so that the field inside points along +x ------
  function rings(turns, length, R, seg) {
    const list = [];
    for (let n = 0; n < turns; n++) {
      const x = turns === 1 ? 0 : -length / 2 + length * n / (turns - 1);
      const pts = [];
      for (let k = 0; k <= seg; k++) { const a = 2 * Math.PI * k / seg; pts.push([x, R * Math.cos(a), R * Math.sin(a)]); }
      list.push(pts);
    }
    return list;
  }
  // Biot-Savart for unit current (no constants: only the shape of the lines is needed)
  function ringField(wires, p) {
    let bx = 0, by = 0, bz = 0;
    for (const w of wires) for (let i = 0; i < w.length - 1; i++) {
      const a = w[i], b = w[i + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const rx = p[0] - (a[0] + b[0]) / 2, ry = p[1] - (a[1] + b[1]) / 2, rz = p[2] - (a[2] + b[2]) / 2;
      const r2 = rx * rx + ry * ry + rz * rz + 0.004, k = 1 / (r2 * Math.sqrt(r2));
      bx += (dy * rz - dz * ry) * k; by += (dz * rx - dx * rz) * k; bz += (dx * ry - dy * rx) * k;
    }
    return [bx, by, bz];
  }
  // Field lines in the x-y plane, started across the middle of the coil.
  function coilLines(turns, length, R, o) {
    o = o || {};
    const wires = rings(turns, length, R, o.seg || 28), step = o.step || 0.07;
    const XM = o.xmax || 5.2, YM = o.ymax || 2.7;
    const unit = p => norm(ringField(wires, p));
    const go = (seed, sign) => {
      const pts = [seed]; let p = seed;
      for (let i = 0; i < 700; i++) {
        const mid = add(p, mul(unit(p), sign * step / 2));
        const q = add(p, mul(unit(mid), sign * step));
        q[2] = 0;
        // come back round to the middle plane outside the coil: that is half of the loop
        if (Math.sign(q[0]) !== Math.sign(p[0]) && Math.abs(q[1]) > R && p[0] !== 0) { pts.push([0, q[1], 0]); break; }
        pts.push(q); p = q;
        if (Math.abs(q[0]) > XM || Math.abs(q[1]) > YM) break;
      }
      return pts;
    };
    const heights = o.heights || [0, 0.3, 0.58, 0.8];
    const lines = [];
    heights.forEach(h => (h === 0 ? [0] : [1, -1]).forEach(s => {
      const seed = [0, h * R * s, 0];
      lines.push(go(seed, -1).reverse().concat(go(seed, 1).slice(1)));
    }));
    return lines;
  }
  const rotX = (p, a) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];

  // ---- electromagnet (a classroom model: real counts depend on the clips, the core and the coil) --------
  const CORES = {
    air: { name: 'Nothing (air)', boost: 1, keeps: 0 },
    wood: { name: 'Wooden rod', boost: 1, keeps: 0 },
    aluminium: { name: 'Aluminium rod', boost: 1, keeps: 0 },
    copper: { name: 'Copper rod', boost: 1, keeps: 0 },
    steel: { name: 'Steel nail', boost: 22, keeps: 0.4 },
    iron: { name: 'Soft iron rod', boost: 40, keeps: 0 },
  };
  function clips(core, turns, amps) {
    const push = CORES[core].boost * turns * amps;
    return Math.min(30, Math.floor(30 * push / (push + 2400)));
  }
  // most the core has felt since it was last demagnetised decides what a steel nail holds on to
  const kept = (core, most) => Math.round(most * CORES[core].keeps);

  // ---- "which way?" questions ------------------------------------------------------------------------
  const pick = (rand, list) => list[Math.floor(rand() * list.length)];
  const IN_PLANE = ['up', 'down', 'left', 'right'];
  const perpInPlane = d => IN_PLANE.filter(k => dot(DIRS[k], DIRS[d]) === 0);
  const Q = {
    // wire lies in the page: is the field at the point into or out of the page?
    beside(rand) {
      const d = pick(rand, IN_PLANE), at = pick(rand, perpInPlane(d));
      return { type: 'beside', current: d, at, answer: dirName(wireDir(DIRS[d], DIRS[at])), options: ['out', 'in'] };
    },
    // wire points at you: which way is the field at the point?
    endon(rand) {
      const d = pick(rand, ['out', 'in']), at = pick(rand, IN_PLANE);
      return { type: 'endon', current: d, at, answer: dirName(wireDir(DIRS[d], DIRS[at])), options: IN_PLANE };
    },
    // the field is known: which way is the current?
    findI(rand) {
      const d = pick(rand, IN_PLANE), at = pick(rand, perpInPlane(d));
      return { type: 'findI', current: d, at, field: dirName(wireDir(DIRS[d], DIRS[at])), answer: d, options: [d, opposite(d)].sort() };
    },
    // a solenoid lying left to right: which end is north?
    coil(rand) {
      const front = pick(rand, ['up', 'down']);
      // current going up the front of the turns circulates about -x
      return { type: 'coil', front, answer: front === 'up' ? 'left' : 'right', options: ['left', 'right'] };
    },
    // one loop seen face on: which way does the field point through the middle?
    loop(rand) {
      const sense = pick(rand, ['clockwise', 'anticlockwise']);
      return { type: 'loop', sense, answer: sense === 'anticlockwise' ? 'out' : 'in', options: ['out', 'in'] };
    },
  };
  function quiz(rand) {
    const order = ['beside', 'endon', 'beside', 'endon', 'coil', 'loop', 'findI', 'coil', 'endon', 'findI'];
    const out = [];
    for (const type of order) {
      let q, key;
      for (let i = 0; i < 30; i++) { q = Q[type](rand); key = JSON.stringify(q); if (!out.some(x => JSON.stringify(x) === key)) break; }
      out.push(q);
    }
    return out;
  }

  const api = { MU0, EARTH, DIRS, NAMES, add, sub, mul, dot, cross, len, norm, dirName, opposite, wireB, solenoidB, wireDir, basis, rings, ringField, coilLines, rotX, CORES, clips, kept, Q, quiz };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GripModel = api;
})(this);
