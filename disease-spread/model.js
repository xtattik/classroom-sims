// Disease Spread model: dots moving in an 800 x 350 town. Pure logic, no page code, so it can be tested.
// The presets were tuned (500 people) so one sick person infects about the real R0 on average.
(function (root) {
  'use strict';
  const W = 800, H = 350, RADIUS = 3.5, TICKS_PER_DAY = 60, TOUCH2 = 49, SPEED = 1.5, MAX_DAYS = 150;

  // Catch chance is tuned, not a real-world number. Infectious time and death rate are real-world values.
  // Immunity loss is sped up so waves can be seen.
  const PRESETS = {
    covid: { label: 'COVID-19', infectRisk: 3, recovTime: 7, lethality: 1, reinfection: 40, r0: 3, effect: 'vaccines of 2021 cut the chance of catching it, but not to zero',
      name: 'COVID-19 (2020, before vaccines)',
      real: [['Spread number (R₀)', 'about 2.5 to 3 (original strain; later variants spread faster)', 'about 3'],
             ['Infectious time', 'about a week', '7 days'],
             ['Death rate', 'about 1% before vaccines (much lower now)', '1%'],
             ['Immunity lasts', 'some months', '40 days (sped up)']] },
    measles: { label: 'Measles', infectRisk: 20, recovTime: 8, lethality: 0.2, reinfection: 0, r0: 12, effect: 'two doses protect about 99 in 100 people',
      name: 'Measles',
      real: [['Spread number (R₀)', '12 to 18: one of the most contagious diseases', 'about 9 (lower than real life: a dot can only bump into so many others)'],
             ['Infectious time', 'about 8 days (4 days before to 4 days after the rash)', '8 days'],
             ['Death rate', 'about 1 to 3 in 1000 in countries like Australia; much higher where health care is poor', '0.2%'],
             ['Immunity lasts', 'for life', 'forever']] },
    ebola: { label: 'Ebola', infectRisk: 1.5, recovTime: 10, lethality: 50, reinfection: 0, r0: 2, effect: 'the vaccine is mainly given around known cases',
      name: 'Ebola',
      real: [['Spread number (R₀)', 'about 1.5 to 2 (spreads through body fluids, not the air)', 'about 2'],
             ['Infectious time', 'about 10 days (while sick)', '10 days'],
             ['Death rate', 'about 50% on average (25% to 90% in different outbreaks)', '50%'],
             ['Immunity lasts', 'many years', 'forever']] },
    cold: { label: 'Cold', infectRisk: 3, recovTime: 5, lethality: 0, reinfection: 20, r0: 2, effect: 'there is no vaccine for the common cold',
      name: 'Common cold',
      real: [['Spread number (R₀)', 'about 2 (estimates vary)', 'about 2'],
             ['Infectious time', 'a few days to a week', '5 days'],
             ['Death rate', 'almost none', '0%'],
             ['Immunity lasts', 'short: over 200 different viruses cause colds, so you keep catching new ones', '20 days (sped up)']] },
  };

  const DEFAULTS = { population: 500, infectRisk: 3, recovTime: 7, lethality: 1, reinfection: 40, capacity: 100,
    vaccinated: 0, effectiveness: 100, starters: 3, mask: false, distancing: false };

  // The share of people who must be immune before each case infects fewer than one other, on average.
  const herdThreshold = r0 => (r0 > 1 ? 1 - 1 / r0 : 0);
  // The share who must be vaccinated, when the vaccine only protects some of them. Above 1 means vaccination alone can't do it.
  const coverageNeeded = (r0, effectiveness) => herdThreshold(r0) / (effectiveness / 100);

  function shuffleInPlace(a, rand) {
    for (let j = a.length - 1; j > 0; j--) { const k = Math.floor(rand() * (j + 1)); [a[j], a[k]] = [a[k], a[j]]; }
    return a;
  }
  const move = (a, rand) => { const angle = rand() * Math.PI * 2; a.vx = Math.cos(angle) * SPEED; a.vy = Math.sin(angle) * SPEED; };

  // state: S healthy, I sick, R recovered, V vaccinated and protected, D dead
  function create(settings, rand) {
    rand = rand || Math.random;
    const p = Object.assign({}, DEFAULTS, settings);
    const agents = [];
    for (let i = 0; i < p.population; i++) {
      const a = { x: rand() * (W - 10) + 5, y: rand() * (H - 10) + 5, vx: 0, vy: 0, state: 'S', timer: 0, caused: 0, jab: false, hadIt: false, starter: false };
      move(a, rand);
      agents.push(a);
    }
    const starters = Math.min(p.starters, p.population);
    for (let i = 0; i < starters; i++) Object.assign(agents[i], { state: 'I', starter: true, hadIt: true });
    const sim = { p, agents, rand, tick: 0, ever: starters, early: [], over: false };
    // Vaccinate a share of everyone else (the first cases arrive from outside town).
    vaccinate(sim, Math.round(p.population * p.vaccinated / 100));
    if (p.distancing) setDistancing(sim, true);
    return sim;
  }

  // Gives the vaccine to `count` healthy people who haven't had it. It protects each with the chance `effectiveness`.
  function vaccinate(sim, count) {
    const free = shuffleInPlace(sim.agents.filter(a => a.state === 'S' && !a.jab), sim.rand).slice(0, count);
    free.forEach(a => { a.jab = true; if (sim.rand() < sim.p.effectiveness / 100) a.state = 'V'; });
    return free.length;
  }

  function setDistancing(sim, on) {
    sim.p.distancing = on;
    sim.agents.forEach(a => {
      if (a.state === 'D') return;
      if (on) { if (sim.rand() < 0.7) { a.vx = 0; a.vy = 0; } } else if (!a.vx && !a.vy) move(a, sim.rand);
    });
  }

  function counts(sim) {
    const c = { S: 0, I: 0, R: 0, V: 0, D: 0 };
    sim.agents.forEach(a => c[a.state]++);
    return c;
  }

  function step(sim) {
    if (sim.over) return;
    const { p, agents, rand } = sim;
    const sick = counts(sim).I;
    // more sick people than hospital beds: the death rate doubles
    const death = p.lethality / 100 * (sick > p.capacity ? 2 : 1);
    const recov = p.recovTime * TICKS_PER_DAY, wane = p.reinfection * TICKS_PER_DAY;
    const risk = p.infectRisk / 100 * (p.mask ? 0.5 : 1);
    const infect = (from, to) => { to.state = 'I'; to.timer = 0; to.hadIt = true; from.caused++; sim.ever++; };
    const touching = (a, b) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) < TOUCH2;

    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      if (a.state === 'D') continue;
      if (a.state === 'I') {
        if (a.timer > recov) {
          if (a.starter) { sim.early.push(a.caused); a.starter = false; }
          a.caused = 0;
          if (rand() < death) { a.state = 'D'; a.vx = 0; a.vy = 0; } else { a.state = 'R'; a.timer = 0; }
        } else {
          for (let j = i + 1; j < agents.length; j++) { const b = agents[j]; if (b.state === 'S' && touching(a, b) && rand() < risk) infect(a, b); }
        }
      } else if (a.state === 'S') {
        // pairs where the sick person comes first were checked above, so each pair is checked once
        for (let j = i + 1; j < agents.length; j++) { const b = agents[j]; if (b.state === 'I' && touching(a, b) && rand() < risk) { infect(b, a); break; } }
      } else if (a.state === 'R' && wane > 0 && a.timer > wane) { a.state = 'S'; a.timer = 0; }

      if (a.state === 'D') continue;
      a.x += a.vx; a.y += a.vy;
      if (a.x < RADIUS || a.x > W - RADIUS) a.vx *= -1;
      if (a.y < RADIUS || a.y > H - RADIUS) a.vy *= -1;
      if (a.state === 'I' || a.state === 'R') a.timer++;
    }
    sim.tick++;
    if (!counts(sim).I || sim.tick >= MAX_DAYS * TICKS_PER_DAY) sim.over = true;
  }

  // Of the people the vaccine did not protect, what share caught it? (The starting cases are left out.)
  function caughtShare(sim) {
    const starters = Math.min(sim.p.starters, sim.p.population);
    const open = sim.agents.slice(starters).filter(a => !a.jab);
    return open.length ? open.filter(a => a.hadIt).length / open.length : 0;
  }
  // Everyone who caught it, as a share of the town (first infections only).
  const townShare = sim => sim.agents.filter(a => a.hadIt).length / sim.agents.length;

  const api = { W, H, TICKS_PER_DAY, MAX_DAYS, PRESETS, DEFAULTS, herdThreshold, coverageNeeded, create, step, vaccinate, setDistancing, counts, caughtShare, townShare };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DiseaseModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
