// Immune response model: one body over time, meeting germs or vaccines. Plain numbers, no drawing.
// Everything is a level on a scale where 1 is a very heavy infection (germs) or a strong response (antibodies).
(function (root) {
  'use strict';
  // Germs. Each kind has its own antigen shape; `alike` says how well memory made for one kind fits another (0 to 1).
  const GERMS = {
    flu: { name: 'Flu', shape: 'tri' },
    newflu: { name: 'Changed flu', shape: 'trap' },
    other: { name: 'A different virus', shape: 'sq' },
  };
  const alike = (a, b) => (a === b ? 1 : (a === 'flu' && b === 'newflu') || (a === 'newflu' && b === 'flu') ? 0.06 : 0);

  const P = {
    start: 2e-4,      // germs that get past the barriers
    grow: 3.4,        // germ growth per day with no defence
    eat: 1.3,         // phagocytes: removal per day at full strength
    stick: 9,         // antibodies: removal per day at antibody level 1
    naive: 2e-5,      // the few lymphocytes that happen to fit
    copy: 1.75,       // lymphocyte copying per day while antigen is present
    lag: 0.8,         // days before the first match starts to copy
    make: 0.55,       // antibody made per day by a full set of lymphocytes
  };
  const DT = 0.02, SICK = 0.12, SPREAD = 0.06;

  // events: [{ day, what: 'germ'|'vaccine', kind }]. opts: { days, phagocytes: false, lymphocytes: false }
  // Returns samples every 0.1 day: { day, germs, vaccine, sick, damage, temp, phago, lymph, anti, memory, arm }
  // lymph, anti and memory are for the kind given in opts.watch (default: the last event's kind).
  function run(events, opts) {
    opts = opts || {};
    const list = [...events].sort((a, b) => a.day - b.day), last = list[list.length - 1];
    const days = opts.days || last.day + 28, watch = opts.watch || last.kind;
    const kinds = Object.keys(GERMS), own = {};
    kinds.forEach(k => { own[k] = { L: 0, A: 0, base: 0, M: 0, seen: 0, G: 0, V: 0, slow: 0 }; });
    let phago = 0, damage = 0, next = 0; const out = [], steps = Math.round(days / DT), every = Math.round(0.1 / DT);
    for (let i = 0; i <= steps; i++) {
      const day = i * DT;
      while (next < list.length && list[next].day <= day + 1e-9) { const e = list[next++]; if (e.what === 'germ') own[e.kind].G += P.start; else own[e.kind].V = 1; }
      let G = 0, V = 0; kinds.forEach(k => { G += own[k].G; V += own[k].V; });
      const sick = Math.min(1, 1.9 * G / (G + 0.35) + 0.25 * damage), arm = V > 0.02 ? V * Math.min(1, V + 0.1) : 0;
      if (i % every === 0) {
        const w = own[watch];
        out.push({ day, germs: G, vaccine: V, sick, damage, arm, temp: 36.8 + 2.5 * sick + 0.5 * arm, phago, lymph: w.L, anti: w.A, memory: w.M });
      }
      if (opts.phagocytes !== false) phago += DT * 2.5 * (Math.min(1, 6 * G + 0.8 * V) - phago);
      damage += DT * (0.5 * G * (1 - damage) - 0.22 * damage * (1 - Math.min(1, 4 * G)));
      kinds.forEach(k => {
        const s = own[k], antigen = s.G + s.V, signal = antigen / (antigen + 0.004);
        // antibodies and memory already made for this kind, or for one that looks a little like it
        let fit = 0, ready = 0; kinds.forEach(j => { fit += alike(j, k) * own[j].A; ready += alike(j, k) * own[j].M; });
        if (opts.lymphocytes !== false && antigen > 2e-5) {
          s.seen += DT;
          if (s.L === 0) s.L = P.naive;
          if (s.seen > P.lag || ready > 0.05) s.L += DT * P.copy * signal * (s.L + 0.02 * ready) * (1 - Math.min(1, s.L)) * (1 + 1.6 * Math.min(1, ready));
        }
        s.L -= DT * 0.32 * s.L * (1 - signal);
        const made = DT * P.make * s.L; s.A += made; s.base = Math.min(0.9, s.base + made * 0.07);
        s.A -= DT * 0.035 * Math.max(0, s.A - s.base); s.base -= DT * 0.0022 * s.base; s.A = Math.min(3, s.A);
        s.M = Math.min(1, s.M + DT * 0.09 * s.L);
        if (s.G > 0) {
          s.G += DT * s.G * (P.grow * (1 - G) - P.eat * phago - P.stick * fit * (1 + phago));
          if (s.G < 1e-5) { s.G = 0; }
        }
        s.V *= 1 - DT * 0.7; if (s.V < 1e-3) s.V = 0;
        if (antigen <= 2e-5) s.seen = 0;
      });
    }
    return out;
  }
  const at = (tr, day) => tr[Math.max(0, Math.min(tr.length - 1, Math.round((day - tr[0].day) * 10)))];
  // What a stretch of the run did to the body, from day `from` to the end.
  function bill(tr, from) {
    const part = tr.filter(s => s.day >= (from || 0) - 1e-9), max = f => Math.max(...part.map(f));
    const count = f => part.filter(f).length / 10, first = f => { const s = part.find(f); return s ? s.day - (from || 0) : null; };
    const start = part[0].anti;
    return { sickDays: Math.round(count(s => s.sick > SICK)), spreadDays: Math.round(count(s => s.germs > SPREAD)), peakGerms: max(s => s.germs), peakDamage: max(s => s.damage),
      peakTemp: max(s => s.temp), peakAnti: max(s => s.anti), memory: part[part.length - 1].memory, sickFrom: first(s => s.sick > SICK),
      riseDay: first(s => s.anti > start + 0.3), armDays: Math.round(count(s => s.arm > 0.35)) };
  }

  // Histories a person can have before they meet a germ (days before day 0 of the meeting).
  const HISTORY = {
    none: { name: 'Never met it', before: () => [] },
    had: { name: 'Had the flu before', before: gap => [{ day: 0, what: 'germ', kind: 'flu' }], gap: 1 },
    one: { name: 'One vaccine dose', before: () => [{ day: 0, what: 'vaccine', kind: 'flu' }], gap: 1 },
    two: { name: 'Two vaccine doses', before: () => [{ day: 0, what: 'vaccine', kind: 'flu' }, { day: 28, what: 'vaccine', kind: 'flu' }], gap: 29 },
  };
  // The meeting always happens `gap` days after the last event in the history. Returns { run, meet }.
  function meet(history, germ, gap) {
    const h = HISTORY[history], before = h.before(), lastDay = before.length ? before[before.length - 1].day : 0, day = before.length ? lastDay + gap : 0;
    return { meet: day, run: run([...before, { day, what: 'germ', kind: germ }], { days: day + 28, watch: germ }) };
  }

  // Who's who from a blood test. The vaccine in these cases holds only the outer antigen.
  const TESTS = {
    never: { name: 'Never met it', virus: false, outer: 'none', inner: 'none', memory: false },
    sick: { name: 'Infected right now, first time', virus: true, outer: 'none', inner: 'none', memory: false },
    had: { name: 'Recovered from the infection', virus: false, outer: 'high', inner: 'high', memory: true },
    vax: { name: 'Vaccinated, never infected', virus: false, outer: 'high', inner: 'none', memory: true },
    vaxsick: { name: 'Vaccinated, and infected just now', virus: true, outer: 'high', inner: 'none', memory: true },
  };
  const diagnose = t => (t.virus ? (t.outer === 'none' ? 'sick' : 'vaxsick') : t.inner !== 'none' ? 'had' : t.outer !== 'none' ? 'vax' : 'never');

  const api = { GERMS, alike, run, at, bill, HISTORY, meet, TESTS, diagnose, SICK, SPREAD };
  if (typeof module !== 'undefined') module.exports = api; else root.ImmuneModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
