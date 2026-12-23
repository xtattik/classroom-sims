// Algal Bloom walkthroughs, for a student who has never met the word eutrophication.
(function (root) {
  'use strict';
  const F = () => root.Lesson.Fig;
  const chain = (hi, extra) => g => {
    F().flow(g, ['rain washes|fertiliser in', 'algae|grow fast', 'light is|blocked', 'bacteria use|up oxygen', 'fish|suffocate'], hi, 260);
    if (extra) g.text(extra, 500, 440, 24, '#ffd166', 'center', 700);
  };
  const intro = [
    { t: 'Fertiliser: food for plants', p: '<p>Farmers spread <b>fertiliser</b> on paddocks. It contains <b>nutrients</b>, mainly nitrogen and phosphorus, that help crops grow.</p><p>The problem: rain can wash some of it off the land into creeks and rivers. This is called <b>runoff</b>.</p>',
      fig(g) { F().lines(g, [['paddock  →  rain  →  river', 250, 34], ['the nutrients go where the water goes', 340, 24, '#ffd166']]); },
      ask: ['When is fertiliser most likely to wash into the river?', ['Spread just before a storm', 'Spread in a dry week', 'It never moves'], 0, 'Heavy rain straight after spreading carries it away before the crop can take it up.'] },
    { t: 'Algae get the food too', p: '<p><b>Algae</b> are simple living things that make their own food using light, a bit like plants. Extra nutrients in warm, slow water let them multiply very fast.</p><p>A thick green layer of algae is called an <b>algal bloom</b>. Some blue-green algae are poisonous.</p>',
      fig: chain(1, 'more nutrients + warm, still water = bloom'),
      ask: ['Which water is most likely to bloom?', ['Cold and fast', 'Warm and still, full of nutrients', 'Warm, with no nutrients'], 1, 'Algae need food, and they grow fastest where it is warm and they are not washed away.'] },
    { t: 'The plants underneath go dark', p: '<p>The bloom floats near the surface and <b>blocks the light</b>. Water plants on the bottom cannot photosynthesise, so they die.</p>',
      fig: chain(2, 'no light → no photosynthesis → water plants die') },
    { t: 'The oxygen runs out', p: '<p>Algae do not live long. Dead algae and dead plants sink, and <b>bacteria decompose</b> them.</p><p>Those bacteria <b>use oxygen</b> from the water as they work. Lots of dead material means lots of bacteria, and very little oxygen left.</p>',
      fig: chain(3, 'it is the bacteria that use up most of the oxygen'),
      ask: ['Algae can release oxygen. So why does a bloom end up lowering it?', ['Algae breathe in all the fish', 'Bacteria use oxygen to decompose the dead algae and plants', 'Green water cannot hold anything'], 1, 'When the algae die, decomposers use far more oxygen than the river can replace.'] },
    { t: 'Fish kill', p: '<p>Fish breathe the oxygen <b>dissolved</b> in water, through their gills. Below about <b>5 mg/L</b> they struggle, and many die.</p><p>The whole chain has a name: <b>eutrophication</b>.</p>',
      fig: chain(4, 'the whole chain is called eutrophication'),
      ask: ['Put it in order: what comes straight after the algae block the light?', ['Fertiliser washes in', 'Water plants die and bacteria decompose them', 'Algae start to grow'], 1, 'Dead plants and algae are food for decomposers, and they use up the oxygen.'] },
    { t: 'Worked example: reading a test', p: '<p>Upstream of a farm: nitrate <b>0.4</b> mg/L, oxygen <b>9.1</b> mg/L.<br>Beside the farm: nitrate <b>6.8</b> mg/L, oxygen <b>5.2</b> mg/L.</p><ol><li><b>Pattern:</b> nitrate went up 17 times, oxygen went down.</li><li><b>Explain:</b> nitrate feeds algae; when they die, bacteria use the oxygen.</li><li><b>Where from?</b> Something between the two places.</li><li><b>How sure?</b> It supports the idea, but one day of testing does not prove it.</li></ol>',
      fig(g) { g.text('upstream', 330, 220, 26); g.text('beside the farm', 690, 220, 26); [['nitrate (mg/L)', '0.4', '6.8'], ['oxygen (mg/L)', '9.1', '5.2']].forEach(([n, a, b], i) => { const y = 310 + i * 90; g.text(n, 130, y, 20, '#9fb4c6'); g.text(a, 330, y, 40, '#eef6fb', 'center', 800); g.text(b, 690, y, 40, '#ffd166', 'center', 800); }); } },
  ];
  root.BloomLessons = { intro };
})(window);
