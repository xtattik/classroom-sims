// Mitosis Lab model: where everything in a dividing cell is at time u.
// u runs from 0 to 6, one unit per stage: interphase, prophase, metaphase, anaphase, telophase, two new cells.
(function (root) {
  'use strict';
  const STAGES = [
    { key: 'inter', name: 'Interphase', hook: 'getting ready', secs: 10, look: 'there is one cell, and its DNA is loose threads inside a whole nucleus',
      what: 'The cell grows and does its normal job. Then it <b>copies all of its DNA</b>. The DNA is long, loose threads inside the nucleus, so you can’t see separate chromosomes yet.',
      why: 'Each new cell will need a full set of instructions. If the cell shared its DNA without copying it, each new cell would get only part of the set.',
      extra: 'Scientists split interphase into G1 (growing), S (copying the DNA) and G2 (final checks). Interphase comes <b>before</b> mitosis, so it is not one of its stages.' },
    { key: 'pro', name: 'Prophase', hook: 'prepare', secs: 9, look: 'the chromosomes are short and thick, but they are not in a line',
      what: 'The threads coil up into short, thick <b>chromosomes</b>. Each one is two identical copies joined together, so it can look like an X. The nucleus breaks down and <b>fibres</b> start to grow.',
      why: 'Long threads would tangle and snap. Short, coiled chromosomes are much easier to move, like winding up a garden hose before you carry it.',
      extra: 'The two joined copies are <b>chromatids</b>, and they meet at the <b>centromere</b>. The time when fibres attach to them is often called <b>prometaphase</b>.' },
    { key: 'meta', name: 'Metaphase', hook: 'middle', secs: 7, look: 'the chromosomes are in a line across the middle',
      what: 'The fibres move the chromosomes until they <b>line up across the middle</b> of the cell. Every chromosome is held by fibres from both ends.',
      why: 'Lining up makes the sharing fair. With one copy facing each end, each new cell will get one copy of every chromosome.',
      extra: 'The cell checks that every chromosome is attached to both ends before it goes on. All the fibres together are called the <b>spindle</b>.' },
    { key: 'ana', name: 'Anaphase', hook: 'apart', secs: 7, look: 'two groups of chromosomes are moving to opposite ends',
      what: 'The two copies of each chromosome come <b>apart</b>. The fibres get shorter and pull one copy to each end of the cell. The chromosomes bend into a V shape as they are pulled.',
      why: 'Both ends now have the same set of instructions. The copies have to be far apart before the cell can split safely.',
      extra: 'As soon as the copies come apart, each one counts as a chromosome. So for a short time this cell has 8 chromosomes, not 4.' },
    { key: 'telo', name: 'Telophase', hook: 'two nuclei', secs: 7, look: 'there are two nuclei in one cell',
      what: 'A <b>new nucleus</b> forms around each group of chromosomes. The chromosomes uncoil into loose threads again, and the fibres disappear.',
      why: 'A nucleus protects the DNA. Uncoiled DNA can be read again, so each new cell can start using its instructions.',
      extra: 'Telophase is roughly prophase in reverse.' },
    { key: 'two', name: 'Two new cells', hook: 'split', secs: 7, look: 'there are two separate cells, each with its own nucleus',
      what: 'The cell splits into two <b>daughter cells</b>. They have the same DNA as each other, and the same DNA as the parent cell.',
      why: 'Now there are two working cells where there was one. That is how your body grows, and how it replaces cells that are damaged or worn out.',
      extra: 'This split is called <b>cytokinesis</b>. It overlaps with telophase, and it is the splitting of the cell, not of the nucleus.' },
  ];
  // In an animal cell the middle pinches in. A plant cell has a stiff wall, so it builds a new wall instead.
  const SPLIT = {
    animal: 'An animal cell <b>pinches in</b> at the middle, like a balloon squeezed with a string.',
    plant: 'A plant cell has a stiff wall, so it can’t pinch. It <b>builds a new wall</b> across the middle instead.',
  };
  // Parts of each stage that show it clearly (for still pictures and quizzes).
  const CLEAR = [[0.6, 0.95], [1.38, 1.55], [2.45, 2.95], [3.45, 3.85], [4.6, 4.8], [5.97, 6]];
  const stageAt = u => Math.min(5, Math.max(0, Math.floor(u)));

  const N = 4, LEN = [80, 68, 58, 48];
  const PLATE = (() => { let y = -(LEN.reduce((a, b) => a + b) + 3 * 17) / 2; return LEN.map(l => { const c = y + l / 2; y += l + 17; return c; }); })();
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (u, a, b) => { const t = Math.min(1, Math.max(0, (u - a) / (b - a))); return t * t * (3 - 2 * t); };

  // fault: undefined, 'nocopy', 'nofibres', 'lopsided' or 'nosplit'
  function state(u, kind, fault) {
    const plant = kind === 'plant', stuck = fault === 'nofibres';
    const stretch = stuck ? 0 : seg(u, 3.2, 4.2), split = stuck || fault === 'nosplit' ? 0 : seg(u, 4.75, 5.7), apart = plant ? 0 : split * seg(u, 5.6, 5.95);
    const s = {
      u, plant, fault, stretch, split, apart,
      size: lerp(0.88, 1, seg(u, 0, 0.5)),
      copy: fault === 'nocopy' ? 0 : seg(u, 0.35, 0.85),
      coil: seg(u, 1, 1.45) * (stuck ? 1 : 1 - seg(u, 4.45, 5.4)),
      nucleus: 1 - seg(u, 1.45, 1.8),
      poles: seg(u, 0.95, 1.7),
      fibres: stuck ? 0 : seg(u, 1.5, 1.95) * (1 - seg(u, 4.1, 4.5)),
      line: stuck ? 0 : seg(u, 1.75, 2.4),
      sep: stuck ? 0 : seg(u, 3.05, 3.9),
      newNucleus: stuck ? 0 : seg(u, 4.1, 4.6),
    };
    if (plant) { s.hw = lerp(265, 305, stretch) * s.size; s.hh = 185; s.d = 105 * stretch + 48 * split; s.R = 0; s.neck = 0; }
    else {
      s.R = lerp(lerp(222, 195, stretch), 150, split) * s.size; s.d = 90 * stretch + 80 * split + 20 * apart;
      s.neck = split >= 1 ? 0 : s.R * (1 - split * split);
    }
    s.pole = lerp(plant ? 205 : 172, s.d + (plant ? 95 : 62), stretch);
    s.nucR = 70;
    return s;
  }
  // Which end copy 0 and copy 1 of chromosome k go to (-1 left, 1 right).
  function sides(k, fault) {
    if (fault === 'nocopy') return [k % 2 ? 1 : -1];
    if (fault === 'lopsided' && k === 1) return [1, 1];
    return [-1, 1];
  }
  // Chromosomes that end up in each nucleus.
  function outcome(fault) {
    if (fault === 'nofibres') return { cells: 1, nuclei: [N] };
    const n = [0, 0];
    for (let k = 0; k < N; k++) sides(k, fault).forEach(s => { n[s < 0 ? 0 : 1]++; });
    return { cells: fault === 'nosplit' ? 1 : 2, nuclei: n };
  }
  const daughters = rounds => Math.pow(2, rounds);

  // A field of onion root tip cells, seen down a microscope. Most are in interphase, as in a real root tip.
  const MIX = { inter: 19, pro: 4, meta: 3, ana: 2, telo: 2 };
  function field(random) {
    const list = Object.entries(MIX).flatMap(([k, n]) => Array(n).fill(k));
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
    return list.map(k => { const i = STAGES.findIndex(s => s.key === k), [a, b] = k === 'pro' ? [1.4, 1.65] : CLEAR[i]; return { stage: i, u: a + (b - a) * random(), tilt: (random() - 0.5) * 0.4 }; });
  }
  // How many cards at the start of an order are right.
  const rightSoFar = order => { let i = 0; while (i < order.length && order[i] === i) i++; return i; };

  const api = { STAGES, SPLIT, CLEAR, N, LEN, PLATE, MIX, stageAt, lerp, seg, state, sides, outcome, daughters, field, rightSoFar };
  root.MitosisModel = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window === 'undefined' ? {} : window);
