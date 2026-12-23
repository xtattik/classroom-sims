// Calorimetry walkthroughs, written for a student who has never met enthalpy calculations.
(function (root) {
  'use strict';
  const F = () => root.Lesson.Fig;
  function graph(g, ext, cool) {
    const Y = y => (cool ? 660 - y : y);
    g.box(70, 90, 860, 500, 16, '#f4efe2'); g.line([[160, 130], [160, 520], [880, 520]], '#40382a', 2);
    g.text('temperature (°C)', 210, 112, 16, '#40382a'); g.text('time (s)', 520, 566, 16, '#40382a');
    g.line([[320, 130], [320, 520]], '#7a6f55', 2, [6, 6]); g.text('mixed here', 372, 150, 15, '#7a6f55');
    [[180, 430], [240, 430], [320, 430]].forEach(p => g.dot(p[0], Y(p[1]), 7, '#1f2a33'));
    [[350, 300], [390, 215], [440, 205], [520, 220], [600, 235], [680, 250], [760, 265], [840, 280]].forEach(p => g.dot(p[0], Y(p[1]), 7, '#1f2a33'));
    g.text('21', 135, Y(430), 16, '#40382a');
    if (ext) { g.line([[160, 430], [320, 430]], '#1565c0', 3, [9, 7]); g.line([[320, 182], [860, 284]], '#1565c0', 3, [9, 7]); g.dot(320, 182, 9, '#1565c0'); g.line([[290, 182], [290, 430]], '#c0392b', 3); g.text('ΔT', 262, 306, 24, '#c0392b', 'center', 800); }
  }
  const intro = [
    { t: 'Energy in reactions', p: '<p>Reactions give out or take in heat. <b>Exothermic</b>: gives out, so the surroundings warm. <b>Endothermic</b>: takes in, so they cool.</p><p>The amount for one mole is the <b>enthalpy change</b>, ΔH, in kJ/mol. It is negative for exothermic.</p>',
      fig(g) { F().flow(g, ['Exothermic|water warms|ΔH negative', 'Endothermic|water cools|ΔH positive'], undefined, 250); },
      ask: ['A solid dissolves and the beaker feels cold. ΔH is…', ['positive', 'negative'], 0, 'Heat was taken from the water into the dissolving process: endothermic.'] },
    { t: 'You cannot measure heat directly', p: '<p>But you can measure how much the <b>water’s temperature</b> changes. That is all a calorimeter is: an insulated cup, a thermometer and a lid.</p>',
      fig(g) { F().flow(g, ['React in|the water', 'Measure|ΔT', 'q = mcΔT|heat gained|by the water', 'ΔH = −q ÷ n|per mole'], undefined, 250); } },
    { t: 'The two equations', p: '<p><b>q = m c ΔT</b><br>m = mass of solution (g), c = 4.18 J g⁻¹ K⁻¹ (water), ΔT = temperature change.</p><p><b>ΔH = −q ÷ n</b><br>n = moles that reacted, q in kJ. The minus sign flips the view from the water to the reaction.</p>',
      fig(g) { F().lines(g, [['q = m × c × ΔT', 250, 46], ['ΔH = − q ÷ n', 360, 46, '#ffd166']]); } },
  ];
  const neutral = [
    { t: 'Worked example: ΔT', p: '<p>Some heat leaks while the solutions are mixing, so the highest reading is a bit low. Draw a line through the cooling points <b>back to the moment of mixing</b>.</p><p>There it reads 27.8 °C. Start was 21.0 °C, so <b>ΔT = 6.8 °C</b>.</p>',
      fig(g) { graph(g, true); } },
    { t: 'Worked example: q and ΔH', p: '<p>50 mL acid + 50 mL base gives m = 100 g.</p><p>q = 100 × 4.18 × 6.8 = 2842 J = <b>2.84 kJ</b></p><p>Moles of water made: 1.0 mol/L × 0.050 L = <b>0.050 mol</b></p><p>ΔH = −2.84 ÷ 0.050 = <b>−56.8 kJ/mol</b></p>',
      fig(g) { F().lines(g, [['q = 100 × 4.18 × 6.8 = 2.84 kJ', 260, 32], ['n = 1.0 × 0.050 = 0.050 mol', 320, 32], ['ΔH = −2.84 ÷ 0.050 = −56.8 kJ/mol', 390, 32, '#ffd166']]); },
      ask: ['If you used 100 mL of each instead, what happens to ΔT and ΔH?', ['Both double', 'ΔT about the same, ΔH the same', 'ΔT the same, ΔH doubles'], 1, 'Twice the heat warms twice the water, and ΔH is per mole.'] },
  ];
  const dissolve = [
    { t: 'What changes for dissolving', p: '<p>The same method, with two differences:</p><ul><li><b>m</b> = the water plus the solid.</li><li><b>n</b> = mass of solid ÷ molar mass.</li></ul><p>If the water cools, ΔT is negative, q is negative and ΔH comes out positive.</p>',
      fig(g) { graph(g, false, true); } },
    { t: 'Worked example', p: '<p>8.0 g NH₄NO₃ (M = 80.04) in 100.0 g water, ΔT = −5.6 °C.</p><p>q = 108.0 × 4.18 × (−5.6) = −2528 J = <b>−2.53 kJ</b><br>n = 8.0 ÷ 80.04 = <b>0.100 mol</b><br>ΔH = −(−2.53) ÷ 0.100 = <b>+25.3 kJ/mol</b></p>',
      fig(g) { F().lines(g, [['q = 108.0 × 4.18 × (−5.6) = −2.53 kJ', 260, 30], ['n = 8.0 ÷ 80.04 = 0.100 mol', 320, 30], ['ΔH = +25.3 kJ/mol', 390, 36, '#ffd166']]); } },
  ];
  const improve = [
    { t: 'Why school results are low', p: '<p>Heat that escapes into the air or the container never shows on the thermometer. Change <b>one thing at a time</b> so you know which change helped. That is a fair test.</p>',
      fig(g) { F().flow(g, ['Container:|does it conduct?', 'Lid:|stops vapour|and air loss', 'Stirring:|even, fast|mixing'], undefined, 250); } },
  ];
  root.CalLessons = { intro, neutral, dissolve, improve };
})(window);
