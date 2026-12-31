// Seafloor Spreading Lab: the numbers. Ages are in millions of years (Ma).
// Reversal ages: geomagnetic polarity time scale, 2020 estimates (two very short normal times, near 1.2 and 2.1 Ma, are left out).
// Hawaiian ages and distances: NOAA Ocean Exploration. Hillsborough, Byrock and Cosgrove: ages from Frontiers in Earth Science 2020
// (doi 10.3389/feart.2020.544496), distances worked out from map positions to that paper's estimate of where the hotspot is now.
(function (root) {
  'use strict';
  const NORMAL = [[0, 0.773], [1.008, 1.076], [1.775, 1.934], [2.610, 3.032], [3.116, 3.207], [3.330, 3.596], [4.187, 4.300], [4.493, 4.631], [4.799, 4.896], [4.997, 5.235]];
  const normal = t => NORMAL.some(([a, b]) => t >= a && t < b);
  // Full rate in cm a year. Each side moves at half of it. 1 cm a year is 10 km in a million years.
  const width = (rate, t) => rate * 10 * t;               // km, both sides together
  const ageAt = (d, rate) => Math.abs(d) / (rate * 5);    // d km from the ridge
  const depth = t => 2.5 + 0.35 * Math.sqrt(Math.min(t, 80)) + (t > 80 ? 0.4 * (1 - Math.exp(-(t - 80) / 60)) : 0); // km
  const mud = t => 5 * t;                                 // metres of sediment, 5 m each million years
  // The stripes across a ridge out to half km each side: [[from, to]] of normal rock on one side.
  const stripes = (rate, max) => NORMAL.map(([a, b]) => [a * rate * 5, Math.min(max, b * rate * 5)]).filter(([a, b]) => a < b);
  const RIDGES = [
    { n: 'Ridge A', real: 'Mid-Atlantic Ridge', rate: 2.5, half: 65, say: 'Slow. It has a deep rift valley down the middle, the one Marie Tharp found.' },
    { n: 'Ridge B', real: 'Southeast Indian Ridge', rate: 7, half: 180, say: 'This ridge is pushing Australia and Antarctica apart.' },
    { n: 'Ridge C', real: 'East Pacific Rise', rate: 14, half: 350, say: 'One of the fastest on Earth. It is wide and smooth, with no deep valley.' },
  ];
  const CHAIN = {
    hawaii: { n: 'Hawaiian islands', far: 28, km: 2500, list: [['Hawai‘i', 0, 0], ['Maui', 1.32, 221], ['O‘ahu', 3.7, 374], ['Kaua‘i', 5.1, 519], ['Nihoa', 7.2, 780], ['Necker', 10.3, 1058], ['Laysan', 19.9, 1818], ['Midway', 27.7, 2432]] },
    aus: { n: 'Eastern Australia', far: 34, km: 2300, list: [['Cosgrove, Vic', 10, 475], ['Byrock, NSW', 18, 1090], ['Cape Hillsborough, Qld', 33.5, 2190]] },
  };
  // How far the plate has carried a point that sat over the hotspot t million years ago.
  function carried(k, t) { const L = [[0, 0]].concat(CHAIN[k].list.map(q => [q[1], q[2]])).filter((q, i, a) => !i || q[0] !== a[i - 1][0]); for (let i = 1; i < L.length; i++) if (t <= L[i][0]) { const [a, x] = L[i - 1], [b, y] = L[i]; return x + (y - x) * (t - a) / (b - a); } const [a, x] = L[L.length - 2], [b, y] = L[L.length - 1]; return y + (y - x) / (b - a) * (t - b); }
  const speed = (km, my) => km / my / 10;                 // cm a year
  // A made-up tug of war: slab 0 to 3, ridge 0 to 2, mantle flow -2 to 2. Returns cm a year.
  function tug(o) { const pull = 2.4 * o.slab, push = 0.8 * o.ridge, drag = 0.7 * o.flow; return { pull, push, drag, v: pull + push + drag }; }
  // Floating blocks: thickness and density give the height above the mantle line and the root below it.
  const float = (thick, rho, mantle) => { const root = thick * rho / (mantle || 3.3); return { root, top: thick - root }; };
  const api = { NORMAL, normal, width, ageAt, depth, mud, stripes, RIDGES, CHAIN, carried, speed, tug, float };
  if (typeof module !== 'undefined') module.exports = api; else root.SpreadModel = api;
})(typeof window === 'undefined' ? globalThis : window);
