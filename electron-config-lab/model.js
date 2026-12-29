// Electron Configuration Lab: the chemistry. Elements Z = 1 to 36.
(function (root) {
  'use strict';
  const NAMES = 'hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminium silicon phosphorus sulfur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton'.split(' ');
  const SYMS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
  // sublevels in filling order: [name, number of orbitals]
  const SUBS = [['1s', 1], ['2s', 1], ['2p', 3], ['3s', 1], ['3p', 3], ['4s', 1], ['3d', 5], ['4p', 3]];
  const CAP = SUBS.map(([, k]) => 2 * k);
  // electrons in each sublevel. charge > 0 is a positive ion: it loses from the outermost level first (4s before 3d)
  function config(z, charge) {
    const n = SUBS.map(() => 0);
    let add = z + Math.max(0, -(charge || 0));
    SUBS.forEach((s, i) => { n[i] = Math.min(CAP[i], add); add -= n[i]; });
    if (z === 24 || z === 29) { n[5] -= 1; n[6] += 1; }                  // chromium and copper
    const outer = [7, 5, 6, 4, 3, 2, 1, 0];                              // 4p 4s 3d 3p 3s 2p 2s 1s
    let lose = Math.max(0, charge || 0);
    for (const i of outer) { const take = Math.min(n[i], lose); n[i] -= take; lose -= take; }
    return n;
  }
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = v => String(v).split('').map(d => SUP[+d]).join('');
  const notation = counts => counts.map((c, i) => (c ? SUBS[i][0] + sup(c) : '')).filter(Boolean).join(' ');
  const total = counts => counts.reduce((a, b) => a + b, 0);
  // the noble gas inside: '[Ne] 3s² 3p⁴'
  const CORES = [['Ar', 18, 5], ['Ne', 10, 3], ['He', 2, 1]];
  function shorthand(z, charge) {
    const c = config(z, charge), n = total(c), core = CORES.find(([, e, k]) => n > e && c.slice(0, k).every((v, i) => v === CAP[i]));
    return core ? `[${core[0]}] ${notation(c.map((v, i) => (i < core[2] ? 0 : v)))}` : notation(c);
  }
  // Read what a student types: '1s2 2s2 2p4' or '[He] 2s² 2p⁴'. Returns { counts } or { error }.
  function parse(text) {
    let t = String(text).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, d => SUP.indexOf(d)).replace(/\^/g, '').trim();
    const counts = SUBS.map(() => 0);
    const core = /^\[\s*(He|Ne|Ar)\s*\]/i.exec(t);
    if (core) {
      const hit = CORES.find(c => c[0].toLowerCase() === core[1].toLowerCase());
      for (let i = 0; i < hit[2]; i++) counts[i] = CAP[i];
      t = t.slice(core[0].length);
    }
    const re = /([1-9])\s*([spdf])\s*(10|\d)/gi;
    let m;
    while ((m = re.exec(t))) {
      const name = m[1] + m[2].toLowerCase(), i = SUBS.findIndex(s => s[0] === name), v = +m[3];
      if (i < 0) return { error: `There is no ${name} sublevel among the first 36 elements.`, counts };
      if (counts[i]) return { error: `${name} appears twice.`, counts };
      if (v > CAP[i]) return { error: `${name} can only hold ${CAP[i]} electrons.`, counts };
      counts[i] = v;
    }
    const left = t.replace(re, '').replace(/[\s,.]/g, '');
    if (left) return { error: `I couldn’t read “${left}”. Write each part as a level, a letter and a number, such as 2p4.`, counts };
    return { counts };
  }
  // boxes: one list per sublevel, each orbital holding 0, 1 or 2 electrons, filled by Hund's rule
  const spread = counts => SUBS.map(([, k], i) => Array.from({ length: k }, (_, j) => (counts[i] > j ? 1 : 0) + (counts[i] > j + k ? 1 : 0)));
  // advice about how many electrons are in each sublevel. '' when right.
  function judge(got, z, charge) {
    const want = config(z, charge);
    if (total(got) !== total(want)) return `You have placed ${total(got)} electrons. This ${charge ? 'ion' : 'atom'} has ${total(want)}.`;
    if (got.every((c, i) => c === want[i])) return '';
    if ((z === 24 || z === 29) && !charge) return `${NAMES[z - 1][0].toUpperCase() + NAMES[z - 1].slice(1)} is an exception: a half-full or full 3d is extra stable, so one 4s electron moves into 3d.`;
    if (charge > 0 && z > 20) return 'Positive ions of the transition metals lose their 4s electrons first.';
    const low = want.findIndex((c, i) => got[i] < c);
    return `Fill the lowest energy first. There is still room in ${SUBS[low][0]}.`;
  }
  // check a student's boxes
  function check(boxes, z, charge) {
    const got = boxes.map(b => total(b));
    if (total(got) === total(config(z, charge))) for (let i = 0; i < boxes.length; i++) if (boxes[i].includes(2) && boxes[i].includes(0)) return `Look at ${SUBS[i][0]}: put one electron in each orbital before pairing any (Hund’s rule).`;
    return judge(got, z, charge);
  }
  const block = z => (z === 2 ? 's' : SUBS[config(z).reduce((last, c, i) => (c ? i : last), 0)][0][1]);
  const period = z => (z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : 4);
  const group = z => { if (z === 1) return 1; if (z === 2) return 18; if (z <= 18) { const k = (z - 2) % 8 || 8; return k <= 2 ? k : k + 10; } return z - 18; };
  const visible = nm => nm >= 380 && nm <= 750;

  // successive ionisation energies, kJ per mole
  const SUCCESSIVE = {
    Na: [495.8, 4562, 6910.3, 9543, 13354, 16613, 20117, 25496, 28932, 141362, 159076],
    Mg: [737.7, 1450.7, 7732.7, 10542.5, 13630, 18020, 21711, 25661, 31653, 35458, 169988, 189368],
    Al: [577.5, 1816.7, 2744.8, 11577, 14842, 18379, 23326, 27465, 31853, 38473, 42647, 201266, 222316],
    X: [786.5, 1577.1, 3231.6, 4355.5, 16091, 19805, 23780, 29287, 33878, 38726, 45962, 50502, 235196, 257923],
  };
  // first ionisation energies for Z = 3 to 18
  const FIRST = { 3: 520, 4: 900, 5: 801, 6: 1086, 7: 1402, 8: 1314, 9: 1681, 10: 2081, 11: 496, 12: 738, 13: 578, 14: 786, 15: 1012, 16: 1000, 17: 1251, 18: 1521 };

  // Points for a picture of an orbital, filling the usual textbook shape. Always the same for the same name.
  const SHAPES = {
    s: () => 1, px: x => x, py: (x, y) => y, pz: (x, y, z) => z,
    dxy: (x, y) => 2 * x * y, dxz: (x, y, z) => 2 * x * z, dyz: (x, y, z) => 2 * y * z, dx2y2: (x, y) => x * x - y * y, dz2: (x, y, z) => (3 * z * z - 1) / 2,
  };
  function cloud(shape, count, seed) {
    let s = seed || 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, f = SHAPES[shape], out = [];
    while (out.length < count) {
      const u = 2 * rnd() - 1, a = 2 * Math.PI * rnd(), q = Math.sqrt(1 - u * u), d = [q * Math.cos(a), q * Math.sin(a), u], w = Math.abs(f(...d));
      if (rnd() > w) continue;
      const r = w ** 1.7 * (0.5 + 0.5 * Math.sqrt(rnd()));     // the lobe reaches further where the chance is higher, with a pinched waist
      out.push(d.map(v => v * r));
    }
    return out;
  }

  const api = { NAMES, SYMS, SUBS, CAP, config, notation, shorthand, parse, spread, judge, check, block, period, group, visible, SUCCESSIVE, FIRST, SHAPES, cloud };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ConfigModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
