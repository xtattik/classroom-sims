// Infrared Lab walkthroughs, written for a student who has never met infrared spectroscopy.
(function (root) {
  'use strict';
  const F = () => root.Lesson.Fig;
  function spring(g, x1, x2, y, n) {
    for (let k = 0; k < n; k++) {
      const oy = y + (k - (n - 1) / 2) * 18, z = [[x1, oy]];
      for (let i = 1; i < 14; i++) z.push([x1 + (x2 - x1) * i / 14, oy + (i % 2 ? 8 : -8)]);
      z.push([x2, oy]); g.line(z, '#cfe3ef', 3);
    }
  }
  function pair(g, t, y, a, b, order, speed, amp, label) {
    const d = amp * Math.sin(t * speed);
    spring(g, 380 - d, 620 + d, y, order);
    g.dot(380 - d, y, a === 'H' ? 20 : 36, '#59636b'); g.text(a, 380 - d, y, 18, '#fff', 'center', 800);
    g.dot(620 + d, y, b === 'H' ? 20 : 36, '#d6483f'); g.text(b, 620 + d, y, 18, '#fff', 'center', 800);
    if (label) g.text(label, 500, y - 62, 19, '#ffd166');
  }
  // bands: [wavenumber, depth, width, label, colour]
  function spectrum(g, bands, title) {
    const X = w => 130 + (4000 - w) / 3500 * 740, Y = t => 520 - t * 3.4;
    g.box(70, 100, 860, 500, 16, '#f4efe2');
    g.text(title, 500, 130, 18, '#40382a', 'center', 750);
    for (let w = 4000; w >= 500; w -= 500) g.text(String(w), X(w), 545, 14, '#40382a');
    g.text('wavenumber (cm⁻¹)', 500, 578, 15, '#40382a'); g.text('light getting through', 180, 165, 13, '#40382a');
    const at = w => bands.reduce((t, [c, d, s]) => t * (1 - d * Math.exp(-(((w - c) / s) ** 2))), 97), pts = [];
    for (let w = 4000; w >= 500; w -= 5) pts.push([X(w), Y(at(w))]);
    g.line(pts, '#1f2a33', 2.5);
    bands.forEach(([c, , , label, colour]) => { if (label) g.text(label, X(c), Math.min(515, Y(at(c)) + 22), 16, colour || '#c0392b', 'center', 800); });
  }
  const ACID = [[3040, .62, 320], [1715, .92, 28], [1295, .62, 30], [1413, .38, 22], [935, .3, 40]];
  const ETH = [[3340, .72, 140], [2973, .6, 35], [2885, .4, 30], [1048, .8, 20], [1090, .45, 13], [880, .35, 11], [1380, .3, 28]];
  const tag = (bands, tags) => bands.map(b => tags[b[0]] ? [...b, ...tags[b[0]]] : b);

  const intro = [
    { t: 'What is infrared spectroscopy?', p: '<p>It is a quick way to find out <b>which kinds of bond</b> are in a molecule, and so what sort of compound it is (an alcohol, an acid and so on).</p><p>You shine infrared light (the kind you feel as warmth) through a sample and see which parts of it do not come out the other side.</p>',
      fig(g) { F().flow(g, ['Infrared|light', 'The|sample', 'What gets|through?', 'Which bonds|are there?'], undefined, 250); } },
    { t: 'Bonds are like springs', p: '<p>Atoms in a molecule never sit still. The bond between two atoms stretches and squashes like a spring, at its <b>own natural speed</b>.</p><p>A <b>stronger</b> spring (a double or triple bond) vibrates faster. <b>Lighter</b> atoms (like H) also vibrate faster.</p>',
      fig(g, t) { pair(g, t, 170, 'C', 'O', 1, 4, 14, 'single bond: slower'); pair(g, t, 330, 'C', 'O', 2, 6, 14, 'double bond: faster'); pair(g, t, 490, 'C', 'H', 1, 8, 14, 'light H atom: faster still'); },
      ask: ['Which should vibrate fastest?', ['C–C', 'C=C', 'C≡C'], 2, 'A triple bond is the stiffest spring of the three.'] },
    { t: 'A bond absorbs light that matches it', p: '<p>If the light vibrates at the <b>same rate</b> as the bond, the bond takes that light’s energy and shakes harder. That light is <b>absorbed</b>. Light that does not match passes straight through.</p><p>Chemists describe the light by its <b>wavenumber</b> (cm⁻¹). A bigger number means faster vibration and more energy.</p>',
      fig(g, t) { const hit = t % 6 > 3, wave = (x0, a, col) => { const p = []; for (let x = 0; x <= 200; x += 4) p.push([x0 + x, 300 + a * Math.sin(x / 14 - t * 6)]); g.line(p, col, 3); }; wave(80, 36, '#ff8f6b'); pair(g, t, 300, 'C', 'O', 2, 6, hit ? 36 : 6); wave(720, hit ? 6 : 36, '#ff8f6b'); g.text(hit ? 'matching light: absorbed' : 'wrong light: passes through', 500, 440, 24, '#ffd166'); } },
    { t: 'Reading the graph', p: '<p>The graph shows how much light gets through at each wavenumber. So a <b>dip</b> (we often call it a peak or band) means light was absorbed, so some bond vibrates there.</p><p>Note the axis runs <b>backwards</b>: high numbers are on the left.</p>',
      fig(g) { spectrum(g, tag(ETH, { 3340: ['O–H'], 2973: ['C–H'], 1048: ['C–O'] }), 'ethanol, CH₃CH₂OH'); },
      ask: ['What does a dip in the line mean?', ['Light got through', 'Light was absorbed'], 1, 'Less light reached the detector because a bond took it.'] },
    { t: 'The two regions', p: '<p><b>Left of about 1500</b>: a few dips that each point to a type of bond. These are what you learn to recognise.</p><p><b>Right of about 1500</b>: many dips close together. This is the <b>fingerprint region</b>. It is unique to each compound, and is matched against a library rather than read bond by bond.</p>',
      fig(g) { spectrum(g, tag(ETH, { 3340: ['bonds you can name'], 1090: ['fingerprint', '#1565c0'] }), 'ethanol'); } },
  ];

  const springs = [
    { t: 'What to do here', p: '<ol><li>Pick a bond.</li><li>Press <b>Sweep from 4000</b>, or drag the light slider yourself.</li><li>Watch for the moment the bond shakes hard. That wavenumber is recorded on the graph.</li></ol><p>Collect several and compare: which change pushes a bond to a higher wavenumber?</p>', fig: intro[2].fig },
  ];
  const read = [
    { t: 'Look left of 1500 first', p: '<p>Here is an unknown compound. Ignore the crowded right-hand side. On the left there are two features: a very wide dip around 3000 and a sharp deep one near 1715.</p>',
      fig(g) { spectrum(g, tag(ACID, { 3040: ['?'], 1715: ['?'] }), 'unknown'); } },
    { t: 'Look each one up', p: '<table class="t"><tr><th>Bond</th><th>Wavenumber</th></tr><tr><td>O–H (alcohol)</td><td>3230–3550, broad</td></tr><tr><td>O–H (acid)</td><td>2500–3300, very broad</td></tr><tr><td>C=O</td><td>1670–1750</td></tr></table><p><b>1715</b> fits C=O. The other is very wide and sits from about 2500 to 3300, so it is the O–H of an acid, not of an alcohol. <b>Shape matters</b> as well as position.</p>',
      fig(g) { spectrum(g, tag(ACID, { 3040: ['O–H (acid)'], 1715: ['C=O'] }), 'unknown'); },
      ask: ['A compound has a sharp deep dip at 1720 and nothing broad above 3000. Which bond is it?', ['O–H', 'C=O', 'C≡C'], 1, '1720 is in the C=O range.'] },
    { t: 'Put the bonds together', p: '<p>C=O <b>and</b> an acid O–H means a <b>carboxylic acid</b>. In the activity, click a dip, then choose its bond. When you have them all, the name appears.</p>',
      fig(g) { spectrum(g, tag(ACID, { 3040: ['O–H'], 1715: ['C=O'] }), 'ethanoic acid: a carboxylic acid'); } },
  ];
  const mystery = [
    { t: 'The method', p: '<p>Three suspects: <b>propanone</b> (a ketone, has C=O), <b>propan-2-ol</b> (an alcohol, has O–H) and <b>ethanoic acid</b> (has both).</p><p>Write down the bonds each one <b>should</b> show, then check the spectrum for them.</p>',
      fig(g) { spectrum(g, ACID, 'unknown'); } },
    { t: 'Rule suspects out', p: '<p>There is a C=O near 1715, so it cannot be propan-2-ol.</p><p>There is also a very broad O–H, so it cannot be propanone. Only <b>ethanoic acid</b> has both.</p><p>In the activity you click the dip that <b>rules the others out</b>. Here that is the broad O–H: C=O alone would still leave propanone.</p>',
      fig(g) { spectrum(g, tag(ACID, { 3040: ['this settles it'], 1715: ['C=O'] }), 'ethanoic acid'); } },
  ];
  const print = [
    { t: 'When the bonds are identical', p: '<p>Propan-1-ol and propan-2-ol have exactly the same kinds of bond: O–H, C–H, C–O. The left side looks almost the same for both.</p><p>But the whole molecule also shakes and twists, which gives each compound its own pattern below 1500.</p>',
      fig(g) { spectrum(g, [[3340, .7, 140], [2965, .65, 32], [1060, .72, 17], [1015, .4, 10], [970, .45, 12], [1460, .35, 18]], 'propan-1-ol'); } },
    { t: 'Compare dip by dip', p: '<p>Now look at propan-2-ol: new dips at 1128, 952 and 818, and none at 1015.</p><p>In the activity, flip between library spectra until <b>every</b> dip in the right-hand region lines up with your unknown.</p>',
      fig(g) { spectrum(g, [[3350, .7, 140], [2972, .68, 35], [1128, .65, 15], [952, .62, 12], [818, .35, 10], [1378, .48, 11]], 'propan-2-ol'); } },
  ];
  const react = [
    { t: 'What is oxidation here?', p: '<p>Warming ethanol with orange acidified dichromate turns it into <b>ethanal</b> (an aldehyde). Heating longer turns the ethanal into <b>ethanoic acid</b>. The orange turns green as it is used up.</p>',
      fig(g) { F().flow(g, ['ethanol|O–H', 'ethanal|C=O', 'ethanoic acid|C=O and O–H'], undefined, 250); } },
    { t: 'Distil or reflux?', p: '<p><b>Distil:</b> ethanal boils at a low temperature, so it escapes and is collected before it can react again.</p><p><b>Reflux:</b> a condenser on top turns vapour back to liquid and drips it into the flask, so it keeps reacting.</p>',
      fig(g) { F().flow(g, ['Distil:|product leaves', 'you get|the aldehyde'], undefined, 170); F().flow(g, ['Reflux:|vapour returns', 'you get|the acid'], undefined, 340); } },
    { t: 'Use the spectrum as your evidence', p: '<p>Watch which bonds are present:</p><ul><li>Broad O–H near 3340, no C=O: still ethanol.</li><li>C=O and no broad O–H: ethanal.</li><li>C=O <b>and</b> very broad O–H: ethanoic acid.</li></ul>', fig: intro[3].fig },
  ];
  root.IRLessons = { intro, springs, read, mystery, print, react };
})(window);
