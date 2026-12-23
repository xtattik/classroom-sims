// Infrared Lab model. Spectra are simplified teaching spectra: main absorption bands of real
// compounds with rounded positions and depths.
(function (root) {
  'use strict';
  // ---- bonds as springs: wavenumber = 1303 * sqrt(k / reduced mass), k in N/cm ------------
  const SPRINGS = {
    'C–H': { m: [12, 1], order: 1, k: 4.8 }, 'O–H': { m: [16, 1], order: 1, k: 7.7 }, 'N–H': { m: [14, 1], order: 1, k: 6.4 },
    'C–C': { m: [12, 12], order: 1, k: 4.5 }, 'C=C': { m: [12, 12], order: 2, k: 9.6 }, 'C≡C': { m: [12, 12], order: 3, k: 15.6 },
    'C–O': { m: [12, 16], order: 1, k: 5.4 }, 'C=O': { m: [12, 16], order: 2, k: 12.1 }, 'C≡N': { m: [12, 14], order: 3, k: 18.9 },
    'C–Cl': { m: [12, 35.5], order: 1, k: 3.4 }, 'N≡N': { m: [14, 14], order: 3, k: 22.4, silent: true },
  };
  const reduced = ([a, b]) => a * b / (a + b);
  const wavenumber = key => Math.round(1303 * Math.sqrt(SPRINGS[key].k / reduced(SPRINGS[key].m)));

  // ---- the data table students read from --------------------------------------------------
  const TABLE = {
    'O–H (alcohol)': '3230–3550, broad', 'O–H (acid)': '2500–3300, very broad', 'N–H': '3300–3500',
    'C–H': '2700–3320', 'C≡C or C≡N': '2100–2300', 'C=O': '1670–1750', 'C=C': '1620–1680', 'C–O': '1000–1300',
  };
  const OH = 'O–H (alcohol)', AC = 'O–H (acid)', NH = 'N–H', CH = 'C–H', TR = 'C≡C or C≡N', CO2 = 'C=O', CC = 'C=C', CO = 'C–O';
  // band: [wavenumber, depth 0-1, width, bond or null (fingerprint / not examined)]
  const C = {
    hexane: { name: 'Hexane', formula: 'C6H14', group: 'alkane', bands: [[2925, .8, 45, CH], [2862, .55, 28, CH], [1465, .45, 14], [1378, .3, 11], [725, .18, 12]] },
    hexene: { name: 'Hex-1-ene', formula: 'C6H12', group: 'alkene', bands: [[3080, .35, 18, CH], [2925, .75, 45, CH], [1642, .45, 14, CC], [1460, .4, 16], [995, .45, 12], [910, .68, 12]] },
    ethanol: { name: 'Ethanol', formula: 'C2H6O', group: 'alcohol', bands: [[3340, .72, 140, OH], [2973, .6, 35, CH], [2885, .4, 30, CH], [1380, .3, 28], [1090, .45, 13], [1048, .8, 20, CO], [880, .35, 11]] },
    propan1ol: { name: 'Propan-1-ol', formula: 'C3H8O', group: 'primary alcohol', bands: [[3330, .7, 140, OH], [2962, .65, 32, CH], [2878, .45, 30, CH], [1460, .35, 18], [1380, .25, 14], [1060, .72, 17, CO], [1015, .4, 10], [970, .45, 12]] },
    propan2ol: { name: 'Propan-2-ol', formula: 'C3H8O', group: 'secondary alcohol', bands: [[3350, .7, 140, OH], [2972, .68, 35, CH], [1467, .3, 14], [1378, .48, 11], [1308, .25, 14], [1162, .45, 12], [1128, .65, 15, CO], [952, .62, 12], [818, .35, 10]] },
    ethanoic: { name: 'Ethanoic acid', formula: 'C2H4O2', group: 'carboxylic acid', bands: [[3040, .62, 320, AC], [1715, .92, 28, CO2], [1413, .38, 22], [1295, .62, 30, CO], [935, .3, 40], [620, .4, 25]] },
    propanoic: { name: 'Propanoic acid', formula: 'C3H6O2', group: 'carboxylic acid', bands: [[3040, .62, 320, AC], [1716, .92, 28, CO2], [1466, .35, 16], [1418, .4, 18], [1240, .6, 28, CO], [1078, .3, 16], [850, .2, 14]] },
    ethanal: { name: 'Ethanal', formula: 'C2H4O', group: 'aldehyde', bands: [[2968, .25, 30, CH], [2828, .35, 20, CH], [2732, .4, 18, CH], [1728, .93, 24, CO2], [1430, .35, 16], [1352, .4, 14], [1115, .3, 18]] },
    propanal: { name: 'Propanal', formula: 'C3H6O', group: 'aldehyde', bands: [[2978, .55, 30, CH], [2820, .38, 20, CH], [2715, .42, 18, CH], [1726, .93, 24, CO2], [1460, .4, 14], [1395, .3, 12], [1135, .25, 16], [850, .25, 14]] },
    propanone: { name: 'Propanone', formula: 'C3H6O', group: 'ketone', bands: [[2970, .25, 40, CH], [1715, .93, 24, CO2], [1430, .35, 14], [1362, .65, 13], [1222, .68, 13], [1092, .15, 12], [530, .5, 14]] },
    ester: { name: 'Ethyl ethanoate', formula: 'C4H8O2', group: 'ester', bands: [[2985, .3, 30, CH], [1740, .93, 24, CO2], [1373, .5, 14], [1242, .9, 30, CO], [1048, .6, 16, CO], [850, .15, 12]] },
    ethylamine: { name: 'Ethanamine', formula: 'C2H7N', group: 'amine', bands: [[3372, .38, 30, NH], [3290, .32, 30, NH], [2965, .65, 40, CH], [2870, .45, 30, CH], [1610, .35, 30], [1388, .3, 16], [1080, .35, 25], [800, .55, 60]] },
    ethanamide: { name: 'Ethanamide', formula: 'C2H5NO', group: 'amide', bands: [[3350, .6, 60, NH], [3180, .55, 70, NH], [1672, .92, 30, CO2], [1610, .45, 18], [1395, .5, 20], [1150, .25, 16], [580, .4, 30]] },
    nitrile: { name: 'Propanenitrile', formula: 'C3H5N', group: 'nitrile', bands: [[2988, .5, 26, CH], [2944, .35, 22, CH], [2248, .65, 11, TR], [1462, .45, 14], [1432, .4, 12], [1075, .35, 14], [785, .25, 12]] },
    butyne: { name: 'But-1-yne', formula: 'C4H6', group: 'alkyne', bands: [[3312, .72, 22, CH], [2978, .5, 30, CH], [2122, .4, 13, TR], [1455, .35, 16], [1250, .25, 20], [632, .7, 30]] },
  };
  const get = k => C[k];
  const gauss = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  // % transmittance of a mixture: parts is [[key, fraction]]
  function transmittance(parts, x) {
    let t = 97;
    parts.forEach(([k, f]) => C[k].bands.forEach(([c, d, w]) => { t *= 1 - d * f * gauss(x, c, w); }));
    return t;
  }
  // the band that contributes most at wavenumber x (null where the trace is near the baseline)
  function bandAt(key, x) {
    let best = null, top = 0.08;
    C[key].bands.forEach(b => { const v = b[1] * gauss(x, b[0], Math.max(b[2], 18)); if (v > top) { top = v; best = b; } });
    return best;
  }
  const bonds = key => [...new Set(C[key].bands.map(b => b[3]).filter(Boolean))];

  const READ = ['ethanol', 'propanone', 'ethanoic', 'hexene', 'ethylamine', 'ester', 'nitrile'];
  // at: the bands that separate the answer from the other choices
  const MYSTERIES = [
    { key: 'ethanoic', options: ['ethanoic', 'ethanol', 'ester'], at: [3040], why: 'The very broad O–H, spreading under the C–H region, together with C=O means a carboxylic acid.' },
    { key: 'propanal', options: ['propanal', 'propanone', 'propan2ol'], at: [2715, 2820], why: 'C=O plus the small pair of C–H bands near 2720 and 2820 marks an aldehyde.' },
    { key: 'propan2ol', options: ['propan2ol', 'propanone', 'propanal'], at: [3350, 1128], why: 'A broad O–H and no C=O: an alcohol.' },
    { key: 'ester', options: ['ester', 'propanoic', 'propanone'], at: [1242, 1048], why: 'C=O with strong C–O and no O–H: an ester.' },
    { key: 'ethylamine', options: ['ethylamine', 'ethanol', 'hexane'], at: [3372, 3290], why: 'Two sharper, weaker N–H bands instead of one broad O–H.' },
    { key: 'nitrile', options: ['nitrile', 'butyne', 'ethylamine'], at: [2248], why: 'A sharp band near 2250 is C≡N. But-1-yne would also need a tall ≡C–H band near 3310.' },
    { key: 'hexene', options: ['hexene', 'hexane', 'ethanol'], at: [1642, 3080, 910], why: 'C=C near 1640 (and C–H just above 3000) separates the alkene from the alkane.' },
    { key: 'ethanamide', options: ['ethanamide', 'ethylamine', 'ethanoic'], at: [1672], why: 'N–H bands and a C=O together: an amide.' },
  ];
  const PRINTS = [['propan1ol', 'propan2ol', 'ethanol'], ['ethanoic', 'propanoic'], ['propanal', 'ethanal', 'propanone']];

  // ---- oxidising ethanol with acidified dichromate ----------------------------------------
  function reaction(method, minutes) {
    if (method === 'distil') return minutes <= 0 ? [['ethanol', 1]] : [['ethanal', 0.96], ['ethanol', 0.04]];
    const k1 = 1 / 5, k2 = 1 / 3.5;
    const e = Math.exp(-k1 * minutes), a = k1 / (k2 - k1) * (Math.exp(-k1 * minutes) - Math.exp(-k2 * minutes));
    return [['ethanol', e], ['ethanal', a], ['ethanoic', Math.max(0, 1 - e - a)]];
  }
  const mainPart = parts => parts.reduce((a, p) => (p[1] > a[1] ? p : a))[0];

  const api = { SPRINGS, reduced, wavenumber, TABLE, C, get, transmittance, bandAt, bonds, READ, MYSTERIES, PRINTS, reaction, mainPart };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.IRModel = api;
})(typeof window !== 'undefined' ? window : this);
