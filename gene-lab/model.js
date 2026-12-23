// Gene Cut and Paste Lab: restriction enzymes, matching ends, and what each choice does to the result.
(function (root) {
  'use strict';
  // Real enzymes and their real cutting sites. top and bottom: where each strand is cut inside the site.
  const ENZYMES = {
    eco: { name: 'EcoRI', site: 'GAATTC', top: 1, bottom: 5 },
    bam: { name: 'BamHI', site: 'GGATCC', top: 1, bottom: 5 },
    pst: { name: 'PstI', site: 'CTGCAG', top: 5, bottom: 1 },
  };
  const PAIR = { A: 'T', T: 'A', C: 'G', G: 'C' };
  const complement = s => [...s].map(b => PAIR[b]).join('');

  // A shortened insulin gene: start signal, a real stretch of the human gene, stop signal.
  const GENE = 'ATGTCCCTGCAGAAGCGTTAG';
  const HUMAN = 'TC' + 'GAATTC' + GENE + 'GAATTC' + 'TTGGATCCA';
  const GENE_AT = HUMAN.indexOf(GENE);

  // The plasmid ring. Angles in turns, clockwise from the top. The resistance gene covers part of the ring.
  const RING = { sites: { eco: 0, bam: 0.3, pst: 0.62 }, resistance: [0.52, 0.76] };

  const sites = (seq, key) => { const s = ENZYMES[key].site, out = []; for (let i = seq.indexOf(s); i >= 0; i = seq.indexOf(s, i + 1)) out.push(i); return out; };
  // Pieces after cutting: top strand runs [a, b), bottom strand runs [c, d).
  function digest(seq, key) {
    const e = ENZYMES[key], cuts = sites(seq, key), out = [];
    let a = 0, c = 0;
    cuts.forEach(i => { out.push({ a, b: i + e.top, c, d: i + e.bottom }); a = i + e.top; c = i + e.bottom; });
    out.push({ a, b: seq.length, c, d: seq.length });
    return out;
  }
  // What cutting the human DNA does to the gene: 'free', 'attached' or 'broken'.
  function geneAfter(key) {
    const end = GENE_AT + GENE.length, pieces = digest(HUMAN, key);
    const whole = pieces.findIndex(p => p.a <= GENE_AT && p.c <= GENE_AT && p.b >= end && p.d >= end);
    if (whole < 0) return 'broken';
    return whole > 0 && whole < pieces.length - 1 ? 'free' : 'attached';
  }
  const overhang = key => { const e = ENZYMES[key]; return e.site.slice(Math.min(e.top, e.bottom), Math.max(e.top, e.bottom)); };
  const endsMatch = (x, y) => overhang(x) === overhang(y) && (ENZYMES[x].top < ENZYMES[x].bottom) === (ENZYMES[y].top < ENZYMES[y].bottom);
  const breaksResistance = key => { const p = RING.sites[key]; return p > RING.resistance[0] && p < RING.resistance[1]; };

  // The whole experiment. Returns what a student would see in the tube, on the plate and in the tank.
  const GOOD = { gene: 'eco', plasmid: 'eco', glue: true, heat: true, antibiotic: true, tank: 'warm' };
  function outcome(choices) {
    const c = Object.assign({}, GOOD, choices), whole = geneAfter(c.gene) === 'free';
    const tube = !c.glue ? 'open' : whole && endsMatch(c.gene, c.plasmid) ? 'gene' : geneAfter(c.gene) === 'broken' && endsMatch(c.gene, c.plasmid) ? 'part' : 'empty';
    const taken = c.heat && tube !== 'open', resistant = taken && !breaksResistance(c.plasmid);
    const plate = !c.antibiotic ? 'lawn' : resistant ? 'colonies' : 'none';
    let tank = 'none';
    if (plate === 'none') tank = 'empty';
    else if (c.tank === 'warm' && tube === 'gene' && taken) tank = plate === 'lawn' ? 'trace' : 'lots';
    else if (c.tank === 'hot') tank = 'dead';
    return { tube, plate, tank };
  }
  const FAULTS = {
    ends: { name: 'Different scissors were used on the gene and the plasmid', set: { plasmid: 'bam' } },
    glue: { name: 'No ligase was added', set: { glue: false } },
    heat: { name: 'The bacteria never got the heat shock', set: { heat: false } },
    plate: { name: 'The plate had no antibiotic', set: { antibiotic: false } },
    tank: { name: 'The tank was far too hot', set: { tank: 'hot' } },
  };

  // Ordering task: each step, and the steps that must come before it.
  const STEPS = {
    gene: { name: 'Cut the insulin gene out of human DNA', needs: [] },
    ring: { name: 'Cut the plasmid open with the same enzyme', needs: [] },
    join: { name: 'Mix them, and seal the joins with ligase', needs: ['gene', 'ring'] },
    enter: { name: 'Put the plasmids into bacteria with a heat shock', needs: ['join'] },
    select: { name: 'Grow them on an antibiotic plate to find the ones with a plasmid', needs: ['enter'] },
    grow: { name: 'Grow a colony that has the gene in a big tank', needs: ['select'] },
    collect: { name: 'Collect and purify the insulin', needs: ['grow'] },
  };
  const WHY = {
    join: 'You can’t join pieces that haven’t been cut yet. Both the gene and the plasmid must be cut first.',
    enter: 'The plasmid goes into the bacteria only after the gene has been pasted into it.',
    select: 'An antibiotic plate finds the bacteria that took in a plasmid. So the plasmids must go in first.',
    grow: 'Don’t fill a tank before you know which bacteria have the plasmid. Most of them don’t.',
    collect: 'There is no insulin to collect until the bacteria have grown and made it.',
  };
  // Index of the first step placed too early, or -1 if the order works.
  const firstTooEarly = order => order.findIndex((k, i) => STEPS[k].needs.some(n => !order.slice(0, i).includes(n)));

  // Bacteria in the tank: at 37 °C they can double about every 20 minutes.
  const DOUBLINGS_PER_HOUR = 3;
  const cells = (hours, tank) => (tank === 'warm' ? Math.pow(2, DOUBLINGS_PER_HOUR * hours) : 1);

  const api = { ENZYMES, PAIR, complement, GENE, HUMAN, GENE_AT, RING, sites, digest, geneAfter, overhang, endsMatch, breaksResistance, GOOD, outcome, FAULTS, STEPS, WHY, firstTooEarly, cells };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GeneModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
