// Disease Spread walkthroughs, for a student who has never met R0 or herd immunity.
(function (root) {
  'use strict';
  const S = () => root.Stage, F = () => root.Lesson.Fig;
  const COL = { S: '#6fdc8c', I: '#ff6b6b', R: '#6fa8ff', V: '#ffd166', D: '#8b98a5' };
  const person = (g, x, y, state, r) => g.dot(x, y, r || 16, COL[state]);
  // One sick person passing it on: `tree` lists, for each new case, whether that person was immune (so it stops there).
  function chain(g, immune, t) {
    const gens = [[[500, 140]], [[260, 280], [500, 280], [740, 280]], [[180, 430], [260, 430], [340, 430], [420, 430], [500, 430], [580, 430], [660, 430], [740, 430], [820, 430]]];
    const show = Math.floor((t || 0) / 1.2) % 4, ok = gens.map(row => row.map(() => true));
    gens.forEach((row, n) => row.forEach((p, i) => {
      const parent = n ? Math.floor(i / 3) : 0, blocked = n && !ok[n - 1][parent];
      const isImmune = immune.includes(n + ':' + i);
      ok[n][i] = !blocked && !isImmune;
      if (n && !blocked) g.line([gens[n - 1][parent], p], isImmune ? '#5b6b7a' : '#ff9a9a', 3, isImmune ? [5, 6] : []);
      const lit = n <= show;
      person(g, p[0], p[1], isImmune ? 'V' : ok[n][i] && lit ? 'I' : 'S', n === 2 ? 13 : 18);
    }));
  }
  const legend = (g, y) => [['S', 'healthy, can catch it'], ['I', 'sick'], ['V', 'vaccinated']].forEach(([s, t], i) => { person(g, 190 + i * 250, y, s, 10); g.text(t, 206 + i * 250, y, 16, '#cfe3ef', 'left'); });

  const intro = [
    { t: 'What are you looking at?', p: '<p>This lab is a model of a small town. Every <b>dot is a person</b> wandering about. When a healthy dot bumps into a sick one, it <i>might</i> catch the disease.</p><p>A model leaves a lot out, but it lets you try things you could never try on a real town, like “what if nobody was vaccinated?”.</p>',
      fig(g) { const at = { S: [[250, 220], [420, 160], [640, 250], [760, 170], [330, 360], [560, 400]], I: [[480, 280]], R: [[700, 380]], D: [[210, 430]] }; Object.entries(at).forEach(([s, l]) => l.forEach(([x, y]) => person(g, x, y, s))); [['S', 'healthy: can catch it'], ['I', 'sick: can pass it on'], ['R', 'recovered: immune'], ['D', 'died']].forEach(([s, t], i) => { person(g, 100 + i * 230, 560, s, 10); g.text(t, 118 + i * 230, 560, 16, '#cfe3ef', 'left'); }); },
      ask: ['Which dots can pass the disease on?', ['Green', 'Red', 'Blue'], 1, 'Only people who are sick right now can spread it.'] },
    { t: 'How fast does it spread? R₀', p: '<p><b>R₀</b> (say “R nought”) is the average number of people <b>one</b> sick person infects when <b>nobody</b> is immune.</p><ul><li>R₀ bigger than 1: the outbreak <b>grows</b>.</li><li>R₀ smaller than 1: it <b>dies out</b>.</li></ul><p>Here R₀ = 3: one person gives it to 3, those 3 give it to 9, then 27, 81…</p>',
      fig(g, t) { chain(g, [], t); g.text('1  →  3  →  9  →  27', 500, 540, 26, '#ffd166'); legend(g, 600); },
      ask: ['With R₀ = 3, how many NEW cases come from those 9 people?', ['12', '18', '27'], 2, 'Each of the 9 infects 3 others: 9 × 3 = 27.'] },
    { t: 'Vaccination breaks the chain', p: '<p>A <b>vaccine</b> teaches your immune system to recognise a germ before you meet it. A vaccinated person usually can’t catch it, so they can’t pass it on either.</p><p>Watch what happens to everyone “behind” a yellow dot: the disease never reaches them, <b>even though they weren’t vaccinated</b>.</p>',
      fig(g, t) { chain(g, ['1:0', '1:2', '2:4', '2:5'], t); g.text('each sick person now infects about 1', 500, 540, 24, '#ffd166'); legend(g, 600); },
      ask: ['A newborn baby is too young to be vaccinated. How can vaccination still protect them?', ['It can’t', 'The people around the baby can’t pass it on', 'Babies don’t catch diseases'], 1, 'If the people around them are immune, the germ has no path to the baby.'] },
    { t: 'Herd immunity', p: '<p>If enough people are immune, each sick person infects <b>fewer than one</b> other on average, so outbreaks fizzle out. That is <b>herd immunity</b>.</p><p>With R₀ = 3, each case would reach 3 people. To get down to 1, <b>2 of every 3</b> must be immune. As a formula:</p><p><b>herd immunity threshold = 1 − 1 ÷ R₀</b></p>',
      fig(g) { g.text('R₀ = 3: each case meets 3 people', 500, 130, 24); person(g, 500, 230, 'I', 28); ['V', 'V', 'I'].forEach((s, i) => { const x = 300 + i * 200; g.line([[500, 258], [x, 372]], s === 'I' ? '#ff9a9a' : '#5b6b7a', 4, s === 'I' ? [] : [6, 7]); person(g, x, 400, s, 26); }); g.text('2 are immune, so only 1 new case: it stops growing', 500, 500, 22, '#ffd166'); legend(g, 590); } },
    { t: 'Worked example: R₀ = 5', p: '<p>A disease has R₀ = 5. What share of people must be immune?</p><ol><li>Write the formula: threshold = 1 − 1 ÷ R₀</li><li>Put the number in: 1 − 1 ÷ 5</li><li>1 ÷ 5 = 0.2, so 1 − 0.2 = 0.8</li><li>As a percentage: 0.8 × 100 = <b>80%</b></li></ol><p>Check it makes sense: of 5 people each case meets, 4 are immune and 1 catches it.</p>',
      fig(g) { F().lines(g, [['threshold = 1 − 1 ÷ R₀', 200, 34], ['= 1 − 1 ÷ 5', 280, 30], ['= 1 − 0.2', 350, 30], ['= 0.8 = 80%', 440, 40, '#ffd166']]); },
      ask: ['Now you: R₀ = 4. What share must be immune?', ['25%', '60%', '75%'], 2, '1 − 1 ÷ 4 = 0.75, so 75%.'] },
    { t: 'What if the vaccine isn’t perfect?', p: '<p>No vaccine protects every single person. If it works for only some, you need to vaccinate <b>more</b> people:</p><p><b>coverage needed = threshold ÷ how well it works</b></p><p>Example: threshold 80%, vaccine works for 90 in 100. 0.80 ÷ 0.90 = 0.89, so about <b>89%</b> need the vaccine.</p>',
      fig(g) { F().lines(g, [['threshold 80%, vaccine works 90%', 220, 28], ['0.80 ÷ 0.90 = 0.89', 320, 34], ['vaccinate about 89%', 420, 36, '#ffd166']]); } },
  ];

  const herdHelp = [
    { t: 'Find the threshold', p: '<p>Say a disease has R₀ = 6.</p><ol><li>threshold = 1 − 1 ÷ R₀</li><li>= 1 − 1 ÷ 6</li><li>= 1 − 0.167 = 0.833</li><li>About <b>83%</b> must be immune.</li></ol>', fig(g) { F().lines(g, [['1 − 1 ÷ 6 = 0.83', 320, 40, '#ffd166'], ['about 83%', 400, 30]]); } },
    { t: 'Test it fairly', p: '<p>Run outbreaks with coverage <b>well below</b> the threshold, then <b>well above</b> it. Change only the coverage, so it is a fair test.</p><p>Dots move at random, so two runs at the same coverage differ. Repeat before you decide.</p>', fig(g) { F().lines(g, [['change: % vaccinated', 260, 30], ['measure: % of unvaccinated who caught it', 330, 26], ['keep the same: disease and town', 400, 26]]); } },
    { t: 'Read your graph', p: '<p>Each run adds a point. The dashed line is the threshold you worked out.</p><p>Points to the <b>left</b> should sit high (most unprotected people caught it). Points to the <b>right</b> should sit low: unvaccinated people were protected by the others.</p>', fig(g) { g.line([[200, 160], [200, 480], [820, 480]], '#9fb4c6', 3); g.line([[610, 160], [610, 480]], '#ffd166', 3, [8, 8]); [[260, 190], [340, 200], [430, 250], [540, 350], [660, 450], [760, 466]].forEach(([x, y]) => g.dot(x, y, 10, '#ff6b6b')); g.text('% vaccinated', 510, 520, 20); g.text('% caught it', 200, 135, 20); g.text('threshold', 610, 135, 20, '#ffd166'); } },
  ];

  root.DiseaseLessons = { intro, herdHelp, COL };
})(window);
