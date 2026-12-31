// Tsunami and Cyclone Lab: the numbers only.
//   Wave speed in water much shallower than the wavelength: v = square root of (g d).
//   Shoaling (Green's law): height grows as (starting depth / depth)^(1/4), until the wave nears the shore.
//   Cyclone categories: Bureau of Meteorology, by average wind speed. Forecast error: Met Office average track errors for 2024-25.
//   How strong a cyclone gets for a given sea temperature, latitude and wind shear is made up to show the pattern.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.HazardModel = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const g = 9.81, D = Math.PI / 180, R = 6371, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const speed = d => Math.sqrt(g * d), kmh = d => speed(d) * 3.6; // d in metres
  const green = (h0, d0, d) => h0 * Math.pow(d0 / d, 0.25);
  function dist(a, b) { const [l1, p1, l2, p2] = [a[0], a[1], b[0], b[1]].map(x => x * D); return 2 * R * Math.asin(Math.sqrt(Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin((l2 - l1) / 2) ** 2)); }
  // The point a given distance (km) and direction (degrees clockwise from north) from a place.
  function away(a, km, dir) { const d = km / R, p = a[1] * D, l = a[0] * D, t = dir * D, q = Math.asin(Math.sin(p) * Math.cos(d) + Math.cos(p) * Math.sin(d) * Math.cos(t)); return [(l + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(p), Math.cos(d) - Math.sin(p) * Math.sin(q))) / D, q / D]; }

  // Three real source areas. depth: a typical depth along the way, in metres. buoy: a deep-ocean sensor near the source.
  const QUAKES = {
    nz: { n: 'Puysegur Trench, south of New Zealand', from: [165.5, -47], to: [151.3, -33.9], town: 'Sydney', depth: 4600, buoy: [161, -44], view: [128, 196, -53, -26] },
    java: { n: 'Java Trench, Indonesia', from: [107.4, -9.5], to: [113.2, -26], town: 'Steep Point', depth: 4900, buoy: [109.5, -14], view: [82, 141, -32, -4] },
    chile: { n: 'Southern Chile', from: [286.5, -39.5], to: [151.3, -33.9], town: 'Sydney', depth: 4600, buoy: [272, -39.5], view: [128, 300, -70, -3] },
  };
  function crossing(k) { const q = QUAKES[k], km = dist(q.from, q.to), v = kmh(q.depth); return { km, v, hours: km / v, buoy: dist(q.from, q.buoy) / v }; }

  // Cyclones
  const CATS = [[63, 1], [89, 2], [118, 3], [160, 4], [200, 5]], cat = w => CATS.reduce((a, [v, c]) => (w >= v ? c : a), 0);
  // The strongest average wind (km/h) for a sea temperature, latitude (degrees south) and wind shear (0 low, 1 high), and what is missing.
  function limit(sst, lat, shear) {
    if (sst < 26.5) return { w: 0, why: 'cold' }; if (lat < 5) return { w: 0, why: 'spin' }; if (shear) return { w: 55, why: 'shear' };
    return { w: Math.min(260, 70 + 46 * (sst - 26.5)), why: '' };
  }
  // Hour by hour for 6 days. land: the hour when it crosses the coast (0 for never).
  function grow(sst, lat, shear, land) { const L = limit(sst, lat, shear).w, out = []; let w = 30; for (let h = 0; h <= 144; h++) { out.push([h, w]); const t = land && h >= land ? 20 : L || 12, k = land && h >= land ? 0.055 : 0.035; w += (t - w) * k * (land && h >= land ? 1 : clamp(w / 90 + 0.35, 0.35, 1.2)); } return out; }

  // Warnings. gales: distance from the centre to the edge of the gales (km). A made-up storm heading for Queensland.
  const TOWNS = [['Cooktown', 145.25, -15.47], ['Cairns', 145.77, -16.92], ['Townsville', 146.82, -19.26], ['Mackay', 149.19, -21.14], ['Rockhampton', 150.51, -23.38]];
  const ERR = [[0, 0], [12, 45], [24, 75], [48, 112], [72, 152]]; // hours ahead, average error in km
  const error = h => { for (let i = 1; i < ERR.length; i++) if (h <= ERR[i][0]) { const [a, b] = [ERR[i - 1], ERR[i]]; return a[1] + (b[1] - a[1]) * (h - a[0]) / (b[0] - a[0]); } return 152; };
  const GALES = 150;
  // Each bulletin: where it is now, and where the forecast centre goes at 12, 24, 48 and 72 hours.
  const BULLETINS = [
    { t: 'Sunday 4 pm', at: [156.6, -13.3], to: [[12, 155.7, -13.6], [24, 154.6, -14.0], [48, 151.4, -15.2], [72, 147.9, -16.3]], w: 80 },
    { t: 'Monday 4 pm', at: [153.6, -14.0], to: [[12, 151.9, -14.5], [24, 150.2, -15.1], [48, 146.8, -16.4], [72, 143.6, -17.4]], w: 130 },
    { t: 'Tuesday 4 pm', at: [150.4, -16.6], to: [[12, 148.9, -17.3], [24, 147.2, -18.1], [48, 144.0, -19.2], [72, 141.2, -19.8]], w: 175 },
    { t: 'Wednesday 4 am', at: [149.0, -17.6], to: [[12, 147.4, -18.4], [24, 145.4, -19.1], [48, 142.2, -19.9], [72, 139.6, -20.3]], w: 185 },
  ], LANDFALL = { t: 'Wednesday 11 pm', at: [146.4, -18.8] };
  const along = (b, h) => { const p = [[0, ...b.at], ...b.to]; for (let i = 1; i < p.length; i++) if (h <= p[i][0]) { const f = (h - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return [p[i - 1][1] + (p[i][1] - p[i - 1][1]) * f, p[i - 1][2] + (p[i][2] - p[i - 1][2]) * f]; } return p[p.length - 1].slice(1); };
  // The first hour when gales could reach a town, allowing for the forecast error. 99 if not within 72 hours.
  function galesBy(b, town) { const p = TOWNS.find(t => t[0] === town).slice(1); for (let h = 0; h <= 72; h++) if (dist(along(b, h), p) <= GALES + error(h)) return h; return 99; }
  const level = (b, town) => { const h = galesBy(b, town); return h <= 24 ? 'warning' : h <= 48 ? 'watch' : 'none'; };
  return { speed, kmh, green, dist, away, QUAKES, crossing, cat, CATS, limit, grow, TOWNS, ERR, error, GALES, BULLETINS, LANDFALL, along, galesBy, level };
});
