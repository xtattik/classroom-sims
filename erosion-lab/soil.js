// Erosion Table, Stage 6 part: the numbers for testing a soil and saving a paddock.
//   Texture: six simplified groups. Real charts (such as the Australian texture triangle) have more. Ribbon lengths follow the usual NSW field guide ranges.
//   Soil loss: fitted to plots near Ipswich, Queensland (87% cover lost 0.03 t/ha, 69% 0.3, 6% 22) and to 20 to 60 t/ha a year from bare cropland on the Darling Downs.
//   Contour banks trap about 80% of the soil that starts to move. The crop figures are made up to show the pattern.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.SoilModel = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const TYPES = {
    sand: { n: 'sand', ribbon: 0, drain: 95, hold: 12, feel: 'It feels gritty and falls apart. It won’t make a ribbon.', use: 'Water and nutrients run straight through. Good for a sandpit, hard for a farmer.' },
    sandyloam: { n: 'sandy loam', ribbon: 20, drain: 75, hold: 35, feel: 'It holds together, but you can feel the grit.', use: 'It drains well and is easy to dig. Vineyards often like it, but it needs fertiliser.' },
    loam: { n: 'loam', ribbon: 25, drain: 50, hold: 62, feel: 'It feels smooth and spongy.', use: 'It holds water and still lets air in. Most vegetables love it.' },
    siltyloam: { n: 'silty loam', ribbon: 25, drain: 40, hold: 70, feel: 'It feels silky, like flour.', use: 'It is fertile, but the grains are easy for water and wind to carry off.' },
    clayloam: { n: 'clay loam', ribbon: 45, drain: 28, hold: 75, feel: 'It feels smooth and a bit sticky.', use: 'It holds nutrients well. It is hard to dig when it is dry.' },
    clay: { n: 'clay', ribbon: 80, drain: 10, hold: 90, feel: 'It feels like plasticine and makes a long ribbon.', use: 'It holds a lot of water and nutrients. It cracks when it is dry and turns to sticky mud when it is wet.' },
  };
  const texture = (sand, silt, clay) => (clay >= 40 ? 'clay' : clay >= 25 ? 'clayloam' : silt >= 50 ? 'siltyloam' : sand >= 85 ? 'sand' : sand >= 60 ? 'sandyloam' : 'loam');
  const SOILS = [
    { n: 'River flat', where: 'beside a creek', mm: 80, p: [70, 20, 10] }, { n: 'Beach dune', where: 'behind a beach', mm: 100, p: [94, 3, 3] },
    { n: 'Old vegie garden', where: 'compost dug in for years', mm: 60, p: [45, 35, 20] }, { n: 'Black soil plain', where: 'near Gunnedah', mm: 40, p: [20, 25, 55] },
  ];
  const loss = (cover, banks) => 40 * Math.exp(-0.068 * (cover - 6)) * (banks ? 0.2 : 1); // tonnes per hectare each year
  const PLANS = [
    { k: 'bare', n: 'Plough, and leave it bare', cover: 5 }, { k: 'graze', n: 'Too many sheep', cover: 25 }, { k: 'stubble', n: 'Leave the old stalks on top', cover: 45 },
    { k: 'notill', n: 'Stalks left, and seeds drilled in with no ploughing', cover: 70 }, { k: 'pasture', n: 'Thick grass, with sheep moved often', cover: 90 },
  ];
  const START = 200, PER = 13, MAKE = 0.03; // mm of topsoil, tonnes per hectare in 1 mm, mm of new soil made each year
  // Topsoil left each year for 50 years. A drought in years 20 to 24 halves the cover.
  function paddock(plan, banks, drought) { const P = PLANS.find(p => p.k === plan), out = [{ y: 0, mm: START, lost: 0 }]; let mm = START, lost = 0; for (let y = 1; y <= 50; y++) { const c = P.cover * (drought && y >= 20 && y < 25 ? 0.5 : 1), t = Math.min(loss(c, banks), mm * PER); lost += t; mm = Math.min(START, mm - t / PER + MAKE); out.push({ y, mm, lost }); } return out; }
  const crop = mm => Math.round(100 * Math.min(1, mm / 180));
  return { TYPES, texture, SOILS, loss, PLANS, paddock, crop, START, PER };
});
