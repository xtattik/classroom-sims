// Star Life Lab: the three stars, the stages of their lives, and light near a black hole.
// Lifetimes (rounded): OpenStax Astronomy, table 22.1, gives 10 million years for 16 Suns and 1 million for 40. NASA says high-mass
// stars "may only live for millions of years". The Sun's 10 billion years matches the Stage 4 site.
// Endings: about 8 Suns is the usual line for a supernova (NASA). Sources disagree about the line for a black hole (20 to 40 Suns),
// so the page only says "the very biggest stars", and the third star is well past it.
(function (root) {
  'use strict';
  const STARS = {
    sun: { name: 'A star like the Sun', short: 'Sun-like star', mass: 1, colour: 'yellow', years: 1e10, life: '10 billion years', human: '80 years', end: 'dwarf', stages: ['cloud', 'steady', 'giant', 'shell', 'dwarf'] },
    big: { name: 'A massive star', short: 'Massive star', mass: 15, colour: 'blue', years: 1e7, life: '10 million years', human: 'about a month', end: 'neutron', stages: ['cloud', 'steady', 'supergiant', 'supernova', 'neutron'] },
    huge: { name: 'One of the biggest stars', short: 'Biggest stars', mass: 40, colour: 'blue', years: 3e6, life: 'a few million years', human: 'a week or two', end: 'hole', stages: ['cloud', 'steady', 'supergiant', 'supernova', 'hole'] },
  };
  const STAGES = {
    cloud: 'Nebula', steady: 'Steady star', giant: 'Red giant', supergiant: 'Red supergiant', shell: 'Planetary nebula',
    supernova: 'Supernova', dwarf: 'White dwarf', neutron: 'Neutron star', hole: 'Black hole',
  };
  const explodes = k => STARS[k].stages.includes('supernova');
  // How long a life would be in days if the Sun lived for 80 years.
  const humanDays = k => STARS[k].years / STARS.sun.years * 80 * 365.25;

  // The photo activity: everything in the sky at once. Two of these are the start of both stories.
  const PHOTO = ['cloud', 'sunlike', 'giant', 'shell', 'dwarf', 'blue', 'supergiant', 'supernova', 'neutron'];
  const STORY = [['cloud', 'sunlike', 'giant', 'shell', 'dwarf'], ['cloud', 'blue', 'supergiant', 'supernova', 'neutron']];

  // Light near a black hole that isn't spinning. Distances are measured from the centre, with the event horizon at 1.
  // angle: 0 points straight away from the hole. Returns the path, and whether the light gets away.
  function ray(r0, angle) {
    const pts = [[r0, 0]];
    if (r0 <= 1) { for (let i = 1; i <= 40; i++) { const f = i / 40; pts.push([r0 * (1 - f), Math.sin(angle) * 0.9 * f]); } return { pts, escapes: false }; }
    // Photon path: u'' = 1.5 u^2 - u, with u = 1 / r and the angle around the hole as the step.
    const s = Math.sin(angle), c = Math.cos(angle);
    if (Math.abs(s) < 1e-6) { const out = c > 0; for (let i = 1; i <= 40; i++) pts.push([out ? r0 + i * 0.6 : Math.max(0.98, r0 - i * (r0 - 0.98) / 40), 0]); return { pts, escapes: out }; }
    let u = 1 / r0, du = -u * Math.sqrt(1 - u) * c / Math.abs(s), phi = 0; const h = 0.004, dir = Math.sign(s), acc = x => 1.5 * x * x - x;
    for (let i = 0; i < 8000; i++) {
      const a = du + acc(u) * h / 2, b = u + a * h; du = a + acc(b) * h / 2; u = b; phi += h;
      if (u >= 1) { pts.push([1, dir * phi]); return { pts, escapes: false }; }
      if (u <= 0.03) { pts.push([1 / Math.max(u, 0.02), dir * phi]); return { pts, escapes: true }; }
      if (i % 5 === 0) pts.push([1 / u, dir * phi]);
    }
    return { pts, escapes: false };
  }
  const RAYS = 24, torch = r => Array.from({ length: RAYS }, (_, i) => ray(r, (i + 0.5) / RAYS * Math.PI * 2 - Math.PI));
  const SPOTS = { far: { name: 'Far away', r: 10 }, near: { name: 'Closer', r: 3 }, close: { name: 'Close', r: 1.5 }, edge: { name: 'Almost at the edge', r: 1.08 }, inside: { name: 'Past the edge', r: 0.8 } };
  // Widths in kilometres.
  const WIDTH = { sun: 1400000, earth: 12700, dwarf: 12700, neutron: 20, hole: 6 };
  // Width of the event horizon for a mass in Suns, from 4GM / c^2.
  const horizonWidth = m => 4 * 1.327e20 * m / (2.998e8 ** 2) / 1000;

  const api = { STARS, STAGES, explodes, humanDays, PHOTO, STORY, ray, torch, RAYS, SPOTS, WIDTH, horizonWidth };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.StarModel = api;
})(typeof window === 'undefined' ? this : window);
