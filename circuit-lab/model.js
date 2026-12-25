// Circuit Lab: the numbers. A power pack, some parts in the main loop, and one or more branches, solved with V = IR.
// A circuit is { v, main: [part...], br: [[part...], ...] }. The first part of a branch is at the top (the + side).
(function (root) {
  'use strict';
  const LAMP = 12, WIRE = 1e-6, BREAK = Infinity, CUTOUT = 8, FULL = 12; // ohms, ohms, ohms, amps, volts
  // r is the resistance in ohms. light: how strongly it glows for its power.
  const PARTS = {
    wire: { name: 'Wire', r: WIRE }, gap: { name: 'Gap', r: BREAK }, badlead: { name: 'Wire', r: BREAK },
    lamp: { name: 'Lamp', r: LAMP, load: true }, lampq: { name: 'Lamp Q', r: 36, load: true }, broken: { name: 'Broken lamp', r: BREAK },
    on: { name: 'Switch (closed)', r: WIRE }, off: { name: 'Switch (open)', r: BREAK },
    ammeter: { name: 'Ammeter', r: WIRE }, voltin: { name: 'Voltmeter', r: 1e7 }, bell: { name: 'Doorbell', r: 48, load: true },
    kettle: { name: 'Kettle', r: 24, load: true }, toaster: { name: 'Toaster', r: 46, load: true }, heater: { name: 'Heater', r: 29, load: true }, fridge: { name: 'Fridge', r: 460, load: true },
  };
  // Things to test in a gap. The pencil lead conducts, but it has some resistance, so the lamp is dim.
  const TESTS = {
    coin: { name: 'Coin', r: WIRE, conducts: true, say: 'The lamp is bright. Coins are metal.' },
    foil: { name: 'Aluminium foil', r: WIRE, conducts: true, say: 'The lamp is bright. Foil is a thin sheet of metal.' },
    nail: { name: 'Iron nail', r: WIRE, conducts: true, say: 'The lamp is bright. Iron is a metal.' },
    lead: { name: 'Pencil lead', r: 14, conducts: true, say: 'The lamp glows, but it is dim. Pencil lead is graphite. It isn’t a metal, but it <b>does</b> conduct. It has more resistance than a wire.' },
    ruler: { name: 'Plastic ruler', r: BREAK, conducts: false, say: 'No light. Plastic is an insulator, so it is used to cover wires.' },
    rubber: { name: 'Rubber', r: BREAK, conducts: false, say: 'No light. Rubber is an insulator.' },
    stick: { name: 'Wooden stick', r: BREAK, conducts: false, say: 'No light. Dry wood is an insulator.' },
    glass: { name: 'Glass rod', r: BREAK, conducts: false, say: 'No light. Glass is an insulator.' },
  };
  const kind = p => (typeof p === 'string' ? p : p.k);
  const info = p => { const d = PARTS[kind(p)] || TESTS[kind(p)]; return p.r === undefined ? d : Object.assign({}, d, { r: p.r }); }; // a part can have its own resistance
  const ohms = p => (p && p.bypass ? WIRE : info(p).r); // a plain wire joined across a part
  const sum = a => a.reduce((x, y) => x + y, 0);

  // Returns { total, br: [amps in each branch], vMain, vBr, trip }. limit: the cut-out in amps.
  function solve(c, limit) {
    const rb = c.br.map(b => sum(b.map(ohms))), g = sum(rb.map(r => 1 / r)), rm = sum(c.main.map(ohms)), R = rm + 1 / g;
    const total = Number.isFinite(R) ? c.v / R : 0, vBr = total ? total / g : 0;
    if (total > (limit || CUTOUT)) return { total: 0, wanted: total, br: rb.map(() => 0), vMain: 0, vBr: 0, trip: true };
    return { total, wanted: total, br: rb.map(r => vBr / r), vMain: total * (Number.isFinite(rm) ? rm : 0), vBr, trip: false };
  }
  // What one part gets. where: 'm' for the main loop, or the number of the branch.
  function at(c, s, where, i) {
    const p = where === 'm' ? c.main[i] : c.br[where][i], I = where === 'm' ? s.total : s.br[where], r = info(p).r;
    if (p.bypass) return { I: 0, V: 0, P: 0 };
    if (Number.isFinite(r)) return { I, V: I * r, P: I * I * r };
    return { I: 0, V: 0, P: 0 };
  }
  const series = (n, v) => ({ v: v === undefined ? FULL : v, main: ['on'], br: [Array(n).fill('lamp')] });
  const parallel = (n, v) => ({ v: v === undefined ? FULL : v, main: ['on'], br: Array.from({ length: n }, () => ['lamp']) });
  const amps = I => (Math.abs(I) < 0.0005 ? 0 : I).toFixed(2) + ' A', volts = V => { const x = Math.round((Math.abs(V) < 0.005 ? 0 : V) * 10) / 10; return x + ' V'; };

  // ---- design jobs ------------------------------------------------------------------------------------------------------------
  const clone = c => ({ v: c.v, main: c.main.slice(), br: c.br.map(b => b.slice()) });
  const each = c => [...c.main.map((p, i) => ['m', i, p]), ...c.br.flatMap((b, j) => b.map((p, i) => [j, i, p]))];
  const set = (c, w, i, p) => { const d = clone(c); (w === 'm' ? d.main : d.br[w])[i] = p; return d; };
  const loads = c => each(c).filter(([, , p]) => info(p).load);
  const closed = c => { let d = clone(c); each(c).forEach(([w, i, p]) => { if (p === 'off') d = set(d, w, i, 'on'); }); return d; };
  const working = (c, limit) => { const s = solve(c, limit); return loads(c).map(([w, i, p]) => { const V = at(c, s, w, i).V; return { w, i, p, V, on: V > 0.02 * c.v, full: V > 0.98 * c.v }; }); };
  const count = (c, k) => loads(c).filter(l => l[2] === k).length;
  const switches = c => each(c).filter(([, , p]) => p === 'on' || p === 'off');
  // For each load, is there a switch that turns off that load and nothing else?
  const ownSwitch = c => { const d = closed(c), n = loads(d).length; return n > 0 && loads(d).every(([w, i]) => switches(d).some(([sw, si]) => { const o = working(set(d, sw, si, 'off')); return o.every(l => (l.w === w && l.i === i) ? !l.on : l.on); })); };
  const mainSwitch = c => { const d = closed(c); return working(d).some(l => l.on) && switches(d).some(([w, i]) => working(set(d, w, i, 'off')).every(l => !l.on)); };
  const survive = c => { const d = closed(c), L = loads(d); return L.length > 1 && L.every(([w, i]) => { const o = working(set(d, w, i, 'broken')); return o.length === L.length - 1 && o.every(l => l.on); }); };
  const allFull = c => { const o = working(closed(c)); return o.length > 0 && o.every(l => l.full); };
  const noShort = c => { const d = closed(c); return !solve(d).trip && switches(d).every(([w, i]) => !solve(set(d, w, i, 'off')).trip); };
  const blank = (m, b) => ({ v: FULL, main: Array(m).fill('gap'), br: Array.from({ length: b }, () => ['gap', 'gap']) });
  const JOBS = [
    { key: 'torch', name: 'Torch', brief: 'Make a torch: one lamp and one switch. The lamp must be fully bright.', parts: ['wire', 'lamp', 'on', 'gap'], start: () => blank(1, 1), tip: 'Fill every slot. One gap anywhere stops the whole loop.',
      checks: [['There is one lamp', c => count(c, 'lamp') === 1], ['The lamp is fully bright', allFull], ['The switch turns it off', mainSwitch]], say: 'One loop is all a torch needs. A gap anywhere in the loop turns it off.', model: () => ({ v: FULL, main: ['on'], br: [['lamp', 'wire']] }) },
    { key: 'party', name: 'Party lights', brief: 'Hang up three lamps for a party. All of them must be fully bright. If one breaks, the others must stay on.', parts: ['wire', 'lamp', 'on', 'gap'], start: () => blank(1, 3), tip: 'If a lamp can break without affecting the others, does it share its path with them?',
      checks: [['There are three lamps', c => count(c, 'lamp') === 3], ['Every lamp is fully bright', allFull], ['If any lamp breaks, the others stay on', survive]], say: 'Each lamp has its own path, so each one gets the full 12 V and doesn’t depend on the others.', model: () => ({ v: FULL, main: ['wire'], br: [['lamp', 'wire'], ['lamp', 'wire'], ['lamp', 'wire']] }) },
    { key: 'cubby', name: 'Cubby house', brief: 'A cubby house has two rooms, with a lamp in each. Each lamp needs its own switch. One main switch must turn everything off.', parts: ['wire', 'lamp', 'on', 'gap'], start: () => blank(1, 2), tip: 'Which part of the circuit does all of the current go through?',
      checks: [['There are two lamps', c => count(c, 'lamp') === 2], ['Both lamps are fully bright', allFull], ['Each lamp has its own switch', ownSwitch], ['One switch turns everything off', mainSwitch]], say: 'All of the current goes through the main loop, so a switch there controls everything. A switch on a branch controls only that branch.', model: () => ({ v: FULL, main: ['on'], br: [['lamp', 'on'], ['lamp', 'on']] }) },
    { key: 'house', name: 'Model house', brief: 'Wire up a model house with two lamps and a doorbell. Each one needs its own switch, and the bell must work even when both lamps are off.', parts: ['wire', 'lamp', 'bell', 'on', 'gap'], start: () => blank(1, 3), tip: 'How many separate paths do you need?',
      checks: [['There are two lamps and a bell', c => count(c, 'lamp') === 2 && count(c, 'bell') === 1], ['They all get the full 12 V', allFull], ['Each one has its own switch', ownSwitch]], say: 'Three branches, with a switch on each. Real houses are wired like this too, but at 230 V.', model: () => ({ v: FULL, main: ['wire'], br: [['lamp', 'on'], ['lamp', 'on'], ['bell', 'on']] }) },
  ];
  const BREAKER = 20, kitchen = on => ({ v: 230, main: ['wire'], br: ['kettle', 'toaster', 'heater', 'fridge'].map(k => [on.includes(k) ? 'on' : 'off', k]) });
  root.CircuitModel = { LAMP, FULL, CUTOUT, BREAKER, PARTS, TESTS, kind, info, solve, at, series, parallel, amps, volts, clone, each, set, loads, closed, working, survive, ownSwitch, mainSwitch, allFull, noShort, blank, JOBS, kitchen };
})(typeof window !== 'undefined' ? window : globalThis);
