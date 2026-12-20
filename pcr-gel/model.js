// PCR and Gel Lab: the model (DNA regions, people, primers, PCR, gel). No page code here.
// A very simplified model built for teaching. Numbers are chosen to behave like a real school or
// university lab: about 25 cycles before a band shows, bands that separate on a 60 mm gel.
(function (root) {
  'use strict';

  const BASES = ['A', 'T', 'C', 'G'];
  const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
  const PRIMER_LEN = 8;          // real primers are 18 to 25 bases; 8 fits on the screen
  const FLANK = 28;              // bases shown on each side of the target

  // Each region: the bases shown either side, the hidden stretch between them and the repeat,
  // and the repeat unit length. People differ in how many times the unit repeats.
  const REGIONS = {
    r1: { id: 'r1', name: 'Region 1', left: 'TATTAAATGCCTGAGCATTCAGGACTGA', right: 'GTCAAGCAGGACTGTTATAATACGTGCA',
          gapL: 70, gapR: 60, unit: 40 },
    r2: { id: 'r2', name: 'Region 2', left: 'GGATCCATATTTAAGCTGCAGTCAGTGC', right: 'ACGTTAGCAGCTATAAATTGGCATCGAT',
          gapL: 50, gapR: 80, unit: 32 },
  };

  // Template copies: a crime-scene trace has far less DNA than a cheek swab.
  const CASES = {
    forensic: {
      id: 'forensic', title: 'Who was at the crime scene?', regions: ['r1', 'r2'],
      intro: 'A drop of blood was found on a broken window after a break-in. Three people were seen nearby. Use PCR and gel electrophoresis to compare their DNA with the crime-scene sample.',
      samples: [
        { id: 'scene', name: 'Crime scene', short: 'Scene', copies: 1000, alleles: { r1: [4, 8], r2: [5, 10] } },
        { id: 'sa', name: 'Suspect A', short: 'A', copies: 10000, alleles: { r1: [3, 6], r2: [3, 12] } },
        { id: 'sb', name: 'Suspect B', short: 'B', copies: 10000, alleles: { r1: [4, 8], r2: [5, 10] } },
        { id: 'sc', name: 'Suspect C', short: 'C', copies: 10000, alleles: { r1: [4, 8], r2: [8, 10] } },
        { id: 'neg', name: 'Negative control (no DNA)', short: 'Neg', copies: 0, alleles: { r1: [], r2: [] } },
      ],
    },
    paternity: {
      id: 'paternity', title: 'Who is the father?', regions: ['r1'],
      intro: 'A family wants to know which of two men is a baby\'s biological father. You have cheek swabs from the child, the mother and both men.',
      samples: [
        { id: 'child', name: 'Child', short: 'Child', copies: 10000, alleles: { r1: [5, 9] } },
        { id: 'mother', name: 'Mother', short: 'Mum', copies: 10000, alleles: { r1: [5, 7] } },
        { id: 'ma', name: 'Man A', short: 'A', copies: 10000, alleles: { r1: [3, 7] } },
        { id: 'mb', name: 'Man B', short: 'B', copies: 10000, alleles: { r1: [9, 12] } },
        { id: 'neg', name: 'Negative control (no DNA)', short: 'Neg', copies: 0, alleles: { r1: [] } },
      ],
    },
  };

  const LADDER = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

  function complement(s) { return s.split('').map(b => PAIR[b]).join(''); }
  function gc(seq) { return seq.split('').filter(b => b === 'G' || b === 'C').length / seq.length; }
  // Best annealing temperature for a primer (a rule of thumb scaled for these short primers:
  // more G-C pairs = three hydrogen bonds each = sticks at a higher temperature).
  function bestAnneal(seq) { return Math.round(40 + 36 * gc(seq)); }

  // Where a primer is placed: side 'L' or 'R', start index in that flank.
  // Forward primers copy the top strand (they pair with the bottom strand) and are extended to the right.
  // Reverse primers pair with the top strand and are extended to the left.
  function clampStart(i) { return Math.max(0, Math.min(FLANK - PRIMER_LEN, i)); }
  function topWindow(region, side, start) { return (side === 'L' ? region.left : region.right).slice(start, start + PRIMER_LEN); }
  // The bases a primer must have, written as it sits on the picture (left to right).
  function primerNeeded(region, kind, side, start) {
    const top = topWindow(region, side, start);
    return kind === 'fwd' ? top : complement(top);
  }
  // Same primer written 5' to 3' (the way a lab orders it). Reverse primers read right to left.
  function primer5to3(region, kind, side, start) {
    const s = primerNeeded(region, kind, side, start);
    return kind === 'fwd' ? s : s.split('').reverse().join('');
  }

  // Position in full-length coordinates (bases from the start of the left flank).
  function fullPos(region, side, idx, n) {
    return side === 'L' ? idx : FLANK + region.gapL + n * region.unit + region.gapR + idx;
  }

  // Product made by one primer pair on one allele (n repeats). null = nothing made.
  function productSize(region, primers, n) {
    const f = primers.fwd, r = primers.rev;
    const fs = fullPos(region, f.side, f.start, n);
    const re = fullPos(region, r.side, r.start, n) + PRIMER_LEN;
    const len = re - fs;
    if (len < PRIMER_LEN * 2) return null;     // pointing away from each other, or overlapping
    return len;
  }

  // What kind of target the primers pick out.
  function arrangement(primers) {
    const f = primers.fwd.side, r = primers.rev.side;
    if (f === 'L' && r === 'R') return 'spans';                     // across the repeat: sizes differ between people
    if (f === r && primers.fwd.start + PRIMER_LEN * 2 <= primers.rev.start + PRIMER_LEN) return 'same-side';
    return 'none';
  }

  function readyPrimers(regionId) {
    // a good pair near the target, ~50% G-C, for teacher links and for Region 2
    const region = REGIONS[regionId];
    let best = null;
    for (let s = FLANK - PRIMER_LEN; s >= 0; s--) { const g = gc(region.left.slice(s, s + PRIMER_LEN)); if (g === 0.5) { best = s; break; } }
    let bestR = null;
    for (let s = 0; s <= FLANK - PRIMER_LEN; s++) { const g = gc(region.right.slice(s, s + PRIMER_LEN)); if (g === 0.5) { bestR = s; break; } }
    return { fwd: { side: 'L', start: best }, rev: { side: 'R', start: bestR } };
  }

  // ── PCR ────────────────────────────────────────────────────
  const NMAX = 3e12;             // copies a 25 µL tube can make before primers and bases run low
  const VOLUME = 25;             // µL in each tube
  const LOAD_FRACTION = 0.2;     // 5 µL of the 25 µL goes into a well
  function ngOf(copies, bp) { return copies * bp * 650 / 6.022e23 * 1e9; }

  function denatureFactor(t) { if (t < 85) return 0; if (t < 94) return 0.1 + 0.9 * (t - 85) / 9; if (t <= 98) return 1; return 0.85; }
  function extendFactor(t) { const d = Math.abs(t - 72); if (d <= 3) return 1; if (d <= 8) return 0.7; return t < 55 ? 0.25 : 0.45; }
  function annealFactor(t, best) { if (t <= best + 2) return 1; if (t >= best + 8) return 0.03; return 1 - 0.97 * (t - best - 2) / 6; }

  // How well each step works with these settings and primers. Used by the PCR and by "what went wrong".
  function cycleReport(region, primers, settings) {
    const fSeq = topWindow(region, primers.fwd.side, primers.fwd.start);
    const rSeq = topWindow(region, primers.rev.side, primers.rev.start);
    const bestF = bestAnneal(fSeq), bestR = bestAnneal(rSeq);
    const fD = denatureFactor(settings.denature);
    const fA = Math.min(annealFactor(settings.anneal, bestF), annealFactor(settings.anneal, bestR));
    const fE = extendFactor(settings.extend);
    // too cool for a primer: it also sticks in places that only half match, making extra bands
    const loose = Math.max(0, Math.max(bestF, bestR) - 8 - settings.anneal);
    return { bestF, bestR, fD, fA, fE, loose: Math.min(1, loose / 10), efficiency: 0.95 * fD * fA * fE, arrangement: arrangement(primers) };
  }

  // Extra bands from loose primers. Fixed sizes so every person shows the same ones.
  const STRAY_BANDS = { r1: [150, 760, 930], r2: [210, 680] };

  // Run the PCR on one sample. Returns products (bp + copies) and the copies after each cycle.
  function amplify(regionId, sample, primers, settings) {
    const region = REGIONS[regionId];
    const rep = cycleReport(region, primers, settings);
    const products = [];
    const alleles = sample.alleles[regionId] || [];
    if (sample.copies > 0) {
      alleles.forEach(n => {
        const bp = productSize(region, primers, n);
        if (bp === null) return;
        const same = products.find(p => p.bp === bp);
        if (same) same.copies += sample.copies / alleles.length;
        else products.push({ bp, copies: sample.copies / alleles.length, stray: false });
      });
      // far too many cycles: once the primers run low, copies of copies start to go wrong
      const loose = Math.min(1, rep.loose + Math.max(0, (settings.cycles - 35) / 10));
      if (products.length && loose > 0) {
        STRAY_BANDS[regionId].forEach(bp => products.push({ bp, copies: sample.copies * 0.25 * loose, stray: true }));
      }
    }
    const history = [products.reduce((s, p) => s + p.copies, 0)];
    for (let c = 0; c < settings.cycles; c++) {
      const total = products.reduce((s, p) => s + p.copies, 0);
      const room = Math.max(0, 1 - total / NMAX);
      products.forEach(p => { p.copies *= 1 + rep.efficiency * room * (p.stray ? 0.9 : 1); });
      history.push(products.reduce((s, p) => s + p.copies, 0));
    }
    const total = history[history.length - 1];
    const ng = products.reduce((s, p) => s + ngOf(p.copies, p.bp), 0);
    return { products, history, total, ngPerUl: ng / VOLUME, report: rep };
  }

  // ── Gel ────────────────────────────────────────────────────
  const GEL_MM = 60;              // well to the far end
  const RUN_K = 0.01738;          // mm per (V·min) for mobility 1
  // A 2% gel: small pieces slip through the mesh much faster than big ones (distance falls with log of size)
  function mobility(bp) { return Math.max(0.02, (Math.log10(1500) - Math.log10(bp)) / (Math.log10(1500) - Math.log10(80))); }
  const DYE_MOBILITY = mobility(180); // the blue loading dye runs about level with a 180 bp piece
  // Distance moved (mm) after `vmin` volt-minutes. Negative vmin = leads connected the wrong way.
  function distance(bp, vmin) { return RUN_K * vmin * mobility(bp); }
  function dyeDistance(vmin) { return RUN_K * vmin * DYE_MOBILITY; }
  // Band brightness 0..1 from nanograms in the well. About half a nanogram is the faintest you can see.
  function brightness(ng) { if (ng < 0.5) return 0; return Math.min(1, Math.log10(ng / 0.5) / Math.log10(100 / 0.5)); }
  function laneBands(result) {
    return result.products.map(p => ({ bp: p.bp, ng: ngOf(p.copies, p.bp) * LOAD_FRACTION, stray: p.stray }));
  }
  function ladderBands() { return LADDER.map(bp => ({ bp, ng: bp === 500 ? 60 : 30, ladder: true })); }

  // Size from distance using a ladder (straight line through log10(size) against distance)
  function fitLadder(points) {   // points: [{bp, d}]
    const xs = points.map(p => p.d), ys = points.map(p => Math.log10(p.bp));
    const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
    let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) * (x - mx); });
    const slope = sxy / sxx, icept = my - slope * mx;
    return { slope, icept, size: d => Math.pow(10, icept + slope * d) };
  }

  // ── Random cases (do-it-yourself mode) ─────────────────────
  // Same story every time, new numbers: replayable without memorising band positions.
  function seeded(seed) { let x = (seed >>> 0) % 2147483647 || 1; return () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; }; }
  function pick(rnd, arr) { return arr[Math.floor(rnd() * arr.length)]; }
  function shuffle(rnd, arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const REPEATS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  // every different allele in a region must sit at least 2.2 mm from the others on a standard run
  function spreadOk(regionId, values) {
    const p = readyPrimers(regionId), run = 45 / dyeDistance(1);
    const d = [...new Set(values)].map(n => distance(productSize(REGIONS[regionId], p, n), run)).sort((a, b) => a - b);
    for (let i = 1; i < d.length; i++) if (d[i] - d[i - 1] < 2.2) return false;
    return true;
  }
  function pair(rnd, avoid) {
    for (;;) { const a = pick(rnd, REPEATS), b = pick(rnd, REPEATS); if (a !== b && !(avoid || []).some(x => x === a || x === b)) return [a, b]; }
  }
  function cloneCase(c) { return JSON.parse(JSON.stringify(c)); }
  function makeCase(caseId, seed) {
    const rnd = seeded(seed);
    const c = cloneCase(CASES[caseId]);
    c.seed = seed;
    for (let tries = 0; tries < 500; tries++) {
      if (caseId === 'forensic') {
        const [x, y, z] = shuffle(rnd, ['sa', 'sb', 'sc']);   // culprit, culprit's brother, someone else
        const r1 = pair(rnd), r2 = pair(rnd);
        const zr1 = [pick(rnd, r1), pick(rnd, REPEATS.filter(n => !r1.includes(n)))];   // shares one allele at most
        const yr2 = [pick(rnd, r2), pick(rnd, REPEATS.filter(n => !r2.includes(n)))];   // brother differs at region 2
        const zr2 = pair(rnd);
        const al = { scene: { r1, r2 }, [x]: { r1, r2 }, [y]: { r1, r2: yr2 }, [z]: { r1: zr1, r2: zr2 }, neg: { r1: [], r2: [] } };
        if (zr2.slice().sort().join() === r2.slice().sort().join()) continue;
        const v1 = Object.values(al).flatMap(a => a.r1), v2 = Object.values(al).flatMap(a => a.r2);
        if (!spreadOk('r1', v1) || !spreadOk('r2', v2)) continue;
        c.samples.forEach(s => { s.alleles = al[s.id]; });
        c.samples[0].copies = 600 + Math.round(rnd() * 14) * 100;
        c.culprit = x; c.brother = y; c.other = z;
        return c;
      } else {
        const mum = pair(rnd), fromMum = pick(rnd, mum);
        const p = pick(rnd, REPEATS.filter(n => !mum.includes(n)));
        const neither = rnd() < 0.2;
        const [f, o] = shuffle(rnd, ['ma', 'mb']);
        const fa = neither ? pair(rnd, [p]) : [p, pick(rnd, REPEATS.filter(n => n !== p))];
        const oa = pair(rnd, [p]);
        const al = { child: { r1: shuffle(rnd, [fromMum, p]) }, mother: { r1: mum }, [f]: { r1: fa }, [o]: { r1: oa }, neg: { r1: [] } };
        if (!spreadOk('r1', Object.values(al).flatMap(a => a.r1))) continue;
        c.samples.forEach(s => { s.alleles = al[s.id]; });
        c.father = neither ? null : f; c.paternal = p;
        return c;
      }
    }
    throw new Error('could not make a case');
  }
  // The fixed walkthrough cases, with their story roles filled in
  function walkthroughCase(caseId) {
    const c = cloneCase(CASES[caseId]); c.seed = 0;
    if (caseId === 'forensic') { c.culprit = 'sb'; c.brother = 'sc'; c.other = 'sa'; }
    else { c.father = 'mb'; c.paternal = 9; }
    return c;
  }

  // ── Answers ────────────────────────────────────────────────
  function caseOf(c) { return typeof c === 'string' ? CASES[c] : c; }
  function allelesMatch(a, b) { return a.length === b.length && a.slice().sort().join() === b.slice().sort().join(); }
  function matches(c, regionIds) {
    c = caseOf(c); const scene = c.samples[0];
    return c.samples.slice(1).filter(s => s.copies > 0 && regionIds.every(r => allelesMatch(s.alleles[r], scene.alleles[r]))).map(s => s.id);
  }
  // Paternity: the child's allele that did not come from the mother must be one of the man's.
  function couldBeFather(c, manId) {
    c = caseOf(c); const get = id => c.samples.find(s => s.id === id).alleles.r1;
    const child = get('child'), mum = get('mother'), man = get(manId);
    return child.some((a, i) => mum.includes(a) && man.includes(child[1 - i]));
  }

  const api = { BASES, PAIR, PRIMER_LEN, FLANK, REGIONS, CASES, LADDER, NMAX, VOLUME, LOAD_FRACTION, GEL_MM, STRAY_BANDS,
    complement, gc, bestAnneal, clampStart, topWindow, primerNeeded, primer5to3, productSize, arrangement, readyPrimers,
    denatureFactor, extendFactor, annealFactor, cycleReport, amplify, ngOf,
    mobility, distance, dyeDistance, DYE_MOBILITY, brightness, laneBands, ladderBands, fitLadder, matches, couldBeFather,
    makeCase, walkthroughCase, spreadOk, seeded };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PcrModel = api;
})(this);
