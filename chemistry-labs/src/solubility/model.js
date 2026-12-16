// The solubility lab's chemistry: what forms when two ions meet, the two grids (Year 11 and Year 12), the unknown
// solution for a lab code, and a test tube that reagents are added to one at a time.
//
// Results are for about 0.1 mol/L solutions mixed drop for drop (so about 0.05 mol/L of each ion after mixing).
// "faint" marks the slightly soluble salts, where Q only just passes Ksp (NESA data sheet values), so a little solid
// forms, often slowly: Ca(OH)2 (Ksp 5.02e-6), CaSO4 (4.93e-5) and Ag2SO4 (1.20e-5). Silver acetate (about 0.06 mol/L
// saturated) stays dissolved at these concentrations. Colours are as usually described in school texts, and are
// always given in words as well as drawn.
(function () {
  const CATIONS = {
    ag: { name: 'silver', ion: 'Ag+', solution: 'colourless' },
    ba: { name: 'barium', ion: 'Ba2+', solution: 'colourless' },
    ca: { name: 'calcium', ion: 'Ca2+', solution: 'colourless' },
    cu: { name: 'copper(II)', ion: 'Cu2+', solution: 'blue' },
    fe2: { name: 'iron(II)', ion: 'Fe2+', solution: 'pale green' },
    fe3: { name: 'iron(III)', ion: 'Fe3+', solution: 'yellow-orange' },
  };
  const ANIONS = {
    cl: { name: 'chloride', ion: 'Cl-' },
    br: { name: 'bromide', ion: 'Br-' },
    i: { name: 'iodide', ion: 'I-' },
    oh: { name: 'hydroxide', ion: 'OH-' },
    ac: { name: 'acetate', ion: 'CH3COO-' },
    co3: { name: 'carbonate', ion: 'CO3^2-' },
    so4: { name: 'sulfate', ion: 'SO4^2-' },
    po4: { name: 'phosphate', ion: 'PO4^3-' },
  };

  // kind: 'solid' (a precipitate), 'faint' (a little solid, slowly), 'none', or 'redox' / 'complex' (a coloured
  // solution from a reaction that isn't (only) a precipitation).
  const solid = (colour, formula, extra) => ({ kind: 'solid', colour, formula, extra: extra || '' });
  const faint = (formula, ksp) => ({ kind: 'faint', colour: 'white', formula, ksp });
  const NONE = { kind: 'none' };
  const TABLE = {
    ag: { cl: solid('white', 'AgCl'), br: solid('cream', 'AgBr'), i: solid('pale yellow', 'AgI'), oh: solid('brown', 'Ag2O'),
          ac: NONE, co3: solid('pale yellow-white', 'Ag2CO3'), so4: faint('Ag2SO4', 1.20e-5), po4: solid('yellow', 'Ag3PO4') },
    ba: { cl: NONE, br: NONE, i: NONE, oh: NONE, ac: NONE, co3: solid('white', 'BaCO3'), so4: solid('white', 'BaSO4'), po4: solid('white', 'Ba3(PO4)2') },
    ca: { cl: NONE, br: NONE, i: NONE, oh: faint('Ca(OH)2', 5.02e-6), ac: NONE, co3: solid('white', 'CaCO3'), so4: faint('CaSO4', 4.93e-5),
          po4: solid('white', 'Ca3(PO4)2') },
    cu: { cl: NONE, br: NONE, i: { kind: 'redox', colour: 'brown', formula: 'CuI', solidColour: 'off-white' }, oh: solid('pale blue', 'Cu(OH)2'),
          ac: NONE, co3: solid('blue-green', 'CuCO3'), so4: NONE, po4: solid('pale blue', 'Cu3(PO4)2') },
    fe2: { cl: NONE, br: NONE, i: NONE, oh: solid('dark green', 'Fe(OH)2', 'It slowly turns orange-brown at the surface.'), ac: NONE,
           co3: solid('pale green-grey', 'FeCO3'), so4: NONE, po4: solid('pale green-white', 'Fe3(PO4)2') },
    fe3: { cl: NONE, br: NONE, i: { kind: 'redox', colour: 'brown' }, oh: solid('red-brown', 'Fe(OH)3'),
           ac: { kind: 'complex', colour: 'deep red' }, co3: solid('red-brown', 'Fe(OH)3', 'Bubbles of gas form as well.'), so4: NONE,
           po4: solid('pale yellow-white', 'FePO4') },
  };

  function mix(cation, anion) {
    const r = TABLE[cation][anion];
    return { cation, anion, ...r, words: wordsFor(r) };
  }
  function wordsFor(r) {
    if (r.kind === 'solid') return `A ${r.colour} precipitate forms.` + (r.extra ? ' ' + r.extra : '');
    if (r.kind === 'faint') return 'A faint white cloudiness forms slowly.';
    if (r.kind === 'redox') return r.solidColour ? `The mixture turns brown, and an ${r.solidColour} solid settles.` : 'The solution turns brown. No solid forms.';
    if (r.kind === 'complex') return 'The solution turns deep red. No solid forms.';
    return 'No change: no precipitate forms.';
  }
  const shortWords = r => r.kind === 'solid' ? `${r.colour} precipitate` : r.kind === 'faint' ? 'faint white' : r.kind === 'redox' ? 'turns brown'
    : r.kind === 'complex' ? 'turns deep red' : 'no change';
  const precipitates = r => r.kind === 'solid' || r.kind === 'faint' || (r.kind === 'redox' && Boolean(r.solidColour));

  // What the site's solubility rules (Year 11 Classifying reactions; Year 12 Solution equilibria) say.
  function rulesSay(cation, anion) {
    if (anion === 'ac') return 'soluble';
    if (['cl', 'br', 'i'].includes(anion)) return cation === 'ag' ? 'insoluble' : 'soluble';
    if (anion === 'so4') return cation === 'ag' ? 'slightly soluble' : ['ba', 'ca'].includes(cation) ? 'insoluble' : 'soluble';
    if (anion === 'oh') return cation === 'ba' ? 'soluble' : cation === 'ca' ? 'slightly soluble' : 'insoluble';
    return 'insoluble';   // carbonates and phosphates: none of these cations is Group 1 or ammonium
  }

  // The two grids, with the solutions the site's practicals name.
  const GRIDS = {
    predict: {
      title: 'Predicting precipitates',
      cations: [['ag', 'Silver nitrate'], ['ba', 'Barium nitrate'], ['cu', 'Copper(II) sulfate'], ['fe3', 'Iron(III) chloride'], ['ca', 'Calcium chloride']],
      anions: [['oh', 'Sodium hydroxide'], ['co3', 'Sodium carbonate'], ['cl', 'Sodium chloride'], ['so4', 'Sodium sulfate']],
    },
    rules: {
      title: 'Constructing solubility rules',
      cations: [['ba', 'Barium nitrate'], ['ca', 'Calcium nitrate'], ['ag', 'Silver nitrate'], ['cu', 'Copper(II) nitrate'], ['fe2', 'Iron(II) sulfate'], ['fe3', 'Iron(III) nitrate']],
      anions: [['cl', 'Sodium chloride'], ['br', 'Sodium bromide'], ['i', 'Sodium iodide'], ['oh', 'Sodium hydroxide'], ['ac', 'Sodium acetate'],
               ['co3', 'Sodium carbonate'], ['so4', 'Sodium sulfate'], ['po4', 'Sodium phosphate']],
    },
  };

  // ---- the unknown -------------------------------------------------------------------------------------------
  // The unknown is a solution, so its two ions must stay dissolved together (and not react).
  const PAIRS = [];
  for (const c of Object.keys(CATIONS)) for (const a of Object.keys(ANIONS)) if (TABLE[c][a].kind === 'none') PAIRS.push([c, a]);

  function unknownFor(code) {
    const random = LabKit.seededRandom(LabKit.normaliseCode(code) + ':unknown');
    // pick the cation first, evenly, so silver (one possible pair) comes up as often as the others
    const cations = Object.keys(CATIONS);
    const cation = cations[Math.floor(random() * cations.length)];
    const options = PAIRS.filter(p => p[0] === cation).map(p => p[1]);
    return { cation, anion: options[Math.floor(random() * options.length)] };
  }

  // ---- a test tube -------------------------------------------------------------------------------------------
  const REAGENTS = {
    hno3: { name: 'dilute nitric acid', acid: true },
    hcl: { name: 'dilute hydrochloric acid', acid: true, anion: 'cl' },
    h2so4: { name: 'dilute sulfuric acid', acid: true, anion: 'so4' },
    naoh: { name: 'sodium hydroxide solution', anion: 'oh' },
    bano3: { name: 'barium nitrate solution', cation: 'ba' },
    agno3: { name: 'silver nitrate solution', cation: 'ag' },
    indicator: { name: 'universal indicator' },
  };
  const ACID_REMOVES = ['oh', 'co3', 'po4'];   // in acid these are gone (OH-, CO3^2- as CO2) or don't precipitate (PO4^3-)

  function newTube(unknown) {
    return { cations: [unknown.cation], anions: [unknown.anion], acid: false, solids: [], colour: CATIONS[unknown.cation].solution,
             added: [], warmed: false };
  }

  function pHOf(tube) {
    if (tube.acid) return 1;
    if (tube.anions.includes('oh')) return 13;
    if (tube.cations.includes('fe3')) return 2;
    if (tube.cations.includes('cu') || tube.cations.includes('fe2')) return 5;
    if (tube.anions.includes('ac')) return 8;
    return 7;
  }
  const INDICATOR = [[2, 'red'], [4, 'orange'], [6, 'yellow'], [7.5, 'green'], [9, 'blue-green'], [11, 'blue'], [Infinity, 'purple']];
  const indicatorColour = pH => INDICATOR.find(([upTo]) => pH <= upTo)[1];

  // Adds a reagent and returns the observations, in words, in the order they'd be seen. Changes the tube.
  function addReagent(tube, key) {
    const r = REAGENTS[key];
    const seen = [];
    tube.added.push(key);
    if (key === 'indicator') {
      const pH = pHOf(tube);
      tube.indicator = indicatorColour(pH);
      return [`The indicator turns ${tube.indicator} (about pH ${pH}).`];
    }
    if (r.acid) {
      tube.acid = true;
      if (tube.anions.includes('co3')) seen.push('Bubbles of gas form.');
      const before = tube.solids.length;
      tube.solids = tube.solids.filter(s => !ACID_REMOVES.includes(s.anion));
      if (tube.solids.length < before) seen.push('The precipitate dissolves.');
      tube.anions = tube.anions.filter(a => !['oh', 'co3'].includes(a));
    }
    if (key === 'naoh') tube.acid = false;          // added until the mixture is basic
    if (r.cation && !tube.cations.includes(r.cation)) tube.cations.push(r.cation);
    if (r.anion && !tube.anions.includes(r.anion)) tube.anions.push(r.anion);
    for (const c of tube.cations) {
      for (const a of tube.anions) {
        if (tube.solids.some(s => s.cation === c && s.anion === a) || (tube.done || []).includes(c + a)) continue;
        if (tube.acid && ACID_REMOVES.includes(a)) continue;
        const m = mix(c, a);
        if (m.kind === 'none') continue;
        tube.done = [...(tube.done || []), c + a];
        if (precipitates(m)) tube.solids.push({ cation: c, anion: a, colour: m.solidColour || m.colour });
        if (m.kind === 'redox' || m.kind === 'complex') tube.colour = m.colour;
        seen.push(m.words);
      }
    }
    if (!seen.length) seen.push('No visible change.');
    return seen;
  }

  // Tests on a fresh sample of the unknown that don't add a reagent to the tube.
  const FLAME = { ag: 'no clear colour', ba: 'pale (apple) green', ca: 'orange-red', cu: 'blue-green', fe2: 'no clear colour (a few orange sparks)',
                  fe3: 'no clear colour (a few orange sparks)' };
  const flameTest = unknown => `The flame turns ${FLAME[unknown.cation]}.`.replace('turns no clear colour', 'shows no clear colour');
  function warmAndSmell(tube) {
    tube.warmed = true;
    if (tube.anions.includes('ac') && tube.acid) return 'A vinegar smell (ethanoic acid).';
    if (tube.anions.includes('ac')) return 'Almost no smell.';
    return 'No smell.';
  }

  // A sequence that identifies any unknown: the site's cation flow chart, then the anion tests.
  const MODEL_SEQUENCE = [
    'Look at the colour of the solution (blue: copper(II); pale green: iron(II); yellow-orange: iron(III)).',
    'Cation: add dilute hydrochloric acid. A white precipitate means silver.',
    'If none: add dilute sulfuric acid to a fresh sample. A white precipitate means barium (a pale green flame confirms it).',
    'If none: add sodium hydroxide to a fresh sample. Blue: copper(II); dark green: iron(II); red-brown: iron(III); faint white: calcium (an orange-red flame confirms it).',
    'Anion: test the pH with universal indicator. Well above 7 means hydroxide.',
    'Acidify a fresh sample with dilute nitric acid, then add silver nitrate: white, cream or pale yellow means chloride, bromide or iodide.',
    'Acidify a fresh sample with dilute nitric acid, then add barium nitrate: white means sulfate.',
    'Acidify a fresh sample, warm it gently and waft: a vinegar smell means acetate.',
  ];

  globalThis.SolModel = { CATIONS, ANIONS, TABLE, GRIDS, PAIRS, REAGENTS, mix, shortWords, precipitates, rulesSay, unknownFor, newTube, addReagent,
                          pHOf, indicatorColour, flameTest, warmAndSmell, MODEL_SEQUENCE };
})();
