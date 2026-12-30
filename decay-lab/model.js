// Decay Lab model: nuclei, decays, half-life and the decay constant.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.DecayModel = m; })(this, function () {
  'use strict';
  const LN2 = Math.LN2, NAMES = { 0: 'n', 1: 'H', 2: 'He', 5: 'B', 6: 'C', 7: 'N', 8: 'O', 9: 'F', 13: 'Al', 14: 'Si', 15: 'P', 16: 'S', 26: 'Fe', 27: 'Co', 28: 'Ni', 38: 'Sr', 39: 'Y', 43: 'Tc', 44: 'Ru', 52: 'Te', 53: 'I', 54: 'Xe', 55: 'Cs', 56: 'Ba', 82: 'Pb', 84: 'Po', 86: 'Rn', 87: 'Fr', 88: 'Ra', 90: 'Th', 91: 'Pa', 92: 'U', 93: 'Np', 95: 'Am' };
  // What each decay does to the mass number (a) and atomic number (z).
  const KIND = { alpha: { a: -4, z: -2 }, minus: { a: 0, z: 1 }, plus: { a: 0, z: -1 }, gamma: { a: 0, z: 0 } };
  const after = (A, Z, k) => ({ A: A + KIND[k].a, Z: Z + KIND[k].z });
  const lambda = T => LN2 / T, left = (t, T) => Math.pow(0.5, t / T);
  // A sample: the moment each nucleus will go. Each one is independent and has no memory.
  const sample = (n, lam, rand) => Array.from({ length: n }, () => -Math.log(1 - (rand || Math.random)()) / lam);
  const remaining = (times, t) => times.reduce((s, q) => s + (q > t ? 1 : 0), 0);
  const halfTime = times => times.slice().sort((a, b) => a - b)[Math.ceil(times.length / 2) - 1];
  // Rough share of each radiation that gets through a barrier.
  const THROUGH = { alpha: { none: 1, paper: 0, al: 0, lead: 0 }, beta: { none: 1, paper: 0.95, al: 0, lead: 0 }, gamma: { none: 1, paper: 1, al: 0.95, lead: 0.05 } };
  // A flat clump of A balls, Z of them protons; pos in ball diameters.
  function clump(A, Z) { const pos = [], used = []; for (let i = 0; i < A; i++) { const r = 0.56 * Math.sqrt(i), a = i * 2.39996; pos.push({ x: r * Math.cos(a), y: r * Math.sin(a), p: false }); } let got = 0, k = 4242 + A; while (got < Z) { k = (k * 16807) % 2147483647; const i = Math.floor(k / 2147483647 * A); if (!used[i]) { used[i] = 1; pos[i].p = true; got++; } } return pos; }
  const touching = (pos, i) => pos.map((q, j) => j).filter(j => j !== i && Math.hypot(pos[j].x - pos[i].x, pos[j].y - pos[i].y) < 1.3);
  return { LN2, NAMES, KIND, after, lambda, left, sample, remaining, halfTime, THROUGH, clump, touching };
});
