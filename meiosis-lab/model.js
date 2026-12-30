// Meiosis Lab model: 2 pairs of chromosomes (long = pair 0, short = pair 1), 8 chromatids.
// A chromatid is { pair, home, sis, segs }: home is the parent its centromere came from, segs the parent each piece came from ('m' or 'p').
(function (root, make) { const m = make(); if (typeof module === 'object') module.exports = m; else root.MeioModel = m; })(this, function () {
  'use strict';
  const STAGES = ['Before copying', 'DNA copied', 'Prophase I', 'Metaphase I', 'Anaphase I', 'Two cells', 'Metaphase II', 'Anaphase II', 'Four cells'];
  // opts: { cross: bool, flip: [0|1, 0|1], fault: null | 'I' | 'II' }. flip[k] = 1 puts the father's chromosome of pair k on the left.
  // The fault always happens to the short pair; in meiosis II it happens in the left cell.
  function chromatids(opts) {
    const o = opts || {}, flip = o.flip || [0, 0], out = [];
    for (let pair = 0; pair < 2; pair++) for (let h = 0; h < 2; h++) for (let sis = 0; sis < 2; sis++) {
      const home = h ? 'p' : 'm', side = h ^ flip[pair]; // side 0 = left
      const segs = [home, home, home];
      // The two inner chromatids of the long pair swap their tips.
      if (o.cross && pair === 0 && sis === (side ? 0 : 1)) segs[2] = h ? 'm' : 'p';
      const cell1 = o.fault === 'I' && pair === 1 ? 0 : side;
      const half = o.fault === 'II' && pair === 1 && cell1 === 0 ? 0 : sis;
      out.push({ pair, home, sis, side, segs, cell1, cell2: cell1 * 2 + half });
    }
    return out;
  }
  const gametes = opts => { const g = [[], [], [], []]; chromatids(opts).forEach(c => g[c.cell2].push(c)); return g; };
  const key = g => [...g].sort((a, b) => a.pair - b.pair).map(c => c.pair + c.segs.join('')).join('-');
  const LET = { 0: ['A', 'B'], 1: ['D'] };
  const letters = c => { const f = (l, s) => (s === 'm' ? l : l.toLowerCase()); return c.pair ? [f('D', c.segs[0])] : [f('A', c.segs[0]), f('B', c.segs[2])]; };
  const label = g => [...g].sort((a, b) => a.pair - b.pair).map(c => letters(c).join('')).join(' ');
  const ways = n => 2 ** n;
  // Numbers of chromosomes after fertilisation by a normal gamete (2 chromosomes).
  const zygote = g => g.length + 2;
  return { STAGES, chromatids, gametes, key, letters, label, ways, zygote, LET };
});
