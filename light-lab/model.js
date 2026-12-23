// Colourimetry and AAS model. Absorbances follow Beer-Lambert, with the flattening real instruments show.
(function (root) {
  'use strict';
  // peak: wavelength of maximum absorption (nm); k: absorbance per mg/L in a 1 cm cell
  const DYES = {
    tartrazine: { name: 'Tartrazine (yellow food dye)', peak: 427, width: 55, k: 0.053 },
    brilliant: { name: 'Brilliant blue (blue food dye)', peak: 630, width: 45, k: 0.13 },
    permanganate: { name: 'Potassium permanganate', peak: 525, width: 48, k: 0.018 },
    ironthio: { name: 'Iron(III) thiocyanate', peak: 450, width: 70, k: 0.085 },
  };
  // curve flattens above about 1.2 (stray light)
  const bend = A => (A <= 1.2 ? A : 1.2 + 0.5 * (1 - Math.exp(-(A - 1.2) / 0.5)));
  const absorbance = (dye, c, nm) => { const d = DYES[dye]; return bend(d.k * c * Math.exp(-(((nm - d.peak) / d.width) ** 2))); };
  const transmittance = A => Math.pow(10, -A);
  // approximate colour of light of a given wavelength
  function lightColour(nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; } else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; } else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; } else r = 1;
    return [r, g, b].map(v => Math.round(40 + 215 * Math.max(0, Math.min(1, v))));
  }
  const solutionColour = { tartrazine: [240, 196, 20], brilliant: [30, 120, 230], permanganate: [150, 30, 150], ironthio: [190, 50, 20] };

  const STOCK = 100, FLASK = 50;                       // mg/L and mL
  const TARGETS = [4, 8, 12, 16, 20];                  // mg/L
  const stockVolume = c => c * FLASK / STOCK;          // c1 v1 = c2 v2
  const SAMPLES = [
    { key: 'drink', name: 'Orange sports drink', dye: 'tartrazine', conc: [6, 17] },
    { key: 'icing', name: 'Blue icing dye, as bought', dye: 'brilliant', conc: [45, 90] },
    { key: 'mouthwash', name: 'Blue mouthwash', dye: 'brilliant', conc: [3, 7] },
  ];
  // calibration points for brilliant blue are prepared at a quarter of the strength (it absorbs strongly)
  const standardsFor = dye => TARGETS.map(c => (dye === 'brilliant' ? c / 2 : c));

  function slopeThroughOrigin(points) {
    const sxy = points.reduce((s, p) => s + p[0] * p[1], 0), sxx = points.reduce((s, p) => s + p[0] * p[0], 0);
    return sxx ? sxy / sxx : 0;
  }
  const noisy = (v, rand) => +(v * (1 + ((rand || Math.random)() - 0.5) * 0.02)).toFixed(3);
  const newUnknown = (s, rand) => +(s.conc[0] + (rand || Math.random)() * (s.conc[1] - s.conc[0])).toFixed(1);

  // ---- atomic absorption -----------------------------------------------------------------
  const ELEMENTS = {
    Pb: { name: 'lead', line: 217.0, unit: 'µg/L', standards: [5, 10, 15, 20], k: 0.011, guideline: 5, sample: 'Tap water from a house with old pipes', range: [2, 17], colour: '#9fb4ff' },
    Cu: { name: 'copper', line: 324.8, unit: 'mg/L', standards: [1, 2, 3, 4], k: 0.16, guideline: 2, sample: 'First-draw water from new copper pipes', range: [0.6, 3.6], colour: '#7fe0b8' },
    Zn: { name: 'zinc', line: 213.9, unit: 'mg/L', standards: [0.5, 1, 1.5, 2], k: 0.34, guideline: 3, sample: 'Rainwater tank under a galvanised roof', range: [0.4, 1.8], colour: '#d3b8ff' },
  };
  const aas = (element, lamp, c) => (element === lamp ? ELEMENTS[element].k * c : 0.002);

  const api = { DYES, absorbance, transmittance, lightColour, solutionColour, STOCK, FLASK, TARGETS, stockVolume, SAMPLES, standardsFor, slopeThroughOrigin, noisy, newUnknown, ELEMENTS, aas };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LightModel = api;
})(typeof window !== 'undefined' ? window : this);
