// Water Cycle walkthrough, for a student who has never met the words evaporation or condensation.
(function (root) {
  'use strict';
  const big = (g, rows) => root.Lesson.Fig.lines(g, rows);
  const intro = [
    { t: 'The same water, over and over', p: '<p>The water you drink has been around for millions of years. It is not used up. It <b>keeps moving</b> between the sea, the sky and the land. We call that the <b>water cycle</b>.</p>',
      fig(g) { g.text('sea  →  sky  →  land  →  sea again', 500, 320, 38, '#ffd166', 'center', 800); } },
    { t: 'Water has three forms', p: '<p>Water can be a <b>solid</b> (ice), a <b>liquid</b> (water) or a <b>gas</b> (water vapour). Water vapour is <b>invisible</b>. Heating and cooling change it from one to another.</p><p><b>Evaporation:</b> liquid to gas.<br><b>Condensation:</b> gas to liquid.</p>',
      fig(g) { root.Lesson.Fig.flow(g, ['ice|solid', 'water|liquid', 'water vapour|gas'], undefined, 250); g.text('heating →', 500, 210, 24, '#ffb36b'); g.text('← cooling', 500, 390, 24, '#9fd0ff'); },
      ask: ['Drops form on the outside of a cold can. What is that?', ['Evaporation', 'Condensation', 'The can is leaking'], 1, 'Water vapour in the air cooled on the can and turned back into liquid.'] },
    { t: 'What powers it', p: '<p>The <b>Sun’s energy</b> lifts water into the air. <b>Gravity</b> brings it down again, as rain, and makes it flow downhill.</p>',
      fig(g) { g.dot(230, 200, 70, '#ffd166'); g.text('Sun: lifts water up', 330, 420, 30, '#ffd166', 'center', 750); g.text('↑', 330, 340, 80, '#ffd166'); g.text('↓', 700, 340, 80, '#9fd0ff'); g.text('Gravity: brings it down', 700, 420, 30, '#9fd0ff', 'center', 750); },
      ask: ['Which one makes a river flow to the sea?', ['The Sun', 'Gravity', 'The wind'], 1, 'Water flows downhill because gravity pulls it.'] },
    { t: 'Worked example: one drop', p: '<p>A drop starts in the sea and ends up in a dam. Name each step.</p><ol><li>The Sun heats it: <b>evaporation</b>.</li><li>It cools into a cloud: <b>condensation</b>.</li><li>It falls as rain: <b>precipitation</b>.</li><li>It flows down a hill into the dam: <b>run-off</b>.</li></ol>',
      fig(g) { root.Lesson.Fig.flow(g, ['evaporation', 'condensation', 'precipitation', 'run-off'], undefined, 270); },
      ask: ['Sea water is salty. Why is rain not salty?', ['Salt falls out of clouds first', 'Only the water evaporates, so the salt stays in the sea', 'Rain is filtered by the air'], 1, 'Evaporation leaves the salt behind.'] },
    { t: 'Where is all the water?', p: '<p>Imagine all of Earth’s water as <b>100 cups</b>. About 97 are salty ocean, 2 are ice and 1 is underground. Lakes and rivers are only a few <b>drops</b>.</p><p>So the water we can reach is precious, and Australia is the <b>driest inhabited continent</b>.</p>',
      fig(g) { for (let i = 0; i < 100; i++) g.box(230 + (i % 20) * 28, 170 + Math.floor(i / 20) * 52, 20, 36, 4, i < 97 ? '#3f8fd2' : i < 99 ? '#eef6fb' : '#b98555'); g.text('97 ocean · 2 ice · 1 underground', 500, 480, 28, '#ffd166', 'center', 750); } },
    { t: 'Rain in Australia', p: '<p>Rain is very uneven. The north and coasts get far more than the centre, and <b>half of Australia gets less than 300 mm a year</b>.</p><p>It also changes from year to year: a <b>drought</b> can be followed by a <b>flood</b>. So we store water in <b>dams</b>, pump <b>groundwater</b> from places like the Great Artesian Basin, and in some cities take the salt out of sea water.</p>',
      fig(g) { g.text('average rain in a year (mm)', 500, 100, 24, '#cfe3ef', 'center', 700); [['Darwin', 1812], ['Sydney', 1044], ['Perth', 731], ['Hobart', 569], ['Adelaide', 547], ['Alice Springs', 291]].forEach(([n, mm], i) => { const y = 155 + i * 68, w = mm * 0.35; g.text(n, 250, y + 20, 22, '#eef6fb', 'right', 700); g.box(270, y, w, 40, 8, '#3f8fd2'); g.text(String(mm), 282 + w, y + 20, 22, '#ffd166', 'left', 800); }); g.text('Source: Bureau of Meteorology', 500, 590, 18, '#9fb4c6'); },
      ask: ['Why does an Australian town need more than one plan for water?', ['It rains the same every year', 'Rainfall changes a lot from place to place and year to year', 'Water is used up and destroyed'], 1, 'A plan has to get through the dry years, not just the average ones.'] },
  ];
  root.WaterLessons = { intro };
})(window);
