// Protein Factory model: the genetic code and what a change to the DNA does.
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.ProtModel = m; })(this, function () {
  'use strict';
  const B = 'UCAG', AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const NAMES = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', '*': 'STOP', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly' };
  const FULL = { Phe: 'phenylalanine', Leu: 'leucine', Ser: 'serine', Tyr: 'tyrosine', Cys: 'cysteine', Trp: 'tryptophan', Pro: 'proline', His: 'histidine', Gln: 'glutamine', Arg: 'arginine', Ile: 'isoleucine', Met: 'methionine', Thr: 'threonine', Asn: 'asparagine', Lys: 'lysine', Val: 'valine', Ala: 'alanine', Asp: 'aspartic acid', Glu: 'glutamic acid', Gly: 'glycine' };
  const amino = codon => NAMES[AA[B.indexOf(codon[0]) * 16 + B.indexOf(codon[1]) * 4 + B.indexOf(codon[2])]];
  // The coding strand reads like the mRNA, with T for U. This is the start of human beta-globin plus a stop codon.
  const CODING = 'ATGGTGCATCTGACTCCTGAGGAGAAGTAA';
  const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
  const template = coding => [...coding].map(b => PAIR[b]).join('');
  const RNA = { A: 'U', T: 'A', C: 'G', G: 'C' }; // template DNA base -> RNA base
  const mrna = coding => coding.replace(/T/g, 'U');
  const ANTI = { A: 'U', U: 'A', C: 'G', G: 'C' };
  const anticodon = codon => [...codon].map(b => ANTI[b]).join('');
  const codons = coding => mrna(coding).match(/.{3}/g) || [];
  // Amino acids up to the first stop. stopped is false when the ribosome runs off the end.
  function translate(coding) { const out = []; for (const c of codons(coding)) { const a = amino(c); if (a === 'STOP') return { chain: out, stopped: true }; out.push(a); } return { chain: out, stopped: false }; }
  function change(coding, kind, i, base) { return kind === 'swap' ? coding.slice(0, i) + base + coding.slice(i + 1) : kind === 'insert' ? coding.slice(0, i) + base + coding.slice(i) : coding.slice(0, i) + coding.slice(i + 1); }
  // What a single change did: same, start, silent, nonsense, missense, stoplost, frameshift.
  function effect(before, kind, i, base) {
    const after = change(before, kind, i, base); if (after === before) return 'same';
    if (!mrna(after).startsWith('AUG')) return 'start';
    const k = Math.floor(i / 3);
    if (kind !== 'swap') return 'frameshift';
    const a = amino(codons(before)[k]), b = amino(codons(after)[k]);
    return a === b ? 'silent' : b === 'STOP' ? 'nonsense' : a === 'STOP' ? 'stoplost' : 'missense';
  }
  // The human CALCA gene: exons 1 to 6, spliced two ways.
  const SPLICE = { thyroid: [1, 2, 3, 4], nerve: [1, 2, 3, 5, 6] };
  return { amino, FULL, CODING, template, RNA, mrna, anticodon, codons, translate, change, effect, SPLICE, B };
});
