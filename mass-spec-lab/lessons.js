// Mass Spec Lab walkthroughs, written for a student who has never met mass spectrometry.
(function (root) {
  'use strict';
  const F = () => root.Lesson.Fig;
  const molecule = (g, x, y, atoms, charge) => {
    atoms.forEach(([label, dx], i) => { if (i) g.line([[x + atoms[i - 1][1], y], [x + dx, y]], '#cfe3ef', 5); });
    atoms.forEach(([label, dx]) => { g.dot(x + dx, y, 34, '#3d6480'); g.text(label, x + dx, y, 19, '#fff', 'center', 800); });
    if (charge) g.text('+', x + atoms[atoms.length - 1][1] + 46, y - 34, 34, '#ffd166', 'center', 800);
  };
  const ethanol = [['CH₃', 0], ['CH₂', 100], ['OH', 200]];
  // a small spectrum: peaks [mz, height, colour, note]
  function bars(g, peaks, lo, hi, title) {
    const X = v => 130 + (v - lo) / (hi - lo) * 740, Y = h => 540 - h * 3.6;
    g.box(70, 100, 860, 500, 16, '#f4efe2');
    g.line([[120, Y(0)], [890, Y(0)]], '#40382a', 2);
    g.text(title, 500, 130, 18, '#40382a', 'center', 750);
    g.text('m/z (the mass of the piece)', 500, 582, 15, '#40382a');
    peaks.forEach(([mz, h, colour, note]) => {
      g.line([[X(mz), Y(0)], [X(mz), Y(h)]], colour || '#1f2a33', 8);
      g.text(String(mz), X(mz), Y(0) + (peaks.some(q => q[0] === mz - 1) ? 34 : 18), 15, '#40382a', 'center', 750);
      if (note) g.text(note, X(mz), Y(h) - 16, 15, colour || '#1f2a33', 'center', 750);
    });
  }
  const ETH = [[15, 4], [27, 22], [29, 24], [31, 100], [43, 8], [45, 51], [46, 22]];

  const intro = [
    { t: 'What is this machine for?', p: '<p>A <b>mass spectrometer</b> weighs molecules. You put in a tiny sample of something unknown, and it tells you how heavy the molecules are and how heavy the <b>pieces</b> of those molecules are.</p><p>Chemists use it to work out what a substance is, for example to check water for pollution or an athlete’s urine for drugs.</p>',
      fig(g) { F().flow(g, ['A tiny|sample', 'Mass|spectrometer', 'A graph of|masses', 'What is it?'], undefined, 250); } },
    { t: 'Step 1: give the molecules a charge', p: '<p>The machine can only steer and detect things that are <b>charged</b>. So it fires fast electrons at the sample. A hit knocks one electron off a molecule, leaving a positive ion.</p><p>The whole molecule with one electron missing is called the <b>molecular ion</b>, written M⁺. It weighs the same as the molecule (an electron weighs almost nothing).</p>',
      fig(g, t) { g.text('ethanol molecule', 500, 130, 22); molecule(g, 400, 260, ethanol, t % 4 > 2); const x = 120 + Math.min(1, (t % 4) / 2) * 260; g.dot(x, 200 + Math.min(1, (t % 4) / 2) * 40, 8, '#ffd166'); g.text('fast electron', x, 175, 14, '#ffd166'); if (t % 4 > 2) g.text('now a molecular ion, M⁺, mass 46', 500, 360, 22, '#ffd166'); },
      ask: ['Ethanol has a mass of 46. What is the mass of its molecular ion?', ['45', '46', '47'], 1, 'Losing an electron does not change the mass in any way you can measure.'] },
    { t: 'Step 2: some of them break apart', p: '<p>The hit is violent, so many molecular ions break at a bond. One piece keeps the positive charge; the other is left neutral.</p><p><b>Only the charged piece reaches the detector.</b> The neutral piece is never seen, but you can work out its mass by subtraction: <b>46 − 31 = 15</b>, which is the mass of a CH₃ group.</p>',
      fig(g, t) { const d = Math.min(120, Math.max(0, (t % 5) - 1) * 70); g.text('M⁺ (46) breaks', 500, 130, 22); molecule(g, 300 - d / 2, 280, [['CH₃', 0]]); molecule(g, 440 + d, 280, [['CH₂', 0], ['OH', 100]], true); if (!d) g.line([[334, 280], [406, 280]], '#cfe3ef', 5); if (d > 60) { g.text('neutral, mass 15: invisible', 250, 370, 19, '#9fb4c6'); g.text('CH₂OH⁺, mass 31: detected', 640, 370, 19, '#ffd166'); } },
      ask: ['A molecular ion of mass 46 breaks and you detect a piece of mass 29. What mass was lost?', ['15', '17', '29'], 1, '46 − 29 = 17, the mass of an OH group (16 + 1).'] },
    { t: 'Step 3: sort the pieces by mass', p: '<p>The ions are sped up and sent past a magnet, which bends their path. <b>Light ions bend a lot, heavy ions bend only a little.</b> For a given magnet strength only one mass gets round the curve to the detector.</p><p>Slowly changing the magnet lets each mass through in turn. (The machine really sorts by <b>m/z</b>, mass divided by charge. The charge is nearly always 1, so read m/z as mass.)</p>',
      fig(g, t) { g.line([[120, 440], [430, 440]], '#33495f', 70); const arc = (R, col) => { const pts = [[140, 440]]; for (let a = 0; a <= 1.57; a += 0.08) pts.push([430 + R * Math.sin(a), 440 - R + R * Math.cos(a)]); g.line(pts, col, 4); const u = (t / 3) % 1, p = pts[Math.floor(u * (pts.length - 1))]; g.dot(p[0], p[1], 11, col); }; arc(150, '#ff8f6b'); arc(260, '#8fe38f'); arc(390, '#6fc3ff'); g.text('light: bends too much', 600, 320, 18, '#ff8f6b'); g.text('just right: reaches detector', 690, 195, 18, '#8fe38f'); g.text('heavy: bends too little', 850, 120, 18, '#6fc3ff'); } },
    { t: 'Step 4: read the graph', p: '<p>The result is a <b>mass spectrum</b>: one stick for each mass detected.</p><ul><li><b>Across:</b> m/z, the mass of the piece.</li><li><b>Up:</b> how many of that piece arrived, compared with the most common one.</li><li><b>Base peak:</b> the tallest stick, set to 100.</li><li><b>Molecular ion:</b> the whole molecule, usually the heaviest stick, on the far right.</li></ul>',
      fig(g) { bars(g, ETH.map(([m, h]) => [m, h, m === 31 ? '#2b8a3e' : m === 46 ? '#c0392b' : '', m === 31 ? 'base peak' : m === 46 ? 'M⁺' : '']), 10, 52, 'mass spectrum of ethanol'); },
      ask: ['In this spectrum, what is the molar mass of ethanol?', ['31', '45', '46'], 2, 'The molecular ion, at the far right, is the whole molecule. The tallest peak (31) is only a piece.'] },
  ];

  const machine = [
    { t: 'What to do here', p: '<ol><li>Pick a sample.</li><li>Make a prediction about light and heavy ions.</li><li>Press <b>Scan the field</b>. The magnet slowly gets stronger, and each time a mass gets through, a stick appears in the graph underneath.</li></ol><p>You can also drag the magnet slider yourself and watch which ions hit the walls.</p>', fig: intro[3].fig },
    { t: 'What to look for', p: '<p>Ions of every mass are fired in together. Only one mass makes it round the curve. As the magnet strengthens, heavier and heavier ions bend enough to get through, so the graph fills from left to right.</p>', fig: intro[4].fig },
  ];

  const read = [
    { t: 'Find the molecular ion', p: '<p>Here is propanone, C₃H₆O. Add up its atoms: 3×12 + 6×1 + 16 = <b>58</b>. So look for M⁺ at 58. It is at the far right: nothing from one molecule can weigh more than the whole molecule (apart from small isotope peaks).</p>',
      fig(g) { bars(g, [[15, 24], [27, 8], [42, 7], [43, 100], [58, 32, '#c0392b', 'M⁺ = 58']], 10, 65, 'propanone'); } },
    { t: 'Find the base peak', p: '<p>The base peak is simply the <b>tallest</b> stick, here at 43. It is the piece that forms most easily. It is often not the molecular ion.</p>',
      fig(g) { bars(g, [[15, 24], [27, 8], [42, 7], [43, 100, '#2b8a3e', 'base peak'], [58, 32, '#c0392b', 'M⁺']], 10, 65, 'propanone'); } },
    { t: 'Work out what fell off', p: '<p>Subtract: <b>58 − 43 = 15</b>. Which group weighs 15?</p><table class="t"><tr><th>Lost mass</th><th>Piece</th></tr><tr><td>1</td><td>H</td></tr><tr><td>15</td><td>CH₃ (12 + 3)</td></tr><tr><td>17</td><td>OH (16 + 1)</td></tr><tr><td>18</td><td>H₂O</td></tr><tr><td>29</td><td>C₂H₅ or CHO</td></tr><tr><td>35</td><td>Cl</td></tr></table><p>So propanone lost a CH₃, and the peak at 43 is CH₃CO⁺.</p>',
      fig(g) { bars(g, [[15, 24], [27, 8], [42, 7], [43, 100, '#7a2e8a', 'M − 15'], [58, 32, '#c0392b', 'M⁺']], 10, 65, 'propanone: 58 − 43 = 15'); },
      ask: ['A molecule has M⁺ at 60 and a tall peak at 43. What was lost?', ['CH₃', 'OH', 'C₂H₅'], 1, '60 − 43 = 17, which is OH.'] },
  ];

  const isotopes = [
    { t: 'What is an isotope?', p: '<p>Atoms of one element can have different masses, because they have different numbers of neutrons. These are <b>isotopes</b>.</p><p>Natural chlorine is about <b>3 atoms of Cl-35 for every 1 atom of Cl-37</b> (75% and 25%). Bromine is about half Br-79 and half Br-81.</p>',
      fig(g) { [[250, 'Cl-35'], [360, 'Cl-35'], [470, 'Cl-35'], [720, 'Cl-37']].forEach(([x, t], i) => { g.dot(x, 300, 46, i < 3 ? '#7fd8a4' : '#2f9e5b'); g.text(t, x, 300, 17, '#0b2a18', 'center', 800); }); F().lines(g, [['Pick 4 chlorine atoms at random: on average 3 are light and 1 is heavy', 430, 20]]); } },
    { t: 'Why that gives two peaks', p: '<p>A mass spectrometer weighs <b>one molecule at a time</b>. A sample of chloroethane, C₂H₅Cl, holds billions of molecules. About 75% happen to contain Cl-35 (mass 64) and 25% contain Cl-37 (mass 66).</p><p>So there are two molecular ion peaks, 2 apart, called M and M+2.</p>',
      fig(g) { bars(g, [[64, 100, '#2b8a3e', 'C₂H₅³⁵Cl'], [66, 33, '#2f6f8f', 'C₂H₅³⁷Cl']], 58, 72, 'molecular ion region of chloroethane'); } },
    { t: 'Turning percentages into heights', p: '<p>Spectra always set the <b>tallest peak to 100</b>. So divide each chance by the biggest one, then multiply by 100:</p><p>Cl-35: 75 ÷ 75 × 100 = <b>100</b><br>Cl-37: 25 ÷ 75 × 100 = <b>33</b></p><p>So one chlorine gives heights of about 100 and 33: a 3 : 1 pattern. (More exact figures give 32.)</p>',
      fig(g) { bars(g, [[64, 100, '#2b8a3e', '100'], [66, 33, '#2f6f8f', '33']], 58, 72, 'one chlorine: 3 : 1'); },
      ask: ['Bromine is 50% Br-79 and 50% Br-81. What heights will one bromine give?', ['100 and 33', '100 and 100', '50 and 50'], 1, 'Equal chances, and the tallest is set to 100, so both are 100.'] },
    { t: 'Two halogen atoms: list the combinations', p: '<p>With two chlorines, each atom is picked separately. <b>Multiply</b> the chances for each pair:</p><table class="t"><tr><th>Atoms</th><th>Chance</th><th>Extra mass</th></tr><tr><td>35 and 35</td><td>¾ × ¾ = 9/16</td><td>M</td></tr><tr><td>35 and 37</td><td>¾ × ¼ = 3/16</td><td>M+2</td></tr><tr><td>37 and 35</td><td>¼ × ¾ = 3/16</td><td>M+2</td></tr><tr><td>37 and 37</td><td>¼ × ¼ = 1/16</td><td>M+4</td></tr></table><p>The two middle rows weigh the same, so add them: <b>9 : 6 : 1</b>. Set the 9 to 100: heights <b>100, 67, 11</b>.</p>',
      fig(g) { bars(g, [[84, 100, '#2b8a3e', '9'], [86, 66, '#2f6f8f', '6'], [88, 11, '#7a2e8a', '1']], 78, 94, 'CH₂Cl₂: two chlorine atoms'); } },
  ];

  const mystery = [
    { t: 'A method that works every time', p: '<p>Here is a compound we have not named yet. It is either <b>propan-1-ol</b>, <b>propan-2-ol</b> or <b>ethanoic acid</b>. All three have a mass of 60, so M⁺ alone cannot tell them apart.</p><ol><li>Find M⁺.</li><li>Find the base peak.</li><li>Work out what was lost.</li><li>Draw each suspect and see which one could make that piece.</li></ol>',
      fig(g) { bars(g, [[27, 16], [29, 10], [41, 7], [43, 19], [45, 100], [59, 4], [60, 2]], 20, 66, 'unknown'); } },
    { t: '1 and 2: M⁺ and the base peak', p: '<p>M⁺ is the small stick at <b>60</b> at the far right. The base peak is at <b>45</b>.</p>',
      fig(g) { bars(g, [[27, 16], [29, 10], [41, 7], [43, 19], [45, 100, '#2b8a3e', 'base'], [59, 4], [60, 2, '#c0392b', 'M⁺']], 20, 66, 'unknown'); } },
    { t: '3: what was lost?', p: '<p><b>60 − 45 = 15</b>, so a CH₃ group broke off. The piece of mass 45 that was left is what gives the clue.</p>',
      fig(g) { bars(g, [[27, 16], [29, 10], [41, 7], [43, 19], [45, 100, '#7a2e8a', '60 − 15'], [59, 4], [60, 2, '#c0392b', 'M⁺']], 20, 66, 'unknown'); } },
    { t: '4: test each suspect', p: '<ul><li><b>Propan-1-ol</b>, CH₃–CH₂–CH₂OH: breaks most easily next to the OH, giving CH₂OH⁺ at <b>31</b>. There is no 31 here. ✗</li><li><b>Ethanoic acid</b>, CH₃–COOH: should show a big COOH⁺ at 45 <i>and</i> a very big CH₃CO⁺ at 43 (loss of OH), with a strong M⁺. Ours has a small 43 and a tiny M⁺. ✗</li><li><b>Propan-2-ol</b>, CH₃–CH(OH)–CH₃: losing a CH₃ from the middle carbon leaves CH₃CHOH⁺, mass <b>45</b>. ✓</li></ul><p>Answer: propan-2-ol, and the evidence is the peak at 45.</p>',
      fig(g) { g.text('propan-2-ol loses one CH₃', 500, 130, 22); molecule(g, 260, 300, [['CH₃', 0]]); g.line([[300, 300], [360, 300]], '#ff8f6b', 3, [8, 8]); molecule(g, 400, 300, [['CH', 0], ['CH₃', 110]]); g.line([[400, 334], [400, 390]], '#cfe3ef', 5); g.dot(400, 424, 34, '#3d6480'); g.text('OH', 400, 424, 19, '#fff', 'center', 800); g.text('lost: 15', 260, 370, 19, '#9fb4c6'); g.text('detected: 45', 640, 370, 22, '#ffd166'); } },
  ];

  const water = [
    { t: 'The question', p: '<p>Benzene, from petrol, causes cancer. Drinking water should have no more than <b>1 µg of it per litre</b> (1 microgram is a millionth of a gram). We want to know: <b>is it in this water, and how much?</b></p>',
      fig(g) { F().flow(g, ['Water|sample', 'Separate|the mixture', 'Identify|each compound', 'Measure|how much', 'Compare with|the guideline'], undefined, 250); } },
    { t: '1: separate the mixture (GC)', p: '<p>The water holds several compounds. A <b>gas chromatograph</b> carries them along a long thin tube. Some cling to the tube more than others, so they come out at different <b>times</b>. Each peak on this graph is one compound arriving.</p>',
      fig(g, t) { g.line([[120, 300], [880, 300]], '#33495f', 60); [['#ff8f6b', 200], ['#8fe38f', 130], ['#6fc3ff', 80]].forEach(([c, v]) => { const x = 130 + Math.min(740, (t % 6) * v); for (let i = 0; i < 6; i++) g.dot(x - (i % 3) * 14, 288 + (i % 2) * 22, 7, c); }); F().lines(g, [['compounds travel at different speeds and arrive one at a time', 400, 20]]); } },
    { t: '2: identify each peak (MS)', p: '<p>As each compound comes out it goes straight into the mass spectrometer. Click a peak and read its spectrum: the <b>molecular ion</b> tells you the mass. Benzene is 78, toluene 92, ethylbenzene 106.</p>',
      fig(g) { bars(g, [[51, 19], [52, 19], [77, 22], [78, 100, '#c0392b', 'M⁺ = 78']], 40, 92, 'spectrum of one peak: it is benzene'); } },
    { t: '3: how much? Use an internal standard', p: '<p>A bigger peak means more compound, but the machine varies a little from run to run. So we add the <b>same known amount</b> of another chemical, the internal standard, to every sample. We then use the <b>ratio</b>:</p><p><b>benzene peak area ÷ internal standard peak area</b></p><p>If the machine is having a weak day, both peaks shrink together and the ratio stays the same.</p>',
      fig(g) { g.box(300, 230, 90, 200, 6, '#ff8f6b'); g.box(560, 130, 90, 300, 6, '#8fa8bd'); g.text('benzene: 4', 345, 460, 20); g.text('standard: 6', 605, 460, 20); g.text('ratio = 4 ÷ 6 = 0.67', 500, 540, 28, '#ffd166', 'center', 800); } },
    { t: '4: turn the ratio into a concentration', p: '<p>Run <b>standards</b>: solutions where you already know the amount of benzene. Plot their ratios to make a <b>calibration line</b>. Then find your sample’s ratio on the up axis, go across to the line, and read down to get the concentration.</p>',
      fig(g) { g.box(70, 90, 860, 500, 16, '#f4efe2'); g.line([[160, 130], [160, 520], [860, 520]], '#40382a', 2); [2, 4, 6, 8].forEach(c => { g.dot(160 + c * 80, 520 - c * 45, 8, '#1565c0'); g.text(String(c), 160 + c * 80, 540, 16, '#40382a'); }); g.line([[160, 520], [860, 126]], '#1565c0', 3); g.line([[160, 385], [400, 385], [400, 520]], '#c0392b', 3, [9, 7]); g.text('your ratio', 230, 368, 17, '#c0392b'); g.text('about 3 µg/L', 470, 500, 18, '#c0392b', 'center', 750); g.text('benzene (µg/L)', 500, 570, 16, '#40382a'); g.text('ratio', 118, 130, 16, '#40382a'); },
      ask: ['A sample reads 3 µg/L of benzene. The guideline is 1 µg/L. Is the water within it?', ['Yes', 'No, it is 3 times too high'], 1, '3 µg/L is three times the 1 µg/L guideline.'] },
  ];

  root.MassLessons = { intro, machine, read, isotopes, mystery, water };
})(window);
