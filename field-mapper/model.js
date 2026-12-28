// Field Mapper: the physics. Positions on the map are in pixels, and 1 pixel is 1 mm.
(function (root) {
  'use strict';
  const K = 1 / (4 * Math.PI * 8.854e-12);
  const E_CHARGE = 1.602e-19;
  const PARTICLES = { proton: { q: E_CHARGE, m: 1.673e-27, name: 'proton' }, electron: { q: -E_CHARGE, m: 9.109e-31, name: 'electron' } };

  // charges: [{ x, y (px), q (nC) }] -> field at a point in N/C, x to the right and y down the screen
  function field(charges, x, y) {
    let ex = 0, ey = 0;
    for (const c of charges) {
      const dx = (x - c.x) / 1000, dy = (y - c.y) / 1000, r2 = Math.max(1e-6, dx * dx + dy * dy), k = K * c.q * 1e-9 / (r2 * Math.sqrt(r2));
      ex += k * dx; ey += k * dy;
    }
    return [ex, ey];
  }
  const strength = (charges, x, y) => Math.hypot(...field(charges, x, y));
  // voltage (potential) in volts
  const voltage = (charges, x, y) => charges.reduce((v, c) => v + K * c.q * 1e-9 / Math.max(0.008, Math.hypot(x - c.x, y - c.y) / 1000), 0);
  const coulomb = (q1, q2, r) => K * Math.abs(q1 * q2) / (r * r);

  // Field lines: a few from each charge in proportion to its size, each pointing the way a positive test charge is pushed.
  function lines(charges, box, perNano) {
    const out = [], R = 20, step = 5;
    const inside = p => p[0] > box[0] - 60 && p[0] < box[2] + 60 && p[1] > box[1] - 60 && p[1] < box[3] + 60;
    const trace = (start, sign) => {
      const pts = [start]; let p = start;
      for (let i = 0; i < 600; i++) {
        const unit = q => { const e = field(charges, q[0], q[1]), m = Math.hypot(...e) || 1; return [sign * e[0] / m, sign * e[1] / m]; };
        const a = unit(p), mid = [p[0] + a[0] * step / 2, p[1] + a[1] * step / 2], b = unit(mid);
        p = [p[0] + b[0] * step, p[1] + b[1] * step]; pts.push(p);
        const hit = charges.find(c => Math.sign(c.q) === -sign && Math.hypot(p[0] - c.x, p[1] - c.y) < R);
        if (hit) return { pts, hit };
        if (!inside(p) || strength(charges, p[0], p[1]) < 1) break;
      }
      return { pts, hit: null };
    };
    const total = charges.reduce((s, c) => s + c.q, 0);
    charges.forEach(c => {
      if (!c.q) return;
      const sign = Math.sign(c.q);
      // lines from negative charges are only needed where they do not come from a positive one
      if (sign < 0 && total >= 0 && charges.some(o => o.q > 0)) return;
      const n = Math.max(4, Math.round(Math.abs(c.q) * (perNano || 6)));
      for (let k = 0; k < n; k++) {
        const a = 2 * Math.PI * (k + 0.5) / n;
        const t = trace([c.x + R * Math.cos(a), c.y + R * Math.sin(a)], sign);
        if (sign < 0 && t.hit) continue;
        out.push(sign > 0 ? t.pts : t.pts.reverse());
      }
    });
    return out;
  }

  const plateField = (V, d) => V / d;                               // V/m
  const speedAfter = (p, V) => Math.sqrt(2 * Math.abs(p.q) * V / p.m); // from rest through V volts
  // fired level into plates that are `length` long and `gap` apart, V volts across them: metres moved sideways after x metres
  function deflect(p, V, gap, v0, x) { const a = Math.abs(p.q) * (V / gap) / p.m, t = x / v0; return 0.5 * a * t * t; }
  // where it ends up: hits a plate (at distance x along) or leaves the far end
  function flight(p, V, gap, v0, length) {
    const full = deflect(p, V, gap, v0, length);
    if (full <= gap / 2) return { hit: false, x: length, y: full };
    return { hit: true, x: length * Math.sqrt((gap / 2) / full), y: gap / 2 };
  }
  const sci = (v, d) => {
    if (!v) return '0';
    let e = Math.floor(Math.log10(Math.abs(v))), m = +(v / 10 ** e).toFixed(d === undefined ? 1 : d);
    if (Math.abs(m) >= 10) { m /= 10; e++; }
    return `${m.toFixed(d === undefined ? 1 : d)}×10${String(e).replace(/-/g, '⁻').replace(/\d/g, n => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+n])}`;
  };

  const api = { K, E_CHARGE, PARTICLES, field, strength, voltage, coulomb, lines, plateField, speedAfter, deflect, flight, sci };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FieldModel = api;
})(this);
