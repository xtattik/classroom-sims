// Gravity Lab model: worlds, weight, falling, jumping, orbits, and what three non-contact forces do. No drawing here.
// g is the gravitational field strength in N/kg at the surface, or at the cloud tops of the four giant planets.
// Source: NASA JPL Solar System Dynamics, Planetary Physical Parameters (ssd.jpl.nasa.gov), rounded to one decimal place to match the Stage 4 site.
(function (root) {
  'use strict';
  const WORLDS = {
    mercury: { name: 'Mercury', g: 3.7, ground: ['#8d8379', '#5b534c'], disc: ['#b9aea3', '#6c625a'] },
    venus: { name: 'Venus', g: 8.9, sky: ['#d9a24a', '#a8662b'], ground: ['#8a5a2c', '#553417'], disc: ['#f3d59a', '#b97d35'] },
    earth: { name: 'Earth', g: 9.8, sky: ['#3f86c9', '#a9d4ee'], ground: ['#4d8a45', '#2b5a2a'], disc: ['#6db3e8', '#1f5c99'] },
    moon: { name: 'The Moon', g: 1.6, ground: ['#a7a9ad', '#66686d'], disc: ['#e2e4e8', '#8d9096'] },
    mars: { name: 'Mars', g: 3.7, sky: ['#b7826a', '#dcb091'], ground: ['#a9502b', '#6a2c16'], disc: ['#e08a5a', '#9a3f1e'] },
    jupiter: { name: 'Jupiter', g: 24.8, gas: true, sky: ['#8a5f41', '#d9b48b'], disc: ['#ecd2ac', '#a9714a'] },
    saturn: { name: 'Saturn', g: 10.4, gas: true, sky: ['#9a7f4d', '#e3cc95'], disc: ['#f2e0b2', '#b59658'] },
    uranus: { name: 'Uranus', g: 8.9, gas: true, sky: ['#3d8b94', '#a8dfe2'], disc: ['#c5eef0', '#5fabb3'] },
    neptune: { name: 'Neptune', g: 11.2, gas: true, sky: ['#1f479c', '#6f9be0'], disc: ['#86aef2', '#2a50ab'] },
    pluto: { name: 'Pluto', g: 0.6, ground: ['#c9b49c', '#7c6753'], disc: ['#e6d5bf', '#957c63'] },
  };
  const g = k => WORLDS[k].g, round = (v, n) => Math.round(v * 10 ** n) / 10 ** n, weight = (mass, k) => round(mass * g(k), 1);
  const THINGS = { rice: { name: 'Bag of rice', mass: 5 }, bananas: { name: 'Bunch of bananas', mass: 1 }, dog: { name: 'Dog', mass: 20 }, astronaut: { name: 'Astronaut in a suit', mass: 150 } };

  // Dropping from DROP metres and jumping as hard as on Earth, both without air.
  const DROP = 10, HOP = 0.5, fallTime = k => Math.sqrt(2 * DROP / g(k)), jumpHeight = k => HOP * g('earth') / g(k), hangTime = k => 2 * Math.sqrt(2 * jumpHeight(k) / g(k));
  const HURDLES = [{ k: 'fence', name: 'a 1 m fence', h: 1 }, { k: 'ring', name: 'a 3 m basketball ring', h: 3 }, { k: 'roof', name: 'a 7 m roof', h: 7 }];

  // Mystery worlds. The options never include two worlds with the same g.
  const MYSTERY = [{ world: 'moon', mass: 2, from: ['moon', 'mars', 'earth', 'jupiter'] }, { world: 'mars', mass: 5, from: ['pluto', 'mars', 'venus', 'neptune'] }, { world: 'neptune', mass: 4, from: ['mercury', 'saturn', 'neptune', 'jupiter'] }, { world: 'pluto', mass: 10, from: ['moon', 'mercury', 'uranus', 'pluto'] }];

  // A ball thrown sideways from a tower 1000 km high. Distances in km, speeds in km/s.
  const EARTH = { R: 6371, GM: 398600 }, TOWER = 1000, R0 = EARTH.R + TOWER;
  const circular = Math.sqrt(EARTH.GM / R0), escape = Math.sqrt(2) * circular;
  function outcome(v) {
    if (v >= escape) return 'escape'; const a = 1 / (2 / R0 - v * v / EARTH.GM), low = v < circular ? 2 * a - R0 : R0; return low > EARTH.R ? 'orbit' : 'land';
  }
  const period = v => (v >= escape ? Infinity : 2 * Math.PI * Math.sqrt((1 / (2 / R0 - v * v / EARTH.GM)) ** 3 / EARTH.GM));
  const launch = v => ({ x: 0, y: R0, vx: v, vy: 0, turned: 0, t: 0, end: null });
  // Moves the ball on by dt seconds. With gravity off it keeps going in a straight line.
  function fly(b, dt, gravity) {
    const n = Math.ceil(dt / 5), h = dt / n, pull = () => { const r = Math.hypot(b.x, b.y), k = gravity ? -EARTH.GM / r ** 3 : 0; return [b.x * k, b.y * k]; };
    for (let i = 0; i < n && !b.end; i++) {
      let [ax, ay] = pull(); const a0 = Math.atan2(b.x, b.y); b.vx += ax * h / 2; b.vy += ay * h / 2; b.x += b.vx * h; b.y += b.vy * h; [ax, ay] = pull(); b.vx += ax * h / 2; b.vy += ay * h / 2; b.t += h;
      let d = Math.atan2(b.x, b.y) - a0; if (d < -Math.PI) d += 2 * Math.PI; b.turned += d; const r = Math.hypot(b.x, b.y);
      if (r <= EARTH.R) b.end = 'land'; else if (b.turned >= 2 * Math.PI) b.end = 'orbit'; else if (r > 9 * EARTH.R && (b.vx ** 2 + b.vy ** 2) / 2 >= EARTH.GM / r) b.end = 'escape';
    }
    return b;
  }

  // Three non-contact forces: what each source does to a thing that hangs on a thread.
  const SOURCES = { balloon: 'Rubbed balloon', magnet: 'Magnet', earth: 'Earth' }, HANGS = { paper: 'Bit of paper', clip: 'Steel clip', balloon2: 'Second rubbed balloon' };
  const EFFECT = { balloon: { paper: 'pull', clip: 'pull', balloon2: 'push' }, magnet: { paper: 'nothing', clip: 'pull', balloon2: 'nothing' }, earth: { paper: 'pull', clip: 'pull', balloon2: 'pull' } };

  const api = { WORLDS, g, round, weight, THINGS, DROP, HOP, fallTime, jumpHeight, hangTime, HURDLES, MYSTERY, EARTH, TOWER, R0, circular, escape, outcome, period, launch, fly, SOURCES, HANGS, EFFECT };
  if (typeof module !== 'undefined') module.exports = api; else root.GravityModel = api;
})(typeof window === 'undefined' ? globalThis : window);
