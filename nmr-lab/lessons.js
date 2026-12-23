// NMR Lab walkthroughs, written for a student who has never met NMR.
(function (root) {
  'use strict';
  const F = () => root.Lesson.Fig;
  function chain(g, labels, y, colours, x0) {
    labels.forEach((t, i) => { if (i) g.line([[x0 + (i - 1) * 140, y], [x0 + i * 140, y]], '#cfe3ef', 4); });
    labels.forEach((t, i) => { const c = colours && colours[i]; g.dot(x0 + i * 140, y, 38, c || '#3d6480'); g.text(t, x0 + i * 140, y, 21, c ? '#10202c' : '#fff', 'center', 800); });
  }
  // peaks: [shift, height, number of lines, label, colour]
  function spectrum(g, peaks, max, title, ticks) {
    const X = d => 130 + (max - d) / max * 740;
    g.box(70, 100, 860, 500, 16, '#f4efe2'); g.text(title, 500, 130, 18, '#40382a', 'center', 750);
    g.line([[120, 510], [890, 510]], '#40382a', 2);
    for (let d = 0; d <= max; d += ticks) g.text(String(d), X(d), 532, 14, '#40382a');
    g.text('chemical shift δ (ppm)', 500, 576, 15, '#40382a');
    peaks.forEach(([d, h, n, label, colour]) => {
      const rows = [1]; for (let i = 1; i < n; i++) rows.push(rows[i - 1] * (n - i) / i);
      const top = Math.max(...rows);
      rows.forEach((v, i) => { const x = X(d) + (i - (n - 1) / 2) * 9; g.line([[x, 510], [x, 510 - h * v / top]], colour || '#1f2a33', 4); });
      if (label) g.text(label, X(d), 490 - h, 16, colour || '#1f2a33', 'center', 800);
    });
  }
  const eth = [[58, 230, 1, 'CH₂', '#1565c0'], [18, 250, 1, 'CH₃', '#c2410c']];
  const ethH = [[3.7, 220, 4, 'CH₂: 2H, 4 lines', '#1565c0'], [2.6, 120, 1, 'OH: 1H', '#2b7a2b'], [1.2, 300, 3, 'CH₃: 3H, 3 lines', '#c2410c']];

  const intro = [
    { t: 'What is NMR for?', p: '<p><b>Nuclear magnetic resonance</b> tells you how the carbon and hydrogen atoms in a molecule are arranged. It is the most detailed of the common tools.</p>',
      fig(g) { F().flow(g, ['Unknown|compound', 'Strong magnet|+ radio waves', 'Signals from|each C or H', 'The|structure'], undefined, 250); } },
    { t: 'Nuclei act like tiny magnets', p: '<p>Some nuclei, including ¹H and ¹³C, behave like very small magnets. In a strong magnet they line up. A radio wave of just the right frequency <b>flips</b> them, and the machine records which frequency did it.</p>',
      fig(g, t) { g.box(150, 100, 700, 50, 8, '#8a3b3b'); g.box(150, 470, 700, 50, 8, '#35558a'); g.text('N', 500, 125, 24); g.text('S', 500, 495, 24); [280, 420, 560, 700].forEach((x, i) => { const flip = i === 2 && t % 4 > 2, d = flip ? 1 : -1; g.line([[x, 310 - 50 * d], [x, 310 + 50 * d]], '#ffd166', 7); g.line([[x - 14, 310 + 30 * d], [x, 310 + 50 * d], [x + 14, 310 + 30 * d]], '#ffd166', 6); }); g.text(t % 4 > 2 ? 'the right radio frequency flips one' : 'lined up with the magnet', 500, 420, 20, '#cfe3ef'); } },
    { t: 'Neighbours change the frequency', p: '<p>Electrons around an atom shield it a little from the magnet. An atom next to oxygen has less shielding than one next to only carbon, so it responds at a <b>different frequency</b>.</p><p>We report this as the <b>chemical shift</b>, δ, in ppm. So the shift is a clue to what the atom is attached to.</p>',
      fig(g) { chain(g, ['CH₃', 'CH₂', 'OH'], 230, ['#ff8f6b', '#6fc3ff', null], 360); F().lines(g, [['far from the O: small shift', 340, 22, '#ff8f6b'], ['next to the O: bigger shift', 385, 22, '#6fc3ff']]); },
      ask: ['Which carbon in ethanol should have the larger shift?', ['CH₃', 'CH₂ (next to O)'], 1, 'Oxygen pulls electrons away, so there is less shielding.'] },
    { t: 'The spectrum', p: '<p>Each <b>different kind</b> of atom gives its own peak. The scale runs from right to left, and 0 is a reference compound (TMS).</p><p>Ethanol has two different carbons, so its carbon spectrum has two peaks.</p>',
      fig(g) { spectrum(g, eth, 80, 'carbon-13 spectrum of ethanol', 10); },
      ask: ['A carbon spectrum has 3 peaks. What does that tell you?', ['3 carbons in total', '3 different kinds of carbon'], 1, 'Identical carbons share a peak, so there may be more than 3 carbons.'] },
  ];
  const env = [
    { t: 'What counts as "the same"?', p: '<p>Two atoms are in the same <b>environment</b> if you could swap them without the molecule looking any different.</p><p>In propan-2-ol the two CH₃ groups are mirror images: <b>one</b> carbon signal between them. The middle CH is different. So 2 carbon signals.</p>',
      fig(g) { chain(g, ['CH₃', 'CH', 'CH₃'], 300, ['#ff8f6b', '#6fc3ff', '#ff8f6b'], 360); chain(g, ['OH'], 170, null, 500); g.line([[500, 208], [500, 262]], '#cfe3ef', 4); g.text('same colour = same signal', 500, 440, 20, '#ffd166'); } },
    { t: 'Now count the hydrogens', p: '<p>The six H on the two CH₃ groups are all equivalent (one signal). The H on the middle carbon is another, and the O–H a third. <b>3 hydrogen signals.</b></p>',
      fig(g) { g.text('propan-2-ol', 500, 180, 26); g.text('6 H  +  1 H  +  1 H  =  3 signals', 500, 320, 30, '#ffd166', 'center', 800); },
      ask: ['Propanone is CH₃–CO–CH₃. How many hydrogen signals?', ['1', '2', '6'], 0, 'All six H are equivalent, so one signal.'] },
  ];
  const split = [
    { t: 'Why one peak becomes several', p: '<p>Hydrogens on the <b>next-door carbon</b> are tiny magnets too. Each can point up (adding a little to the field) or down (taking a little away).</p><p>With <b>one</b> neighbour there are two cases, so the peak splits into two.</p>',
      fig(g) { spectrum(g, [[2.5, 250, 2, 'two lines']], 5, 'one neighbour', 1); } },
    { t: 'Count the arrangements', p: '<p>With <b>two</b> neighbours: ↑↑, ↑↓, ↓↑, ↓↓. The middle two have the same effect, so you see <b>3 lines</b> with heights 1 : 2 : 1.</p><p>The rule: <b>n neighbours give n + 1 lines</b>.</p>',
      fig(g) { spectrum(g, [[2.5, 250, 3, '1 : 2 : 1']], 5, 'two neighbours', 1); },
      ask: ['A signal is from a CH₂ next to a CH₃. How many lines?', ['2', '3', '4'], 2, 'The CH₃ gives 3 neighbours, so 3 + 1 = 4.'] },
  ];
  const carbon = [
    { t: 'Match peaks to carbons', p: '<p>Ethanol: two carbons, two peaks, at 58 and 18. The table says C–O carbons appear at 50–90 and ordinary alkyl carbons at 5–50.</p><p>So <b>58 is the CH₂</b> (bonded to O) and <b>18 is the CH₃</b>.</p>',
      fig(g) { spectrum(g, eth, 80, 'ethanol', 10); } },
    { t: 'In the activity', p: '<p>Click a peak, then click the carbon in the drawing that causes it. Turn on <b>Shift values</b> to read the numbers, and <b>Data table regions</b> to see the ranges on the graph.</p>', fig(g) { spectrum(g, eth, 80, 'ethanol', 10); } },
  ];
  const proton = [
    { t: 'Three clues per signal', p: '<ol><li><b>Shift:</b> what is nearby.</li><li><b>Integration</b> (the size of the signal): how many H.</li><li><b>Splitting:</b> how many H on the next carbon (lines − 1).</li></ol>',
      fig(g) { spectrum(g, ethH, 5, 'proton spectrum of ethanol', 1); } },
    { t: 'Worked: the signal at 3.7', p: '<p>Shift 3.7: a H on a carbon bonded to O.<br>Integration 2H: a CH₂.<br>4 lines: 3 neighbours, a CH₃.</p><p>So it is the <b>CH₂ between the CH₃ and the O</b>. (The O–H normally shows as a single line and does not split its neighbours.)</p>',
      fig(g) { spectrum(g, ethH, 5, 'proton spectrum of ethanol', 1); },
      ask: ['A 3H signal has 3 lines. How many H are on the next carbon?', ['2', '3', '4'], 0, '3 lines − 1 = 2 neighbours.'] },
  ];
  const mystery = [
    { t: 'The method', p: '<p>Suspects: <b>ethyl ethanoate</b>, <b>methyl propanoate</b>, <b>butanone</b>. All have similar pieces.</p><p>Count signals, then take the most unusual one first.</p>',
      fig(g) { spectrum(g, [[4.1, 220, 4, '2H'], [2.0, 260, 1, '3H'], [1.3, 300, 3, '3H']], 5, 'unknown, proton', 1); } },
    { t: 'Take the signals one at a time', p: '<ul><li><b>4.1, 2H, 4 lines:</b> a CH₂ bonded to O, with a CH₃ next door. So there is an O–CH₂–CH₃.</li><li><b>1.3, 3H, 3 lines:</b> that CH₃.</li><li><b>2.0, 3H, 1 line:</b> a CH₃ with no neighbours, at the "next to C=O" shift. CH₃–C=O.</li></ul>',
      fig(g) { spectrum(g, [[4.1, 220, 4, 'O–CH₂', '#1565c0'], [2.0, 260, 1, 'CH₃–C=O', '#2b7a2b'], [1.3, 300, 3, 'CH₃', '#c2410c']], 5, 'unknown, proton', 1); } },
    { t: 'Put it together', p: '<p>CH₃–C(=O)–O–CH₂–CH₃ is <b>ethyl ethanoate</b>. Check the others: methyl propanoate would show a 3H single line near 3.7 (O–CH₃); butanone would have nothing near 4.</p>',
      fig(g) { chain(g, ['CH₃', 'C=O', 'O', 'CH₂', 'CH₃'], 300, null, 220); } },
  ];
  root.NMRLessons = { intro, env, split, carbon, proton, mystery };
})(window);
