// Disease Detective model: a tomato wilt outbreak with three microbes, and short disease-rate sums.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.KochModel = m; })(this, function () {
  'use strict';
  // Three microbes that are easy to tell apart on a plate. Which one is guilty changes every game.
  const LOOKS = [{ name: 'Yellow', colour: '#ffd166', form: 'small, round and shiny' }, { name: 'White', colour: '#f1f5f8', form: 'large and wrinkled' }, { name: 'Pink', colour: '#ff9ac1', form: 'flat with wavy edges' }];
  const ROLES = ['guilty', 'everywhere', 'follower']; // follower: moves in after some plants are already sick
  function mix(list, r) { const b = list.slice(); for (let i = b.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [b[i], b[k]] = [b[k], b[i]]; } return b; }
  // Plants 0 to 5 are sick, 6 to 11 are healthy. has[plant] = [bool, bool, bool], one for each microbe.
  function outbreak(rnd) {
    const r = rnd || Math.random, roles = mix(ROLES, r), late = mix([0, 1, 2, 3, 4, 5], r).slice(0, 4);
    const has = Array.from({ length: 12 }, (_, i) => roles.map(k => (k === 'guilty' ? i < 6 : k === 'everywhere' ? true : late.includes(i))));
    return { roles, has, guilty: roles.indexOf('guilty'), follower: roles.indexOf('follower'), everywhere: roles.indexOf('everywhere') };
  }
  const count = (o, m, sick, seen) => o.has.filter((h, i) => (i < 6) === sick && (!seen || seen[i]) && h[m]).length;
  // Is the infection experiment a fair test? Returns the first problem, or 'ok'.
  const design = d => (d.dose !== 'pure' ? 'dose' : d.n < 5 ? 'few' : d.control !== 'water' ? 'control' : 'ok');
  const percent = (a, b) => a / b * 100, per100k = (a, b) => a / b * 100000, risk = (a, n, b, m) => (a / n) / (b / m);
  return { LOOKS, ROLES, outbreak, count, design, percent, per100k, risk };
});
