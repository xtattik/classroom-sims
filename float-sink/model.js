// Float or Sink Lab model: real densities in g/cm3 (never shown to students).
(function () {
  'use strict';
  const LIQUIDS = {
    ethanol:  { name: 'Alcohol (ethanol)', rho: 0.79, colour: 'rgba(214,190,255,.40)', solid: '#cdb6f5' },
    oil:      { name: 'Vegetable oil', rho: 0.91, colour: 'rgba(244,206,64,.50)', solid: '#f4ce40' },
    water:    { name: 'Water', rho: 1.00, colour: 'rgba(90,170,255,.34)', solid: '#5aaaff' },
    salt:     { name: 'Very salty water', rho: 1.19, colour: 'rgba(80,220,190,.36)', solid: '#50d8bc' },
    honey:    { name: 'Honey', rho: 1.42, colour: 'rgba(214,126,20,.72)', solid: '#d67e14' },
    mercury:  { name: 'Mercury (liquid metal)', rho: 13.6, colour: 'rgba(182,190,200,.96)', solid: '#b6bec8' }
  };
  // size is the drawn width and height in world units: big things can float and small things can sink.
  const OBJECTS = {
    pingpong: { name: 'Ping-pong ball', rho: 0.08, w: 62, h: 62, shape: 'ball', colour: '#f7f7f2' },
    cork:     { name: 'Cork', rho: 0.24, w: 54, h: 70, shape: 'cork', colour: '#c99a62' },
    pine:     { name: 'Pine log', rho: 0.50, w: 190, h: 84, shape: 'log', colour: '#b98552' },
    pumice:   { name: 'Pumice rock', rho: 0.64, w: 100, h: 74, shape: 'rock', colour: '#c9c2b6' },
    apple:    { name: 'Apple', rho: 0.83, w: 80, h: 80, shape: 'apple', colour: '#d63b3b' },
    candle:   { name: 'Candle wax', rho: 0.89, w: 48, h: 96, shape: 'candle', colour: '#f3e3b5' },
    ice:      { name: 'Ice cube', rho: 0.917, w: 74, h: 74, shape: 'cube', colour: '#cfefff' },
    egg:      { name: 'Fresh egg', rho: 1.07, w: 58, h: 74, shape: 'egg', colour: '#f4e2c8' },
    ebony:    { name: 'Ebony wood', rho: 1.25, w: 116, h: 50, shape: 'plank', colour: '#3a2a22' },
    grape:    { name: 'Grape', rho: 1.10, w: 34, h: 40, shape: 'egg', colour: '#7b4fa0' },
    marble:   { name: 'Glass marble', rho: 2.5, w: 36, h: 36, shape: 'ball', colour: '#4fc3c9' },
    rock:     { name: 'Granite rock', rho: 2.7, w: 92, h: 66, shape: 'rock', colour: '#8b8f98' },
    iron:     { name: 'Iron bolt', rho: 7.8, w: 44, h: 72, shape: 'bolt', colour: '#7b8591' },
    lead:     { name: 'Lead sinker', rho: 11.3, w: 40, h: 56, shape: 'sinker', colour: '#5d6470' },
    gold:     { name: 'Gold ring', rho: 19.3, w: 44, h: 44, shape: 'ring', colour: '#f2c230' }
  };
  const floats = (o, l) => OBJECTS[o].rho < LIQUIDS[l].rho;
  // Fraction of a floating object that sits under the surface.
  const under = (o, l) => Math.min(1, OBJECTS[o].rho / LIQUIDS[l].rho);
  function describe(o, l) {
    const O = OBJECTS[o].name, L = LIQUIDS[l].name.toLowerCase();
    if (!floats(o, l)) return O + ' sinks in ' + L + '.';
    const f = under(o, l);
    const how = f < 0.35 ? 'riding high' : f < 0.65 ? 'about half under' : f < 0.93 ? 'mostly under' : 'only just, almost fully under';
    return O + ' floats in ' + L + ' (' + how + ').';
  }
  const get = id => LIQUIDS[id] || OBJECTS[id];
  const isLiquid = id => !!LIQUIDS[id];
  const orderOf = ids => ids.slice().sort((a, b) => get(b).rho - get(a).rho);
  const LEVELS = [
    { title: 'Three liquids', items: ['water', 'honey', 'oil'], liquids: ['water', 'honey', 'oil'], hint: 'Pour two liquids together. The denser one ends up underneath.' },
    { title: 'Four objects', items: ['egg', 'cork', 'marble', 'candle'], liquids: ['water', 'honey'], hint: 'If both float, the one sitting deeper is denser. If both sink, try a denser liquid.' },
    { title: 'Liquids and objects', items: ['honey', 'ice', 'pingpong', 'water', 'egg', 'oil'], liquids: ['oil', 'water', 'honey'], hint: 'An object that floats on a liquid is less dense than it. One that sinks is denser.' },
    { title: 'The big challenge', items: ['mercury', 'pine', 'iron', 'ethanol', 'rock', 'gold', 'water', 'ice'], liquids: ['ethanol', 'water', 'mercury'], hint: 'Very dense liquids can hold up things that sink everywhere else.' }
  ];
  // Can the order of a and b (both in a level) be worked out from that level's tests?
  function canCompare(a, b, level) {
    if (isLiquid(a) || isLiquid(b)) return true; // pour them together, or drop the object in
    return level.liquids.some(l => floats(a, l) || floats(b, l));
  }
  const api = { LIQUIDS, OBJECTS, LEVELS, floats, under, describe, get, isLiquid, orderOf, canCompare };
  if (typeof module !== 'undefined') module.exports = api; else window.FloatModel = api;
})();
