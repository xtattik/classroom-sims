// Collision theory for Year 11. Energy and temperature use the same model units as the Rates Lab (../model.js).
(function (root) {
  'use strict';
  const R = typeof module !== 'undefined' ? require('../model.js') : root.RateModel;
  const EA = R.EA;                                   // { none: 3.2, catalyst: 1.7 }
  const kT = R.kT;                                   // exaggerated on purpose so the change can be seen
  const height = (e, temp, amount) => (amount || 1) * R.energyDensity(e, kT(temp));
  const share = (temp, ea) => R.fractionAbove(ea, kT(temp));
  const successes = (temp, ea, amount) => (amount || 1) * share(temp, ea);
  // one collision: A–B struck by C. energy in model units, end is which atom C hits
  function collide(energy, ea, end) {
    if (energy < ea) return end === 'B' ? 'slow' : 'both';
    return end === 'B' ? 'react' : 'wrong';
  }
  const api = { EA, kT, height, share, successes, collide };
  if (typeof module !== 'undefined') module.exports = api; else root.CollisionModel = api;
})(this);
