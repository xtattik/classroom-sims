// Inheritance Lab model: single-gene inheritance with complete dominance (Stage 5).
// Pure functions, no DOM. Used by the page (window.InheritModel) and by node tests.
(function (root) {
  'use strict';

  // ── organisms used in Punnett squares and breeding ─────────────────────
  const ORGS = {
    pea: { id: 'pea', name: 'pea plant', plural: 'pea plants', feature: 'flower colour', letter: 'P', dom: 'purple', rec: 'white', young: 'offspring plants', youngOne: 'offspring plant', sexes: false },
    pig: { id: 'pig', name: 'guinea pig', plural: 'guinea pigs', feature: 'fur colour', letter: 'B', dom: 'black', rec: 'white', young: 'pups', youngOne: 'pup', sexes: true }
  };

  function rndOf(rnd) { return rnd || Math.random; }
  function pick(arr, rnd) { return arr[Math.floor(rndOf(rnd)() * arr.length)]; }
  function shuffle(arr, rnd) {
    rnd = rndOf(rnd); const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  // A seeded random number generator, so a teacher link can repeat a pedigree.
  function seeded(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // ── genotypes ─────────────────────────────────────────────────────
  // A genotype is a two-letter string, capital first: 'Pp'. n = number of dominant alleles.
  function gt(letter, n) { const L = letter.toUpperCase(), l = letter.toLowerCase(); return n === 2 ? L + L : n === 1 ? L + l : l + l; }
  function norm(g) { return g.split('').sort((a, b) => (a === a.toUpperCase() ? 0 : 1) - (b === b.toUpperCase() ? 0 : 1)).join(''); }
  function domCount(g) { return g.split('').filter(c => c === c.toUpperCase()).length; }
  function showsDom(g) { return domCount(g) > 0; }
  function allThree(letter) { return [gt(letter, 2), gt(letter, 1), gt(letter, 0)]; }

  // The Punnett square: top = parent 1's alleles across, side = parent 2's down.
  function square(g1, g2) {
    const top = g1.split(''), side = g2.split('');
    return { top, side, boxes: side.map(s => top.map(t => norm(t + s))) };
  }
  // Expected results of a cross, as counts out of 4.
  function crossStats(g1, g2) {
    const b = square(g1, g2).boxes.flat(), L = g1[0].toUpperCase();
    const c = { hom: b.filter(x => domCount(x) === 2).length, het: b.filter(x => domCount(x) === 1).length, rec: b.filter(x => domCount(x) === 0).length };
    return { counts: c, dom: c.hom + c.het, rec: c.rec, letter: L };
  }
  function child(g1, g2, rnd) { rnd = rndOf(rnd); return norm(g1[rnd() < 0.5 ? 0 : 1] + g2[rnd() < 0.5 ? 0 : 1]); }
  function offspring(g1, g2, n, rnd) { return Array.from({ length: n }, () => child(g1, g2, rnd)); }

  // ── Punnett square practice ─────────────────────────────────────────
  // Questions asked after the square is filled. Answers are percentages.
  const QUESTIONS = [
    { id: 'rec', ask: (o) => `What percentage of the ${o.young} are expected to be ${o.rec}?`, value: s => s.rec * 25 },
    { id: 'dom', ask: (o) => `What percentage of the ${o.young} are expected to be ${o.dom}?`, value: s => s.dom * 25 },
    { id: 'het', ask: (o) => `What percentage of the ${o.young} are expected to be heterozygous?`, value: s => s.counts.het * 25 },
    { id: 'hom', ask: (o) => `What percentage of the ${o.young} are expected to be homozygous dominant?`, value: s => s.counts.hom * 25 }
  ];
  const CROSSES = [['Pp', 'Pp'], ['Pp', 'pp'], ['PP', 'pp'], ['PP', 'Pp'], ['Pp', 'Pp'], ['pp', 'Pp'], ['Pp', 'PP'], ['PP', 'PP'], ['pp', 'pp']];
  function relabel(g, letter) { return g.split('').map(c => c === 'P' ? letter.toUpperCase() : c === 'p' ? letter.toLowerCase() : c).join(''); }

  // Words that describe a parent so students must work out its genotype (level 2).
  function describe(org, g, rnd) {
    const n = domCount(g), o = ORGS[org];
    const opts = n === 2 ? [`a pure-breeding ${o.dom} ${o.name}`, `a ${o.dom} ${o.name} from a family line that has only ever had ${o.dom} ${o.young}`, `a homozygous ${o.dom} ${o.name}`]
      : n === 1 ? [`a ${o.dom} ${o.name} with one ${o.rec} parent`, `a ${o.dom} ${o.name} that has had some ${o.rec} ${o.young} before`, `a heterozygous ${o.dom} ${o.name}`]
      : [`a ${o.rec} ${o.name}`, `a ${o.name} with ${o.rec} ${o.id === 'pea' ? 'flowers' : 'fur'}`];
    return pick(opts, rnd);
  }
  function why(org, g) {
    const n = domCount(g), o = ORGS[org], L = o.letter;
    if (n === 0) return `${o.rec[0].toUpperCase() + o.rec.slice(1)} is recessive, so it only shows with two recessive alleles: ${gt(L, 0)}.`;
    if (n === 2) return `Pure-breeding (homozygous) means both alleles are the same, and it shows ${o.dom}, so it is ${gt(L, 2)}.`;
    return `It shows ${o.dom}, so it has at least one ${L}. It must also carry a ${L.toLowerCase()} (from a ${o.rec} parent, or because it has had ${o.rec} ${o.young}), so it is ${gt(L, 1)}.`;
  }

  // Level 3, work backwards: big sample counts and four candidate crosses with different outcomes.
  const BACK_OPTIONS = [['PP', 'pp'], ['Pp', 'Pp'], ['Pp', 'pp'], ['pp', 'pp']];
  function sampleCounts(g1, g2, n, rnd) {
    const kids = offspring(g1, g2, n, rnd);
    const dom = kids.filter(showsDom).length;
    return { dom, rec: n - dom };
  }

  function punnettRound(level, rnd) {
    rnd = rndOf(rnd);
    const org = pick(['pea', 'pig'], rnd), L = ORGS[org].letter;
    if (level === 3) {
      const options = BACK_OPTIONS.map(([a, b]) => [relabel(a, L), relabel(b, L)]);
      const answer = Math.floor(rnd() * options.length);
      const n = org === 'pea' ? 60 + Math.floor(rnd() * 5) * 20 : 24 + Math.floor(rnd() * 3) * 8;
      let counts;
      do { counts = sampleCounts(options[answer][0], options[answer][1], n, rnd); }
      while (!clearlyFrom(counts, answer)); // keep samples that point clearly to one cross
      return { level, org, options, answer, n, counts };
    }
    const [a, b] = pick(CROSSES, rnd).map(g => relabel(g, L));
    const q = pick(level === 1 ? QUESTIONS : QUESTIONS.slice(0, 3), rnd);
    const stats = crossStats(a, b);
    const round = { level, org, p1: a, p2: b, q: q.id, ask: q.ask(ORGS[org]), answerPct: q.value(stats), stats };
    if (level === 2) { round.d1 = describe(org, a, rnd); round.d2 = describe(org, b, rnd); }
    return round;
  }
  // A sample "points clearly" to cross k when its recessive fraction is nearest k's expected fraction
  // and not right on a boundary between two options.
  const EXPECT_REC = [0, 0.25, 0.5, 1];
  function clearlyFrom(counts, k) {
    const f = counts.rec / (counts.rec + counts.dom);
    const d = EXPECT_REC.map(e => Math.abs(e - f));
    const best = d.indexOf(Math.min(...d));
    return best === k && d.filter((x, i) => i !== k).every(x => x - d[k] > 0.06);
  }

  // ── pedigrees ───────────────────────────────────────────────────
  // A three-generation family. Each person: { id, gen (0-2), sex 'M'|'F', parents: [fatherId, motherId] | null,
  // partner, inLaw (married into the family), g (genotype, hidden), affected }.
  // mode 'dom' = the trait allele is dominant (A), 'rec' = it is recessive (a).
  function affectedBy(mode, g) { return mode === 'dom' ? domCount(g) > 0 : domCount(g) === 0; }
  function founder(mode, rnd) {
    // Allele mixes chosen so that families often show something to reason about.
    const r = rnd();
    if (mode === 'rec') return r < 0.45 ? 'Aa' : r < 0.7 ? 'AA' : r < 0.85 ? 'aa' : 'Aa';
    return r < 0.55 ? 'Aa' : r < 0.9 ? 'aa' : 'AA';
  }
  function makePedigree(mode, rnd) {
    rnd = rndOf(rnd);
    for (let tries = 0; tries < 2000; tries++) {
      const P = [];
      const add = p => { p.id = P.length; P.push(p); return p; };
      const f = add({ gen: 0, sex: 'M', parents: null, g: founder(mode, rnd) });
      const m = add({ gen: 0, sex: 'F', parents: null, g: founder(mode, rnd) });
      f.partner = m.id; m.partner = f.id;
      const nKids = 3 + (rnd() < 0.5 ? 1 : 0);
      const kids = Array.from({ length: nKids }, () => add({ gen: 1, sex: rnd() < 0.5 ? 'M' : 'F', parents: [f.id, m.id], g: child(f.g, m.g, rnd) }));
      [kids[0], kids[nKids - 1]].forEach(k => {
        const sp = add({ gen: 1, sex: k.sex === 'M' ? 'F' : 'M', parents: null, inLaw: true, g: founder(mode, rnd) });
        k.partner = sp.id; sp.partner = k.id;
        const dad = k.sex === 'M' ? k : sp, mum = k.sex === 'M' ? sp : k;
        const n = 2 + (rnd() < 0.6 ? 1 : 0);
        for (let i = 0; i < n; i++) add({ gen: 2, sex: rnd() < 0.5 ? 'M' : 'F', parents: [dad.id, mum.id], g: child(dad.g, mum.g, rnd) });
      });
      P.forEach(p => { p.affected = affectedBy(mode, p.g); });
      const ped = { mode, people: P };
      const nAff = P.filter(p => p.affected).length;
      if (nAff < 2 || nAff > P.length - 3) continue;
      if (!proofFamilies(ped).length) continue;
      if ([0, 1, 2].filter(g => P.some(p => p.gen === g && p.affected)).length < 2) continue;
      label(ped);
      return ped;
    }
    throw new Error('could not make a pedigree');
  }
  // Order people left to right in each generation (as drawn) and give them labels like II-3.
  function order(ped) {
    const P = ped.people, byId = id => P[id];
    const g0 = P.filter(p => p.gen === 0);
    const kids = P.filter(p => p.gen === 1 && !p.inLaw);
    const row1 = [];
    kids.forEach((k, i) => {
      const sp = k.partner !== undefined ? byId(k.partner) : null;
      if (sp && i === 0) row1.push(sp, k); else if (sp) row1.push(k, sp); else row1.push(k);
    });
    const row2 = [];
    row1.forEach(p => { if (!p.inLaw && p.partner !== undefined) P.filter(c => c.parents && c.parents.includes(p.id)).forEach(c => row2.push(c)); });
    return [g0, row1, row2];
  }
  const ROMAN = ['I', 'II', 'III'];
  function label(ped) { order(ped).forEach((row, g) => row.forEach((p, i) => { p.label = `${ROMAN[g]}-${i + 1}`; })); }

  function childrenOf(ped, a, b) { return ped.people.filter(c => c.parents && c.parents.includes(a) && c.parents.includes(b)); }
  function couples(ped) {
    const out = [];
    ped.people.forEach(p => { if (p.partner !== undefined && p.id < p.partner) { const kids = childrenOf(ped, p.id, p.partner); if (kids.length) out.push({ a: p.id, b: p.partner, kids: kids.map(k => k.id) }); } });
    return out;
  }
  // Families that prove the mode: recessive = two unaffected parents with an affected child;
  // dominant = two affected parents with an unaffected child.
  function proofFamilies(ped) {
    const P = ped.people;
    return couples(ped).filter(c => {
      const pa = P[c.a].affected, pb = P[c.b].affected;
      if (pa !== pb) return false;
      return c.kids.some(k => P[k].affected !== pa) && (ped.mode === 'rec' ? !pa : pa);
    });
  }
  // What we can say for sure about each person's genotype from the chart.
  //   'AA', 'Aa', 'aa' or 'AA or Aa' (can't tell).
  function deduce(ped, p) {
    const P = ped.people;
    const parents = p.parents ? p.parents.map(i => P[i]) : [];
    const kids = P.filter(c => c.parents && c.parents.includes(p.id));
    if (ped.mode === 'rec') {
      if (p.affected) return 'aa';
      if (parents.some(x => x.affected) || kids.some(x => x.affected)) return 'Aa';
      return 'AA or Aa';
    }
    if (!p.affected) return 'aa';
    if (parents.some(x => !x.affected) || kids.some(x => !x.affected)) return 'Aa';
    return 'AA or Aa';
  }
  function deduceReason(ped, p) {
    const d = deduce(ped, p), rec = ped.mode === 'rec';
    if (rec) {
      if (d === 'aa') return 'They have the trait, and it is recessive, so they must have two recessive alleles.';
      if (d === 'Aa') return p.affected ? '' : 'They don\'t have the trait, so they have at least one A. ' + (p.parents && p.parents.some(i => ped.people[i].affected) ? 'A parent with the trait (aa) could only pass on a, so they must be Aa.' : 'A child of theirs has the trait (aa) and got one a from each parent, so they must carry a: Aa.');
      return 'They don\'t have the trait, so they have at least one A, but nothing in the chart shows whether they carry a.';
    }
    if (d === 'aa') return 'They don\'t have the trait, and it is dominant, so they can\'t have any A: aa.';
    if (d === 'Aa') return 'They have the trait, so they have at least one A. ' + (p.parents && p.parents.some(i => !ped.people[i].affected) ? 'A parent without the trait (aa) could only pass on a, so they must be Aa.' : 'A child of theirs doesn\'t have the trait (aa) and got an a from them, so they must be Aa.');
    return 'They have the trait, so they have at least one A, but nothing in the chart shows whether their other allele is a.';
  }
  // People to ask about in level 2: a mix of certain and can't-tell answers.
  function askPeople(ped, n, rnd) {
    const P = shuffle(ped.people, rnd);
    const groups = {};
    P.forEach(p => { const d = deduce(ped, p); (groups[d] = groups[d] || []).push(p); });
    const out = [];
    Object.keys(groups).forEach(k => { if (out.length < n) out.push(groups[k][0]); });
    P.forEach(p => { if (out.length < n && !out.includes(p)) out.push(p); });
    return out.sort((a, b) => a.gen - b.gen || a.label.localeCompare(b.label)).map(p => p.id);
  }
  // Level 3: a person from the chart whose genotype is certain has a child with a new partner.
  function predictQuestion(ped, rnd) {
    rnd = rndOf(rnd);
    const sure = ped.people.filter(p => !p.inLaw && p.gen === 2 && deduce(ped, p) !== 'AA or Aa');
    const pool = sure.length ? sure : ped.people.filter(p => deduce(ped, p) !== 'AA or Aa');
    const p = pick(pool, rnd), g = deduce(ped, p);
    // The new partner's genotype is given in words.
    const partners = ped.mode === 'rec'
      ? [{ g: 'Aa', words: 'does not have the trait, but a test shows they are a carrier (Aa)' }, { g: 'AA', words: 'does not have the trait, and a test shows they have no a allele (AA)' }, { g: 'aa', words: 'has the trait' }]
      : [{ g: 'aa', words: 'does not have the trait' }, { g: 'Aa', words: 'has the trait, and one of their parents did not (so they are Aa)' }];
    const partner = pick(partners, rnd);
    const s = crossStats(g, partner.g);
    const pct = (ped.mode === 'rec' ? s.rec : s.dom) * 25;
    return { person: p.id, g, partner, pct };
  }

  // ── breeding challenges ──────────────────────────────────────────────
  // Each challenge: a pen of animals or plants with hidden genotypes.
  //   mystery:  find out if a black guinea pig is BB or Bb (a test cross).
  //   white:    only black guinea pigs, but get a white pup (find the two carriers).
  //   pure:     find a pure-breeding purple pea plant to sell seed from (self-pollinate).
  const CHALLENGES = {
    mystery: { id: 'mystery', org: 'pig', title: 'The mystery guinea pig', goal: 'Find out whether Midnight, a black guinea pig, is BB or Bb.' },
    white: { id: 'white', org: 'pig', title: 'Bring back the white', goal: 'A breeder only has black guinea pigs left, but their customers want white ones. Breed a white pup in 6 litters or fewer.' },
    pure: { id: 'pure', org: 'pea', title: 'Pure-breeding peas', goal: 'A seed company wants a pure-breeding purple pea plant (PP), so every seed grows purple. Find one, using as few growing seasons as you can.' }
  };
  function makeChallenge(id, rnd) {
    rnd = rndOf(rnd);
    if (id === 'mystery') {
      const g = rnd() < 0.5 ? 'BB' : 'Bb';
      return { id, org: 'pig', limit: null, used: 0, animals: [
        { id: 0, name: 'Midnight', sex: 'M', g, mystery: true },
        { id: 1, name: 'Snowy', sex: 'F', g: 'bb', known: true },
        { id: 2, name: 'Pepper', sex: 'F', g: 'BB', known: true, note: 'pure-breeding black' },
        { id: 3, name: 'Coco', sex: 'F', g: 'Bb', known: true, note: 'had a white pup last year' }
      ] };
    }
    if (id === 'white') {
      // Six black guinea pigs: exactly one male and one female carrier.
      const names = { M: ['Bruno', 'Jet', 'Ozzie'], F: ['Liquorice', 'Sooty', 'Mabel'] };
      // Clues: the carrier male had a white parent (so he must be Bb). The carrier female and one
      // other female have unknown families; everyone else comes from pure-breeding black parents.
      const carrierM = Math.floor(rnd() * 3), carrierF = Math.floor(rnd() * 3);
      const otherF = [0, 1, 2].filter(i => i !== carrierF)[Math.floor(rnd() * 2)];
      const animals = [];
      ['M', 'F'].forEach(sex => names[sex].forEach((name, i) => {
        const carrier = sex === 'M' ? i === carrierM : i === carrierF;
        const note = sex === 'M' ? (carrier ? 'one of his parents was white' : 'both parents pure-breeding black')
          : (carrier || i === otherF ? 'from a pet shop, family unknown' : 'both parents pure-breeding black');
        animals.push({ id: animals.length, name, sex, g: carrier ? 'Bb' : 'BB', note });
      }));
      return { id, org: 'pig', limit: 6, used: 0, animals };
    }
    // pure: four purple plants, at least one PP and at least one Pp.
    let gs;
    do { gs = Array.from({ length: 4 }, () => (rnd() < 0.4 ? 'PP' : 'Pp')); } while (!gs.includes('PP') || !gs.includes('Pp'));
    return { id: 'pure', org: 'pea', limit: null, used: 0, animals: gs.map((g, i) => ({ id: i, name: 'Plant ' + 'ABCD'[i], g })) };
  }
  function litterSize(org, rnd) { rnd = rndOf(rnd); return org === 'pea' ? 10 : 3 + Math.floor(rnd() * 3); }
  function breed(ch, a, b, rnd) {
    rnd = rndOf(rnd);
    const A = ch.animals[a], B = ch.animals[b === undefined ? a : b];
    ch.used++;
    return offspring(A.g, B.g, litterSize(ch.org, rnd), rnd).map(g => ({ g, sex: ch.org === 'pig' ? (rnd() < 0.5 ? 'M' : 'F') : null }));
  }
  // If the mystery animal were Bb, the chance that n pups from a test cross (x bb) are all black.
  function allDomChance(n, mateG) { const per = mateG && domCount(mateG) === 1 ? 0.75 : mateG && domCount(mateG) === 2 ? 1 : 0.5; return Math.pow(per, n); }


  // ── two traits at once (guinea pigs: fur colour B/b and hair length S/s) ────────
  // A two-gene genotype is four letters: 'BbSs'. Each gamete gets one letter of each gene.
  const TWO = { letters: ['B', 'S'], dom: ['black', 'short hair'], rec: ['white', 'long hair'] };
  function norm2(g) { return norm(g.slice(0, 2)) + norm(g.slice(2, 4)); }
  function gametes2(g) { const out = []; g.slice(0, 2).split('').forEach(x => g.slice(2, 4).split('').forEach(y => out.push(x + y))); return out; }
  function square2(g1, g2) {
    const top = gametes2(g1), side = gametes2(g2);
    return { top, side, boxes: side.map(s => top.map(t => norm2(t[0] + s[0] + t[1] + s[1]))) };
  }
  function phen2(g) { return [showsDom(g.slice(0, 2)), showsDom(g.slice(2, 4))]; }
  function phen2Name(p) { return `${p[0] ? TWO.dom[0] : TWO.rec[0]}, ${p[1] ? TWO.dom[1] : TWO.rec[1]}`; }
  const CLASSES2 = [[true, true], [true, false], [false, true], [false, false]];
  function stats2(g1, g2) {
    const b = square2(g1, g2).boxes.flat();
    return CLASSES2.map(c => b.filter(g => { const p = phen2(g); return p[0] === c[0] && p[1] === c[1]; }).length);
  }
  const CROSSES2 = [['BbSs', 'BbSs'], ['BbSs', 'BbSs'], ['BbSs', 'bbss'], ['BBSs', 'bbSs'], ['BbSS', 'Bbss'], ['BbSs', 'Bbss'], ['bbSs', 'BbSs'], ['BbSs', 'bbSS']];
  const COUNT_OPTS = [0, 1, 2, 3, 4, 6, 8, 9, 12, 16];
  function dihybridRound(rnd) {
    rnd = rndOf(rnd);
    const [p1, p2] = pick(CROSSES2, rnd);
    const counts = stats2(p1, p2);
    const present = CLASSES2.map((c, i) => i).filter(i => counts[i] > 0);
    const k = rnd() < 0.85 ? pick(present, rnd) : pick([0, 1, 2, 3], rnd);
    const answer = counts[k];
    const options = [answer].concat(shuffle(COUNT_OPTS.filter(x => x !== answer), rnd).slice(0, 4)).sort((a, b) => a - b);
    return { p1, p2, k, cls: CLASSES2[k], name: phen2Name(CLASSES2[k]), answer, options, counts };
  }

  // ── incomplete dominance (snapdragon flowers: R red, W white, RW pink) ─────────
  function normSnap(g) { return g.split('').sort((a, b) => (a === 'R' ? 0 : 1) - (b === 'R' ? 0 : 1)).join(''); }
  function snapColour(g) { const n = g.split('').filter(c => c === 'R').length; return n === 2 ? 'red' : n === 1 ? 'pink' : 'white'; }
  const SNAP_CROSSES = [['RW', 'RW'], ['RW', 'RW'], ['RR', 'WW'], ['RW', 'WW'], ['RR', 'RW'], ['RW', 'RR'], ['WW', 'RW']];
  function snapRound(rnd) {
    rnd = rndOf(rnd);
    const [p1, p2] = pick(SNAP_CROSSES, rnd);
    const boxes = squareWith(p1, p2, normSnap).boxes.flat();
    const colour = rnd() < 0.5 ? 'pink' : pick(['red', 'white'], rnd);
    return { p1, p2, colour, answerPct: boxes.filter(g => snapColour(g) === colour).length * 25 };
  }
  function squareWith(g1, g2, nf) { const top = g1.split(''), side = g2.split(''); return { top, side, boxes: side.map(s => top.map(t => nf(t + s))) }; }

  // ── blood groups (co-dominance and three alleles: A = IA, B = IB, O = i) ─────────
  const BLOOD_G = ['AA', 'AO', 'BB', 'BO', 'AB', 'OO'];
  function normBlood(g) { return g.split('').sort((a, b) => 'ABO'.indexOf(a) - 'ABO'.indexOf(b)).join(''); }
  function bloodGroup(g) { const a = g.includes('A'), b = g.includes('B'); return a && b ? 'AB' : a ? 'A' : b ? 'B' : 'O'; }
  function genotypesOf(group) { return BLOOD_G.filter(g => bloodGroup(g) === group); }
  function bloodStats(g1, g2) {
    const b = squareWith(g1, g2, normBlood).boxes.flat(), out = { A: 0, B: 0, AB: 0, O: 0 };
    b.forEach(g => { out[bloodGroup(g)]++; });
    return out;
  }
  function describeBlood(g, rnd) {
    const grp = bloodGroup(g);
    if (g === 'OO') return 'group O';
    if (g === 'AB') return 'group AB';
    const other = grp === 'A' ? 'B' : 'A';
    if (g[1] === 'O') return pick([`group ${grp}, with a group O parent`, `group ${grp}, and has a group O child`], rnd);
    return `group ${grp}, and both of their parents are group AB`;
  }
  function whyBlood(g) {
    const grp = bloodGroup(g);
    if (g === 'OO') return 'Group O only happens with two recessive i alleles: ii.';
    if (g === 'AB') return 'Group AB needs both I<sup>A</sup> and I<sup>B</sup>, which are co-dominant, so both show.';
    const L = grp === 'A' ? 'I<sup>A</sup>' : 'I<sup>B</sup>';
    if (g[1] === 'O') return `Group ${grp} has at least one ${L}. A group O parent or child (ii) means an i was passed on, so this person is ${L}i.`;
    return `Group AB parents can each pass on I<sup>A</sup> or I<sup>B</sup>, never i. This person is group ${grp}, not AB, so they got ${L} from both parents: ${L}${L}.`;
  }
  function bloodRound(level, rnd) {
    rnd = rndOf(rnd);
    let p1, p2;
    do { p1 = pick(BLOOD_G, rnd); p2 = pick(BLOOD_G, rnd); } while (p1 === p2 && p1 !== 'AO' && p1 !== 'BO');
    const st = bloodStats(p1, p2);
    const present = Object.keys(st).filter(k => st[k] > 0);
    const group = rnd() < 0.8 ? pick(present, rnd) : pick(['A', 'B', 'AB', 'O'], rnd);
    const r = { level, p1, p2, group, answerPct: st[group] * 25, stats: st };
    if (level === 2) { r.d1 = describeBlood(p1, rnd); r.d2 = describeBlood(p2, rnd); }
    return r;
  }
  // Which alleles could a child have got from the father, given the mother's and child's groups?
  function fatherAlleles(motherGroup, childGroup) {
    const need = new Set();
    genotypesOf(motherGroup).forEach(m => m.split('').forEach(ma => 'ABO'.split('').forEach(x => { if (bloodGroup(normBlood(ma + x)) === childGroup) need.add(x); })));
    return need;
  }
  function couldBeFather(motherGroup, childGroup, fatherGroup) {
    const need = fatherAlleles(motherGroup, childGroup);
    return genotypesOf(fatherGroup).some(g => g.split('').some(a => need.has(a)));
  }
  function parentPuzzle(rnd) {
    rnd = rndOf(rnd);
    const G = ['A', 'B', 'AB', 'O'];
    for (;;) {
      const mother = pick(G, rnd), child = pick(G, rnd);
      if (!fatherAlleles(mother, child).size) continue;
      const men = shuffle(G, rnd).slice(0, 3);
      const ok = men.map(m => couldBeFather(mother, child, m));
      if (ok.filter(Boolean).length !== 1) continue;
      return { mother, child, men, answer: ok.indexOf(true), need: [...fatherAlleles(mother, child)] };
    }
  }

  const api = { ORGS, QUESTIONS, CHALLENGES, gt, norm, domCount, showsDom, allThree, square, crossStats, child, offspring,
    punnettRound, describe, why, clearlyFrom, EXPECT_REC, makePedigree, order, couples, proofFamilies, deduce, deduceReason,
    askPeople, predictQuestion, makeChallenge, breed, allDomChance, shuffle, seeded, relabel,
    TWO, norm2, gametes2, square2, phen2, phen2Name, CLASSES2, stats2, dihybridRound,
    normSnap, snapColour, snapRound, squareWith, BLOOD_G, normBlood, bloodGroup, genotypesOf, bloodStats, describeBlood, whyBlood, bloodRound, fatherAlleles, couldBeFather, parentPuzzle };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.InheritModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
