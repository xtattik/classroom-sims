// Nuclear Energy Lab model: binding energies, a chain reaction, a reactor, fusion.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.NuclearModel = m; })(this, function () {
  'use strict';
  const h = 6.626e-34, c = 3.00e8, U = 931.5, ME = 9.109e-31, MeV = 1.602e-13;
  // Binding energy per nucleon, MeV.
  const EB = { 'H-1': 0, 'H-2': 1.11, 'H-3': 2.83, 'He-4': 7.07, 'Li-7': 5.61, 'C-12': 7.68, 'O-16': 7.98, 'Mg-24': 8.26, 'Si-28': 8.45, 'Fe-56': 8.79, 'Kr-92': 8.51, 'Sr-94': 8.59, 'Te-112': 8.38, 'Xe-140': 8.29, 'Ba-141': 8.33, 'Pb-208': 7.87, 'U-235': 7.59 };
  const A = n => +n.split('-')[1], total = list => list.reduce((s, n) => s + A(n) * EB[n], 0);
  const gain = (from, to) => total(to) - total(from); // positive: energy given out
  const bind = (Z, N, m) => (Z * 1.007825 + N * 1.008665 - m) * U;
  // A lump of nuclei, seen from above. share: the fraction that is uranium-235.
  function lump(rings, share, rand) { const list = [], d = 40; for (let q = -rings; q <= rings; q++) for (let r = Math.max(-rings, -q - rings); r <= Math.min(rings, -q + rings); r++) list.push({ x: d * (q + r / 2), y: d * r * 0.866, fuel: rand() < share, split: null }); const mid = list.find(n => n.x === 0 && n.y === 0); mid.fuel = true; return { list, R: d * rings + 40, neutrons: [{ x: -d * rings - 160, y: 0, vx: 1, vy: 0 }], t: 0, splits: 0, lost: 0, taken: 0 }; }
  const V = 300, HIT = 11;
  function step(s, dt, rand) { const n = Math.max(1, Math.ceil(dt * V / 6)), k = dt / n; for (let i = 0; i < n; i++) { s.t += k; const add = []; s.neutrons = s.neutrons.filter(p => { p.x += p.vx * V * k; p.y += p.vy * V * k; if (Math.hypot(p.x, p.y) > s.R + 170) { s.lost++; return false; } for (const u of s.list) { if (u === p.from || Math.abs(u.x - p.x) > HIT || Math.abs(u.y - p.y) > HIT || Math.hypot(u.x - p.x, u.y - p.y) > HIT) continue; if (u.split !== null) continue; if (s.splits === 0 && !(u.x === 0 && u.y === 0)) continue; if (!u.fuel) { if (p.seen === u) continue; p.seen = u; if (rand() < 0.25) { s.taken++; return false; } continue; } u.split = s.t; s.splits++; const a0 = rand() * 6.283; for (let j = 0; j < (rand() < 0.5 ? 2 : 3); j++) { const a = a0 + j * 2.1 + rand() * 0.8; add.push({ x: u.x, y: u.y, vx: Math.cos(a), vy: Math.sin(a), from: u }); } return false; } return true; }); s.neutrons.push(...add); } }
  // A slowed-down reactor. rods: 0 out, 1 fully in. Power in per cent, temperature in degrees C.
  const kOf = (rods, mod) => (mod ? 1.15 - 0.3 * rods : 0.6 - 0.1 * rods);
  function react(s, dt, o) { const k = kOf(s.trip ? 1 : o.rods, o.mod); s.k = k; s.P = Math.min(400, Math.max(0.5, s.P * Math.exp((k - 1) * dt / (o.mod ? 0.4 : 0.6)))); s.T += (o.pump ? (20 + 2.9 * s.P - s.T) * 0.6 : 0.6 * s.P) * dt; if (s.P > 190 || s.T > 600) s.trip = s.P > 190 ? 'power' : 'heat'; }
  const closest = mev => 1.44 / mev; // fm, two single charges
  const FUSE = 3;
  return { h, c, U, ME, MeV, EB, A, total, gain, bind, lump, step, kOf, react, closest, FUSE };
});
