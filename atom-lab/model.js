// Atom and Crystal Lab: elements, ions, lattices and sub-shell filling. No drawing here.
(function (root) {
  'use strict';
  const NAMES = 'Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton'.split(' ');
  const SYMS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
  const element = z => ({ z, name: NAMES[z - 1], sym: SYMS[z - 1] });
  const bySym = s => element(SYMS.indexOf(s) + 1);

  // ---- shells (Stage 4 and 5 model, first 20 elements) --------------------------------------
  const CAP = [2, 8, 8, 2];
  function shells(n) { const out = []; let left = n; for (const c of CAP) { if (!left) break; const k = Math.min(c, left); out.push(k); left -= k; } return out; }
  const full = s => { const last = s[s.length - 1]; return s.length === 1 ? last === 2 : last === 8; };

  // ---- electron transfer --------------------------------------------------------------------
  // give: outer electrons the metal loses. take: spaces in the non-metal's outer shell.
  const PAIRS = {
    NaCl: { metal: 'Na', non: 'Cl', give: 1, take: 1, m: 1, n: 1, name: 'sodium chloride', use: 'table salt' },
    MgO: { metal: 'Mg', non: 'O', give: 2, take: 2, m: 1, n: 1, name: 'magnesium oxide', use: 'furnace linings' },
    MgCl2: { metal: 'Mg', non: 'Cl', give: 2, take: 1, m: 1, n: 2, name: 'magnesium chloride', use: 'de-icing roads, and in tofu making' },
    Na2O: { metal: 'Na', non: 'O', give: 1, take: 2, m: 2, n: 1, name: 'sodium oxide', use: 'an ingredient in glass making' },
    CaF2: { metal: 'Ca', non: 'F', give: 2, take: 1, m: 1, n: 2, name: 'calcium fluoride', use: 'the mineral fluorite' },
  };
  // atoms: [{ metal: bool, moved: electrons given or received }]
  const newBench = () => [{ metal: true, moved: 0 }, { metal: false, moved: 0 }];
  const room = (p, a) => (a.metal ? p.give : p.take) - a.moved;
  function transfer(p, bench) {
    const from = bench.find(a => a.metal && room(p, a) > 0), to = bench.find(a => !a.metal && room(p, a) > 0);
    if (!from || !to) return null;
    from.moved++; to.moved++;
    return { from: bench.indexOf(from), to: bench.indexOf(to) };
  }
  function status(p, bench) {
    const spare = bench.some(a => a.metal && room(p, a) > 0), space = bench.some(a => !a.metal && room(p, a) > 0);
    if (!spare && !space) return 'done';
    if (spare && space) return 'move';
    return spare ? 'needNon' : 'needMetal';
  }

  // ---- lattices -----------------------------------------------------------------------------
  // Each ion: { x, y, z (in nearest-neighbour style units, centred), t: 'p' (positive) or 'm' (negative) }
  function rockSalt(n, keep) {
    const out = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const t = (i + j + k) % 2 === 0 ? 'p' : 'm';
      if (keep && !keep(i, j, k, t)) continue;
      out.push({ x: i, y: j, z: k, t });
    }
    return out;
  }
  // Positions in one repeating box (fractions of the box), with the box size.
  const CELLS = {
    cscl: { a: [1.7, 1.7, 1.7], p: [[0.5, 0.5, 0.5]], m: [[0, 0, 0]] },
    fluorite: { a: [2.2, 2.2, 2.2], p: [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]],
      m: [0.25, 0.75].flatMap(x => [0.25, 0.75].flatMap(y => [0.25, 0.75].map(z => [x, y, z]))) },
    rutile: { a: [2.4, 2.4, 1.55], p: [[0, 0, 0], [.5, .5, .5]], m: [[.305, .305, 0], [.695, .695, 0], [.805, .195, .5], [.195, .805, .5]] },
  };
  // A block of cells repeats, including the ions on the far faces.
  function fromCell(c, cells) {
    const out = [], eps = 1e-6;
    for (const t of ['p', 'm']) for (const f of c[t]) for (let i = 0; i <= cells; i++) for (let j = 0; j <= cells; j++) for (let k = 0; k <= cells; k++) {
      const u = [f[0] + i, f[1] + j, f[2] + k];
      if (u.some(v => v > cells + eps)) continue;
      out.push({ x: u[0] * c.a[0], y: u[1] * c.a[1], z: u[2] * c.a[2], t });
    }
    return out;
  }
  const LATTICES = {
    NaCl: { max: 4, label: 'NaCl', plus: 'Na⁺', minus: 'Cl⁻', p: 1, m: 1, nb: [6, 6], make: s => rockSalt(s + 1), shape: 'cube',
      name: 'sodium chloride', crystal: 'cubes (halite, or table salt)', note: 'Every ion sits at the corner of a little cube, and the whole crystal grows as cubes too.' },
    MgO: { max: 4, label: 'MgO', plus: 'Mg²⁺', minus: 'O²⁻', p: 1, m: 1, nb: [6, 6], make: s => rockSalt(s + 1), shape: 'octahedron',
      name: 'magnesium oxide', crystal: 'eight-faced octahedra and cubes (periclase)', note: 'The same pattern as salt, because it has the same 1 : 1 ratio and the ion sizes suit it. Growing conditions decide whether you see cubes or octahedra.' },
    MgCl2: { max: 3, label: 'MgCl₂', plus: 'Mg²⁺', minus: 'Cl⁻', p: 1, m: 2, nb: [6, 3], make: s => rockSalt(s + 2, (i, j, k, t) => t === 'm' || (i + j + k) % 4 === 0), shape: 'flakes',
      name: 'magnesium chloride', crystal: 'thin flat flakes', note: 'Only half as many Mg²⁺ are needed, so every second layer of them is missing. The crystal splits easily between those layers, giving flakes.' },
    CaF2: { max: 2, label: 'CaF₂', plus: 'Ca²⁺', minus: 'F⁻', p: 1, m: 2, nb: [8, 4], make: s => fromCell(CELLS.fluorite, s), shape: 'cube',
      name: 'calcium fluoride', crystal: 'cubes that break into eight-faced shapes (fluorite)', note: 'Twice as many F⁻ as Ca²⁺. Each Ca²⁺ has 8 neighbours but each F⁻ only 4.' },
    Na2O: { max: 2, label: 'Na₂O', plus: 'Na⁺', minus: 'O²⁻', p: 2, m: 1, nb: [4, 8], make: s => fromCell(CELLS.fluorite, s).map(i => ({ ...i, t: i.t === 'p' ? 'm' : 'p' })), shape: 'cube',
      name: 'sodium oxide', crystal: 'tiny white crystals (a powder)', note: 'This is the fluorite pattern with the charges swapped, because the ratio is swapped: 2 positive for every 1 negative.' },
    CsCl: { max: 3, label: 'CsCl', plus: 'Cs⁺', minus: 'Cl⁻', p: 1, m: 1, nb: [8, 8], make: s => fromCell(CELLS.cscl, s), shape: 'dodecahedron',
      name: 'caesium chloride', crystal: '12-faced or cube-shaped crystals', note: 'The same 1 : 1 ratio as salt, but Cs⁺ is much bigger than Na⁺, so 8 chloride ions fit around it instead of 6.' },
    TiO2: { max: 3, label: 'TiO₂', plus: 'Ti⁴⁺', minus: 'O²⁻', p: 1, m: 2, nb: [6, 3], make: s => fromCell(CELLS.rutile, s), shape: 'prism',
      name: 'titanium dioxide', crystal: 'long four-sided needles (rutile)', note: 'The repeating box is squashed in one direction, and the crystals grow as long needles along it. (Its bonds are partly covalent, but it is still a giant lattice.)' },
  };
  function neighbours(ions, i) {
    const a = ions[i];
    const d = ions.map((b, j) => ({ j, d: b.t === a.t ? Infinity : Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) })).filter(o => o.d < Infinity);
    const min = Math.min(...d.map(o => o.d));
    return d.filter(o => o.d < min * 1.08).map(o => o.j);
  }

  // ---- sub-shells (Stage 6 extension) -------------------------------------------------------
  const SIZE = { s: 2, p: 6, d: 10, f: 14 };
  const ORDER = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s'.split(' ');
  // Filling order for element z, up to Kr. Chromium and copper move one 4s electron to 3d.
  function subshells(z) {
    const out = {}; let left = z;
    for (const s of ORDER) { if (!left) break; const k = Math.min(SIZE[s[1]], left); out[s] = k; left -= k; }
    if (z === 24 || z === 29) { out['4s'] = 1; out['3d'] += 1; }
    return out;
  }
  // The next sub-shell to take an electron when the diagonal rule is followed.
  function nextSub(filled) { return ORDER.find(s => (filled[s] || 0) < SIZE[s[1]]); }
  // Boxes of one sub-shell: each is 0, 1 or 2. Hund: one each before any pairs.
  function boxes(sub, k) { const n = SIZE[sub[1]] / 2; return Array.from({ length: n }, (_, i) => (i < k ? 1 : 0) + (i < k - n ? 1 : 0)); }
  const shellCounts = subs => Object.entries(subs).reduce((o, [s, k]) => { o[s[0] - 1] = (o[s[0] - 1] || 0) + k; return o; }, []);

  const api = { element, bySym, shells, full, CAP, PAIRS, newBench, room, transfer, status, LATTICES, rockSalt, fromCell, CELLS, neighbours, SIZE, ORDER, subshells, nextSub, boxes, shellCounts };
  root.AtomModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
