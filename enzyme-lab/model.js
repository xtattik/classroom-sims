// Enzyme Lab: how fast catalase works. A simplified model, no drawing here.
(function (root) {
  'use strict';
  const gauss = (x, mid, w) => Math.exp(-((x - mid) * (x - mid)) / (2 * w * w));
  // Warmer means more collisions (roughly double per 10 °C) until the enzyme starts to lose its shape.
  const shaped = T => 1 / (1 + Math.exp((T - 43.5) / 2.5));
  const tempFactor = T => Math.pow(2, (T - 37) / 10) * shaped(T);
  const phFactor = (pH, best) => gauss(pH, best === undefined ? 7 : best, 1.6);
  const substrateFactor = S => S / (2 + S);
  // mL of oxygen per second. c = { temp, pH, sub (% hydrogen peroxide), liver (pieces) }
  const rate = c => 1.45 * c.liver * substrateFactor(c.sub) * tempFactor(c.temp) * phFactor(c.pH);
  const SECONDS = 30;
  // Gas collected in one 30 second test, with a little scatter.
  const run = (c, random) => Math.round(rate(c) * SECONDS * (1 + ((random || Math.random)() - 0.5) * 0.08) * 10) / 10;

  const BASE = { temp: 37, pH: 7, sub: 3, liver: 1 };
  const VARS = {
    temp: { name: 'Temperature', unit: '°C', values: [0, 10, 20, 30, 40, 50, 60, 70], min: 0, max: 70, shape: 'peak', need: 6 },
    pH: { name: 'pH', unit: '', values: [3, 4, 5, 6, 7, 8, 9, 10, 11], min: 3, max: 11, shape: 'peak', need: 6 },
    sub: { name: 'Hydrogen peroxide concentration', unit: '%', values: [0, 0.5, 1, 2, 4, 6, 8, 12], min: 0, max: 12, shape: 'level', need: 6 },
    liver: { name: 'Amount of liver (enzyme)', unit: 'pieces', values: [0, 0.5, 1, 1.5, 2], min: 0, max: 2, shape: 'up', need: 4 },
  };

  const api = { gauss, shaped, tempFactor, phFactor, substrateFactor, rate, run, BASE, VARS, SECONDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EnzModel = api;
})(typeof window === 'undefined' ? globalThis : window);
