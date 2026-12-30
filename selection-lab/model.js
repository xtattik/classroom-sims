// Selection Pressure Lab: invading toads, traits under pressure, and insecticide resistance. A simplified model, no drawing here.
(function (root) {
  'use strict';
  function seeded(s) { return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  const normal = r => Math.sqrt(-2 * Math.log(1 - r() * 0.999999)) * Math.cos(2 * Math.PI * r());
  const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);

  // ---- 1. the toad front ----
  // Each toad is { x: km from the release point, leg: leg length as % of body length }. rules = { vary, inherit }
  const LEG = 40, SPREAD = 1.6, ROOM = 9, CELL = 10;
  function toads(rules, random) {
    const r = random || Math.random, make = () => ({ x: r() * 20, leg: LEG + (rules.vary ? normal(r) * SPREAD : 0) });
    return { gen: 0, rules, r, list: Array.from({ length: 30 }, make), front: [20], speed: [0] };
  }
  const stride = leg => Math.max(1, 9 * Math.pow(1.14, leg - LEG)); // km moved in a generation, longer legs go further
  function step(w) {
    const r = w.r, moved = w.list.map(t => ({ x: Math.abs(t.x + normal(r) * stride(t.leg)), leg: t.leg })).sort((a, b) => a.x - b.x);
    // Neighbours breed. Each pair leaves young nearby; crowding limits how many survive in each 10 km.
    const young = [];
    moved.forEach((t, i) => {
      const m = moved[Math.min(moved.length - 1, Math.max(0, i + (i % 2 ? -1 : 1)))];
      for (let k = 0; k < 3; k++) {
        const leg = !w.rules.vary ? LEG : w.rules.inherit ? (t.leg + m.leg) / 2 + normal(r) * SPREAD * 0.71 : LEG + normal(r) * SPREAD;
        young.push({ x: t.x, leg });
      }
    });
    const cells = {}; young.sort(() => r() - 0.5);
    w.list = young.filter(t => { const c = Math.floor(t.x / CELL); cells[c] = (cells[c] || 0) + 1; return cells[c] <= ROOM; });
    w.gen++; w.front.push(edge(w)); w.speed.push(w.front[w.gen] - w.front[w.gen - 1]); return w;
  }
  const byX = w => [...w.list].sort((a, b) => a.x - b.x);
  const edge = w => mean(byX(w).slice(-5).map(t => t.x));
  const legsAt = (w, where) => { const l = byX(w); return mean((where === 'front' ? l.slice(-20) : l.slice(0, 40)).map(t => t.leg)); };

  // ---- 2. a population under pressure ----
  // A trait from 0 to 100, passed on. While the pressure is on, survival depends on the trait.
  const CASES = {
    snakes: { kind: 'biotic', start: 30, sd: 11, keep: 0.6, mid: 45, soft: 9, cost: 0 },
    parrots: { kind: 'abiotic', start: 40, sd: 9, keep: 0.6, mid: 52, soft: 14, cost: 0 },
    flies: { kind: 'human', start: 22, sd: 12, keep: 0.6, mid: 48, soft: 6, cost: 0.006 },
  };
  const N = 80;
  const clamp = v => Math.max(0, Math.min(100, v));
  function population(key, random, same) {
    const c = CASES[key], r = random || Math.random;
    return { key, r, same: !!same, gen: 0, list: Array.from({ length: N }, () => clamp(c.start + (same ? 0 : normal(r) * c.sd))), history: [] };
  }
  const survives = (c, t, on) => (on ? 0.05 + 0.9 / (1 + Math.exp(-(t - c.mid) / c.soft)) : 0.9 - c.cost * t);
  // One generation. Returns { died: [index], parents } and refills the population with young like their parents.
  function select(p, on) {
    const c = CASES[p.key], fate = p.list.map(t => p.r() < survives(c, t, on)); let alive = p.list.filter((t, i) => fate[i]);
    if (alive.length < 4) alive = [...p.list].sort((a, b) => b - a).slice(0, 4);
    const pick = () => alive[Math.floor(p.r() * alive.length)];
    const before = p.list;
    p.list = Array.from({ length: N }, () => clamp((pick() + pick()) / 2 + (p.same ? 0 : normal(p.r) * c.sd * 0.71)));
    p.gen++; p.history.push(mean(before)); return { before, fate, alive: alive.length };
  }

  // ---- 3. keep the sprays working ----
  // a and b: how common the resistance allele to each spray is. flies: how bad flystrike is (100 = a terrible season).
  const SEASONS = 12, LIMIT = 60, HANDS = 3;
  const fresh = () => ({ n: 0, a: 0.03, b: 0.03, flies: 45, hands: HANDS, log: [], over: false, win: false });
  const works = p => 1 - (1 - (1 - p) * (1 - p)) * 0.92; // share of flies the spray can still kill
  function press(p) { // the allele frequency after a season of spraying
    const q = 1 - p, W = [0.92, 0.8, 0.12], w = p * p * W[0] + 2 * p * q * W[1] + q * q * W[2]; return (p * p * W[0] + p * q * W[1]) / w;
  }
  const relax = p => { const q = 1 - p, w = p * p * 0.55 + 2 * p * q * 0.78 + q * q; return (p * p * 0.55 + p * q * 0.78) / w; };
  // act: 'a', 'b', 'hand' (crutching and early shearing), 'none'
  function season(s, act) {
    if (s.over) return s;
    let kill = 0;
    if (act === 'a') kill = 0.88 * works(s.a); if (act === 'b') kill = 0.88 * works(s.b);
    if (act === 'hand') { if (!s.hands) return s; s.hands--; kill = 0.55; }
    const grown = s.flies * 2.9 / (1 + s.flies / 110);
    s.flies = Math.max(8, grown * (1 - kill));
    s.a = Math.max(0.01, act === 'a' ? press(s.a) : relax(s.a)); s.b = Math.max(0.01, act === 'b' ? press(s.b) : relax(s.b));
    s.n++; s.log.push({ act, flies: s.flies, a: s.a, b: s.b });
    if (s.flies > LIMIT) s.over = true; else if (s.n >= SEASONS) { s.over = true; s.win = true; }
    return s;
  }

  const api = { seeded, normal, mean, LEG, toads, step, edge, legsAt, stride, CASES, N, population, select, survives, SEASONS, LIMIT, HANDS, fresh, works, season };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SelModel = api;
})(typeof window === 'undefined' ? globalThis : window);
