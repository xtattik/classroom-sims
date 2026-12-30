// Allele Drift Lab model: a gene with two alleles in a population of n animals (2n copies).
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.DriftModel = m; })(this, function () {
  'use strict';
  const mean = l => l.reduce((a, b) => a + b, 0) / l.length;
  const draw = (k, p, r) => { let n = 0; for (let i = 0; i < k; i++) if (r() < p) n++; return n; };
  // One generation. o: { n, s, mu, m, pm }. s: extra chance of breeding for each copy of the allele. mu: share of the other allele that mutates into it. m, pm: share of migrants and their frequency.
  function next(p, o, rand) {
    const r = rand || Math.random; let q = p * (1 + (o.s || 0)) / (1 + p * (o.s || 0));
    q += (1 - q) * (o.mu || 0); q = q * (1 - (o.m || 0)) + (o.m || 0) * (o.pm || 0);
    return o.n === Infinity ? q : draw(2 * o.n, q, r) / (2 * o.n);
  }
  function run(p0, gens, o, rand) { const l = [p0]; for (let i = 0; i < gens; i++) l.push(next(l[i], o, rand)); return l; }
  const lost = l => l[l.length - 1] === 0 || l[l.length - 1] === 1;
  // Many alleles: a list with one entry per gene copy.
  const kinds = l => new Set(l).size;
  function pick(list, k, rand) { const a = [...list], r = rand || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); }
  const breed = (list, k, rand) => Array.from({ length: k }, () => list[Math.floor((rand || Math.random)() * list.length)]);
  const COPIES = 80;
  const FRESH = () => [...Array(24).fill(0), ...Array(18).fill(1), ...Array(14).fill(2), ...Array(10).fill(3), ...Array(8).fill(4), ...Array(6).fill(5)];
  const freq = (AA, Aa, aa) => (2 * AA + Aa) / (2 * (AA + Aa + aa));
  return { next, run, lost, kinds, pick, breed, mean, FRESH, COPIES, freq };
});
