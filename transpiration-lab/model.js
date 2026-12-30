// Transpiration Lab: how fast a cut shoot loses water, a leaf's day, and leaf design. A simplified model, no drawing here.
(function (root) {
  'use strict';
  // Most water vapour the air can hold (kPa), then the gap between the wet inside of the leaf and the air outside.
  const full = T => 0.6108 * Math.exp(17.27 * T / (T + 237.3));
  const gap = (T, RH) => full(T) * (1 - RH / 100);
  const lightFactor = L => 0.06 + 0.94 * L / (L + 8);          // stomata open in light, nearly shut in the dark
  const windFactor = w => 0.45 + 0.55 * w / (w + 0.6);         // wind clears the damp layer of air next to the leaf
  // Bubble speed in mm per minute. c = { light (thousand lux), temp (°C), wind (m/s), humid (%) }
  const rate = c => 8.8 * gap(c.temp, c.humid) * lightFactor(c.light) * windFactor(c.wind);
  const MINUTES = 5, BORE = 0.5; // minutes per test; radius of the capillary tube in mm
  const run = (c, random) => Math.round(rate(c) * MINUTES * (1 + ((random || Math.random)() - 0.5) * 0.08));
  const volume = mm => Math.PI * BORE * BORE * mm; // mm³, the same as µL
  const BASE = { light: 20, temp: 20, wind: 1, humid: 50 };
  const VARS = {
    light: { name: 'Light', unit: 'thousand lux', values: [0, 5, 10, 20, 40, 60], min: 0, max: 60, shape: 'level' },
    temp: { name: 'Temperature', unit: '°C', values: [10, 15, 20, 25, 30, 35], min: 10, max: 35, shape: 'up' },
    wind: { name: 'Wind speed', unit: 'm/s', values: [0, 0.5, 1, 2, 3, 4], min: 0, max: 4, shape: 'level' },
    humid: { name: 'Humidity', unit: '%', values: [20, 35, 50, 65, 80, 95], min: 20, max: 95, shape: 'down' },
  };

  // ---- a leaf's day: six two-hour blocks, stomata shut (0), half open (1) or open (2) ----
  const TIMES = ['6–8 am', '8–10 am', '10–12', '12–2 pm', '2–4 pm', '4–6 pm'];
  const DAYS = {
    mild: { name: 'Mild autumn day, Coffs Harbour', temp: [14, 17, 20, 22, 21, 18], humid: [85, 75, 65, 60, 62, 70], light: [0.4, 0.8, 1, 1, 0.8, 0.4], drink: 14, goal: 75 },
    hot: { name: 'Hot summer day, Broken Hill', temp: [22, 28, 34, 38, 39, 35], humid: [50, 35, 22, 16, 15, 20], light: [0.6, 1, 1, 1, 1, 0.7], drink: 14, goal: 55 },
  };
  const WILT = 70;
  // Returns one record per block: { water (% of full), sugar (total so far), lost, wilted }
  function day(d, plan) {
    let water = 100, sugar = 0;
    return plan.map((p, i) => {
      const o = p / 2, lost = 8.5 * o * gap(d.temp[i], d.humid[i]) + 0.4;
      water = Math.min(100, water + d.drink - lost);
      const wilted = water < WILT;
      const made = wilted ? 0 : 22 * d.light[i] * Math.sqrt(o); // half-open stomata still let in most of the CO₂
      sugar += made; return { water, sugar, lost, made, wilted };
    });
  }
  const dayWin = (d, plan) => { const r = day(d, plan); return r.every(x => !x.wilted) && r[5].sugar >= d.goal; };

  // ---- design a leaf ----
  // water and sugar are multipliers: what the feature does to water loss and to sugar made.
  const FEATURES = {
    wax: { name: 'Thick waxy cuticle', water: 0.75, sugar: 0.95, why: 'Wax stops water leaking through the skin of the leaf. It lets in a little less light.' },
    hairs: { name: 'Silvery hairs', water: 0.8, sugar: 0.88, why: 'Hairs trap a still, damp layer of air and reflect sunlight, so the leaf stays cooler.' },
    sunken: { name: 'Sunken stomata', water: 0.75, sugar: 0.9, why: 'Each stoma sits in a pit where damp air collects, so the diffusion gradient is smaller.' },
    needle: { name: 'Small, needle-like leaves', water: 0.45, sugar: 0.55, why: 'Less surface area means less water lost, but also less light caught.' },
    hang: { name: 'Leaves that hang vertically', water: 0.72, sugar: 0.9, why: 'The midday sun hits only the edge, so the leaf stays cooler. It still catches morning and afternoon light.' },
    roll: { name: 'Leaves that roll up', water: 0.6, sugar: 0.7, why: 'The stomata end up inside a tube of still, damp air.' },
  };
  const PLACES = {
    forest: { name: 'Rainforest floor', about: 'Shady, wet soil, damp still air.', light: 48, dry: 30, budget: 40, need: 42, real: 'Cunjevoi and other rainforest floor plants have large, thin, flat leaves. Water is easy to get here. Light is not.' },
    woodland: { name: 'Dry eucalypt woodland', about: 'Bright sun, hot summers, dry spells.', light: 100, dry: 100, budget: 55, need: 70, real: 'Most eucalypts have waxy leaves that hang vertically, with their edges to the midday sun.' },
    desert: { name: 'Sandy desert', about: 'Fierce sun, very dry air, rare rain.', light: 130, dry: 160, budget: 45, need: 45, real: 'Spinifex leaves are stiff, narrow and rolled, with stomata hidden in grooves. Desert hakeas have needle leaves with a thick cuticle and sunken stomata.' },
  };
  function leaf(place, on) {
    const p = PLACES[place]; let w = p.dry, s = p.light;
    on.forEach(k => { w *= FEATURES[k].water; s *= FEATURES[k].sugar; });
    return { water: w, sugar: s, thirsty: w > p.budget, hungry: s < p.need, ok: w <= p.budget && s >= p.need };
  }

  const api = { full, gap, lightFactor, windFactor, rate, run, volume, BASE, VARS, MINUTES, BORE, TIMES, DAYS, WILT, day, dayWin, FEATURES, PLACES, leaf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TranModel = api;
})(typeof window === 'undefined' ? globalThis : window);
