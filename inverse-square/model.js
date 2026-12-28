// Inverse Square Lab: intensity from a point source, and the Doppler effect.
(function (root) {
  'use strict';
  const C = 340; // speed of sound in air, m/s
  const intensity = (power, r) => power / (4 * Math.PI * r * r);
  // a torch or reflector beam spreads as if from a point behind the lamp, so it is not inverse square from the lamp
  const beam = (power, r) => power / (4 * Math.PI * (r + 1.5) * (r + 1.5)) * 3;
  // towards is positive for both speeds, as on the Year 11 page
  const doppler = (f, vSource, vObserver, c) => f * ((c || C) + (vObserver || 0)) / ((c || C) - vSource);
  // a source driving along a straight road at speed v, passing closest (h metres away) at time 0; what is heard at time t
  function passBy(t, v, h, f) {
    let lo = t - 60, hi = t;
    for (let i = 0; i < 60; i++) { const te = (lo + hi) / 2; if (te + Math.hypot(v * te, h) / C > t) hi = te; else lo = te; }
    const te = (lo + hi) / 2, x = v * te, r = Math.hypot(x, h);
    return { f: f * C / (C + v * x / r), r, x };
  }
  const api = { C, intensity, beam, doppler, passBy };
  if (typeof module !== 'undefined') module.exports = api; else root.WaveMeterModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
