// Colourimetry and AAS walkthroughs, written for a student who has never met the ideas.
(function (root) {
  'use strict';
  const F = () => root.Lesson.Fig;
  function beakers(g, items, y) {
    items.forEach(([x, a, label]) => { g.box(x - 45, y, 90, 130, 8, 'rgba(200,230,255,.18)'); g.box(x - 39, y + 22, 78, 102, 5, `rgba(150,30,150,${a})`); g.text(label, x, y + 156, 17, '#eef6fb'); });
  }
  function graph(g, opts) {
    g.box(70, 90, 860, 500, 16, '#f4efe2'); g.line([[160, 130], [160, 520], [860, 520]], '#40382a', 2);
    g.text('absorbance', 190, 115, 15, '#40382a'); g.text('concentration (mg/L)', 510, 570, 16, '#40382a');
    [2, 4, 6, 8].forEach(c => { g.dot(160 + c * 80, 520 - c * 45, 8, '#1f2a33'); g.text(String(c), 160 + c * 80, 542, 15, '#40382a'); });
    if (opts.line) g.line([[160, 520], [860, 126]], '#1565c0', 3);
    if (opts.read) { g.line([[160, 385], [400, 385], [400, 520]], '#c0392b', 3, [9, 7]); g.text('unknown’s absorbance', 270, 366, 16, '#c0392b'); g.text('3 mg/L', 448, 500, 19, '#c0392b', 'center', 800); }
  }
  const beam = (g, through, label) => { g.box(90, 260, 130, 80, 10, '#2a4057'); g.line([[220, 300], [430, 300]], '#7fe08a', 18); g.box(430, 220, 110, 170, 10, 'rgba(150,30,150,.75)'); g.line([[540, 300], [760, 300]], `rgba(127,224,138,${through})`, 18); g.box(760, 260, 130, 80, 10, '#2a4057'); g.text('light', 155, 370, 17); g.text('solution', 485, 420, 17); g.text('detector', 825, 370, 17); g.text(label, 500, 500, 24, '#ffd166'); };

  const intro = [
    { t: 'The question', p: '<p>How much of a substance is dissolved in a sample? A darker coloured drink has more dye in it. A <b>colorimeter</b> turns "darker" into a number you can calculate with.</p>',
      fig(g) { beakers(g, [[300, .2, 'a little'], [500, .5, 'more'], [700, .9, 'a lot']], 220); } },
    { t: 'Absorbance', p: '<p>Shine light through the solution and measure how much gets through. The more dissolved substance, the more light it soaks up. We call that the <b>absorbance</b> (A). Water alone, the <b>blank</b>, is set to zero.</p>',
      fig(g, t) { const dark = t % 6 > 3; beam(g, dark ? 0.2 : 0.75, dark ? 'more dye: less gets through, higher A' : 'less dye: more gets through, lower A'); },
      ask: ['If you double the concentration (in a dilute solution), absorbance will…', ['halve', 'stay the same', 'double'], 2, 'This straight-line relationship is the Beer-Lambert law.'] },
    { t: 'Compare with what you know', p: '<p>An absorbance alone does not give a concentration. So first measure <b>standards</b>: solutions you made yourself, so you know exactly how strong they are. Plot them, and read your unknown off the line.</p>',
      fig(g) { graph(g, { line: true, read: true }); } },
    { t: 'Metals: atomic absorption', p: '<p>Many metals in water have no colour. <b>AAS</b> turns the sample into single atoms in a flame and shines through light that only that metal absorbs. The same standards-and-graph method then gives the amount.</p>',
      fig(g) { F().flow(g, ['Lamp made of|that metal', 'Flame full|of atoms', 'Detector:|how much was|absorbed?'], undefined, 250); } },
  ];
  const colour = [
    { t: 'Why choose a colour of light?', p: '<p>A purple solution looks purple because it lets red and blue light through and <b>absorbs green</b>. If you measured with red light, hardly anything would be absorbed and you could not tell strong from weak.</p><p>So scan all the colours, find the one absorbed most, and use that.</p>',
      fig(g) { beam(g, 0.15, 'green light on purple solution: strongly absorbed'); } },
  ];
  const standards = [
    { t: 'Diluting a stock', p: '<p>You have a strong <b>stock</b> solution (100 mg/L). Take a measured volume of it and add water up to 50.0 mL. The dye you took is all still there, just spread through more water, so:</p><p><b>c₁V₁ = c₂V₂</b></p>',
      fig(g) { F().flow(g, ['Pipette some|stock', 'into a 50 mL|flask', 'fill with water|to the line'], undefined, 250); } },
    { t: 'Worked example: make 10 mg/L', p: '<p>c₁ = 100 mg/L (stock), V₁ = ?<br>c₂ = 10 mg/L (wanted), V₂ = 50.0 mL</p><p>V₁ = c₂ × V₂ ÷ c₁ = 10 × 50.0 ÷ 100 = <b>5.0 mL</b></p>',
      fig(g) { F().lines(g, [['100 × V₁ = 10 × 50.0', 260, 36], ['V₁ = 5.0 mL', 340, 40, '#ffd166']]); } },
  ];
  const calibrate = [
    { t: '1 and 2: measure standards, draw the line', p: '<p>Measure the absorbance of each standard. The points should fall on a straight line through zero.</p>', fig(g) { graph(g, { line: true }); } },
    { t: '3: read the unknown', p: '<p>Measure the unknown. Go <b>across</b> from its absorbance to the line, then <b>down</b> to the concentration.</p>', fig(g) { graph(g, { line: true, read: true }); } },
    { t: 'If the unknown is too strong', p: '<p>If its absorbance is higher than your top standard, you are off the end of your line, where it may bend. <b>Dilute it</b>, measure again, then multiply your answer back up.</p><p>Diluted 1 in 5 and reading 8 mg/L means the original was 8 × 5 = <b>40 mg/L</b>.</p>',
      fig(g) { graph(g, { line: true }); g.line([[160, 160], [860, 160]], '#c0392b', 3, [9, 7]); g.text('too high: off the standards', 560, 145, 18, '#c0392b'); },
      ask: ['A 1 in 5 dilution reads 6 mg/L. What was the original?', ['1.2 mg/L', '6 mg/L', '30 mg/L'], 2, 'Multiply by the dilution factor: 6 × 5.'] },
  ];
  const aas = [
    { t: 'Choose the lamp', p: '<p>Each element absorbs only its own exact wavelengths. To measure lead you need a <b>lead</b> lamp: a copper lamp’s light would pass straight past lead atoms.</p>',
      fig(g) { F().flow(g, ['Lead lamp|gives lead’s|own light', 'Flame: lead|atoms absorb|some of it', 'Less light|reaches the|detector'], undefined, 250); } },
    { t: 'Then calibrate, as before', p: '<p>Run standards of lead, run the water sample, read it off the line, and compare with the guideline.</p>', fig(g) { graph(g, { line: true, read: true }); } },
  ];
  root.LightLessons = { intro, colour, standards, calibrate, aas };
})(window);
