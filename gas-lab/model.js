// Gas Lab: the numbers. Pressure in kPa, volume in L or mL, temperature in K, amount in mol.
(function (root) {
  'use strict';
  const R = 8.314, ZERO = 273.15, STP = { T: ZERO, P: 100 };
  const kelvin = c => c + ZERO;
  const pressure = (n, T, V) => n * R * T / V;          // V in litres gives kPa
  const volume = (n, T, P) => n * R * T / P;
  const moles = (P, V, T) => P * V / (R * T);
  const Vm = volume(1, STP.T, STP.P);                    // 22.71 L at 0 °C and 100 kPa
  // a small repeatable "reading error", so points scatter the way real ones do
  const wobble = (x, size) => 1 + size * Math.sin(x * 12.9898 + 4.1);
  // the three experiments (start values match what a school syringe or flask would read)
  const boyle = mL => 101.3 * 40 / mL * wobble(mL, 0.008);                     // syringe capped at 40 mL
  const flask = c => 101.3 * kelvin(c) / kelvin(20) * wobble(c, 0.004);        // flask sealed at 20 °C
  const charles = c => 30 * kelvin(c) / kelvin(20) * wobble(c, 0.006);         // 30 mL of gas at 20 °C
  // least-squares straight line y = m x + b
  function fit(pts) {
    const n = pts.length, sx = pts.reduce((s, p) => s + p[0], 0), sy = pts.reduce((s, p) => s + p[1], 0);
    const sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), sxy = pts.reduce((s, p) => s + p[0] * p[1], 0);
    const m = (n * sxy - sx * sy) / (n * sxx - sx * sx);
    return { m, b: (sy - m * sx) / n };
  }
  const api = { R, ZERO, STP, Vm, kelvin, pressure, volume, moles, boyle, flask, charles, fit };
  if (typeof module !== 'undefined') module.exports = api; else root.GasModel = api;
})(this);
