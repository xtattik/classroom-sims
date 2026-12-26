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
    { t: 'A “full” outer shell is a stable one', p: '<p>The noble gases, such as neon (2, 8) and argon (2, 8, 8), hardly react at all. Other atoms can end up like them by <b>losing</b>, <b>gaining</b> or <b>sharing</b> electrons.</p><p>We call this a <b>full outer shell</b>, but what we really mean is <b>stable</b>: low in energy and unlikely to change. That happens with <b>8</b> outer electrons (2 for the first shell). From the 3rd shell on, a shell can actually hold <b>more</b> than 8, so “full” is a nickname. The Stage 6 tabs show why.</p>',
      fig(g) { D().atom(260, 310, [2, 8], { z: 10, sym: 'Ne' }); D().atom(740, 310, [2, 8, 7], { z: 17, sym: 'Cl', slots: [0, 0, 8] }); g.text('neon: stable with 8', 260, 500, 24, '#6fdc8c', 'center', 750); g.text('chlorine: one short of 8', 740, 500, 24, '#ffb36b', 'center', 750); } },
    { t: 'Ions: atoms with a charge', p: '<p>If sodium <b>loses</b> its 1 outer electron, it has 11 positives but only 10 negatives. It is now a <b>positive ion</b>, Na⁺.</p><p>If chlorine <b>gains</b> 1, it has 17 positives and 18 negatives: a <b>negative ion</b>, Cl⁻.</p>',
      fig(g) { D().atom(270, 310, [2, 8], { z: 11, sym: 'Na' }); D().atom(730, 310, [2, 8, 8], { z: 17, sym: 'Cl', given: 1 }); g.text('Na⁺', 270, 510, 34, D().POS, 'center', 800); g.text('Cl⁻', 730, 510, 34, D().NEG, 'center', 800); },
      ask: ['Magnesium is 2, 8, 2. What will it most likely do?', ['Gain 6 electrons', 'Lose 2 electrons', 'Nothing'], 1, 'Losing 2 is much easier than gaining 6, and leaves a stable shell of 8.'] },
    { t: 'Opposites attract, in every direction', p: '<p>Positive and negative ions attract. That attraction is the <b>ionic bond</b>.</p><p>It does not point at just one partner. A Na⁺ pulls on <b>every</b> Cl⁻ around it, so ions keep stacking into a huge repeating pattern called a <b>crystal lattice</b>. There are <b>no separate molecules</b>.</p>',
      fig(g, clock) { D().lattice(salt(), { key: 'NaCl', x: 500, y: 330, size: 440, yaw: view.yaw + clock * 0.15, pitch: view.pitch, links: true, labels: root.Stage.on('labels'), pick: -1, cache: {} }); g.text('a tiny piece of a salt crystal', 500, 600, 22, '#ffd166', 'center', 750); },
      ask: ['A salt grain contains…', ['Billions of separate NaCl pairs', 'One huge lattice of Na⁺ and Cl⁻ ions', 'Neutral Na and Cl atoms'], 1, 'NaCl tells you the ratio of ions, 1 to 1. It does not mean they come in pairs.'] },
  ];
  // ---- Stage 6: inside one shell ------------------------------------------------------------
  const SUBS = [['3s', 1, 430, '#ff8a7a'], ['3p', 3, 320, '#ffd166'], ['3d', 5, 180, '#6fdc8c']];
  function argon(g, hi) {
    const d = D(), c = g.ctx; c.save(); c.translate(500, 300); c.scale(1.9, 1.9); c.translate(-500, -330);
    d.atom(500, 330, [2, 8, 8], { z: 18, sym: 'Ar' });
    if (hi) { d.ring(500, 330, d.rad(2), '#ffd166', 3); g.text('3rd shell', 500, 330 - d.rad(2) - 14, 12, '#ffd166', 'center', 800); }
    c.restore();
  }
  // the three sub-shells on an energy scale. o: { boxes, fill: electrons in each, fours }
  function levels(g, o) {
    g.line([[120, 520], [120, 110]], '#9fb4c6', 2); g.line([[112, 124], [120, 110], [128, 124]], '#9fb4c6', 2); g.text('energy', 120, 92, 17, '#9fb4c6');
    g.text('inside the 3rd shell', 500, 70, 26, '#ffd166', 'center', 800);
    SUBS.forEach(([name, n, y, col], i) => {
      g.text(name, 220, y, 30, col, 'center', 800);
      if (!o.boxes) g.box(280, y - 6, 300, 12, 6, col);
      else for (let k = 0; k < n; k++) {
        const x = 280 + k * 66, e = o.fill ? (k < o.fill[i] ? 1 : 0) + (k < o.fill[i] - n ? 1 : 0) : 0;
        g.box(x, y - 30, 58, 60, 8, e ? '#2f6f8f' : '#24384c');
        if (e) g.text('↑', x + (e === 2 ? 19 : 29), y, 36, '#ffd166', 'center', 800);
        if (e === 2) g.text('↓', x + 40, y, 36, '#ffd166', 'center', 800);
      }
      if (o.boxes) g.text(`${n} × 2 = ${n * 2}`, 280 + n * 66 + 60, y, 19, '#cfe3ef');
    });
    if (o.fours) { g.text('4s', 800, 250, 30, '#6cc3ff', 'center', 800); g.box(690, 274, 220, 12, 6, '#6cc3ff'); g.line([[725, 180], [950, 180]], '#6fdc8c', 2, [5, 7]); g.text('lower than 3d', 800, 316, 18, '#cfe3ef'); }
  }
  const inside = [
    { t: 'Start with the shell model', p: '<p>Here is argon the way you know it: three shells, <b>2, 8, 8</b>. This is called the <b>Bohr model</b>, and it works well for a lot of chemistry.</p><p>But the 3rd shell can hold up to <b>18</b> electrons. So why is argon, with only 8 there, so stable? Let’s look inside that shell.</p>',
      fig(g) { argon(g, true); g.text('argon: 2, 8, 8', 500, 580, 28, '#ffd166', 'center', 800); } },
    { t: 'A shell has sub-shells', p: '<p>The 3rd shell is really <b>three sub-shells</b>, named <b>s</b>, <b>p</b> and <b>d</b>. So we call them 3s, 3p and 3d.</p><p>They do <b>not</b> have the same energy: 3s is lowest, then 3p, then 3d. Think of one floor of a building that has three small steps in it.</p><p class="small">The 1st shell has only s, the 2nd has s and p, the 3rd has s, p and d, and the 4th adds f.</p>',
      fig(g) { levels(g, {}); },
      ask: ['Which sub-shell of the 3rd shell fills first?', ['3d', '3s', 'All at once'], 1, 'Electrons take the lowest energy available first.'] },
    { t: 'A sub-shell has orbitals', p: '<p>Each sub-shell is split again into <b>orbitals</b>, drawn here as boxes. An orbital is a region where an electron is likely to be found.</p><p>Every orbital holds <b>at most 2</b> electrons. s has 1 orbital, p has 3 and d has 5.</p>',
      fig(g) { levels(g, { boxes: true }); g.text('2 + 6 + 10 = 18 electrons', 500, 580, 28, '#ffd166', 'center', 800); },
      ask: ['How many electrons can a p sub-shell hold?', ['2', '3', '6'], 2, 'Three orbitals with 2 electrons in each.'] },
    { t: 'Spin: up and down', p: '<p>The two electrons sharing an orbital differ in one property, called <b>spin</b>. Scientists record it as <b>up (↑)</b> or <b>down (↓)</b>. It is not really a ball spinning; all you need here is that there are two kinds.</p><p>A pair in one box is always one ↑ and one ↓. In a sub-shell, electrons spread out, one per box, before they pair up.</p>',
      fig(g) { levels(g, { boxes: true, fill: [2, 4, 0] }); g.text('sulfur’s 3rd shell: 3s² 3p⁴', 500, 580, 28, '#ffd166', 'center', 800); },
      ask: ['In “3p⁴”, what does the 4 tell you?', ['The shell number', 'There are 4 electrons in 3p', 'There are 4 orbitals'], 1, '3 is the shell, p is the sub-shell, and the small 4 counts the electrons.'] },
    { t: 'So why is 8 stable?', p: '<p>Argon has <b>3s and 3p completely filled</b>: 2 + 6 = <b>8</b>. The next space, 3d, is noticeably higher in energy.</p><p>That is what a “full outer shell” of 8 really is: a filled s and p. It is stable, even though the shell still has room.</p>',
      fig(g) { levels(g, { boxes: true, fill: [2, 6, 0] }); g.text('argon: 2 + 6 = 8, and 3d is empty', 500, 580, 28, '#ffd166', 'center', 800); } },
    { t: 'Why the order gets tricky', p: '<p>Sub-shells from different shells <b>overlap</b> in energy. <b>4s</b> is a little lower than <b>3d</b>, so potassium and calcium put electrons in the 4th shell first: <b>2, 8, 8, 1</b> and <b>2, 8, 8, 2</b>.</p><p>After calcium, electrons go back and fill 3d. That is the ten elements from scandium to zinc.</p>',
      fig(g) { levels(g, { boxes: true, fill: [2, 6, 0], fours: true }); },
      ask: ['Why is potassium 2, 8, 8, 1 and not 2, 8, 9?', ['The 3rd shell can only hold 8', '4s is lower in energy than 3d', 'Potassium has no d sub-shell at all'], 1, 'The 3rd shell has room, but the next cheapest space is in 4s.'] },
  ];
  root.AtomLessons = { intro, inside };
})(window);
