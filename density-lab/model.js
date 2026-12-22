// Density Lab model. Lengths in cm, volumes in cm3 (1 cm3 = 1 mL), masses in g.
(function () {
  'use strict';
  const MATERIALS = [                       // the data sheet students use to name a material
    ['Pine wood', 0.5], ['Candle wax', 0.9], ['Nylon (plastic)', 1.15], ['Glass', 2.5], ['Aluminium', 2.7],
    ['Pyrite (fool’s gold)', 5.0], ['Iron', 7.9], ['Brass', 8.5], ['Copper', 8.9], ['Lead', 11.3], ['Gold', 19.3]
  ];
  const rho = name => MATERIALS.find(m => m[0] === name)[1];
  // Regular blocks: length, width, height to the nearest half centimetre.
  const BLOCKS = [
    { m: 'Aluminium', l: 5, w: 3, h: 2, colour: '#c3cad3' },
    { m: 'Pine wood', l: 8, w: 4, h: 3.5, colour: '#c8955c' },
    { m: 'Iron', l: 4, w: 2.5, h: 2, colour: '#8a929d' },
    { m: 'Copper', l: 3.5, w: 2, h: 2, colour: '#c5774a' },
    { m: 'Candle wax', l: 6.5, w: 4, h: 3, colour: '#efdfae' },
    { m: 'Nylon (plastic)', l: 7, w: 3, h: 2.5, colour: '#5f8fd8' },
    { m: 'Lead', l: 3, w: 3, h: 1.5, colour: '#636a77' },
    { m: 'Glass', l: 5.5, w: 3.5, h: 2, colour: '#8fd4cf' }
  ];
  // Odd shapes. v is the true volume in whole cm3; wide ones do not fit in the measuring cylinder.
  const ODD = [
    { name: 'Glassy green lump', m: 'Glass', v: 164, colour: '#7f9f9a', shape: 'rock' },
    { name: 'Old key', m: 'Brass', v: 6, colour: '#c9a24a', shape: 'key' },
    { name: 'Large bolt', m: 'Iron', v: 24, colour: '#7b8591', shape: 'bolt' },
    { name: 'Orange nugget', m: 'Copper', v: 18, colour: '#c5774a', shape: 'rock' },
    { name: 'Golden nugget', m: 'Pyrite (fool’s gold)', v: 28, colour: '#d9b84a', shape: 'rock' },
    { name: '“Gold” figurine', m: 'Brass', v: 130, colour: '#e3bb3f', shape: 'figure' },
    { name: 'Small golden nugget', m: 'Gold', v: 7, colour: '#f2c230', shape: 'rock' },
    { name: 'Fishing sinker', m: 'Lead', v: 9, colour: '#636a77', shape: 'sinker' },
    { name: 'Twisted metal offcut', m: 'Aluminium', v: 142, colour: '#c3cad3', shape: 'twist' },
    { name: 'Blue chess piece', m: 'Glass', v: 34, colour: '#6f9fd0', shape: 'figure' }
  ];
  const FITS_CYLINDER = 40;                 // largest volume that fits down the measuring cylinder
  const LIQUIDS = {
    water: { name: 'Water', rho: 1.00, colour: 'rgba(90,170,255,.45)' },
    ethanol: { name: 'Alcohol (ethanol)', rho: 0.79, colour: 'rgba(214,190,255,.5)' },
    oil: { name: 'Vegetable oil', rho: 0.91, colour: 'rgba(244,206,64,.55)' },
    salt: { name: 'Very salty water', rho: 1.19, colour: 'rgba(80,220,190,.45)' },
    glycerine: { name: 'Glycerine', rho: 1.26, colour: 'rgba(255,170,190,.45)' }
  };
  const round1 = x => Math.round(x * 10) / 10;
  const blockVolume = b => b.l * b.w * b.h;
  const blockMass = b => round1(blockVolume(b) * rho(b.m));
  const oddMass = o => round1(o.v * rho(o.m));
  const close = (a, b, rel, abs) => Math.abs(a - b) <= Math.max(abs || 0, Math.abs(b) * rel);
  // Name the closest material on the data sheet.
  const nearest = d => MATERIALS.slice().sort((a, b) => Math.abs(Math.log(a[1] / d)) - Math.abs(Math.log(b[1] / d)))[0][0];

  // ---- boats -------------------------------------------------------------------------
  const HULLS = {
    aluminium: { name: 'Aluminium', rho: 2.7, v: 20, colour: '#c3cad3' },
    steel: { name: 'Steel', rho: 7.9, v: 20, colour: '#8a929d' },
    clay: { name: 'Modelling clay', rho: 1.7, v: 60, colour: '#c96f55' }
  };
  const WATERS = { fresh: { name: 'Fresh water', rho: 1.00 }, sea: { name: 'Sea water', rho: 1.03 } };
  const hullMass = k => round1(HULLS[k].v * HULLS[k].rho);
  // An open box made from a fixed amount of material. l, w, h are the outside measurements.
  function boat(k, l, w, h) {
    const V = HULLS[k].v;
    if (l * w * h <= V) return { solid: true, outer: V, l, w, h, t: null };
    const used = t => l * w * h - Math.max(0, l - 2 * t) * Math.max(0, w - 2 * t) * Math.max(0, h - t);
    let lo = 0, hi = Math.min(l / 2, w / 2, h);
    for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (used(mid) < V) lo = mid; else hi = mid; }
    return { solid: false, outer: l * w * h, l, w, h, t: lo };
  }
  const maxCargo = (k, b, water) => b.outer * WATERS[water].rho - hullMass(k);
  const sinks = (k, b, cargo, water) => cargo > maxCargo(k, b, water) + 1e-9;

  const api = { MATERIALS, rho, BLOCKS, ODD, FITS_CYLINDER, LIQUIDS, HULLS, WATERS, round1, blockVolume, blockMass, oddMass, close, nearest, hullMass, boat, maxCargo, sinks };
  if (typeof module !== 'undefined') module.exports = api; else window.DensityModel = api;
})();
