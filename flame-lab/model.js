// Flame Tests and Emission model: flame colours, main visible emission lines (nm), hydrogen levels.
(function (root) {
  'use strict';
  const METALS = {
    Li: { name: 'lithium', flame: 'crimson red', rgb: [225, 30, 75], lines: [460.3, 610.4, 670.8] },
    Na: { name: 'sodium', flame: 'intense yellow', rgb: [255, 196, 30], lines: [589.0, 589.6] },
    K: { name: 'potassium', flame: 'lilac', rgb: [185, 130, 230], lines: [404.4, 766.5] },
    Ca: { name: 'calcium', flame: 'orange-red', rgb: [240, 95, 35], lines: [422.7, 558.8, 616.2, 643.9] },
    Sr: { name: 'strontium', flame: 'scarlet', rgb: [255, 45, 30], lines: [460.7, 606.0, 640.8, 687.8] },
    Ba: { name: 'barium', flame: 'pale apple green', rgb: [165, 215, 90], lines: [455.4, 493.4, 553.5, 614.2] },
    Cu: { name: 'copper', flame: 'blue-green', rgb: [40, 205, 165], lines: [510.6, 515.3, 521.8] },
  };
  // what the eye sees for a mixture: sodium swamps everything unless cobalt blue glass removes its yellow
  function flameColour(metals, glass) {
    let list = metals.slice();
    if (glass) list = list.filter(m => m !== 'Na');
    else if (list.includes('Na')) return METALS.Na.rgb;
    if (!list.length) return glass ? [40, 60, 150] : [90, 140, 255];
    const mix = [0, 1, 2].map(i => Math.round(list.reduce((s, m) => s + METALS[m].rgb[i], 0) / list.length));
    return glass && list.length === 1 && list[0] === 'K' ? [200, 70, 190] : mix;
  }
  const TESTS = [['Li'], ['Na'], ['K'], ['Ca'], ['Sr'], ['Ba'], ['Cu']];
  const UNKNOWNS = [['Sr'], ['Cu'], ['K'], ['Li'], ['Ba'], ['Ca'], ['Na', 'K'], ['Na']];
  const MIXTURES = [['Na'], ['Li', 'Na'], ['K', 'Ca'], ['Ba', 'Cu'], ['Sr', 'Li'], ['Na', 'K', 'Ca']];
  const linesFor = list => list.flatMap(m => METALS[m].lines).sort((a, b) => a - b);

  // hydrogen: E_n = -13.6 / n^2 eV; photon wavelength in nm = 1240 / eV
  const energy = n => -13.6 / (n * n);
  const gap = (hi, lo) => energy(hi) - energy(lo);
  const wavelength = (hi, lo) => 1240 / gap(hi, lo);
  const visible = nm => nm >= 380 && nm <= 750;

  // ---- electron configurations for Z = 1 to 36 ------------------------------------------------
  const NAMES = 'hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminium silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton'.split(' ');
  const SYMS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
  // sublevels in filling order: [name, number of orbitals]
  const SUBS = [['1s', 1], ['2s', 1], ['2p', 3], ['3s', 1], ['3p', 3], ['4s', 1], ['3d', 5], ['4p', 3]];
  // electrons in each sublevel. charge > 0 is a positive ion: it loses from the outermost level first (4s before 3d)
  function config(z, charge) {
    const n = SUBS.map(() => 0);
    let add = z + Math.max(0, -(charge || 0));
    SUBS.forEach(([, k], i) => { n[i] = Math.min(2 * k, add); add -= n[i]; });
    if (z === 24 || z === 29) { n[5] -= 1; n[6] += 1; }                  // chromium and copper
    const outer = [7, 5, 6, 4, 3, 2, 1, 0];                              // 4p 4s 3d 3p 3s 2p 2s 1s
    let lose = Math.max(0, charge || 0);
    for (const i of outer) { const take = Math.min(n[i], lose); n[i] -= take; lose -= take; }
    return n;
  }
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = v => String(v).split('').map(d => SUP[+d]).join('');
  const notation = counts => counts.map((c, i) => (c ? SUBS[i][0] + sup(c) : '')).filter(Boolean).join(' ');
  // boxes: one list per sublevel, each orbital holding 0, 1 or 2 electrons, filled by Hund's rule
  const spread = counts => SUBS.map(([, k], i) => Array.from({ length: k }, (_, j) => (counts[i] > j ? 1 : 0) + (counts[i] > j + k ? 1 : 0)));
  // check a student's boxes. Returns '' when right, or one piece of advice.
  function check(boxes, z, charge) {
    const want = config(z, charge), got = boxes.map(b => b.reduce((a, c) => a + c, 0)), total = a => a.reduce((x, y) => x + y, 0);
    if (total(got) !== total(want)) return `You have placed ${total(got)} electrons. This ${charge ? 'ion' : 'atom'} has ${total(want)}.`;
    for (let i = 0; i < boxes.length; i++) if (boxes[i].includes(2) && boxes[i].includes(0)) return `Look at ${SUBS[i][0]}: put one electron in each orbital before pairing any (Hund’s rule).`;
    if (got.every((c, i) => c === want[i])) return '';
    if (z === 24 || z === 29) return `${NAMES[z - 1][0].toUpperCase() + NAMES[z - 1].slice(1)} is an exception: a half-full or full 3d is extra stable, so one 4s electron moves into 3d.`;
    if (charge > 0 && z > 20) return 'Positive ions of the transition metals lose their 4s electrons first.';
    const low = want.findIndex((c, i) => got[i] < c);
    return `Fill the lowest energy first. There is still room in ${SUBS[low][0]}.`;
  }
  const block = z => (z === 2 ? 's' : SUBS[config(z).reduce((last, c, i) => (c ? i : last), 0)][0][1]);
  const period = z => (z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : 4);
  const group = z => { if (z === 1) return 1; if (z === 2) return 18; if (z <= 18) { const k = (z - 2) % 8 || 8; return k <= 2 ? k : k + 10; } return z - 18; };

  const api = { NAMES, SYMS, SUBS, config, notation, spread, check, block, period, group, METALS, flameColour, TESTS, UNKNOWNS, MIXTURES, linesFor, energy, gap, wavelength, visible };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FlameModel = api;
})(typeof window !== 'undefined' ? window : this);
