// Rates Lab model: a 2D box of acid particles hitting a solid metal (zinc).
// A hit only reacts if the acid particle has at least the activation energy.
// Plain JavaScript, no build. Works in the browser (window.RateModel) and in Node (module.exports).
(function (root) {
  'use strict';

  const BOX = { w: 520, h: 400 };          // model units (drawn scaled)
  const R_ACID = 5;                        // acid particle radius
  const GRAIN = 11;                        // side of one zinc particle (a square)
  const V_SCALE = 62;                      // units per second for speed sqrt(2E)
  const THERMO_RATE = 1.2;                 // bumps from (unseen) water particles per particle per second
  const EA = { none: 3.2, catalyst: 1.7 }; // activation energy (model units, mean energy at 20 °C = 1.5)
  const CONC = { low: 70, medium: 120, high: 180 };
  const CONC_NAMES = { low: 'Low (dilute)', medium: 'Medium', high: 'High (concentrated)' };
  const SIZE_NAMES = { lump: 'One lump', pieces: 'Small pieces', powder: 'Powder' };
  const ML_PER_BUBBLE = 2.5;
  const STEP = 0.005;                      // model time step (s)

  // kT in model units. Real particles get only ~2% faster per 10 °C; here the change is
  // exaggerated so it can be seen (20 °C -> 1, 60 °C -> 2).
  const kT = t => Math.max(0.25, 1 + (t - 20) / 40);

  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) {
    let u = 0; while (u === 0) u = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r());
  }
  // Energy of a particle drawn from the 3D Maxwell-Boltzmann distribution (a hump, like real gases/liquids).
  function sampleEnergy(r, kt) {
    const a = gauss(r), b = gauss(r), c = gauss(r);
    return 0.5 * kt * (a * a + b * b + c * c);
  }
  function erfc(x) {
    // Abramowitz and Stegun 7.1.26
    const t = 1 / (1 + 0.3275911 * x);
    const y = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
    return y * Math.exp(-x * x);
  }
  // Fraction of particles with energy >= ea (3D Maxwell-Boltzmann).
  function fractionAbove(ea, kt) {
    const x = ea / kt;
    return erfc(Math.sqrt(x)) + 2 * Math.sqrt(x / Math.PI) * Math.exp(-x);
  }
  // Probability density of energy e (3D Maxwell-Boltzmann), for the energy graph.
  function energyDensity(e, kt) {
    if (e <= 0) return 0;
    return 2 * Math.sqrt(e / Math.PI) * Math.pow(1 / kt, 1.5) * Math.exp(-e / kt);
  }

  function setSpeed(p, e, r) {
    const ang = 2 * Math.PI * r();
    const s = V_SCALE * Math.sqrt(2 * e);
    p.vx = s * Math.cos(ang); p.vy = s * Math.sin(ang); p.e = e;
  }

  function layoutZinc(size, amount, r) {
    // amount: 'full' (36 particles) or 'half' (18)
    const g = [];
    const n = amount === 'half' ? 18 : 36;
    const floor = BOX.h;
    if (size === 'lump') {
      const cols = 6, rows = n / cols;
      const x0 = BOX.w / 2 - cols * GRAIN / 2;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) g.push({ x: x0 + i * GRAIN, y: floor - (j + 1) * GRAIN, piece: 0 });
    } else if (size === 'pieces') {
      const pieces = n / 4, gap = BOX.w / pieces;
      for (let k = 0; k < pieces; k++) {
        const x0 = gap * (k + 0.5) - GRAIN;
        for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) g.push({ x: x0 + i * GRAIN, y: floor - (j + 1) * GRAIN, piece: k + 1 });
      }
    } else {
      // powder: tiny grains spread through the lower part of the acid (stirred)
      for (let k = 0; k < n; k++) {
        let x, y, ok, tries = 0;
        do {
          x = 20 + r() * (BOX.w - 40 - GRAIN); y = BOX.h * 0.38 + r() * (BOX.h * 0.6 - GRAIN);
          ok = g.every(o => Math.abs(o.x - x) > GRAIN + 8 || Math.abs(o.y - y) > GRAIN + 8);
        } while (!ok && ++tries < 200);
        const a = 2 * Math.PI * r();
        g.push({ x, y, piece: k + 1, vx: 6 * Math.cos(a), vy: 6 * Math.sin(a), drift: true });
      }
    }
    g.forEach((o, i) => { o.id = i; o.alive = true; });
    return g;
  }

  function createRun(cfg) {
    cfg = Object.assign({ temp: 20, conc: 'medium', size: 'lump', catalyst: false, amount: 'full', eaBase: EA.none, seed: 1 }, cfg || {});
    const r = rng(cfg.seed);
    const kt = kT(cfg.temp);
    const zinc = layoutZinc(cfg.size, cfg.amount, r);
    const acid = [];
    const n = typeof cfg.conc === 'number' ? cfg.conc : CONC[cfg.conc];
    for (let k = 0; k < n; k++) {
      let x, y, tries = 0;
      do { x = R_ACID + r() * (BOX.w - 2 * R_ACID); y = R_ACID + r() * (BOX.h - 2 * R_ACID); tries++; }
      while (tries < 100 && (hitsZinc(zinc, x, y, R_ACID + 2) || acid.some(p => (p.x - x) ** 2 + (p.y - y) ** 2 < (2 * R_ACID + 1) ** 2)));
      const p = { x, y, alive: true };
      setSpeed(p, sampleEnergy(r, kt), r);
      acid.push(p);
    }
    const catalyst = [];
    if (cfg.catalyst) {
      // a few copper specks resting on the floor between / beside the zinc; never used up
      for (let k = 0; k < 6; k++) catalyst.push({ x: 30 + k * (BOX.w - 60) / 5, y: BOX.h - 3 });
    }
    return {
      cfg, r, kt, ea: eaFor(cfg.eaBase, cfg.catalyst),
      t: 0, zinc, acid, ions: [], bubbles: [], catalyst,
      hits: [], wins: [], flashes: [], early: { hits: 0, wins: 0, span: 15 },
      gas: 0, gasLog: [{ t: 0, n: 0 }], totalHits: 0, totalWins: 0,
      zinc0: zinc.length, acid0: acid.length, done: false, doneAt: null
    };
  }

  // A catalyst gives another path with a lower activation energy (here a bit over half).
  const eaFor = (base, cat) => cat ? base * EA.catalyst / EA.none : base;

  function hitsZinc(zinc, x, y, rad) {
    for (const g of zinc) {
      if (!g.alive) continue;
      const cx = Math.max(g.x, Math.min(x, g.x + GRAIN)), cy = Math.max(g.y, Math.min(y, g.y + GRAIN));
      if ((x - cx) ** 2 + (y - cy) ** 2 < rad * rad) return true;
    }
    return false;
  }

  function setTemp(run, t) {
    run.cfg.temp = t; run.kt = kT(t);
    for (const p of run.acid) if (p.alive) setSpeed(p, sampleEnergy(run.r, run.kt), run.r);
  }
  function setCatalyst(run, on) {
    run.cfg.catalyst = on; run.ea = eaFor(run.cfg.eaBase, on);
    run.catalyst = [];
    if (on) for (let k = 0; k < 6; k++) run.catalyst.push({ x: 30 + k * (BOX.w - 60) / 5, y: BOX.h - 3 });
  }

  function substep(run, dt) {
    const r = run.r, acid = run.acid, zinc = run.zinc;
    // water bumps (thermostat): occasionally a particle gets a new random energy for this temperature
    const pBump = THERMO_RATE * dt;
    for (const p of acid) {
      if (!p.alive) continue;
      if (r() < pBump) setSpeed(p, sampleEnergy(r, run.kt), r);
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < R_ACID) { p.x = R_ACID; p.vx = Math.abs(p.vx); }
      if (p.x > BOX.w - R_ACID) { p.x = BOX.w - R_ACID; p.vx = -Math.abs(p.vx); }
      if (p.y < R_ACID) { p.y = R_ACID; p.vy = Math.abs(p.vy); }
      if (p.y > BOX.h - R_ACID) { p.y = BOX.h - R_ACID; p.vy = -Math.abs(p.vy); }
    }
    // powder grains drift slowly (stirred)
    for (const g of zinc) {
      if (!g.alive || !g.drift) continue;
      g.x += g.vx * dt; g.y += g.vy * dt;
      if (g.x < 4 || g.x > BOX.w - GRAIN - 4) g.vx *= -1;
      if (g.y < BOX.h * 0.3 || g.y > BOX.h - GRAIN - 2) g.vy *= -1;
      g.x = Math.max(4, Math.min(BOX.w - GRAIN - 4, g.x)); g.y = Math.max(BOX.h * 0.3, Math.min(BOX.h - GRAIN - 2, g.y));
    }
    // acid-acid elastic collisions (equal masses), using a grid so only neighbours are checked
    const n = acid.length, d2 = (2 * R_ACID) ** 2, cell = 2 * R_ACID;
    const gw = Math.ceil(BOX.w / cell) + 1, gh = Math.ceil(BOX.h / cell) + 1;
    if (!run.grid || run.grid.head.length !== gw * gh) run.grid = { head: new Int32Array(gw * gh), next: new Int32Array(n) };
    const head = run.grid.head, next = run.grid.next;
    head.fill(-1);
    for (let i = 0; i < n; i++) {
      const a = acid[i]; if (!a.alive) continue;
      const c = Math.min(gh - 1, Math.max(0, (a.y / cell) | 0)) * gw + Math.min(gw - 1, Math.max(0, (a.x / cell) | 0));
      next[i] = head[c]; head[c] = i;
    }
    for (let i = 0; i < n; i++) {
      const a = acid[i]; if (!a.alive) continue;
      const cx = Math.min(gw - 1, Math.max(0, (a.x / cell) | 0)), cy = Math.min(gh - 1, Math.max(0, (a.y / cell) | 0));
      for (let oy = -1; oy <= 1; oy++) {
        const yy = cy + oy; if (yy < 0 || yy >= gh) continue;
        for (let ox = -1; ox <= 1; ox++) {
          const xx = cx + ox; if (xx < 0 || xx >= gw) continue;
          for (let j = head[yy * gw + xx]; j !== -1; j = next[j]) {
            if (j <= i) continue;
            const b = acid[j];
            const dx = b.x - a.x, dy = b.y - a.y, dd = dx * dx + dy * dy;
            if (dd >= d2 || dd === 0) continue;
            const d = Math.sqrt(dd), nx = dx / d, ny = dy / d;
            const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            const push = (2 * R_ACID - d) / 2;
            a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
            if (rel <= 0) continue;
            a.vx -= rel * nx; a.vy -= rel * ny; b.vx += rel * nx; b.vy += rel * ny;
          }
        }
      }
    }
    // a box around the zinc, to skip particles that are nowhere near it
    let zx0 = 1e9, zy0 = 1e9, zx1 = -1e9, zy1 = -1e9;
    for (const g of zinc) if (g.alive) { zx0 = Math.min(zx0, g.x); zy0 = Math.min(zy0, g.y); zx1 = Math.max(zx1, g.x + GRAIN); zy1 = Math.max(zy1, g.y + GRAIN); }
    // acid hitting zinc
    for (const p of acid) {
      if (!p.alive) continue;
      if (p.x < zx0 - R_ACID || p.x > zx1 + R_ACID || p.y < zy0 - R_ACID || p.y > zy1 + R_ACID) continue;
      let best = null, bestD = R_ACID * R_ACID;
      for (const g of zinc) {
        if (!g.alive) continue;
        const cx = Math.max(g.x, Math.min(p.x, g.x + GRAIN)), cy = Math.max(g.y, Math.min(p.y, g.y + GRAIN));
        const dd = (p.x - cx) ** 2 + (p.y - cy) ** 2;
        if (dd < bestD) { bestD = dd; best = { g, cx, cy }; }
      }
      if (!best) continue;
      let nx = p.x - best.cx, ny = p.y - best.cy, d = Math.sqrt(bestD);
      if (d < 1e-6) { nx = 0; ny = -1; d = 0; } else { nx /= d; ny /= d; }
      const vn = p.vx * nx + p.vy * ny;
      p.x = best.cx + nx * R_ACID; p.y = best.cy + ny * R_ACID;
      if (vn >= 0) continue; // already moving away
      const e = energyOf(p);
      run.totalHits++; run.hits.push(run.t);
      if (run.t < run.early.span) run.early.hits++;
      if (e >= run.ea) {
        // success: zinc particle dissolves (becomes an ion), acid particle used, a bubble of hydrogen forms
        const g = best.g;
        g.alive = false; p.alive = false;
        run.totalWins++; run.wins.push(run.t);
        if (run.t < run.early.span) run.early.wins++;
        run.gas++; run.gasLog.push({ t: run.t, n: run.gas });
        const ion = { x: g.x + GRAIN / 2, y: g.y + GRAIN / 2 };
        setSpeed(ion, sampleEnergy(r, run.kt) * 0.3, r);
        run.ions.push(ion);
        run.bubbles.push({ x: best.cx, y: best.cy, born: run.t });
        run.flashes.push({ x: best.cx, y: best.cy, t: run.t, win: true, e });
      } else {
        p.vx -= 2 * vn * nx; p.vy -= 2 * vn * ny;
        run.flashes.push({ x: best.cx, y: best.cy, t: run.t, win: false, e });
      }
    }
    // dissolved zinc ions drift
    for (const q of run.ions) {
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.x < 4 || q.x > BOX.w - 4) q.vx *= -1;
      if (q.y < 4 || q.y > BOX.h - 4) q.vy *= -1;
      q.x = Math.max(4, Math.min(BOX.w - 4, q.x)); q.y = Math.max(4, Math.min(BOX.h - 4, q.y));
    }
    // bubbles rise and leave through the top
    for (const b of run.bubbles) { b.y -= 160 * dt; b.x += Math.sin((run.t - b.born) * 6 + b.born) * 12 * dt; }
    run.bubbles = run.bubbles.filter(b => b.y > -10);
    run.t += dt;
    if (!run.done && (run.zinc.every(g => !g.alive) || run.acid.every(p => !p.alive))) { run.done = true; run.doneAt = run.t; }
  }

  function energyOf(p) {
    const v2 = (p.vx * p.vx + p.vy * p.vy) / (V_SCALE * V_SCALE);
    return 0.5 * v2;
  }

  function step(run, dt) {
    // Fixed small steps, so a run plays out the same whatever the screen's frame rate.
    run.acc = (run.acc || 0) + dt;
    let k = 0;
    while (run.acc >= STEP - 1e-9 && k++ < 4000) { substep(run, STEP); run.acc -= STEP; }
    const cut = run.t - 8;
    while (run.hits.length && run.hits[0] < cut) run.hits.shift();
    while (run.wins.length && run.wins[0] < cut) run.wins.shift();
    run.flashes = run.flashes.filter(f => run.t - f.t < 0.6);
    run.ions = run.ions.slice(-80);
    return run;
  }

  // Counts per second over the last `win` seconds of model time.
  function stats(run, win) {
    win = win || 4;
    const span = Math.min(win, Math.max(run.t, 1e-6));
    const from = run.t - span;
    const hits = run.hits.filter(t => t >= from).length, wins = run.wins.filter(t => t >= from).length;
    const aliveAcid = run.acid.filter(p => p.alive);
    const enough = aliveAcid.filter(p => energyOf(p) >= run.ea).length;
    return {
      t: run.t,
      hitsPerSec: hits / span, winsPerSec: wins / span,
      winShare: hits ? wins / hits : 0,
      totalHits: run.totalHits, totalWins: run.totalWins,
      acidLeft: aliveAcid.length, zincLeft: run.zinc.filter(g => g.alive).length,
      exposed: exposedFaces(run),
      enoughNow: aliveAcid.length ? enough / aliveAcid.length : 0,
      enoughTheory: fractionAbove(run.ea, run.kt),
      gasMl: run.gas * ML_PER_BUBBLE
    };
  }

  // Number of zinc faces that acid could touch (the surface area, in "faces").
  function exposedFaces(run) {
    const alive = run.zinc.filter(g => g.alive);
    let faces = 0;
    const at = (x, y) => alive.some(g => !g.drift && Math.abs(g.x - x) < 0.5 && Math.abs(g.y - y) < 0.5);
    for (const g of alive) {
      if (g.drift) { faces += 4; continue; }
      if (!at(g.x, g.y - GRAIN)) faces++;
      if (!at(g.x - GRAIN, g.y)) faces++;
      if (!at(g.x + GRAIN, g.y)) faces++;
      if (g.y + GRAIN < BOX.h - 0.5 && !at(g.x, g.y + GRAIN)) faces++;
    }
    return faces;
  }

  // Run a whole experiment without drawing (for tests and for predicting the finish time).
  function simulate(cfg, maxT, dt) {
    const run = createRun(cfg);
    maxT = maxT || 300; dt = dt || 0.05;
    while (!run.done && run.t < maxT) step(run, dt);
    return run;
  }

  // Gas volume at time t from a run's log.
  function gasAt(run, t) {
    let n = 0;
    for (const e of run.gasLog) { if (e.t <= t) n = e.n; else break; }
    return n * ML_PER_BUBBLE;
  }

  const api = {
    BOX, R_ACID, GRAIN, EA, CONC, CONC_NAMES, SIZE_NAMES, ML_PER_BUBBLE,
    kT, eaFor, rng, sampleEnergy, fractionAbove, energyDensity, energyOf,
    createRun, step, stats, simulate, gasAt, setTemp, setCatalyst, exposedFaces
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RateModel = api;
})(typeof window !== 'undefined' ? window : this);
