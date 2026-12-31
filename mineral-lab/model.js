// Mineral ID Kit: the facts and the rules. Hardness and density are typical textbook values for each mineral.
// Checked against the UMass Lowell mineral identification table (Nelson Eby).
(function (root) {
  'use strict';
  // h hardness, d density (g/cm3), acid, mag, sheets, angle (between flat breaks), streak [name, colour], lustre
  const MIN = {
    quartz: { n: 'Quartz', h: 7, d: 2.65, col: '#dfe7ee', look: 'colourless or white', streak: null, lustre: 'glassy', split: 'No flat breaks. It snaps with curved, shell-like surfaces.', f: 'SiO₂', kind: 'felsic', si: 100 },
    kspar: { n: 'Potassium feldspar', h: 6, d: 2.56, col: '#e8a78f', look: 'pink or white', streak: ['white', '#ffffff'], lustre: 'glassy to pearly', split: 'Two sets of flat breaks, close to 90° apart.', angle: 90, f: 'KAlSi₃O₈', kind: 'felsic', si: 65 },
    plag: { n: 'Plagioclase feldspar', h: 6, d: 2.68, col: '#d5dbe0', look: 'white to grey', streak: ['white', '#ffffff'], lustre: 'glassy to pearly', split: 'Two sets of flat breaks, close to 90° apart.', angle: 90, lines: true, f: '(Na,Ca)(Al,Si)₄O₈', kind: 'both', si: 58 },
    muscovite: { n: 'Muscovite mica', h: 2.25, d: 2.8, col: '#e4dcc0', look: 'clear to silvery', streak: ['white', '#ffffff'], lustre: 'pearly', split: 'Peels into thin, bendy, see-through sheets.', sheets: true, f: 'KAl₂(AlSi₃O₁₀)(OH)₂', kind: 'felsic', si: 45 },
    biotite: { n: 'Biotite mica', h: 2.75, d: 3.0, col: '#3a2f2a', look: 'black or dark brown', streak: ['grey-brown', '#8b8178'], lustre: 'pearly', split: 'Peels into thin, bendy, dark sheets.', sheets: true, dark: true, f: 'K(Mg,Fe)₃(AlSi₃O₁₀)(OH)₂', kind: 'mafic', si: 38 },
    hornblende: { n: 'Hornblende (an amphibole)', h: 5.7, d: 3.2, col: '#26332f', look: 'black to dark green', streak: ['pale grey-green', '#a9b3a6'], lustre: 'glassy', split: 'Two sets of flat breaks, at about 56° and 124°.', angle: 124, dark: true, f: 'Ca, Mg, Fe, Al silicate', kind: 'mafic', si: 45 },
    augite: { n: 'Augite (a pyroxene)', h: 5.8, d: 3.3, col: '#2c3a2b', look: 'black to dark green', streak: ['pale grey-green', '#a9b3a6'], lustre: 'glassy to dull', split: 'Two sets of flat breaks, at nearly 90°.', angle: 90, dark: true, f: '(Ca,Mg,Fe) silicate', kind: 'mafic', si: 50 },
    olivine: { n: 'Olivine', h: 6.8, d: 3.4, col: '#8aa843', look: 'olive green', streak: null, lustre: 'glassy', split: 'No flat breaks. Sugary grains with curved, chipped surfaces.', dark: true, grains: true, f: '(Mg,Fe)₂SiO₄', kind: 'mafic', si: 40 },
    calcite: { n: 'Calcite', h: 3, d: 2.71, col: '#f0e8d8', look: 'colourless or white', streak: ['white', '#ffffff'], lustre: 'glassy', split: 'Three sets of flat breaks, not at 90°. The pieces are little leaning boxes.', acid: true, f: 'CaCO₃', use: 'cement and lime' },
    halite: { n: 'Halite', h: 2.5, d: 2.17, col: '#e9f1f5', look: 'colourless or white', streak: ['white', '#ffffff'], lustre: 'glassy', split: 'Three sets of flat breaks at 90°. The pieces are little cubes.', f: 'NaCl', use: 'salt' },
    gypsum: { n: 'Gypsum', h: 2, d: 2.32, col: '#f3efe6', look: 'colourless or white', streak: ['white', '#ffffff'], lustre: 'pearly to silky', split: 'One very good flat break. It splits into thin slabs that don’t spring back.', f: 'CaSO₄·2H₂O', use: 'plasterboard' },
    talc: { n: 'Talc', h: 1, d: 2.75, col: '#cfdccf', look: 'white to pale green', streak: ['white', '#ffffff'], lustre: 'pearly, feels greasy', split: 'One very good flat break. It flakes.', f: 'Mg₃Si₄O₁₀(OH)₂', use: 'powder and paper' },
    haematite: { n: 'Haematite', h: 5.8, d: 5.2, col: '#4a4346', look: 'steel grey to red-brown', streak: ['red-brown', '#9b3b28'], lustre: 'metallic to dull', split: 'No flat breaks.', f: 'Fe₂O₃', use: 'iron' },
    magnetite: { n: 'Magnetite', h: 6, d: 5.2, col: '#25282d', look: 'black', streak: ['black', '#1d1d1f'], lustre: 'metallic', split: 'No flat breaks.', mag: true, f: 'Fe₃O₄', use: 'iron' },
    pyrite: { n: 'Pyrite', h: 6.3, d: 5.0, col: '#cdb35a', look: 'pale brassy yellow', streak: ['greenish black', '#2c332c'], lustre: 'metallic', split: 'No flat breaks. The crystals often grow as cubes.', f: 'FeS₂', use: 'sulfur, but mostly a nuisance' },
    chalcopyrite: { n: 'Chalcopyrite', h: 3.8, d: 4.2, col: '#c9983a', look: 'deep brassy yellow, with some purple tarnish', streak: ['greenish black', '#2c332c'], lustre: 'metallic', split: 'No clear flat breaks.', f: 'CuFeS₂', use: 'copper' },
    galena: { n: 'Galena', h: 2.5, d: 7.5, col: '#8b929b', look: 'silver grey', streak: ['lead grey', '#5b6068'], lustre: 'metallic', split: 'Three sets of flat breaks at 90°. The pieces are little cubes.', f: 'PbS', use: 'lead, and often silver' },
    sphalerite: { n: 'Sphalerite', h: 3.8, d: 4.0, col: '#7a5230', look: 'brown to black', streak: ['pale yellow-brown', '#d8c48c'], lustre: 'like resin', split: 'Many good flat breaks.', acidSmell: true, f: 'ZnS', use: 'zinc' },
  };
  const TOOL = { nail: ['Fingernail', 2.4], copper: ['Copper coin', 3.5], steel: ['Steel nail', 5.5], qtz: ['Quartz point', 7] };
  const TILE = 6.6; // an unglazed porcelain tile
  const scratches = (tool, k) => TOOL[tool][1] > MIN[k].h;
  // What each test shows. Keys: look, nail, copper, steel, qtz, streak, split, acid, magnet, weigh
  function result(k, test, mass) {
    const m = MIN[k];
    if (TOOL[test]) { const same = k === 'quartz' && test === 'qtz'; return same ? 'No scratch' : scratches(test, k) ? 'Leaves a scratch' : 'No scratch'; }
    if (test === 'look') return `${m.look}; ${m.lustre}`;
    if (test === 'streak') return m.streak ? m.streak[0] : 'none: it scratches the tile';
    if (test === 'split') return m.split;
    if (test === 'acid') return m.acid ? 'fizzes' : m.acidSmell ? 'faint smell of rotten eggs' : 'nothing happens';
    if (test === 'magnet') return m.mag ? 'sticks strongly' : 'no pull';
    if (test === 'weigh') { const v = 20; return `${(m.d * v).toFixed(1)} g and ${v} mL`; }
    return '';
  }
  // The hardness range a set of scratch tests leaves open: [more than, less than].
  function range(tests, k) { let lo = 0, hi = 10; tests.forEach(t => { if (!TOOL[t]) return; if (scratches(t, k)) hi = Math.min(hi, TOOL[t][1]); else lo = Math.max(lo, TOOL[t][1]); }); return [lo, hi]; }
  // Would mineral j have given the same results as k for these tests?
  function fits(j, k, tests) { return tests.every(t => (t === 'weigh' ? Math.abs(MIN[j].d - MIN[k].d) < 0.25 : t === 'look' ? (/metallic/.test(MIN[j].lustre)) === (/metallic/.test(MIN[k].lustre)) && (MIN[j].look === MIN[k].look || MIN[j].lustre === MIN[k].lustre) : result(j, t) === result(k, t))); }

  // The key for the main rock-forming minerals. A branch is a question number or a mineral.
  const KEY = [
    ['Does it peel into thin, bendy sheets?', 'split', 1, 2],
    ['Is it dark (black or dark brown)?', 'look', 'biotite', 'muscovite'],
    ['Is it a dark or strong green colour?', 'look', 3, 5],
    ['Is it olive green, in sugary grains with no flat breaks?', 'split', 'olivine', 4],
    ['Do its flat breaks meet at nearly 90°?', 'split', 'augite', 'hornblende'],
    ['Does it break along flat faces?', 'split', 6, 'quartz'],
    ['Are there fine, straight lines on one flat face?', 'lens', 'plag', 'kspar'],
  ];
  const truth = (k, q) => { const m = MIN[k]; return [!!m.sheets, k === 'biotite', !!m.dark, k === 'olivine', m.angle === 90, !!m.angle, !!m.lines][q]; };
  function walk(k) { let q = 0; const path = []; while (typeof q === 'number') { const y = truth(k, q); path.push([q, y]); q = KEY[q][y ? 2 : 3]; } return { end: q, path }; }

  // Magma: ten scoops of minerals. Silica percentages by mass, rounded.
  const SCOOP = {
    qz: ['Quartz', 100, '#e6ebf0', 0], ks: ['Potassium feldspar', 65, '#e8a78f', 0], na: ['Sodium plagioclase', 65, '#f1efe8', 0], ca: ['Calcium plagioclase', 51, '#c3ccd4', 0],
    hb: ['Hornblende', 45, '#2c3d37', 1], py: ['Pyroxene', 50, '#3c4c37', 1], ol: ['Olivine', 40, '#8aa843', 1],
  };
  function mix(s) {
    let n = 0, si = 0, dark = 0; Object.keys(s).forEach(k => { n += s[k]; si += s[k] * SCOOP[k][1]; dark += s[k] * SCOOP[k][3]; });
    if (!n) return { n: 0, si: 0, dark: 0, type: '' };
    si /= n; dark = 100 * dark / n;
    return { n, si, dark, type: si >= 65 ? 'felsic' : si >= 52 ? 'intermediate' : si >= 45 ? 'mafic' : 'ultramafic' };
  }
  // Mining: money in and out for one tonne of rock. Costs are made up.
  function mine(grade, price, cost) { const metal = grade / 100 * 1000, earn = metal * 0.9 * price; return { metal, earn, profit: earn - cost, cut: cost / (price * 0.9 * 1000) * 100 }; }
  const api = { MIN, TOOL, TILE, KEY, SCOOP, scratches, result, range, fits, truth, walk, mix, mine };
  if (typeof module !== 'undefined') module.exports = api; else root.MineralModel = api;
})(typeof window === 'undefined' ? globalThis : window);
