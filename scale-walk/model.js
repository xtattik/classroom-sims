// Solar System Scale Walk model: sizes, distances, light times, the page puzzle and walk plans. No drawing here.
// Sizes and distances: NASA Planetary Fact Sheet and Sun Fact Sheet (nssdc.gsfc.nasa.gov). Diameters are at the equator, distances are averages.
// Voyager 1 reached one light-day from Earth on 18 November 2026 (earthsky.org). Proxima Centauri is 4.24 light-years away.
(function (root) {
  'use strict';
  const SUN = 1391400; // km wide
  // d: width in km. r: average distance from the Sun in millions of km.
  const PLANETS = [
    { k: 'mercury', name: 'Mercury', d: 4879, r: 57.9 },
    { k: 'venus', name: 'Venus', d: 12104, r: 108.2 },
    { k: 'earth', name: 'Earth', d: 12756, r: 149.6 },
    { k: 'mars', name: 'Mars', d: 6792, r: 228 },
    { k: 'jupiter', name: 'Jupiter', d: 142984, r: 778.5 },
    { k: 'saturn', name: 'Saturn', d: 120536, r: 1432 },
    { k: 'uranus', name: 'Uranus', d: 51118, r: 2867 },
    { k: 'neptune', name: 'Neptune', d: 49528, r: 4515 },
  ];
  const by = {}; PLANETS.forEach((p, i) => { by[p.k] = p; p.i = i; });
  const MOON = { d: 3475, r: 0.3844 }, PLUTO = { d: 2376, r: 5906.4 }, VOYAGER = { r: 25900, kmPerSec: 17 };
  const LIGHT = 299792.458, LIGHT_YEAR = 9.4607e12, PROXIMA_LY = 4.24, MILKY_WAY_LY = 100000, BELT = [329, 479]; // the belt runs from about 2.2 to 3.2 times Earth's distance

  // ---- the basketball walk -------------------------------------------------------------------------------------------------
  const BALL = 24, STEP = 0.75, KM_PER_M = SUN / (BALL / 100); // the Sun is a 24 cm basketball
  const metres = r => r * 1e6 / KM_PER_M, mm = d => d / KM_PER_M * 1000, steps = m => Math.round(m / STEP);
  const at = k => metres(by[k].r), lightMin = r => r * 1e6 / LIGHT / 60;
  const WALK = 5 / 3.6, BIKE = 18 / 3.6, LIGHT_M = LIGHT / KM_PER_M; // metres per second in the model
  const lightText = r => { const m = Math.round(lightMin(r)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60 ? `${m % 60} min` : ''}`.trim(); };
  const moonGap = MOON.r * 1e6 / by.earth.d; // in Earth widths

  // ---- everyday things to use as beads ---------------------------------------------------------------------------------------
  const THINGS = [[0.06, 'a speck of dust'], [0.5, 'a grain of sand'], [1.5, 'a poppy seed'], [2.5, 'the head of a pin'], [4, 'a sesame seed'], [6.5, 'a peppercorn'], [9.5, 'a pea'], [13, 'a chickpea'], [19, 'a marble'], [30, 'a large grape'],
    [41.5, 'a ping-pong ball'], [55, 'a golf ball'], [80, 'a tennis ball'], [130, 'a large orange'], [190, 'a small melon'], [230, 'a soccer ball'], [270, 'a basketball'], [600, 'a beach ball']];
  const like = w => (THINGS.find(t => w <= t[0]) || [0, 'bigger than a beach ball'])[1];

  // ---- plan a real walk: choose a ball for the Sun, or choose the last planet and the space you have --------------------------
  const fromBall = cm => SUN / (cm / 100), fromSpace = (last, len) => by[last].r * 1e6 / len;
  function plan(kmPerM, last) {
    return { kmPerM, sun: SUN / kmPerM * 1000, rows: PLANETS.slice(0, by[last].i + 1).map(p => ({ k: p.k, name: p.name, mm: p.d / kmPerM * 1000, m: p.r * 1e6 / kmPerM })) };
  }

  // ---- fit it on a page. Scales are log10 of the number of km that 1 cm stands for ---------------------------------------------
  const PAGE = 29.7, ROOM = 28.7, SEE = 0.5; // cm wide, cm from the Sun to the last place a planet fits, smallest dot in mm
  function page(size, dist, smallSun) {
    const ks = 10 ** size, kd = 10 ** dist, sun = smallSun ? 0.56 : SUN / ks;
    const rows = PLANETS.map(p => { const x = p.r * 1e6 / kd, w = p.d / ks * 10; return { k: p.k, name: p.name, x, mm: w, on: x <= ROOM, seen: w >= SEE, hidden: x < sun / 2 }; });
    const count = f => rows.filter(f).length;
    return { rows, sun, on: count(p => p.on), seen: count(p => p.seen), hidden: count(p => p.on && p.hidden), toScale: Math.abs(size - dist) < 0.005 && !smallSun, clear: rows.every(p => p.on && p.seen && !p.hidden) };
  }

  const round = (v, n) => Math.round(v * 10 ** (n || 0)) / 10 ** (n || 0);
  const api = { SUN, PLANETS, by, MOON, PLUTO, VOYAGER, LIGHT, LIGHT_YEAR, PROXIMA_LY, MILKY_WAY_LY, BELT, BALL, STEP, KM_PER_M, metres, mm, steps, at, lightMin, lightText, WALK, BIKE, LIGHT_M, moonGap, like, fromBall, fromSpace, plan, PAGE, ROOM, SEE, page, round };
  if (typeof module !== 'undefined') module.exports = api; else root.ScaleModel = api;
})(typeof window === 'undefined' ? globalThis : window);
