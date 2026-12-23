// Acids and Neutralisation Lab: pH, indicator colours, salts. No drawing here.
(function (root) {
  'use strict';
  const KW = 1e-14;
  // pH of a strong acid mixed with a strong base (volumes in mL, concentrations in mol/L).
  function mixPH(ca, va, cb, vb) {
    const x = (ca * va - cb * vb) / (va + vb); // extra H+ (positive) or extra OH- (negative)
    const h = x >= 0 ? (x + Math.sqrt(x * x + 4 * KW)) / 2 : KW / ((-x + Math.sqrt(x * x + 4 * KW)) / 2);
    return -Math.log10(h);
  }
  // Colour stops: [pH, [r, g, b]]
  const COLOURS = {
    universal: [[0, [200, 20, 30]], [2, [225, 45, 35]], [4, [245, 140, 30]], [5, [250, 190, 40]], [6, [225, 215, 50]], [7, [70, 175, 75]], [8, [30, 150, 130]], [9, [30, 115, 180]], [11, [45, 70, 170]], [13, [95, 45, 150]], [14, [85, 30, 130]]],
    cabbage: [[0, [215, 25, 60]], [2, [225, 50, 95]], [4, [200, 80, 160]], [6, [145, 85, 185]], [7, [105, 85, 190]], [8, [70, 100, 200]], [10, [35, 145, 160]], [12, [70, 165, 85]], [13, [165, 190, 50]], [14, [215, 200, 45]]],
    litmus: [[0, [220, 50, 60]], [5, [220, 50, 60]], [6.8, [155, 75, 150]], [7.2, [140, 80, 165]], [8.3, [60, 90, 195]], [14, [60, 90, 195]]],
  };
  function colour(kind, pH) {
    const s = COLOURS[kind], p = Math.max(0, Math.min(14, pH)); let i = 1;
    while (i < s.length - 1 && s[i][0] < p) i++;
    const [a, ca] = s[i - 1], [b, cb] = s[i], t = (p - a) / (b - a);
    return ca.map((v, k) => Math.round(v + (cb[k] - v) * t));
  }
  const kindOf = pH => (pH < 6.8 ? 'acid' : pH > 7.2 ? 'base' : 'neutral');
  // pH values match the pH scale on the Stage 5 page.
  const SUBSTANCES = [
    { key: 'lemon', name: 'Lemon juice', pH: 2, note: 'Citric acid makes it sour.' }, { key: 'water', name: 'Pure water', pH: 7, note: 'Pure water is exactly in the middle: neutral.' },
    { key: 'soap', name: 'Hand soap', pH: 10, note: 'Bases feel slippery. That is why soap is hard to hold.' }, { key: 'cola', name: 'Soft drink', pH: 3, note: 'The acid is hidden by sugar, but it can still wear away teeth.' },
    { key: 'bicarb', name: 'Bicarb soda in water', pH: 9, note: 'A weak base. It is safe to cook with.' }, { key: 'coffee', name: 'Black coffee', pH: 5, note: 'A weak acid. That is part of its sharp taste.' },
    { key: 'drain', name: 'Drain cleaner', pH: 14, note: 'A very strong base. It burns skin just as badly as a strong acid.' }, { key: 'sea', name: 'Sea water', pH: 8, note: 'Only just a base.' },
  ];
  const ZONES = [['z1', '0 to 3', 0, 3.5], ['z2', '4 to 6', 3.5, 6.5], ['z3', '7', 6.5, 7.5], ['z4', '8 to 11', 7.5, 11.5], ['z5', '12 to 14', 11.5, 14.1]];
  const zoneOf = pH => ZONES.find(z => pH >= z[2] && pH < z[3])[0];
  // Salts. n: ions of each kind in one unit of the salt (metal, acid part).
  const BASES = { NaOH: { name: 'sodium hydroxide', metal: 'sodium', ion: 'Na⁺', q: 1 }, KOH: { name: 'potassium hydroxide', metal: 'potassium', ion: 'K⁺', q: 1 }, 'Ca(OH)₂': { name: 'calcium hydroxide', metal: 'calcium', ion: 'Ca²⁺', q: 2 }, 'Mg(OH)₂': { name: 'magnesium hydroxide', metal: 'magnesium', ion: 'Mg²⁺', q: 2 } };
  const ACIDS = { HCl: { name: 'hydrochloric acid', salt: 'chloride', ion: 'Cl⁻', q: 1 }, 'H₂SO₄': { name: 'sulfuric acid', salt: 'sulfate', ion: 'SO₄²⁻', q: 2 }, 'HNO₃': { name: 'nitric acid', salt: 'nitrate', ion: 'NO₃⁻', q: 1 } };
  const SALTS = [
    { acid: 'HCl', base: 'NaOH', eq: 'HCl + NaOH → NaCl + H₂O' }, { acid: 'HNO₃', base: 'KOH', eq: 'HNO₃ + KOH → KNO₃ + H₂O' },
    { acid: 'H₂SO₄', base: 'NaOH', eq: 'H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O' }, { acid: 'HCl', base: 'Ca(OH)₂', eq: '2HCl + Ca(OH)₂ → CaCl₂ + 2H₂O' },
    { acid: 'H₂SO₄', base: 'Mg(OH)₂', eq: 'H₂SO₄ + Mg(OH)₂ → MgSO₄ + 2H₂O' },
  ];
  // How many of each unit react, so that every H+ finds an OH-.
  function units(s) { const a = ACIDS[s.acid].q, b = BASES[s.base].q, l = a === b ? a : a * b; return { acids: l / a, bases: l / b, water: l }; }
  root.AcidModel = { mixPH, colour, kindOf, SUBSTANCES, ZONES, zoneOf, BASES, ACIDS, SALTS, units, COLOURS };
  if (typeof module !== 'undefined') module.exports = root.AcidModel;
})(typeof window === 'undefined' ? {} : window);
