// Chromatography Lab, activity 4: the predict, observe, explain rounds.
(function (root) {
  'use strict';
  const M = root.ChromaModel, D = root.ChromaDraw, I = M.INKS;
  const dye = (name, dyes) => ({ name, dyes, cap: M.DYES[Object.keys(dyes)[0]].col, group: 'dye' });
  const strip = (lanes, more) => M.run(Object.assign({ lanes }, more), 11);
  const simple = (run, more) => (g, s) => D.scene(run, M.frontAt(s.p, run.front), Object.assign({ finish: s.over }, more));
  // Two strips one after the other: the same spots, but a different liquid.
  const pair = (a, b) => (g, s) => { const first = s.p < 0.5, run = first ? a : b, q = first ? s.p * 2 / 0.85 : (s.p - 0.5) * 2; D.scene(run, M.frontAt(q, run.front), { finish: q >= 1 }); };
  const green = [Object.assign({}, I.lolGreen1, { name: 'Green lolly 1', cap: '#2ba35c' }), Object.assign({}, I.lolGreen, { name: 'Green lolly 2', cap: '#2ba35c' })];
  const long = strip([dye('Red dye', { allura: 1.4 }), dye('Yellow dye', { tart: 1.4 }), dye('Both together', { allura: 1.4, tart: 1.4 })], { front: 0.96 });
  const bigRun = (() => { const s = strip([dye('Small spot', { bblue: 1.2 }), dye('Big spot', { bblue: 1.2 })]), b = strip([dye('Small spot', { bblue: 1.2 }), dye('Big spot', { bblue: 3 })], { size: 'big' }); s.lanes[1] = b.lanes[1]; s.lanes[1].dyes[0].parts.forEach(q => { q.dx *= 2.2; q.dy *= 2.2; }); return s; })();
  const perm = l => strip([I.marker, I.magpie], { liquid: l }), hidden = { name: 'Mystery ink', dyes: { tart: 1, sunset: 1 }, cap: '#ffab10', group: 'dye' };
  const twins = l => strip([hidden, dye('Yellow 102', { tart: 1.2 }), dye('Orange 110', { sunset: 1.2 })], { liquid: l });

  root.ChromaRounds = [
    { title: 'Two green lollies', intro: 'Two lollies are almost the same green. You put a spot from each one on the same paper.', ask: 'what will the strip show?', go: 'Run the strip', secs: 8,
      options: [['same', 'The same green spot for both'], ['diff', 'Two different results'], ['none', 'Nothing. Lolly colours don’t separate']], right: 'diff', draw: simple(strip(green)),
      saw: 'Lolly 1 made one green spot. Lolly 2 split into a blue spot and a yellow spot.', whyAsk: 'why were they different?',
      why: [['new', 'The paper turned the green dye into new colours', 'Then lolly 1 would have changed too. It stayed green.'], ['mix', 'One has a single green dye. The other is a mixture of blue and yellow'], ['old', 'Lolly 2 was older', 'Age doesn’t split a colour in two. Think about what is in each lolly.']], whyRight: 'mix',
      because: 'You can’t tell by looking whether a colour is one dye or a mixture. Chromatography doesn’t make new colours. It separates the ones that were already there.' },
    { title: 'A bigger spot', intro: 'Both spots are the same blue dye, but one is much bigger.', ask: 'which one will travel further?', go: 'Run the strip', secs: 8,
      options: [['big', 'The big spot'], ['small', 'The small spot'], ['same', 'About the same distance, but the big one is messier']], right: 'same', draw: simple(bigRun),
      saw: 'The top of each spot got to about the same height. The big one is wide and has a long streak behind it.', whyAsk: 'why didn’t the extra ink help it go further?',
      why: [['stick', 'Each dye particle sticks to the paper just as much, however many there are'], ['heavy', 'The big spot was too heavy to climb', 'Its top climbed just as far as the small one. Look again.'], ['dry', 'The big spot dried out', 'The paper was wet the whole time.']], whyRight: 'stick',
      because: 'It is the same dye, so it sticks the same amount. More ink only makes a bigger, messier spot. That is why you use a <b>small, strong</b> spot.' },
    { title: 'Give it more time', intro: 'The red dye is slower than the yellow dye. Spot C has both. You leave the paper in for longer than usual.', ask: 'will the red dye catch up?', go: 'Keep it running', secs: 9,
      options: [['yes', 'Yes, it will catch up in the end'], ['gap', 'No, the gap will get bigger'], ['stay', 'No, the gap will stay the same']], right: 'gap',
      draw: (g, s) => D.scene(long, 0.4 + 0.56 * (s.on || s.over ? s.p : 0), { finish: s.over }),
      saw: 'Both dyes kept climbing, and the yellow dye got further and further ahead.', whyAsk: 'why does the gap grow?',
      why: [['race', 'The red dye keeps sticking more often, for the whole trip'], ['push', 'The yellow dye pushes the red dye back', 'Look at spots A and B. They are apart from each other and still do the same thing.'], ['end', 'The red dye has run out of water', 'The liquid is well past the red dye, so it is still wet.']], whyRight: 'race',
      because: 'It is like two runners who run at the same speed, but one keeps stopping for a chat. The longer the race, the further behind they get. A longer strip separates dyes better.' },
    { title: 'Permanent marker', intro: 'Spot A is a permanent marker. Spot B is a normal pen. First you try slightly salty water. Then you start again with alcohol mixed with water.', ask: 'what will the permanent marker do?', go: 'Run both strips', secs: 14,
      options: [['both', 'Spread out in both liquids'], ['alc', 'Stay still in water, but spread out in alcohol'], ['never', 'Stay still in both. It’s permanent']], right: 'alc', draw: pair(perm('water'), perm('alcohol')),
      saw: 'In water, the permanent marker stayed on the line. In alcohol, it split into yellow, blue and purple.', whyAsk: 'why did the liquid make a difference?',
      why: [['heat', 'Alcohol is hotter than water', 'Both were at room temperature.'], ['dis', 'Its dyes don’t dissolve in water, but they do dissolve in alcohol'], ['strong', 'Alcohol is stronger, so it moves any dye further', 'Look at the normal pen. Not all of its dyes went further in alcohol.']], whyRight: 'dis',
      because: 'A dye can only travel if it <b>dissolves</b> in the liquid. If your pen won’t separate in water, try a different liquid. (Alcohol catches fire easily, so only use it when your teacher sets it up.)' },
    { title: 'Only one spot', intro: 'You run a mystery ink in very salty water and get one orange-yellow spot. Then you run it again in slightly salty water.', ask: 'is the mystery ink just one dye?', go: 'Run both strips', secs: 14,
      options: [['one', 'Yes. One spot means one dye'], ['two', 'No. It could be two dyes in the same place']], right: 'two', draw: pair(twins('salt'), twins('water')),
      saw: 'In very salty water, the two dyes landed almost on top of each other. In slightly salty water, they came apart.', whyAsk: 'what does one spot really tell you?',
      why: [['pure', 'The ink is pure', 'Spot A looked pure in the first strip, and it wasn’t.'], ['wrong', 'The first strip was set up wrongly', 'It was set up well. Two dyes just happened to stick about the same amount.'], ['maybe', 'It might be one dye, or a few dyes that travel the same distance']], whyRight: 'maybe',
      because: 'Two spots prove that it is a mixture. One spot doesn’t prove that it is pure. To check, run it again in a <b>different liquid</b>.' },
  ];
})(window);
