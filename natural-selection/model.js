// Natural selection model: beetles with a body shade set by ten gene copies, hunted by birds that spot
// the ones that stand out. Nothing in here pushes the shade towards the background: any change comes from
// who gets eaten, who breeds, and (if switched on) random mutations.
(function (root) {
  'use strict';
  const LOCI = 5;
  // Shade runs from 0 (pale) to 1 (dark), for the ground and for the beetles.
  const HABITATS = { sand: { name: 'pale sand', shade: 0.1 }, soil: { name: 'brown soil', shade: 0.5 }, rock: { name: 'dark rock', shade: 0.9 } };
  const BIRDS = { none: 0, some: 0.3, many: 0.55 };
  const MUTATION = 0.004; // chance that a copied gene changes; far higher than in real life, so it can be seen
  // Chance that each gene copy is the dark version when a mixed population is made.
  const STARTS = { mixed: 0.5, dark: 0.85 };
  const DEFAULTS = { habitat: 'rock', birds: 'many', start: 'mixed', mutate: false, size: 80 };

  // Small repeatable random number generator, so tests give the same answer every time.
  function seeded(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const shade = b => b.genes.reduce((n, g) => n + g[0] + g[1], 0) / (2 * LOCI);
  const average = list => list.reduce((n, b) => n + shade(b), 0) / (list.length || 1);
  const shuffle = (list, rng) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // How many beetles have each of the 11 possible shades.
  function counts(list) { const c = Array(2 * LOCI + 1).fill(0); list.forEach(b => c[Math.round(shade(b) * 2 * LOCI)]++); return c; }

  let nextId = 1;
  const beetle = genes => ({ id: nextId++, genes });
  function population(start, size, rng) {
    return Array.from({ length: size }, () => beetle(Array.from({ length: LOCI }, (_, i) =>
      // "same": every beetle has the same genes, so there is no variation at all
      start === 'same' ? (i === 0 ? [1, 1] : [0, 0]) : [rng() < STARTS[start] ? 1 : 0, rng() < STARTS[start] ? 1 : 0])));
  }
  function create(p, rng) {
    p = Object.assign({}, DEFAULTS, p); rng = rng || Math.random;
    const s = { p, rng, gen: 0, beetles: population(p.start, p.size, rng), history: [] };
    s.first = counts(s.beetles); record(s);
    return s;
  }
  function record(s) { s.history.push({ gen: s.gen, shade: average(s.beetles) }); }

  // How easily a bird spots this beetle: beetles that match the ground are rarely noticed.
  const visibility = (b, ground) => 0.03 + Math.pow(shade(b) - ground, 2);
  // Birds catch a fixed number of beetles, one at a time, picking the easily seen ones more often.
  function hunt(list, ground, number, rng) {
    const left = [...list], eaten = [];
    while (eaten.length < number && left.length) {
      const w = left.map(b => visibility(b, ground));
      let r = rng() * w.reduce((a, b) => a + b, 0), i = 0;
      while (i < left.length - 1 && (r -= w[i]) > 0) i++;
      eaten.push(left.splice(i, 1)[0]);
    }
    return eaten;
  }
  // Two parents each pass on one copy of every gene. A mutation swaps the version at random.
  function child(a, b, rng, mutate) {
    const pass = g => { const v = g[rng() < 0.5 ? 0 : 1]; return mutate && rng() < MUTATION ? 1 - v : v; };
    return beetle(a.genes.map((g, i) => [pass(g), pass(b.genes[i])]));
  }
  // Survivors pair up and lay twice as many eggs as the food can feed. Which young get food is down to chance.
  function breed(parents, size, rng, mutate) {
    if (parents.length < 2) return [];
    const eggs = [];
    while (eggs.length < size * 2) {
      const order = shuffle(parents, rng);
      for (let i = 0; i + 1 < order.length && eggs.length < size * 2; i += 2) eggs.push(child(order[i], order[i + 1], rng, mutate), child(order[i], order[i + 1], rng, mutate));
    }
    return shuffle(eggs, rng).slice(0, size);
  }
  const huntFor = s => hunt(s.beetles, HABITATS[s.p.habitat].shade, Math.round(s.beetles.length * BIRDS[s.p.birds]), s.rng);
  // Finish a generation once we know who was eaten (by the model's birds, or by the student).
  function nextGeneration(s, eaten) {
    const gone = new Set(eaten.map(b => b.id));
    s.beetles = breed(s.beetles.filter(b => !gone.has(b.id)), s.p.size, s.rng, s.p.mutate);
    s.gen++; record(s);
    return s;
  }
  const step = s => nextGeneration(s, huntFor(s));
  const run = (p, gens, rng) => { const s = create(p, rng); for (let i = 0; i < gens; i++) step(s); return s; };
  const change = s => s.history[s.history.length - 1].shade - s.history[0].shade;

  // ---- one population split in two ---------------------------------------------------------
  // Each step stands for thousands of years. While the sea keeps them apart, different mutations build up
  // on each side; past SPLIT of them, the two groups can no longer breed together.
  const SPLIT = 25, SIDE = 40, CROSSING = 0.25, AFTER = 10;
  const PLANS = { never: { apart: 0, total: 40 }, short: { apart: 10, total: 10 + AFTER }, long: { apart: 40, total: 40 + AFTER } };
  function createIslands(p, rng) {
    rng = rng || Math.random;
    const s = { p: Object.assign({ west: 'sand', east: 'rock', plan: 'long' }, p), rng, step: 0, differences: 0, history: [] };
    s.west = population('mixed', SIDE, rng); s.east = population('mixed', SIDE, rng);
    s.history.push({ west: average(s.west), east: average(s.east) });
    return s;
  }
  const seaUp = s => s.step < PLANS[s.p.plan].apart;
  const twoSpecies = s => s.differences >= SPLIT;
  const islandsDone = s => s.step >= PLANS[s.p.plan].total;
  function stepIslands(s) {
    if (islandsDone(s)) return s;
    const apart = seaUp(s), side = (list, h) => { const gone = new Set(hunt(list, HABITATS[h].shade, Math.round(SIDE * 0.4), s.rng).map(b => b.id)); return list.filter(b => !gone.has(b.id)); };
    let w = side(s.west, s.p.west), e = side(s.east, s.p.east);
    if (apart) s.differences++;
    else if (!twoSpecies(s)) {
      // They can meet and breed, so some of each side's parents breed on the other side.
      const n = Math.round(Math.min(w.length, e.length) * CROSSING);
      w = shuffle(w, s.rng); e = shuffle(e, s.rng);
      [w, e] = [w.slice(n).concat(e.slice(0, n)), e.slice(n).concat(w.slice(0, n))];
      s.differences = Math.max(0, s.differences - 2);
    }
    s.west = breed(w, SIDE, s.rng, true); s.east = breed(e, SIDE, s.rng, true);
    s.step++; s.history.push({ west: average(s.west), east: average(s.east) });
    return s;
  }
  const gap = s => Math.abs(average(s.west) - average(s.east));

  const api = { LOCI, HABITATS, BIRDS, DEFAULTS, SPLIT, PLANS, seeded, shade, average, counts, create, hunt, huntFor, breed, nextGeneration, step, run, change,
    createIslands, stepIslands, seaUp, twoSpecies, islandsDone, gap };
  if (typeof module !== 'undefined') module.exports = api; else root.SelectionModel = api;
})(typeof window !== 'undefined' ? window : this);
