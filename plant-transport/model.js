// Plant Transport Lab: the rules. No drawing here, so it can be tested with Node.
// Sources: phloem carries sugar from sources (leaves, sprouting tubers) to sinks (roots, shoot tips, fruit), xylem flow is one way and
//   at least 90% of the water is lost from the leaves (OpenStax Biology for AP Courses 2e, 23.5); sieve tube cells are alive, and girdling makes
//   material pile up above the ring (Malpighi 1675, Hales 1725; Saupe, plant physiology notes, CSB/SJU); Panama disease TR4 blocks the
//   water tubes of bananas, is in Queensland and the NT, and has no cure (Department of Agriculture, Fisheries and Forestry).
(function (root) {
  'use strict';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const smooth = (a, b, t) => { const v = clamp((t - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  // ---- 1. Tracers: where a dye or a tagged sugar goes, starting from one place ----
  const LEAVES = ['l1', 'l2', 'l3', 'l4'], ROOTS = ['r1', 'r2', 'r3', 'r4', 'r5'];
  const TRACERS = {
    water: { tube: 'xylem', from: ROOTS, to: [...LEAVES, 'tip'] },
    low: { tube: 'phloem', from: ['l2'], to: [...ROOTS, 'tip', 'fruit'] },
    high: { tube: 'phloem', from: ['l4'], to: [...ROOTS, 'tip', 'fruit'] },
  };

  // ---- 2. Build a tube: what goes wrong first, and how much gets through (0 to 100) ----
  const PARTS = { inside: ['empty', 'alive'], ends: ['none', 'sieve', 'solid'], walls: ['thick', 'thin'] };
  const BEST = { water: { inside: 'empty', ends: 'none', walls: 'thick' }, sugar: { inside: 'alive', ends: 'sieve', walls: 'thin' } };
  function tube(job, p) {
    if (p.ends === 'solid') return { flow: 3, fault: 'blocked' };
    if (job === 'water') {
      if (p.walls === 'thin') return { flow: 10, fault: 'collapse' };
      if (p.inside === 'alive') return { flow: 25, fault: 'crowded' };
      if (p.ends === 'sieve') return { flow: 50, fault: 'slow' };
      return { flow: 100, fault: null };
    }
    if (p.inside === 'empty') return { flow: 2, fault: 'unloaded' };
    if (p.walls === 'thick') return { flow: 15, fault: 'sealed' };
    if (p.ends === 'none') return { flow: 30, fault: 'leak' };
    return { flow: 100, fault: null };
  }

  // ---- 3. Damage over time. ring: t in weeks, block: t in days ----
  function damage(kind, t) {
    if (kind === 'ring') return { droop: smooth(8, 11.5, t), dry: smooth(8.5, 12, t) * 0.8, root: 1 - smooth(2.5, 9, t), bulge: smooth(0, 6, t) };
    if (kind === 'block') return { droop: smooth(0.2, 1.6, t), dry: smooth(1.2, 3, t) * 0.7, root: 1, bulge: 0 };
    return { droop: 0, dry: 0, root: 1, bulge: 0 };
  }

  // ---- 4. Potometer: how far the bubble moves in a minute (mm) ----
  // Water vapour leaves faster when the air is drier (vapour pressure deficit), and slower when it must pass closed stomata or still, damp air.
  const VARS = {
    light: { dark: 12, dim: 2.2, bright: 1 }, wind: { none: 1.2, gentle: 0.45, strong: 0.15 }, temp: { 10: 10, 20: 20, 30: 30, 40: 40 },
    air: { dry: 0.3, normal: 0.55, humid: 0.9 }, leaves: { all: 1, jelly: 0.15, none: 0.02 },
  };
  const START = { light: 'bright', wind: 'gentle', temp: '20', air: 'normal', leaves: 'all' };
  function bubble(o) {
    const s = Object.assign({}, START, o), T = VARS.temp[s.temp];
    const vpd = 0.6108 * Math.exp(17.27 * T / (T + 237.3)) * (1 - VARS.air[s.air]);
    return 41 * VARS.leaves[s.leaves] * (vpd / (1 + vpd / 6)) / (VARS.light[s.light] + VARS.wind[s.wind]);
  }
  const mm = o => Math.round(bubble(o));
  // How wide the stomata are drawn: open in the light, nearly shut in the dark, part closed when the air is very hot and dry.
  function stomata(o) { const s = Object.assign({}, START, o); return { dark: 0.06, dim: 0.55, bright: 1 }[s.light] * (s.temp === '40' && s.air === 'dry' ? 0.6 : 1); }

  // ---- 5. Plant doctor: six causes, five tests. Every pair of causes differs in at least one test. ----
  const TESTS = { soil: 'Feel the soil', stem: 'Cut a thin slice of stem', dye: 'Water it with blue dye', roots: 'Dig up some roots', under: 'Look under a leaf' };
  const CAUSES = {
    dry: { name: 'The soil has run out of water', soil: 'dry', stem: 'fine', dye: 'up', roots: 'fine', under: 'clean' },
    clog: { name: 'The xylem is blocked', soil: 'damp', stem: 'clogged', dye: 'stuck', roots: 'fine', under: 'clean' },
    ring: { name: 'The phloem has been cut all the way around', soil: 'damp', stem: 'nobark', dye: 'up', roots: 'starved', under: 'clean' },
    rot: { name: 'The roots have drowned and rotted', soil: 'soaked', stem: 'fine', dye: 'stuck', roots: 'rotten', under: 'clean' },
    aphid: { name: 'Insects are drinking from the phloem', soil: 'damp', stem: 'fine', dye: 'up', roots: 'fine', under: 'bugs' },
    heat: { name: 'The leaves lose water faster than the roots can supply it', soil: 'damp', stem: 'fine', dye: 'up', roots: 'fine', under: 'clean' },
  };
  const PATIENTS = [
    { name: 'Bella’s basil', cause: 'rot' }, { name: 'A banana farm', cause: 'clog' }, { name: 'The orchard tree', cause: 'ring' },
    { name: 'Tomatoes at 3 pm', cause: 'heat' }, { name: 'The sticky rose', cause: 'aphid' }, { name: 'After the holidays', cause: 'dry' },
  ];
  // Which of the tests done so far rules out a guess? null if they all fit it.
  const clash = (cause, guess, done) => done.find(t => CAUSES[cause][t] !== CAUSES[guess][t]) || null;
  // A test not yet done that would tell the two apart.
  const splitter = (cause, guess, done) => Object.keys(TESTS).find(t => !done.includes(t) && CAUSES[cause][t] !== CAUSES[guess][t]) || null;

  const api = { clamp, smooth, LEAVES, ROOTS, TRACERS, PARTS, BEST, tube, damage, VARS, START, bubble, mm, stomata, TESTS, CAUSES, PATIENTS, clash, splitter };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PlantModel = api;
})(typeof window === 'undefined' ? globalThis : window);
