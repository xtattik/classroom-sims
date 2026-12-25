// Chromatography Lab: the rules. No drawing here.
//
// The one idea: a dye particle is either stuck to the paper or moving with the liquid. While it moves, it goes as fast
// as the liquid. So the share of time it spends moving (its Rf) sets how far it gets. Every spot on the paper is a cloud
// of particles following that rule, and nothing else decides where a spot ends up.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.ChromaModel = make(); })(this, function () {
  'use strict';

  // rf: [slightly salty water, very salty water, alcohol mix]. "est" marks numbers that are estimates, not measurements.
  // Food colours, slightly salty water (0.1%): Flinn Scientific, Food Dye Chromatography (sample results).
  // Very salty water (2%): expected values in Zorn Science's food colouring lab. mass = grams per mole.
  // Pen, marker and natural dyes are invented examples, chosen so that the inks separate clearly.
  const DYES = {
    fgreen: { name: 'fast green', code: 143, look: 'green', col: '#149a80', rf: [0.90, 0.80, 0.90], est: [1, 2], mass: 809 },
    bblue: { name: 'brilliant blue', code: 133, look: 'blue', col: '#1a86e0', rf: [0.88, 0.73, 0.94], est: [2], mass: 793 },
    tart: { name: 'tartrazine', code: 102, look: 'yellow', col: '#ffd60a', rf: [0.71, 0.26, 0.62], est: [2], mass: 534 },
    sunset: { name: 'sunset yellow', code: 110, look: 'orange', col: '#ff9416', rf: [0.52, 0.20, 0.66], est: [2], mass: 452 },
    indigo: { name: 'indigotine', code: 132, look: 'dark blue', col: '#3a55b8', rf: [0.35, 0.12, 0.50], est: [1, 2], mass: 466 },
    allura: { name: 'allura red', code: 129, look: 'red', col: '#e5283c', rf: [0.31, 0.09, 0.71], est: [2], mass: 496 },
    eryth: { name: 'erythrosine', code: 127, look: 'pink', col: '#ff4f9e', rf: [0.10, 0.04, 0.82], est: [1, 2], mass: 880 },
    pSky: { look: 'light blue', col: '#22b4e6', rf: [0.93, 0.70, 0.90] },
    pYellow: { look: 'yellow', col: '#ffd60a', rf: [0.72, 0.40, 0.70] },
    pGreen: { look: 'green', col: '#3aa845', rf: [0.86, 0.55, 0.78] },
    pPink: { look: 'pink', col: '#f0489a', rf: [0.52, 0.30, 0.84] },
    pOrange: { look: 'orange', col: '#ff8c1a', rf: [0.50, 0.22, 0.62] },
    pPurple: { look: 'purple', col: '#8044c4', rf: [0.22, 0.10, 0.52] },
    pRed: { look: 'red', col: '#e02f3a', rf: [0.35, 0.16, 0.66] },
    pBlue: { look: 'dark blue', col: '#2f4fc0', rf: [0.12, 0.05, 0.40] },
    pBlack: { look: 'black', col: '#3b3d45', rf: [0.50, 0.25, 0.55] },
    mPurple: { look: 'purple', col: '#7a3dbd', rf: [0, 0, 0.34] },
    mBlue: { look: 'blue', col: '#2b6fd6', rf: [0, 0, 0.60] },
    mYellow: { look: 'yellow', col: '#ffcf1a', rf: [0, 0, 0.86] },
    nRed: { look: 'red', col: '#d8435c', rf: [0.42, 0.25, 0.40], smear: 0.95 },
    nYellow: { look: 'yellow', col: '#f3c321', rf: [0.03, 0.02, 0.75], smear: 0.3 },
    nBlue: { look: 'blue', col: '#4f9fd0', rf: [0.34, 0.15, 0.05], smear: 1 },
  };
  const LIQUIDS = { water: { i: 0, name: 'Slightly salty water', col: '#7fc4e8' }, salt: { i: 1, name: 'Very salty water', col: '#9fb8d8' }, alcohol: { i: 2, name: 'Alcohol mixed with water', col: '#c9b8ea' } };

  const ink = (name, cap, dyes, more) => Object.assign({ name, cap, dyes }, more);
  // Pen brands are made up. Real makers change their inks, so no real brand is copied.
  const INKS = {
    magpie: ink('Magpie', '#20242c', { pSky: 0.9, pYellow: 0.9, pRed: 1 }, { group: 'black' }),
    fox: ink('Flying Fox', '#20242c', { pGreen: 1, pOrange: 0.8, pPurple: 1 }, { group: 'black' }),
    swan: ink('Black Swan', '#20242c', { pPink: 1, pYellow: 0.7, pBlue: 1.1 }, { group: 'black' }),
    devil: ink('Tassie Devil', '#20242c', { pSky: 0.8, pYellow: 0.8, pOrange: 0.9, pBlue: 1.1 }, { group: 'black' }),
    currawong: ink('Currawong', '#20242c', { pBlack: 1.8 }, { group: 'black' }),
    magpieNew: ink('Magpie (new mix)', '#20242c', { pSky: 0.9, pOrange: 0.9, pPurple: 1 }, { group: 'black' }),
    marker: ink('Redback permanent', '#20242c', { mPurple: 1, mBlue: 0.9, mYellow: 1 }, { group: 'black', permanent: true }),
    blowfly: ink('Blowfly permanent', '#20242c', { mBlue: 1.6, mPurple: 0.5 }, { group: 'black', permanent: true }),
    green: ink('Green pen', '#2c9a4b', { pSky: 0.9, pYellow: 1.1 }, { group: 'colour' }),
    orange: ink('Orange pen', '#ff8c1a', { pOrange: 1.3 }, { group: 'colour' }),
    purple: ink('Purple pen', '#7a3fb0', { pPink: 0.8, pBlue: 1 }, { group: 'colour' }),
    brown: ink('Brown pen', '#7a4a26', { pYellow: 0.9, pRed: 1, pBlue: 0.35 }, { group: 'colour' }),
    blue: ink('Blue pen', '#2f4fc0', { pBlue: 1.3 }, { group: 'colour' }),
    smRed: ink('Red Smartie', '#d8435c', { nRed: 0.8 }, { group: 'lolly', natural: true }),
    smYellow: ink('Yellow Smartie', '#f3c321', { nYellow: 0.9 }, { group: 'lolly', natural: true }),
    smGreen: ink('Green Smartie', '#6fae4a', { nYellow: 0.7, nBlue: 0.7 }, { group: 'lolly', natural: true }),
    lolGreen: ink('Green lolly (102, 133)', '#38a838', { tart: 1.1, bblue: 0.8 }, { group: 'lolly' }),
    lolPurple: ink('Purple lolly (129, 133)', '#6d3aa8', { allura: 1, bblue: 0.8 }, { group: 'lolly' }),
    lolGreen1: ink('Green lolly (143)', '#149a80', { fgreen: 1.3 }, { group: 'lolly' }),
  };
  Object.keys(INKS).forEach(k => { INKS[k].id = k; });

  function rng(seed) { let a = (seed >>> 0) + 0x6d2b79f5; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r());

  // Particles. Progress is measured by how far the liquid has gone (0 to 1), not by the clock.
  const STEPS = 240, SWAP = 0.66;
  function particle(p, r) {
    const on = new Uint8Array(STEPS), at = new Float64Array(STEPS + 1); let s = r() < p;
    for (let i = 0; i < STEPS; i++) { if (p <= 0) s = false; else if (p >= 1) s = true; else s = s ? r() > SWAP * (1 - p) : r() < SWAP * p; on[i] = s ? 1 : 0; at[i + 1] = at[i] + on[i] / STEPS; }
    return { on, at };
  }
  const where = (q, f) => { const x = Math.max(0, Math.min(1, f)) * STEPS, i = Math.min(STEPS - 1, Math.floor(x)); return q.at[i] + (x - i) * q.on[i] / STEPS; };
  const moving = (q, f) => !!q.on[Math.min(STEPS - 1, Math.floor(Math.max(0, f) * STEPS))];

  const STOP = { early: 0.28, right: 0.88, late: 1 };
  const rfOf = (inkObj, k, liquid) => (inkObj.rf && inkObj.rf[k] !== undefined ? inkObj.rf[k] : DYES[k].rf[LIQUIDS[liquid].i]);
  const DEFAULT = { liquid: 'water', line: 'pencil', size: 'small', depth: 'below', stop: 'right' };

  // spec: { lanes: [ink], liquid, line, size, depth, stop, front }
  function run(spec, seed) {
    const s = Object.assign({}, DEFAULT, spec), r = rng(seed === undefined ? 1 : seed), big = s.size === 'big';
    const cloud = (inkObj, k, amt, spread) => {
      const base = rfOf(inkObj, k, s.liquid), smear = Math.max(DYES[k].smear || 0, big ? 0.55 : 0), n = Math.round(80 * amt * (big ? 1.7 : 1));
      return { k, rf: base, parts: Array.from({ length: n }, () => { const q = particle(base * (1 - smear * r() * r()) + (smear > 0.8 ? 0.25 * (1 - base) * r() * r() : 0), r); q.dx = spread === 'line' ? r() * 2 - 1 : gauss(r); q.dy = gauss(r); return q; }) };
    };
    const lanes = s.lanes.map(i => ({ ink: i, dyes: Object.keys(i.dyes).map(k => cloud(i, k, i.dyes[k])) }));
    const pen = s.line === 'pen' ? ['pSky', 'pPurple'].map(k => cloud({}, k, 3.2, 'line')) : null;
    return { spec: s, lanes, pen, front: s.front || STOP[s.stop], big };
  }
  // The liquid climbs quickly and then slows down: distance goes with the square root of time.
  const frontAt = (q, front) => Math.sqrt(Math.max(0, Math.min(1, q))) * front;
  const minutes = f => 20 * f * f;

  // The spots a careful student would see. Dyes that land close together look like one spot.
  const CLOSE = 0.085;
  function spots(inkObj, liquid) {
    const a = Object.keys(inkObj.dyes).map(k => ({ k, rf: rfOf(inkObj, k, liquid) })).sort((x, y) => x.rf - y.rf), out = [];
    a.forEach(d => { const l = out[out.length - 1]; if (l && d.rf - l.rf < CLOSE) { l.dyes.push(d.k); l.rf = l.dyes.reduce((t, k) => t + rfOf(inkObj, k, liquid), 0) / l.dyes.length; } else out.push({ rf: d.rf, dyes: [d.k] }); });
    return out;
  }
  const stuck = (inkObj, liquid) => Object.keys(inkObj.dyes).every(k => rfOf(inkObj, k, liquid) < 0.02);
  const looks = (inkObj, liquid) => spots(inkObj, liquid).map(s => s.dyes.map(k => DYES[k].look).join(' and ')).reverse();
  const sameInk = (a, b) => Object.keys(a.dyes).sort().join() === Object.keys(b.dyes).sort().join();
  // Would the two strips look the same in this liquid? Inks that stay on the line can't be told apart.
  const sameStrip = (a, b, liquid) => (stuck(a, liquid) && stuck(b, liquid)) || sameInk(a, b);

  // What a set-up does to the strip. Empty list = a good strip.
  const FAULTS = {
    pen: 'The line was drawn in <b>pen</b>. Pen ink is made of dyes too, so the line ran up the paper and mixed with your results.',
    deep: 'The spots were <b>under the liquid</b>, so the dye washed off into the beaker instead of climbing the paper.',
    big: 'The spots were <b>too big</b>. They made long streaks that run into each other.',
    early: 'The paper came out <b>too early</b>. The dyes are still bunched together, because they haven’t had time to spread out.',
    late: 'The liquid reached the <b>top of the paper</b>. You can’t mark how far it climbed, so you have nothing to compare the spots with.',
  };
  const faults = s => [s.line === 'pen' && 'pen', s.depth === 'above' && 'deep', s.size === 'big' && 'big', s.stop === 'early' && 'early', s.stop === 'late' && 'late'].filter(Boolean);

  // ---- Forensic cases ---------------------------------------------------------------------------------------------------
  // who: [[name, ink id]]. answer: a name, 'none' or 'two'.
  const answerTo = (evidence, who, liquid) => { const m = who.filter(w => sameStrip(INKS[evidence], INKS[w[1]], liquid)); return m.length === 1 ? m[0][0] : m.length ? 'two' : 'none'; };
  const NAMES = ['Zali', 'Theo', 'Priya', 'Mr Doyle', 'Ms Park', 'Jarrah', 'Mei', 'Coach Bell', 'Sam', 'Ms Rossi'];
  const NOTES = ['I have borrowed the class turtle. Don’t look for him.', 'There will be NO homework this week. Signed, the Principal.', 'The canteen pies are mine now.', 'I know who ate the last Tim Tam.', 'Free ice blocks on the oval at lunch!', 'The treasure is under the stage in the hall.', 'Swim carnival is cancelled. Go home.', 'Please excuse me from cross country. From, my mum.'];
  function randomCase(seed) {
    const r = rng(seed * 7919 + 13), pick = a => a[Math.floor(r() * a.length)], mix = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    const pens = mix(['magpie', 'fox', 'swan', 'devil', 'currawong', 'magpieNew']), names = mix(NAMES).slice(0, 4), x = r(), kind = x < 0.6 ? 'one' : x < 0.8 ? 'none' : 'two', ev = pens[0];
    const own = kind === 'one' ? [ev, pens[1], pens[2], pens[3]] : kind === 'none' ? pens.slice(1, 5) : [ev, ev, pens[1], pens[2]], who = mix(own).map((p, i) => [names[i], p]);
    return { seed, note: pick(NOTES), evidence: ev, who, liquid: 'water', answer: answerTo(ev, who, 'water') };
  }

  return { DYES, LIQUIDS, INKS, STEPS, STOP, FAULTS, NOTES, rng, run, where, moving, frontAt, minutes, spots, stuck, looks, rfOf, sameInk, sameStrip, faults, answerTo, randomCase };
});
