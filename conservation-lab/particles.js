// The particle zoom: every atom is followed from the reactants to the products, so the count on screen is a real count.
(function (root) {
  'use strict';
  const COLOUR = { H: '#f4f7fa', C: '#59636e', O: '#e5483f', Na: '#a678e0', S: '#f2cf3d', Fe: '#c98b5a', Cu: '#38b6a4' };
  const NAME = { H: 'hydrogen', C: 'carbon', O: 'oxygen', Na: 'sodium', S: 'sulfur', Fe: 'iron', Cu: 'copper' };
  const RADIUS = { H: 6, C: 9, O: 9, Na: 11, S: 11, Fe: 12, Cu: 12 };
  // Shapes: [element, dx, dy]
  const O2 = [['O', -7, 0], ['O', 7, 0]], CO2 = [['O', -15, 0], ['C', 0, 0], ['O', 15, 0]], H2O = [['H', -9, 7], ['O', 0, 0], ['H', 9, 7]];
  // atoms: [element, group before, dx, dy, group after, dx, dy]. Groups: s = stays put, i0.. = gas that comes in, o0.. = gas that goes out.
  const put = (list, from, to) => list.map((a, k) => [a[0], from, a[1], a[2], to[k][0], to[k][1], to[k][2]]);
  const UNITS = {
    wool: { n: 2, slots: [[-55, 0], [55, 0]], atoms: [
      ['Fe', 's', -26, 0, 's', -26, 0], ['Fe', 's', 0, 0, 's', 0, 0], ['Fe', 's', 26, 0, 's', 26, 0],
      ...put(O2, 'i0', [['s', -13, -19], ['s', 13, -19]]), ...put(O2, 'i1', [['s', -13, 19], ['s', 13, 19]])] },
    carbonate: { n: 3, slots: [[-78, 0], [0, 0], [78, 0]], atoms: [
      ['Cu', 's', -16, 12, 's', -9, 12], ['O', 's', 2, 18, 's', 10, 12], ['C', 's', 12, 4, 'o0', 0, 0], ['O', 's', 26, 12, 'o0', 15, 0], ['O', 's', 10, -12, 'o0', -15, 0]] },
    // CH3COOH + NaHCO3 -> CH3COONa + H2O + CO2
    bicarb: { n: 2, slots: [[-58, 0], [58, 0]], atoms: [
      ['C', 's', -36, 10, 's', -36, 10], ['H', 's', -46, 0, 's', -46, 0], ['H', 's', -46, 18, 's', -46, 18], ['H', 's', -32, 24, 's', -32, 24],
      ['C', 's', -20, 4, 's', -20, 4], ['O', 's', -20, -12, 's', -20, -12], ['O', 's', -5, 11, 's', -5, 11], ['H', 's', 6, 6, 's', 24, 25],
      ['Na', 's', 12, -26, 's', 10, 2], ['O', 's', 24, -14, 's', 34, 20], ['C', 's', 36, -6, 'o0', 0, 0], ['O', 's', 47, -16, 'o0', -15, 0], ['O', 's', 36, 10, 'o0', 15, 0], ['H', 's', 25, 2, 's', 43, 27]] },
    // CuSO4 + 2NaOH -> Cu(OH)2 + Na2SO4
    mix: { n: 2, slots: [[-58, 0], [58, 0]], atoms: [
      ['Cu', 's', -34, -34, 's', 0, 26], ['S', 's', -28, 6, 's', -8, -26], ['O', 's', -42, 6, 's', -22, -26], ['O', 's', -14, 6, 's', 6, -26], ['O', 's', -28, -8, 's', -8, -40], ['O', 's', -28, 20, 's', -8, -12],
      ['Na', 's', 14, -34, 's', -42, -28], ['O', 's', 30, -30, 's', -17, 26], ['H', 's', 40, -30, 's', -28, 26], ['Na', 's', 14, 14, 's', 26, -24], ['O', 's', 30, 18, 's', 17, 26], ['H', 's', 40, 18, 's', 28, 26]] },
    // A small piece of wax, C2H4, with 3 O2 -> 2 CO2 + 2 H2O
    candle: { n: 2, slots: [[-58, 6], [58, 6]], atoms: [
      ['C', 's', -9, 0, 'o0', 0, 0], ['C', 's', 9, 0, 'o1', 0, 0], ['H', 's', -14, -13, 'o2', -9, 7], ['H', 's', -14, 13, 'o2', 9, 7], ['H', 's', 14, -13, 'o3', -9, 7], ['H', 's', 14, 13, 'o3', 9, 7],
      ...put(O2, 'i0', [['o0', -15, 0], ['o0', 15, 0]]), ...put(O2, 'i1', [['o1', -15, 0], ['o1', 15, 0]]), ...put(O2, 'i2', [['o2', 0, 0], ['o3', 0, 0]])] },
  };
  const clamp = v => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t, smooth = t => t * t * (3 - 2 * t);
  const APPROACH = 0.22, SWAP = 0.12;
  // Container inside the zoom: x, y are its centre; the opening is at the top.
  const BOX = { w: 262, h: 212, neck: 46 };

  // Where a gas molecule drifts, inside (sealed) or in the air above (open).
  function drift(seed, clock, inside) {
    const a = seed * 2.4 + clock * 0.5, b = seed * 1.7 + clock * 0.37;
    return inside ? [Math.sin(a) * 98, -48 + Math.sin(b) * 34] : [Math.sin(a) * 112, -BOX.h / 2 - 44 + Math.sin(b) * 14];
  }
  // Path between the drift spot and the reaction spot. u: 0 = drifting, 1 = at the slot. Open containers go through the neck.
  function along(from, slot, u, sealed) {
    if (sealed) return [mix(from[0], slot[0], u), mix(from[1], slot[1], u)];
    const neck = [slot[0] * 0.15, -BOX.h / 2];
    return u < 0.5 ? [mix(from[0], neck[0], u * 2), mix(from[1], neck[1], u * 2)] : [mix(neck[0], slot[0], u * 2 - 1), mix(neck[1], slot[1], u * 2 - 1)];
  }
  // Every atom's position (relative to the container centre) when a fraction p has reacted.
  function atoms(key, sealed, p, clock) {
    const U = UNITS[key], out = [];
    for (let n = 0; n < U.n; n++) {
      const slot = [U.slots[n][0], U.slots[n][1] + 48], t0 = 0.26 + n * 0.44 / (U.n - 1), q = smooth(clamp((p - t0) / SWAP));
      const at = g => {
        if (g === 's') return slot;
        const seed = 1 + n * 4 + +g[1] * 2.3 + (g[0] === 'o' ? 11 : 0), d = drift(seed, clock, sealed);
        return along(d, slot, g[0] === 'i' ? smooth(clamp((p - t0 + APPROACH) / APPROACH)) : 1 - smooth(clamp((p - t0 - SWAP * 0.6) / APPROACH)), sealed);
      };
      U.atoms.forEach(a => {
        const b = at(a[1]), c = at(a[4]);
        out.push({ el: a[0], x: mix(b[0] + a[2], c[0] + a[5], q), y: mix(b[1] + a[3], c[1] + a[6], q) });
      });
    }
    return out;
  }
  const inside = a => a.y > -BOX.h / 2;
  function count(list) { const c = {}; list.filter(inside).forEach(a => { c[a.el] = (c[a.el] || 0) + 1; }); return c; }

  function atom(g, el, x, y, s) {
    const c = g.ctx, r = RADIUS[el] * (s || 1), k = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    k.addColorStop(0, '#fff'); k.addColorStop(0.35, COLOUR[el]); k.addColorStop(1, COLOUR[el]);
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = k; c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 1; c.stroke();
  }
  // The whole zoom panel, 320 x 356, with its top left corner at x, y.
  function panel(g, key, sealed, p, clock, x, y) {
    const cx = x + 160, cy = y + 206, l = cx - BOX.w / 2, r = cx + BOX.w / 2, t = cy - BOX.h / 2, b = cy + BOX.h / 2, list = atoms(key, sealed, p, clock);
    g.box(x, y, 320, 356, 16, '#1a2f43');
    g.ctx.strokeStyle = '#ffd166'; g.ctx.lineWidth = 2; g.ctx.beginPath(); g.ctx.roundRect(x, y, 320, 356, 16); g.ctx.stroke();
    g.text(sealed ? 'Particles: sealed' : 'Particles: open to the air', cx, y + 20, 17, '#ffd166', 'center', 700);
    g.box(l, t, BOX.w, BOX.h, 12, '#10202f');
    g.line([[cx - BOX.neck, t], [l + 6, t], [l, t + 6], [l, b], [r, b], [r, t + 6], [r - 6, t], [cx + BOX.neck, t]], '#a9c6d8', 5);
    if (sealed) g.line([[cx - BOX.neck, t], [cx + BOX.neck, t]], '#ffb347', 9);
    list.sort((m, n) => RADIUS[n.el] - RADIUS[m.el]).forEach(a => atom(g, a.el, cx + a.x, cy + a.y));
    // count of the atoms inside the container
    const els = Object.keys(count(atoms(key, true, 0, 0))), c = count(list), w = Math.min(72, 300 / els.length), x0 = cx - (els.length - 1) * w / 2;
    els.forEach((e, i) => { atom(g, e, x0 + i * w - 12, y + 327, 0.85); g.text(c[e] || 0, x0 + i * w + 10, y + 328, 18, '#fff', 'center', 800); g.text(NAME[e], x0 + i * w, y + 346, 13, '#cfe3ef'); });
  }
  const api = { UNITS, atoms, count, panel, atom, COLOUR };
  if (typeof module !== 'undefined') module.exports = api; else root.MassParticles = api;
})(typeof window === 'undefined' ? this : window);
