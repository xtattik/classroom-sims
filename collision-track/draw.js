// Collision Track: the picture. A scene is { m1, m2, u1, u2, v1, v2, hit, e, spring }.
(function (root) {
  'use strict';
  const M = root.CollisionModel, G = root.Stage, { text, line, box, dot } = G;
  const COL = { one: '#4fb3ff', two: '#ffb454', total: '#7dffb0', lost: '#b98cff', panel: '#16283a', dim: '#9fb4c6', GOLD: '#ffd166' };
  const TC = 1.5, T = 4; // the carts meet at TC
  const f = v => +v.toFixed(2);
  const vel = (s, t) => (t < TC || !s.hit ? [s.u1, s.u2] : [s.v1, s.v2]);
  // where the facing ends of the two carts are, in metres from the meeting point
  const faces = (s, t) => {
    if (!s.hit) { const gap = 6; return [-gap / 2 + s.u1 * t, gap / 2 + s.u2 * t]; }
    const d = t - TC, [a, b] = vel(s, t);
    return [a * d, b * d];
  };
  const reach = s => Math.max(8, ...[0, T].flatMap(t => faces(s, t).map(Math.abs))) * 1.25;
  const width = m => 62 + 13 * Math.min(m, 8);

  function arrow(x, y, len, colour, label) {
    if (Math.abs(len) < 3) { text(label, x, y - 2, 17, colour, 'center', 700); return; }
    const d = Math.sign(len), end = x + len;
    line([[x, y + 12], [end, y + 12]], colour, 5); line([[end, y + 12], [end - d * 12, y + 4]], colour, 5); line([[end, y + 12], [end - d * 12, y + 20]], colour, 5);
    text(label, x + len / 2, y - 6, 17, colour, 'center', 700);
  }
  function cart(x, w, m, colour, name) {
    box(x, 186, w, 60, 10, colour);
    dot(x + 18, 252, 12, '#dbe7f2'); dot(x + w - 18, 252, 12, '#dbe7f2');
    text(name, x + w / 2, 205, 16, '#0d1b2a', 'center', 800); text(`${f(m)} kg`, x + w / 2, 228, 19, '#0d1b2a', 'center', 800);
  }
  function track(s, t, o) {
    box(16, 56, 968, 232, 10, COL.panel);
    line([[30, 265], [970, 265]], COL.dim, 3);
    const scale = 455 / (o.reach || reach(s)), X = m => 500 + m * scale;
    const [a, b] = faces(s, t), [v1, v2] = vel(s, t), w1 = width(s.m1), w2 = width(s.m2);
    const stuck = s.spring && t < TC;
    const x1 = X(a) - w1 - (stuck ? 9 : 0), x2 = X(b) + (stuck ? 9 : 0);
    cart(x1, w1, s.m1, COL.one, 'cart 1'); cart(x2, w2, s.m2, COL.two, 'cart 2');
    // what is between them
    if (s.spring) { if (t < TC) { const x = X(0); let px = x - 9, py = 206; for (let i = 1; i <= 6; i++) { const nx = x - 9 + 3 * i, ny = i % 2 ? 232 : 206; line([[px, py], [nx, ny]], '#fff', 3); px = nx; py = ny; } } }
    else if (s.e < 0.05) { box(x1 + w1 - 5, 196, 5, 40, 1, '#c98d6a'); box(x2, 196, 5, 40, 1, '#c98d6a'); }
    else { line([[x1 + w1, 200], [x1 + w1, 232]], s.e > 0.95 ? '#fff' : '#c9d6e2', s.e > 0.95 ? 5 : 8); line([[x2, 200], [x2, 232]], s.e > 0.95 ? '#fff' : '#c9d6e2', s.e > 0.95 ? 5 : 8); }
    if (o.velocity) {
      const say = v => (Math.abs(v) < 0.005 ? 'at rest' : `${v > 0 ? '+' : ''}${f(v)} m/s`);
      // label heights differ so that the two never cover each other
      arrow(x1 + w1 / 2, 150, Math.max(-110, Math.min(110, v1 * 16)), COL.one, say(v1));
      arrow(x2 + w2 / 2, 100, Math.max(-110, Math.min(110, v2 * 16)), COL.two, say(v2));
    }
    const near = s.hit && t >= TC - 0.05 && t < TC + 0.8;
    if (o.forces && near) {
      const mid = (x1 + w1 + x2) / 2;
      arrow(mid - 6, 50, -90, '#ff7f8c', ''); arrow(mid + 6, 50, 90, '#ff7f8c', '');
      text('the pushes: equal size, opposite ways, same time', 500, 278, 15, '#ff9aa5', 'center', 700);
    }
    // gentle rings where kinetic energy turns into sound and heat
    if (s.hit && !s.spring && s.e < 0.95 && t >= TC && t < TC + 1) {
      const c = G.ctx, q = t - TC; c.save(); c.globalAlpha = 0.6 * (1 - q); c.strokeStyle = COL.lost; c.lineWidth = 3;
      [20, 38, 56].forEach(r => { c.beginPath(); c.arc((x1 + w1 + x2) / 2, 216, r * (0.6 + q), Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }); c.restore();
    }
  }
  function momentumPanel(s, t, y) {
    const [v1, v2] = vel(s, t), now = [s.m1 * v1, s.m2 * v2], was = [s.m1 * s.u1, s.m2 * s.u2];
    const after = s.hit ? [s.m1 * s.v1, s.m2 * s.v2] : was;
    const max = Math.max(1, ...[...was, ...after, was[0] + was[1]].map(Math.abs));
    box(16, y, 968, 166, 10, COL.panel);
    text('momentum, p = mv (kg m/s)', 30, y + 18, 16, COL.dim, 'left', 700);
    text('left is negative', 260, y + 152, 13, COL.dim, 'center', 700); text('right is positive', 700, y + 152, 13, COL.dim, 'center', 700);
    line([[480, y + 32], [480, y + 142]], COL.dim, 2);
    [['cart 1', now[0], was[0], COL.one], ['cart 2', now[1], was[1], COL.two], ['total', now[0] + now[1], was[0] + was[1], COL.total]].forEach(([name, p, p0, colour], i) => {
      const yy = y + 38 + i * 36, len = p / max * 330;
      text(name, 30, yy + 11, 17, colour, 'left', 800);
      if (Math.abs(len) > 0.5) box(Math.min(480, 480 + len), yy, Math.abs(len), 22, 4, colour);
      const gx = 480 + p0 / max * 330; line([[gx, yy - 4], [gx, yy + 26]], '#fff', 2);
      text(`${f(p)}`, 900, yy + 11, 18, '#fff', 'center', 800); text(`before ${f(p0)}`, 958, yy + 11, 11, COL.dim, 'center', 700);
    });
  }
  function energyPanel(s, t, y) {
    const [v1, v2] = vel(s, t), K0 = M.kinetic(s.m1, s.u1, s.m2, s.u2), K1 = 0.5 * s.m1 * v1 * v1, K2 = 0.5 * s.m2 * v2 * v2;
    const released = s.spring ? M.kinetic(s.m1, s.v1, s.m2, s.v2) - K0 : 0;
    const max = Math.max(1, K0 + Math.max(0, released)), W = 800;
    const third = s.spring ? Math.max(0, max - K1 - K2) : Math.max(0, K0 - K1 - K2);
    box(16, y, 968, 128, 10, COL.panel);
    text('energy (J)', 30, y + 18, 16, COL.dim, 'left', 700);
    let x = 40;
    [[K1, COL.one], [K2, COL.two], [third, COL.lost]].forEach(([v, colour]) => { const w = v / max * W; if (w > 0.5) box(x, y + 36, w, 34, 3, colour); x += w; });
    text(`total ${f(K1 + K2)} J kinetic`, 905, y + 53, 15, '#fff', 'center', 800);
    text(`cart 1: ${f(K1)}`, 40, y + 96, 17, COL.one, 'left', 800); text(`cart 2: ${f(K2)}`, 240, y + 96, 17, COL.two, 'left', 800);
    text(s.spring ? `still stored in the spring: ${f(third)}` : `now heat, sound, dents: ${f(third)}`, 440, y + 96, 17, COL.lost, 'left', 800);
  }
  // o: { velocity, forces, momentum, energy, reach }
  function scene(s, t, o) {
    track(s, t, o);
    if (o.momentum) momentumPanel(s, t, 300);
    if (o.energy) energyPanel(s, t, o.momentum ? 478 : 300);
  }
  const make = (m1, u1, m2, u2, e) => Object.assign({ m1, u1, m2, u2, e }, M.collide(m1, u1, m2, u2, e));
  const boom = (m1, m2, E) => Object.assign({ m1, m2, u1: 0, u2: 0, e: 1, spring: true }, M.explode(m1, m2, E));
  root.CollisionDraw = { COL, TC, T, scene, make, boom, reach };
})(window);
