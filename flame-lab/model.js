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

  const api = { METALS, flameColour, TESTS, UNKNOWNS, MIXTURES, linesFor, energy, gap, wavelength, visible };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FlameModel = api;
})(typeof window !== 'undefined' ? window : this);
