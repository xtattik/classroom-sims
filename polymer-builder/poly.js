// Polymer Builder: monomers, repeating units, polyester links and plastic data. No drawing here.
(function (root) {
  'use strict';
  // Groups on the two carbons of the C=C: [left top, left bottom, right top, right bottom]
  const ADD = {
    ethene: { g: ['H', 'H', 'H', 'H'], poly: 'polyethylene (PE)', use: 'bags and bottles' },
    chloroethene: { g: ['H', 'H', 'H', 'Cl'], poly: 'polyvinyl chloride (PVC)', use: 'water pipes' },
    propene: { g: ['H', 'H', 'H', 'CH₃'], poly: 'polypropylene (PP)', use: 'food containers' },
    tetrafluoroethene: { g: ['F', 'F', 'F', 'F'], poly: 'polytetrafluoroethylene (PTFE)', use: 'non-stick pans' },
    phenylethene: { g: ['H', 'H', 'H', 'C₆H₅'], poly: 'polystyrene', use: 'bean-bag beads' },
    propenenitrile: { g: ['H', 'H', 'H', 'CN'], poly: 'polypropenenitrile', use: 'acrylic jumpers' },
    '1,1-dichloroethene': { g: ['H', 'H', 'Cl', 'Cl'], poly: 'polyvinylidene chloride', use: 'food-wrap coatings' },
    'but-2-ene': { g: ['H', 'CH₃', 'H', 'CH₃'], poly: 'polybut-2-ene', use: 'practice (it isn’t a common plastic)' },
  };
  const pairs = g => [[g[0], g[1]].sort().join(), [g[2], g[3]].sort().join()];
  // Same unit drawn another way: swap top and bottom on a carbon, or read the chain from the other end.
  const sameGroups = (a, b) => { const p = pairs(a), q = pairs(b); return (p[0] === q[0] && p[1] === q[1]) || (p[0] === q[1] && p[1] === q[0]); };
  // u: { g: [4 groups, '' = empty], bond: 1|2, sides: bool }. want: 'unit' or 'monomer'. Returns '' when right.
  function check(u, name, want) {
    const g = ADD[name].g;
    if (u.g.some(x => !x)) return 'Each carbon still needs something above and below it. Click the empty circles.';
    if (!sameGroups(u.g, g)) {
      if ([...u.g].sort().join() === [...g].sort().join()) return 'Those are the right groups, but on the wrong carbons. Look at what each carbon is holding.';
      return want === 'unit' ? 'The groups don’t match the monomer. Nothing leaves in addition polymerisation, so copy them all across.' : 'The groups don’t match. Pick two carbons next to each other in the chain, and copy what each one holds.';
    }
    if (want === 'unit') {
      if (u.bond === 2 && !u.sides) return 'You’ve drawn the monomer again. Open the double bond, so each carbon can reach a neighbour.';
      if (u.bond === 2) return 'Count the bonds on each carbon: there are 5. The double bond has to become a single bond.';
      if (!u.sides) return 'Each carbon only has 3 bonds. The fourth one reaches out to the next unit in the chain.';
    } else {
      if (u.bond === 1 && u.sides) return 'That’s the repeating unit. A monomer is a separate molecule, so take off the side bonds and put the double bond back.';
      if (u.sides) return 'A monomer isn’t joined to anything, so take off the side bonds.';
      if (u.bond === 1) return 'Each carbon only has 3 bonds. Put the double bond back between them.';
    }
    return '';
  }
  const bonds = u => 2 + u.bond + (u.sides ? 1 : 0);

  // ---- polyesters -----------------------------------------------------------------------------
  // Pieces that can join a chain on the right: diacid (COOH both ends), diol (OH both ends), and the one-ended ones.
  const PIECE = { diacid: { l: 'COOH', r: 'COOH', name: 'diacid' }, diol: { l: 'OH', r: 'OH', name: 'diol' }, ethanol: { l: 'OH', r: null, name: 'ethanol' } };
  function join(chain, k) {
    if (!chain.length) return { ok: true, water: 0 };
    const end = PIECE[chain[chain.length - 1]].r, l = PIECE[k].l;
    if (end === null) return { ok: false, why: 'This end has no COOH or OH left. The chain can’t grow any more.' };
    if (end === l) return { ok: false, why: end === 'COOH' ? 'Two COOH groups don’t react together. An ester link needs one COOH and one OH.' : 'Two OH groups don’t react together. An ester link needs one OH and one COOH.' };
    return { ok: true, water: 1 };
  }
  const waters = n => n - 1;
  const LEN = { 2: 'ethane', 3: 'propane', 4: 'butane', 6: 'hexane' }, ACID = { 2: 'ethanedioic acid', 3: 'propanedioic acid', 4: 'butanedioic acid', 5: 'pentanedioic acid', 6: 'hexanedioic acid' }, DIOL = { 2: 'ethane-1,2-diol', 3: 'propane-1,3-diol', 4: 'butane-1,4-diol', 5: 'pentane-1,5-diol', 6: 'hexane-1,6-diol' };
  // Take a polyester apart: a = CH2 groups between the two C=O carbons, b = CH2 groups between the two O atoms
  function apart(rnd, last) {
    for (;;) {
      const a = 1 + Math.floor(rnd() * 4), b = 2 + Math.floor(rnd() * 3), key = a + ',' + b; if (key === last || a === b) continue;
      const right = `${ACID[a + 2]} and ${DIOL[b]}`, opts = [[right, true, '']];
      opts.push([`${ACID[a + 2]} and ${DIOL[b === 2 ? 3 : b - 1]}`, false, 'Count the carbons between the two O atoms again. All of them come from the diol.']);
      if (ACID[a]) opts.push([`${ACID[a]} and ${DIOL[b]}`, false, 'You left out the C=O carbons. They belong to the acid, so count them too.']); else opts.push([`${ACID[a + 3]} and ${DIOL[b]}`, false, 'Count the acid’s carbons again, including both C=O carbons.']);
      opts.push([`${ACID[b]} and ${DIOL[a + 2]}`, false, 'Those are the wrong way round. The piece with the C=O groups is the acid.']);
      return { a, b, key, right, opts: opts.filter((o, i) => opts.findIndex(p => p[0] === o[0]) === i) };
    }
  }

  // ---- plastics -------------------------------------------------------------------------------
  // Densities and softening temperatures match the Petroleum and Polymers page. bend: 0 stiff to 1 floppy.
  const PLASTIC = {
    ldpe: { name: 'LDPE', full: 'low-density polyethylene', d: 0.92, soft: 110, bend: 0.8, side: 'H', branch: true, force: 'dispersion only, and the branches keep the chains apart' },
    hdpe: { name: 'HDPE', full: 'high-density polyethylene', d: 0.95, soft: 130, bend: 0.38, side: 'H', force: 'dispersion only, but the chains sit close together' },
    pp: { name: 'PP', full: 'polypropylene', d: 0.90, soft: 165, bend: 0.27, side: 'CH₃', force: 'dispersion only, but the CH₃ groups stiffen the chain and it packs neatly' },
    pvc: { name: 'PVC', full: 'polyvinyl chloride', d: 1.4, soft: 90, bend: 0.1, side: 'Cl', polar: true, force: 'dipole–dipole as well as dispersion, because C–Cl is polar' },
    pvcp: { name: 'PVC + plasticiser', full: 'plasticised PVC', d: 1.3, soft: 75, bend: 1, side: 'Cl', polar: true, plast: true, force: 'weaker, because small molecules hold the chains apart' },
    ptfe: { name: 'PTFE', full: 'polytetrafluoroethylene', d: 2.2, soft: 327, bend: 0.5, side: 'F', force: 'weak dispersion, but the stiff chains pack tightly' },
  };
  const Poly = { ADD, sameGroups, check, bonds, PIECE, join, waters, ACID, DIOL, LEN, apart, PLASTIC };
  if (typeof module !== 'undefined') module.exports = Poly; else root.Poly = Poly;
})(typeof window !== 'undefined' ? window : globalThis);
