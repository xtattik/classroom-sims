// Walkthrough for a student who has never met electron shells or ions.
(function (root) {
  'use strict';
  const D = () => root.AtomDraw;
  const view = { yaw: 0.6, pitch: -0.45 };
  const salt = (() => root.AtomModel && root.AtomModel.LATTICES.NaCl.make(3));
  const intro = [
    { t: 'What is in an atom', p: '<p>An atom has a tiny <b>nucleus</b> in the middle with a <b>positive</b> charge, and <b>negative</b> <b>electrons</b> around it. A neutral atom has the same number of each, so the charges cancel.</p><p>The number on the nucleus is the <b>atomic number</b>: how many protons it has.</p>',
      fig(g) { D().atom(500, 320, [2, 4], { z: 6, sym: 'C' }); g.text('carbon: 6 positive in the middle, 6 electrons around it', 500, 520, 24, '#ffd166', 'center', 750); } },
    { t: 'Electrons sit in shells', p: '<p>Electrons are arranged in <b>shells</b>. Think of rows of seats around a stage: the front row fills first.</p><p>Shell 1 holds <b>2</b>, shell 2 holds <b>8</b>, shell 3 holds <b>8</b> (for the first 20 elements). Sodium has 11 electrons, so it is written <b>2, 8, 1</b>.</p>',
      fig(g) { D().atom(500, 320, [2, 8, 1], { z: 11, sym: 'Na' }); g.text('sodium: 2, 8, 1', 500, 520, 28, '#ffd166', 'center', 800); },
      ask: ['Fluorine has 9 electrons. How are they arranged?', ['9', '2, 7', '7, 2'], 1, 'Two fill the first shell and the other 7 go in the second.'] },
    { t: 'A full outer shell is stable', p: '<p>Atoms with a <b>full outer shell</b> hardly react at all. These are the noble gases, such as neon (2, 8).</p><p>Other atoms can get a full outer shell by <b>losing</b>, <b>gaining</b> or <b>sharing</b> electrons.</p>',
      fig(g) { D().atom(260, 310, [2, 8], { z: 10, sym: 'Ne' }); D().atom(740, 310, [2, 8, 7], { z: 17, sym: 'Cl', slots: [0, 0, 8] }); g.text('neon: full', 260, 500, 24, '#6fdc8c', 'center', 750); g.text('chlorine: one seat empty', 740, 500, 24, '#ffb36b', 'center', 750); } },
    { t: 'Ions: atoms with a charge', p: '<p>If sodium <b>loses</b> its 1 outer electron, it has 11 positives but only 10 negatives. It is now a <b>positive ion</b>, Na⁺.</p><p>If chlorine <b>gains</b> 1, it has 17 positives and 18 negatives: a <b>negative ion</b>, Cl⁻.</p>',
      fig(g) { D().atom(270, 310, [2, 8], { z: 11, sym: 'Na' }); D().atom(730, 310, [2, 8, 8], { z: 17, sym: 'Cl', given: 1 }); g.text('Na⁺', 270, 510, 34, D().POS, 'center', 800); g.text('Cl⁻', 730, 510, 34, D().NEG, 'center', 800); },
      ask: ['Magnesium is 2, 8, 2. What will it most likely do?', ['Gain 6 electrons', 'Lose 2 electrons', 'Nothing'], 1, 'Losing 2 is much easier than gaining 6, and leaves a full shell of 8.'] },
    { t: 'Opposites attract, in every direction', p: '<p>Positive and negative ions attract. That attraction is the <b>ionic bond</b>.</p><p>It does not point at just one partner. A Na⁺ pulls on <b>every</b> Cl⁻ around it, so ions keep stacking into a huge repeating pattern called a <b>crystal lattice</b>. There are <b>no separate molecules</b>.</p>',
      fig(g, clock) { D().lattice(salt(), { key: 'NaCl', x: 500, y: 330, size: 440, yaw: view.yaw + clock * 0.15, pitch: view.pitch, links: true, labels: root.Stage.on('labels'), pick: -1, cache: {} }); g.text('a tiny piece of a salt crystal', 500, 600, 22, '#ffd166', 'center', 750); },
      ask: ['A salt grain contains…', ['Billions of separate NaCl pairs', 'One huge lattice of Na⁺ and Cl⁻ ions', 'Neutral Na and Cl atoms'], 1, 'NaCl tells you the ratio of ions, 1 to 1. It does not mean they come in pairs.'] },
  ];
  root.AtomLessons = { intro };
})(window);
