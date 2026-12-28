// Shapes and Forces: electron-pair repulsion, molecular shape, polarity and intermolecular forces.
(function (root) {
  'use strict';
  // symbol: [atomic number, electronegativity, outer electrons, colour, drawing radius]
  const EL = {
    H: [1, 2.20, 1, '#e9eef5', 0.62], Be: [4, 1.57, 2, '#b7e36a', 0.9], B: [5, 2.04, 3, '#f2a58e', 0.92], C: [6, 2.55, 4, '#7d8a99', 1], N: [7, 3.04, 5, '#5b7cfa', 0.95],
    O: [8, 3.44, 6, '#ff6b6b', 0.92], F: [9, 3.98, 7, '#7be08a', 0.82], Ne: [10, 0, 8, '#8fd7ff', 0.95], Si: [14, 1.90, 4, '#d9b38c', 1.2], P: [15, 2.19, 5, '#ffa94d', 1.15],
    S: [16, 2.58, 6, '#ffe066', 1.12], Cl: [17, 3.16, 7, '#51cf66', 1.1], Se: [34, 2.55, 6, '#f08c4a', 1.2], Br: [35, 2.96, 7, '#c0563a', 1.22], I: [53, 2.66, 7, '#9c5fd0', 1.35],
  };

  // ---- electron pairs pushing each other apart ----------------------------------------------------
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dotp(unit(a), unit(b))))) * 180 / Math.PI;
  // A lone pair pushes harder than a bonding pair. This weight is chosen so that the model lands near the
  // measured angles of ammonia and water; it is a picture of the rule, not a calculation of the molecule.
  const LONE = 1.3, POWER = 4;
  // one small step: every region is pushed away from every other one, and stays on the sphere
  function push(pts, w, rate) {
    const f = pts.map(() => [0, 0, 0]);
    for (let i = 0; i < pts.length; i++) for (let j = 0; j < pts.length; j++) {
      if (i === j) continue;
      const d = sub(pts[i], pts[j]), r = Math.max(0.2, len(d)), k = w[i] * w[j] / Math.pow(r, POWER + 1);
      for (let c = 0; c < 3; c++) f[i][c] += d[c] * k;
    }
    return pts.map((p, i) => {
      const along = dotp(f[i], p), t = [f[i][0] - along * p[0], f[i][1] - along * p[1], f[i][2] - along * p[2]];
      const s = Math.min(1, 0.08 / (len(t) * rate / w[i] || 1)) * rate / w[i];
      return unit([p[0] + t[0] * s, p[1] + t[1] * s, p[2] + t[2] * s]);
    });
  }
  // the path from a starting arrangement to rest: a list of frames
  function relax(start, weights, frames) {
    let pts = start.map(unit); const out = [pts];
    for (let n = 1; n < (frames || 120); n++) { for (let k = 0; k < 12; k++) pts = push(pts, weights, 0.02); out.push(pts); }
    return out;
  }
  const flat = n => Array.from({ length: n }, (_, i) => [Math.cos(2 * Math.PI * i / n + 0.3), Math.sin(2 * Math.PI * i / n + 0.3), 0.02 * (i % 2 ? 1 : -1) * (i + 1)]);
  const weightsFor = (bonds, lone) => [...Array(bonds).fill(1), ...Array(lone).fill(LONE)];

  // ---- the shapes ---------------------------------------------------------------------------------
  const SHAPES = {
    linear: { name: 'linear', bonds: 2, lone: 0, angle: 180, say: '180°' },
    trigonal: { name: 'trigonal planar', bonds: 3, lone: 0, angle: 120, say: '120°' },
    bent1: { name: 'bent', bonds: 2, lone: 1, angle: 118, say: 'a bit under 120°' },
    tetrahedral: { name: 'tetrahedral', bonds: 4, lone: 0, angle: 109.5, say: '109.5°' },
    pyramidal: { name: 'trigonal pyramidal', bonds: 3, lone: 1, angle: 107, say: 'about 107°' },
    bent2: { name: 'bent', bonds: 2, lone: 2, angle: 104.5, say: 'about 104.5°' },
  };
  const shapeKey = (bonds, lone) => Object.keys(SHAPES).find(k => SHAPES[k].bonds === bonds && SHAPES[k].lone === lone) || null;
  const ARRANGEMENT = { 2: 'linear', 3: 'trigonal planar', 4: 'tetrahedral' };

  // directions of the bonds and lone pairs from the central atom, with a chosen bond angle
  function directions(bonds, lone, alpha) {
    const a = (alpha === undefined ? (SHAPES[shapeKey(bonds, lone)] || {}).angle || 109.5 : alpha) * Math.PI / 180;
    const n = bonds + lone, B = [], L = [];
    if (bonds === 1) { B.push([1, 0, 0]); const rest = n === 2 ? [[-1, 0, 0]] : n === 3 ? [[-0.5, 0.866, 0], [-0.5, -0.866, 0]] : [[-1 / 3, 0.943, 0], [-1 / 3, -0.471, 0.816], [-1 / 3, -0.471, -0.816]]; L.push(...rest); }
    else if (bonds === 2 && lone === 0) B.push([-1, 0, 0], [1, 0, 0]);
    else if (bonds === 2) {
      const s = Math.sin(a / 2), c = Math.cos(a / 2);
      B.push([-s, -c, 0], [s, -c, 0]);
      if (lone === 1) L.push([0, 1, 0]); else { const h = 115 / 2 * Math.PI / 180; L.push([0, Math.cos(h), Math.sin(h)], [0, Math.cos(h), -Math.sin(h)]); }
    } else if (bonds === 3 && lone === 0) for (let i = 0; i < 3; i++) { const t = Math.PI / 2 + i * 2 * Math.PI / 3; B.push([Math.cos(t), Math.sin(t), 0]); }
    else if (bonds === 3) {
      const s = Math.sqrt((1 - Math.cos(a)) / 1.5), c = -Math.sqrt(1 - s * s);
      for (let i = 0; i < 3; i++) { const t = Math.PI / 2 + i * 2 * Math.PI / 3; B.push([s * Math.cos(t), c, s * Math.sin(t)]); }
      L.push([0, 1, 0]);
    } else { B.push([0, 1, 0]); for (let i = 0; i < 3; i++) { const t = Math.PI / 2 + i * 2 * Math.PI / 3; B.push([0.943 * Math.cos(t), -1 / 3, 0.943 * Math.sin(t)]); } }
    return { bonds: B, lone: L };
  }

  // ---- molecules to predict -----------------------------------------------------------------------
  // outer: [element, bond order]; angle is the measured bond angle in degrees
  const mol = (id, f, name, centre, outer, lone, o) => Object.assign({ id, f, name, centre, outer, lone, charge: 0 }, o);
  const H1 = ['H', 1], F1 = ['F', 1], Cl1 = ['Cl', 1];
  const MOLECULES = [
    mol('CH4', 'CH4', 'methane', 'C', [H1, H1, H1, H1], 0, { angle: 109.5 }),
    mol('CF4', 'CF4', 'tetrafluoromethane', 'C', [F1, F1, F1, F1], 0, { angle: 109.5 }),
    mol('NF3', 'NF3', 'nitrogen trifluoride', 'N', [F1, F1, F1], 1, { angle: 102 }),
    mol('PCl3', 'PCl3', 'phosphorus trichloride', 'P', [Cl1, Cl1, Cl1], 1, { angle: 100 }),
    mol('NH3', 'NH3', 'ammonia', 'N', [H1, H1, H1], 1, { angle: 107 }),
    mol('H2O', 'H2O', 'water', 'O', [H1, H1], 2, { angle: 104.5 }),
    mol('H2S', 'H2S', 'hydrogen sulfide', 'S', [H1, H1], 2, { angle: 92 }),
    mol('OF2', 'OF2', 'oxygen difluoride', 'O', [F1, F1], 2, { angle: 103 }),
    mol('CO2', 'CO2', 'carbon dioxide', 'C', [['O', 2], ['O', 2]], 0, { angle: 180 }),
    mol('HCN', 'HCN', 'hydrogen cyanide', 'C', [H1, ['N', 3]], 0, { angle: 180 }),
    mol('CH2O', 'CH2O', 'methanal', 'C', [H1, ['O', 2], H1], 0, { angle: 116.5 }),
    mol('BF3', 'BF3', 'boron trifluoride', 'B', [F1, F1, F1], 0, { angle: 120, note: 'Boron is an exception: it is happy with only six electrons around it.' }),
    mol('SO2', 'SO2', 'sulfur dioxide', 'S', [['O', 2], ['O', 2]], 1, { angle: 119, note: 'Sulfur is large enough to hold more than eight electrons.' }),
    mol('CH3Cl', 'CH3Cl', 'chloromethane', 'C', [Cl1, H1, H1, H1], 0, { angle: 109.5 }),
    mol('CCl4', 'CCl4', 'tetrachloromethane', 'C', [Cl1, Cl1, Cl1, Cl1], 0, { angle: 109.5 }),
    mol('NH4', 'NH4+', 'ammonium ion', 'N', [H1, H1, H1, H1], 0, { angle: 109.5, charge: 1 }),
    mol('H3O', 'H3O+', 'hydronium ion', 'O', [H1, H1, H1], 1, { angle: 113, charge: 1 }),
  ];
  const byId = id => MOLECULES.find(m => m.id === id);
  const regions = m => m.outer.length + m.lone;
  const shapeOf = m => shapeKey(m.outer.length, m.lone);
  // electrons in the dot diagram: each bond order is one shared pair
  function electrons(m) {
    const valence = EL[m.centre][2] + m.outer.reduce((a, [e]) => a + EL[e][2], 0) - m.charge;
    const bonding = 2 * m.outer.reduce((a, [, o]) => a + o, 0);
    const outerLone = m.outer.map(([e, o]) => (e === 'H' ? 0 : 4 - o));
    const drawn = bonding + 2 * m.lone + 2 * outerLone.reduce((a, b) => a + b, 0);
    return { valence, drawn, outerLone };
  }
  // add up the pull of every bond (towards the more electronegative atom)
  function dipole(m) {
    const d = directions(m.outer.length, m.lone, m.angle).bonds, net = [0, 0, 0];
    const pulls = m.outer.map(([e], i) => { const k = EL[e][1] - EL[m.centre][1]; for (let c = 0; c < 3; c++) net[c] += k * d[i][c]; return k; });
    return { pulls, net, size: len(net), polar: len(net) > 0.25 };
  }

  // ---- substances for the forces and boiling point activities -------------------------------------
  // melting and boiling points in °C at normal pressure
  const sb = (id, f, name, atoms, polar, hbond, mp, bp, o) => Object.assign({ id, f, name, atoms, polar, hbond, mp, bp }, o);
  const SUBSTANCES = [
    sb('F2', 'F2', 'fluorine', { F: 2 }, false, false, -220, -188),
    sb('Cl2', 'Cl2', 'chlorine', { Cl: 2 }, false, false, -101, -34),
    sb('Br2', 'Br2', 'bromine', { Br: 2 }, false, false, -7, 59),
    sb('I2', 'I2', 'iodine', { I: 2 }, false, false, 114, 184),
    sb('CH4', 'CH4', 'methane', { C: 1, H: 4 }, false, false, -182, -162),
    sb('SiH4', 'SiH4', 'silane', { Si: 1, H: 4 }, false, false, -185, -112),
    sb('C2H6', 'C2H6', 'ethane', { C: 2, H: 6 }, false, false, -183, -89),
    sb('C3H8', 'C3H8', 'propane', { C: 3, H: 8 }, false, false, -188, -42),
    sb('butane', 'C4H10', 'butane', { C: 4, H: 10 }, false, false, -138, -1),
    sb('pentane', 'C5H12', 'pentane', { C: 5, H: 12 }, false, false, -130, 36),
    sb('neopentane', 'C5H12', '2,2-dimethylpropane', { C: 5, H: 12 }, false, false, -17, 10),
    sb('HCl', 'HCl', 'hydrogen chloride', { H: 1, Cl: 1 }, true, false, -114, -85),
    sb('H2S', 'H2S', 'hydrogen sulfide', { H: 2, S: 1 }, true, false, -86, -60),
    sb('DME', 'CH3OCH3', 'dimethyl ether', { C: 2, H: 6, O: 1 }, true, false, -140, -25),
    sb('propanone', 'CH3COCH3', 'propanone', { C: 3, H: 6, O: 1 }, true, false, -95, 56),
    sb('HF', 'HF', 'hydrogen fluoride', { H: 1, F: 1 }, true, true, -84, 20),
    sb('NH3', 'NH3', 'ammonia', { N: 1, H: 3 }, true, true, -78, -33),
    sb('H2O', 'H2O', 'water', { H: 2, O: 1 }, true, true, 0, 100),
    sb('methanol', 'CH3OH', 'methanol', { C: 1, H: 4, O: 1 }, true, true, -98, 65),
    sb('ethanol', 'C2H5OH', 'ethanol', { C: 2, H: 6, O: 1 }, true, true, -114, 78),
  ];
  const substance = id => SUBSTANCES.find(s => s.id === id);
  const electronCount = s => Object.entries(s.atoms).reduce((a, [e, n]) => a + EL[e][0] * n, 0);
  const forces = s => ({ dispersion: true, dipole: s.polar, hbond: s.hbond });
  const phase = (s, T) => (T < s.mp ? 'solid' : T < s.bp ? 'liquid' : 'gas');

  // Pairs for the boiling point predictor. why: the first choice is the right one.
  const pair = (a, b, title, why, explain) => ({ a, b, title, why, explain });
  const PAIRS = [
    pair('Cl2', 'Br2', 'Same type, different size', ['Br₂ has more electrons, so its dispersion forces are stronger', 'Br–Br covalent bonds are harder to break', 'Br₂ is polar and Cl₂ is not'],
      'Both are non-polar, so only dispersion forces act. More electrons means bigger temporary dipoles and a stronger attraction.'),
    pair('CH4', 'SiH4', 'Two tetrahedral molecules', ['SiH₄ has more electrons, so its dispersion forces are stronger', 'SiH₄ has hydrogen bonding', 'Si–H bonds are stronger than C–H bonds'],
      'Same shape, both non-polar. SiH₄ has 18 electrons to methane’s 10.'),
    pair('C3H8', 'ethanol', 'Similar size, different forces', ['Ethanol molecules hydrogen bond to each other', 'Ethanol has far stronger covalent bonds', 'Propane has no forces between its molecules'],
      'The two have almost the same number of electrons (26), so dispersion forces are similar. Ethanol’s O–H group adds hydrogen bonding.'),
    pair('pentane', 'neopentane', 'Same atoms, different shape', ['The long chain has more surface touching its neighbours, so dispersion forces are stronger', 'The round molecule has more electrons', 'The long chain is polar'],
      'Both are C₅H₁₂ with 42 electrons. A long chain can lie alongside its neighbours. A ball only touches at a point. (Melting goes the other way here: the ball-shaped molecules stack so neatly that their solid melts at −17 °C, against −130 °C for the chain.)'),
    pair('H2O', 'H2S', 'Small beats big', ['Water hydrogen bonds, and hydrogen sulfide cannot', 'Water is heavier', 'O–H covalent bonds must be broken to boil water'],
      'H₂S has more electrons, so stronger dispersion forces, but water has H bonded to O. Hydrogen bonding more than makes up the difference.'),
    pair('HF', 'HCl', 'The bigger one loses', ['HF molecules hydrogen bond to each other', 'HF has more electrons', 'HCl is not polar'],
      'HCl has more electrons, but only HF has H bonded to N, O or F.'),
    pair('C3H8', 'DME', 'Polar or not', ['Dimethyl ether is polar, so dipole–dipole forces add to the dispersion forces', 'Dimethyl ether has hydrogen bonding', 'Propane is a much smaller molecule'],
      'Same number of electrons (26). Dimethyl ether is polar, but all its H atoms are on carbon, so it cannot hydrogen bond with itself. The extra dipole–dipole attraction is modest, and so is the gap.'),
    pair('HCl', 'I2', 'Size can beat polarity', ['I₂ has so many electrons that its dispersion forces outweigh HCl’s forces', 'I₂ has hydrogen bonding', 'I₂ is strongly polar'],
      'I₂ is non-polar, but it has 106 electrons to HCl’s 18. “Polar boils higher” only works for molecules of similar size.'),
    pair('butane', 'propanone', 'A solvent and a fuel', ['Propanone is polar, so it has dipole–dipole forces as well', 'Propanone has hydrogen bonding', 'Butane is not held together by any forces'],
      'Both have about the same size (34 and 32 electrons). The C=O bond makes propanone strongly polar.'),
    pair('methanol', 'C2H6', 'From your notes', ['Methanol molecules hydrogen bond to each other', 'Methanol has twice as many electrons', 'Ethane’s covalent bonds are weak'],
      'Both have 18 electrons. Only methanol has an O–H group.'),
  ];
  const higher = p => (substance(p.a).bp > substance(p.b).bp ? p.a : p.b);

  root.ShapesModel = { EL, angle, unit, push, relax, flat, weightsFor, LONE, SHAPES, ARRANGEMENT, shapeKey, directions, MOLECULES, byId, regions, shapeOf, electrons, dipole,
    SUBSTANCES, substance, electronCount, forces, phase, PAIRS, higher };
  if (typeof module !== 'undefined') module.exports = root.ShapesModel;
})(typeof window !== 'undefined' ? window : globalThis);
