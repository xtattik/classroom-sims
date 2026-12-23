// Spectrum Detective model: element line patterns, mystery stars, redshift and the expanding Universe.
(function (root) {
  'use strict';
  const C = 300000; // speed of light, km/s
  const H0 = 21.5;  // km/s for every million light years (about 70 km/s per megaparsec)
  const LO = 380, HI = 750;
  // Visible lines in nanometres (the strongest ones only).
  const ELEMENTS = {
    H: { name: 'Hydrogen', lines: [410.2, 434.0, 486.1, 656.3] },
    He: { name: 'Helium', lines: [447.1, 501.6, 587.6, 667.8, 706.5] },
    Na: { name: 'Sodium', lines: [589.0, 589.6] },
    Ca: { name: 'Calcium', lines: [393.4, 396.8, 422.7] },
    Mg: { name: 'Magnesium', lines: [516.7, 517.3, 518.4] },
    Fe: { name: 'Iron', lines: [438.4, 495.8, 527.0, 532.8] },
    Li: { name: 'Lithium', lines: [460.3, 610.4, 670.8] },
  };
  const KEYS = Object.keys(ELEMENTS);
  const STARS = [
    { name: 'Star 1', has: ['H'], note: 'One element only. Check every line.' },
    { name: 'Star 2', has: ['H', 'Ca'], note: 'Two elements this time.' },
    { name: 'Star 3', has: ['H', 'He', 'Mg'], note: 'More lines. Take one pattern at a time.' },
    { name: 'Star 4', has: ['He', 'Fe', 'Li'], note: 'Careful: one star line can sit very close to another element’s line.' },
    { name: 'Star 5', has: ['Na', 'Ca', 'Mg', 'Fe'], note: 'A star a bit like our Sun. Is every element you expect really there?' },
  ];
  const starLines = has => has.flatMap(k => ELEMENTS[k].lines);
  // Compare the student's choice with the star.
  function check(has, picks) {
    const missed = has.filter(k => !picks.includes(k)), extra = picks.filter(k => !has.includes(k));
    return { ok: !missed.length && !extra.length, missed, extra };
  }
  // A line of an element that the star does not show, used to explain a wrong pick.
  function absentLine(has, key) {
    const seen = starLines(has);
    return ELEMENTS[key].lines.find(w => !seen.some(v => Math.abs(v - w) < 1.5));
  }

  // z > 0 moves away (redshift), z < 0 comes closer (blueshift).
  const OBJECTS = [
    { id: 'star', name: 'Practice star', z: -0.02, dist: null, note: 'A made-up fast star. Real stars shift far less, too little to see by eye.' },
    { id: 'a', name: 'Galaxy A', z: 0.012, dist: 160 },
    { id: 'b', name: 'Galaxy B', z: 0.022, dist: 310 },
    { id: 'c', name: 'Galaxy C', z: 0.036, dist: 500 },
    { id: 'd', name: 'Galaxy D', z: 0.049, dist: 700 },
    { id: 'e', name: 'Galaxy E', z: 0.066, dist: 900 },
  ];
  const shifted = (w, z) => w * (1 + z);
  const speed = z => Math.round(z * C / 100) * 100;
  const aligned = (guess, z) => Math.abs(guess - z) <= 0.0016;

  // Visible colour of a wavelength, as [r, g, b].
  function rgb(w) {
    let r = 0, g = 0, b = 0;
    if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = (510 - w) / 20; }
    else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = (645 - w) / 65; } else r = 1;
    const f = w < 420 ? 0.4 + 0.6 * Math.max(0, w - 380) / 40 : w > 700 ? 0.4 + 0.6 * Math.max(0, 750 - w) / 50 : 1;
    return [r, g, b].map(v => Math.round(255 * Math.pow(Math.max(0, v) * f, 0.85)));
  }

  const api = { C, H0, LO, HI, ELEMENTS, KEYS, STARS, starLines, check, absentLine, OBJECTS, shifted, speed, aligned, rgb };
  if (typeof module !== 'undefined') module.exports = api; else root.SpectrumModel = api;
})(typeof window !== 'undefined' ? window : this);
