/*
 * Climate Lab: the numbers only (no drawing). Stage 5 Earth and space: climate and the greenhouse effect
 * (ENV-05 natural greenhouse effect, ENV-06 enhanced greenhouse effect, ENV-07 reducing emissions,
 * ENV-08 industrialisation and rising temperature).
 *
 * Part 1, "How it works": where Earth's average temperature settles for an amount of carbon dioxide.
 *   T = 14 + ECS x log2(CO2 / 280), ECS = 3 degC per doubling (IPCC AR6 best estimate, likely 2.5 to 4).
 *   With no greenhouse gases at all (not even water vapour) Earth would average about -18 degC.
 *   The picture uses a one-layer atmosphere: the share of the surface's infrared the air absorbs (epsilon)
 *   is the value that gives that temperature: Ts = Te x (2 / (2 - epsilon))^(1/4), Te = 255 K.
 *
 * Part 2, "Plan the future": world emissions by sector, cut step by step to a target year, then held.
 *   Warming = warming now + 0.45 degC for every 1000 Gt of CO2 added from now on
 *   (IPCC AR6: each 1000 Gt CO2 warms 0.27 to 0.63 degC, best estimate 0.45).
 *   Simplification: methane and nitrous oxide are counted as CO2-equivalent with the same rule.
 *   Emissions in 2023: 57 Gt CO2-equivalent (UNEP Emissions Gap Report 2024). Sector sizes are rounded from
 *   its shares (electricity 26%, transport 15%, industry, processes and fossil fuel production 30%); the rest
 *   is split approximately between buildings and waste, farming, and land clearing.
 *   CO2 in the air rises by 0.45 x (CO2 emitted) / 7.8 Gt per ppm (about 45% stays in the air).
 */
(function (root) {
  'use strict';

  var PRE_PPM = 280;          // before the Industrial Revolution
  var PRE_T = 14;             // degC, Earth's average then
  var NO_GHG_T = -18;         // degC with no greenhouse gases at all
  var ECS = 3;                // degC per doubling of CO2, at equilibrium
  var TE = 255;               // K, Earth's temperature seen from space
  var TCRE = 0.45 / 1000;     // degC per Gt CO2
  var GT_PER_PPM = 7.8;       // Gt CO2 that raises the air's CO2 by 1 ppm
  var AIRBORNE = 0.45;        // share of emitted CO2 that stays in the air
  var START_YEAR = 2024;
  var END_YEAR = 2100;
  var START_WARMING = 1.3;    // degC above the late 1800s (long-term level; 2024 alone was about 1.55)
  var START_PPM = 424;

  // Gt CO2-equivalent per year now. co2 = share that is carbon dioxide (the rest is methane and nitrous oxide).
  // cutTo = emissions when fully cut, as a share of now (forests can go below zero: planting trees takes CO2 in).
  var SECTORS = [
    { id: 'electricity', name: 'Electricity and heating', now: 15, co2: 0.95, cutTo: 0,
      how: 'Solar, wind, hydro and batteries instead of coal and gas',
      pro: 'No emissions while running; free fuel; costs have fallen a lot',
      con: 'Depends on weather; needs storage and new power lines' },
    { id: 'transport', name: 'Transport', now: 8.5, co2: 0.98, cutTo: 0,
      how: 'Electric cars, buses and trains; walking and cycling',
      pro: 'No exhaust emissions; cheaper to run',
      con: 'Batteries need mined materials; only low-emission if charged from renewables' },
    { id: 'industry', name: 'Industry, mining and gas leaks', now: 17, co2: 0.85, cutTo: 0.1,
      how: 'Cleaner steel and cement, fixing gas leaks, carbon capture',
      pro: 'Big source, so cuts here matter a lot',
      con: 'Some processes are hard and expensive to change; carbon capture is not yet widely used' },
    { id: 'buildings', name: 'Homes, buildings and waste', now: 5.5, co2: 0.6, cutTo: 0.1,
      how: 'Insulation, efficient appliances, recycling, capturing landfill gas',
      pro: 'Saves money as well as emissions',
      con: 'Upfront cost' },
    { id: 'farming', name: 'Farming and food', now: 7, co2: 0.1, cutTo: 0.4,
      how: 'Less red meat, better fertiliser use, feed that cuts methane from cattle',
      pro: 'Cuts methane and nitrous oxide',
      con: 'Needs changes in habits and farming; some emissions can\'t be avoided' },
    { id: 'forests', name: 'Forests and land clearing', now: 4, co2: 1, cutTo: -1,
      how: 'Stop clearing forests, then plant trees',
      pro: 'Trees take in CO\u2082 and give habitat',
      con: 'Takes decades; trees can burn and release CO\u2082 again' }
  ];

  // Measured values, rounded (NOAA Mauna Loa CO2; warming compared with 1850-1900, WMO / NOAA).
  var HISTORY = [
    { year: 1960, ppm: 317, warming: 0.30 }, { year: 1970, ppm: 326, warming: 0.35 },
    { year: 1980, ppm: 339, warming: 0.50 }, { year: 1990, ppm: 354, warming: 0.65 },
    { year: 2000, ppm: 370, warming: 0.75 }, { year: 2010, ppm: 390, warming: 1.00 },
    { year: 2020, ppm: 414, warming: 1.30 }, { year: 2024, ppm: 424, warming: 1.55 }
  ];

  /** Earth's average temperature (degC) once it has settled, for an amount of CO2 (ppm). */
  function settledTemp(ppm, noGreenhouseGases) {
    if (noGreenhouseGases) return NO_GHG_T;
    return PRE_T + ECS * Math.log(ppm / PRE_PPM) / Math.LN2;
  }

  /** Share of the surface's infrared the air absorbs (0 to 1) for a surface temperature (degC). */
  function absorbed(tempC) {
    var ts = tempC + 273.15;
    var e = 2 * (1 - Math.pow(TE / ts, 4));
    return Math.max(0, Math.min(1, e));
  }

  /** Emissions of one sector in a year, for a cut (0 to 1) reached by targetYear. */
  function sectorEmissions(sector, cut, year, targetYear) {
    var progress = Math.max(0, Math.min(1, (year - START_YEAR) / (targetYear - START_YEAR)));
    var share = 1 - cut * progress * (1 - sector.cutTo);
    return sector.now * share;
  }

  /**
   * Run the world from now to 2100.
   * plan = { cuts: { sectorId: 0..1 }, targetYear: 2035 | 2050 | 2070 }
   * Returns one row per year: { year, emissions, bySector, ppm, warming }.
   */
  function project(plan) {
    var cuts = (plan && plan.cuts) || {};
    var targetYear = (plan && plan.targetYear) || 2050;
    var rows = [];
    var cumulative = 0, ppm = START_PPM;
    for (var year = START_YEAR; year <= END_YEAR; year++) {
      var bySector = {}, total = 0, co2 = 0;
      SECTORS.forEach(function (s) {
        var e = sectorEmissions(s, cuts[s.id] || 0, year, targetYear);
        bySector[s.id] = e;
        total += e;
        co2 += e * (e > 0 ? s.co2 : 1);
      });
      if (year > START_YEAR) {
        cumulative += total;
        ppm += AIRBORNE * co2 / GT_PER_PPM;
      }
      rows.push({ year: year, emissions: total, bySector: bySector, ppm: ppm, warming: START_WARMING + TCRE * cumulative });
    }
    return rows;
  }

  var api = {
    PRE_PPM: PRE_PPM, PRE_T: PRE_T, NO_GHG_T: NO_GHG_T, ECS: ECS, TCRE: TCRE, START_YEAR: START_YEAR, END_YEAR: END_YEAR,
    START_WARMING: START_WARMING, START_PPM: START_PPM, SECTORS: SECTORS, HISTORY: HISTORY,
    settledTemp: settledTemp, absorbed: absorbed, sectorEmissions: sectorEmissions, project: project
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ClimateModel = api;
})(this);
