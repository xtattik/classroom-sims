// Ice Core Lab: reading the measurements in data.js, the deuterium thermometer and the sunlight sums. No drawing here.
(function (root) {
  'use strict';
  const D = typeof module !== 'undefined' ? require('./data.js') : root.IceData, N = 800, TAU = Math.PI * 2, rad = d => d * Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Ages are in thousands of years ago (ka).
  const mix = (list, k, c) => { k = clamp(k, 0, list.length - 1); const i = Math.min(list.length - 2, Math.floor(k)), u = k - i, a = list[i], b = list[i + 1]; return c === undefined ? a + (b - a) * u : a[c] + (b[c] - a[c]) * u; };
  const depth = ka => mix(D.ICE, ka, 0), deut = ka => mix(D.ICE, ka, 1), temp = ka => mix(D.ICE, ka, 2), co2 = ka => mix(D.ICE, ka, 3);
  const ecc = ka => mix(D.ORBIT, ka, 0), tilt = ka => mix(D.ORBIT, ka, 2), sun = ka => mix(D.ORBIT, ka, 3);
  const omega = ka => { ka = clamp(ka, 0, N); const i = Math.min(N - 1, Math.floor(ka)), a = D.ORBIT[i][1]; let b = D.ORBIT[i + 1][1]; if (b > a + 180) b -= 360; return (a + (b - a) * (ka - i) + 360) % 360; };
  const sea = ka => mix(D.SEA, ka / 4);
  function ageAt(m) { let a = 0, b = N; if (m <= D.ICE[0][0]) return 0; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (depth(c) < m) a = c; else b = c; } return a; }
  const DEEPEST = D.ICE[N][0];
  // How many years are squashed into each metre of ice at this depth.
  function perMetre(m) { const a = clamp(ageAt(m), 1, N - 1); return 2000 / (depth(a + 1) - depth(a - 1)); }
  // The thermometer: a straight line through the Dome C measurements.
  const NOW = -396, PER = 6.05, fromD = d => (d - NOW) / PER, toD = t => NOW + PER * t;

  // Average sunlight on 21 June at a latitude, in W/m2 at the top of the atmosphere. omega is the direction of the closest point, 101 degrees now.
  const S0 = 1361;
  function june(e, tiltDeg, om, lat) { const p = rad(lat === undefined ? 65 : lat), d = rad(tiltDeg), r = (1 - e * e) / (1 + e * Math.cos(rad(90 - om - 180))), c = -Math.tan(p) * Math.tan(d), H = c <= -1 ? Math.PI : c >= 1 ? 0 : Math.acos(c); return S0 / Math.PI / (r * r) * (H * Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.sin(H)); }
  // How far Earth is from the Sun in late June, compared with the average.
  const juneFar = (e, om) => (1 - e * e) / (1 + e * Math.cos(rad(90 - om - 180)));

  // Warm times in the Dome C record: the warmest point near each of these ages.
  const WARM = [129, 243, 335, 410].map(g => { let b = g; for (let k = g - 14; k <= g + 14; k++) if (D.ICE[k][2] > D.ICE[b][2]) b = k; return b; });
  const law = y => { const L = D.LAW; for (let i = 0; i < L.length - 1; i++) if (y >= L[i][0] && y <= L[i + 1][0]) return L[i][1] + (L[i + 1][1] - L[i][1]) * (y - L[i][0]) / (L[i + 1][0] - L[i][0]); return y < L[0][0] ? L[0][1] : null; };
  const mlo = y => { const r = D.MLO.find(q => q[0] === Math.round(y)); return r ? r[1] : null; }, LAST = D.MLO[D.MLO.length - 1];

  const IceModel = { D, N, TAU, depth, deut, temp, co2, ecc, tilt, omega, sun, sea, ageAt, perMetre, DEEPEST, NOW, PER, fromD, toD, june, juneFar, WARM, law, mlo, LAST, clamp };
  if (typeof module !== 'undefined') module.exports = IceModel; root.IceModel = IceModel;
})(typeof window === 'undefined' ? globalThis : window);
