// NMR Lab model. Chemical shifts are rounded typical values; splitting follows the n + 1 rule.
(function (root) {
  'use strict';
  // atoms: [label, x, y, carbonEnv or null, protonEnv or null]; bonds: [i, j, order]
  // c: { env: shift }   h: { env: [shift, number of H, neighbouring H] }
  const C = {
    ethanol: { name: 'Ethanol', formula: 'C2H6O', atoms: [['CH3', 0, 0, 'a', 'a'], ['CH2', 1, 0, 'b', 'b'], ['OH', 2, 0, null, 'c']], bonds: [[0, 1], [1, 2]],
      c: { a: 18, b: 58 }, h: { a: [1.2, 3, 2], b: [3.7, 2, 3], c: [2.6, 1, 0] } },
    propan1ol: { name: 'Propan-1-ol', formula: 'C3H8O', atoms: [['CH3', 0, 0, 'a', 'a'], ['CH2', 1, 0, 'b', 'b'], ['CH2', 2, 0, 'c', 'c'], ['OH', 3, 0, null, 'd']], bonds: [[0, 1], [1, 2], [2, 3]],
      c: { a: 10, b: 26, c: 64 }, h: { a: [0.9, 3, 2], b: [1.6, 2, 5], c: [3.6, 2, 2], d: [2.3, 1, 0] } },
    propan2ol: { name: 'Propan-2-ol', formula: 'C3H8O', atoms: [['CH3', 0, 0, 'a', 'a'], ['CH', 1, 0, 'b', 'b'], ['CH3', 2, 0, 'a', 'a'], ['OH', 1, -1, null, 'c']], bonds: [[0, 1], [1, 2], [1, 3]],
      c: { a: 25, b: 64 }, h: { a: [1.2, 6, 1], b: [4.0, 1, 6], c: [2.2, 1, 0] } },
    tbutanol: { name: '2-Methylpropan-2-ol', formula: 'C4H10O', atoms: [['CH3', 0, 0, 'a', 'a'], ['C', 1, 0, 'b', null], ['CH3', 2, 0, 'a', 'a'], ['OH', 1, -1, null, 'b'], ['CH3', 1, 1, 'a', 'a']], bonds: [[0, 1], [1, 2], [1, 3], [1, 4]],
      c: { a: 31, b: 69 }, h: { a: [1.3, 9, 0], b: [2.0, 1, 0] } },
    propanone: { name: 'Propanone', formula: 'C3H6O', atoms: [['CH3', 0, 0, 'a', 'a'], ['C', 1, 0, 'b', null], ['CH3', 2, 0, 'a', 'a'], ['O', 1, -1, null, null]], bonds: [[0, 1], [1, 2], [1, 3, 2]],
      c: { a: 31, b: 207 }, h: { a: [2.2, 6, 0] } },
    propanal: { name: 'Propanal', formula: 'C3H6O', atoms: [['CH3', 0, 0, 'a', 'a'], ['CH2', 1, 0, 'b', 'b'], ['CH', 2, 0, 'c', 'c'], ['O', 2, -1, null, null]], bonds: [[0, 1], [1, 2], [2, 3, 2]],
      c: { a: 6, b: 37, c: 203 }, h: { a: [1.1, 3, 2], b: [2.5, 2, 4], c: [9.8, 1, 2] } },
    ethanoic: { name: 'Ethanoic acid', formula: 'C2H4O2', atoms: [['CH3', 0, 0, 'a', 'a'], ['C', 1, 0, 'b', null], ['O', 1, -1, null, null], ['OH', 2, 0, null, 'b']], bonds: [[0, 1], [1, 2, 2], [1, 3]],
      c: { a: 21, b: 178 }, h: { a: [2.1, 3, 0], b: [11.5, 1, 0] } },
    ester: { name: 'Ethyl ethanoate', formula: 'C4H8O2', atoms: [['CH3', 0, 0, 'a', 'a'], ['C', 1, 0, 'b', null], ['O', 1, -1, null, null], ['O', 2, 0, null, null], ['CH2', 3, 0, 'c', 'b'], ['CH3', 4, 0, 'd', 'c']], bonds: [[0, 1], [1, 2, 2], [1, 3], [3, 4], [4, 5]],
      c: { a: 21, b: 171, c: 60, d: 14 }, h: { a: [2.0, 3, 0], b: [4.1, 2, 3], c: [1.3, 3, 2] } },
    mpropanoate: { name: 'Methyl propanoate', formula: 'C4H8O2', atoms: [['CH3', 0, 0, 'a', 'a'], ['CH2', 1, 0, 'b', 'b'], ['C', 2, 0, 'c', null], ['O', 2, -1, null, null], ['O', 3, 0, null, null], ['CH3', 4, 0, 'd', 'c']], bonds: [[0, 1], [1, 2], [2, 3, 2], [2, 4], [4, 5]],
      c: { a: 9, b: 28, c: 175, d: 52 }, h: { a: [1.1, 3, 2], b: [2.3, 2, 3], c: [3.7, 3, 0] } },
    butanone: { name: 'Butanone', formula: 'C4H8O', atoms: [['CH3', 0, 0, 'a', 'a'], ['C', 1, 0, 'b', null], ['O', 1, -1, null, null], ['CH2', 2, 0, 'c', 'b'], ['CH3', 3, 0, 'd', 'c']], bonds: [[0, 1], [1, 2, 2], [1, 3], [3, 4]],
      c: { a: 29, b: 209, c: 37, d: 8 }, h: { a: [2.1, 3, 0], b: [2.5, 2, 3], c: [1.1, 3, 2] } },
  };
  const get = k => C[k];
  const signals = (k, nuc) => Object.keys(C[k][nuc]).length;
  const pascal = n => { let r = [1]; for (let i = 0; i < n; i++) r = [1, ...r.slice(1).map((v, j) => v + r[j]), 1]; return r; };
  const SPLIT_NAMES = ['singlet', 'doublet', 'triplet', 'quartet', 'quintet', 'sextet', 'septet'];
  const C_TABLE = [['C–C (alkyl)', 5, 50], ['C–O', 50, 90], ['C=C', 90, 150], ['C=O acid or ester', 160, 185], ['C=O aldehyde or ketone', 190, 220]];
  const H_TABLE = [['CH₃, CH₂ (alkyl)', 0.7, 1.7], ['H next to C=O', 2.0, 2.7], ['H–C–O', 3.3, 4.3], ['O–H (alcohol, varies)', 1, 6], ['CHO', 9.4, 10], ['COOH', 9, 13]];
  const ENV = ['ethanol', 'propanone', 'propan2ol', 'propan1ol', 'tbutanol', 'ester', 'butanone'];
  const ASSIGN_C = ['ethanol', 'propan1ol', 'propanal', 'ester', 'butanone'];
  const ASSIGN_H = ['ethanol', 'propan2ol', 'ester', 'mpropanoate', 'propanal'];
  const MYSTERIES = [
    { key: 'propan2ol', options: ['propan2ol', 'propan1ol', 'tbutanol'], why: 'A 6H doublet and a 1H septet: two identical CH₃ groups on one CH.' },
    { key: 'ester', options: ['ester', 'mpropanoate', 'butanone'], why: 'The CH₂ quartet is at 4.1, so it sits on the O. The lone CH₃ singlet is next to C=O.' },
    { key: 'mpropanoate', options: ['mpropanoate', 'ester', 'butanone'], why: 'The 3H singlet at 3.7 is an O–CH₃.' },
    { key: 'butanone', options: ['butanone', 'ester', 'propanal'], why: 'A carbon near 209 is a ketone or aldehyde, and there is no CHO proton near 9.8.' },
    { key: 'propanal', options: ['propanal', 'propanone', 'ethanoic'], why: 'The proton near 9.8 is CHO.' },
    { key: 'tbutanol', options: ['tbutanol', 'propan2ol', 'propanone'], why: 'Only two carbon signals, and nine identical protons with no neighbours.' },
    { key: 'ethanoic', options: ['ethanoic', 'propanone', 'ethanol'], why: 'The proton past 11 is COOH.' },
    { key: 'propan1ol', options: ['propan1ol', 'propan2ol', 'ethanol'], why: 'Three carbon signals and a chain of splitting: CH₃, CH₂, CH₂O.' },
  ];
  const api = { C, get, signals, pascal, SPLIT_NAMES, C_TABLE, H_TABLE, ENV, ASSIGN_C, ASSIGN_H, MYSTERIES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NMRModel = api;
})(typeof window !== 'undefined' ? window : this);
