// Polymer Lab: monomers, and how cross-links change what heat and pulling do. No drawing here.
(function (root) {
  'use strict';
  const MONOMERS = {
    ethene: { name: 'ethene', side: 'H', polymer: 'polyethene', also: 'also called polyethylene or polythene', use: 'bags, milk bottles and cling wrap' },
    propene: { name: 'propene', side: 'CH₃', polymer: 'polypropene', also: 'also called polypropylene, PP', use: 'lunch boxes, rope and bottle caps' },
    chloroethene: { name: 'chloroethene (vinyl chloride)', side: 'Cl', polymer: 'polychloroethene', also: 'usually called polyvinyl chloride, or PVC', use: 'water pipes and cable covers' },
  };
  // Cross-links: none, few or many. grip: which beads on neighbouring chains are joined (every nth bead).
  const LINKS = { none: { name: 'No cross-links', kind: 'thermoplastic', every: 0 }, few: { name: 'A few cross-links', kind: 'elastic (like rubber)', every: 9 }, many: { name: 'Many cross-links', kind: 'thermosetting plastic', every: 3 } };
  const TEMPS = [20, 150, 350];
  function heat(links, T) {
    if (T >= 300) return { melt: links === 'none' ? 1 : 0, char: 1, text: 'It breaks down, blackens and smokes. The chains themselves are breaking.' };
    if (T >= 130) return links === 'none' ? { melt: 1, char: 0, text: 'It melts. The chains slide past each other and it flows.' }
      : links === 'few' ? { melt: 0, char: 0, text: 'It doesn’t melt. The chains wriggle more, but the cross-links hold them together.' } : { melt: 0, char: 0, text: 'It stays hard and keeps its shape. The chains are locked in place.' };
    return { melt: 0, char: 0, text: links === 'none' ? 'Solid. The chains lie side by side and hold each other weakly.' : links === 'few' ? 'Solid, but soft and bendy.' : 'Solid, hard and stiff.' };
  }
  const PULL = { none: { stretch: 'slides', text: 'It stretches and stays stretched. The chains slid past each other.' }, few: { stretch: 'springs', text: 'It stretches a long way, then springs back. The cross-links pull the chains home.' }, many: { stretch: 'snaps', text: 'It hardly stretches, then snaps. The chains can’t move.' } };
  // Cross-links between chain c and chain c + 1, as [c, bead].
  function joins(links, chains, beads) { const e = LINKS[links].every, out = []; if (e) for (let c = 0; c < chains - 1; c++) for (let i = 2 + (c * 4) % e; i < beads - 1; i += e) out.push([c, i]); return out; }
  root.PolymerModel = { MONOMERS, LINKS, TEMPS, heat, PULL, joins };
  if (typeof module !== 'undefined') module.exports = root.PolymerModel;
})(typeof window === 'undefined' ? {} : window);
