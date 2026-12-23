// Natural Selection walkthroughs, for a student who has never met the idea.
(function (root) {
  'use strict';
  const D = root.SelectionDraw;
  const FIVE = [['V', 'Variation'], ['O', 'Over-production'], ['C', 'Competition'], ['S', 'Survival'], ['I', 'Inheritance']];
  function five(g, hi, y) {
    FIVE.forEach(([l, n], i) => {
      const x = 28 + i * 191, lit = i === hi || hi === 'all';
      g.box(x, y, 180, 92, 14, lit ? '#2f6f8f' : '#24384c'); g.text(l, x + 90, y + 32, 34, lit ? '#ffd166' : '#9fb4c6', 'center', 800); g.text(n, x + 90, y + 70, 17, lit ? '#fff' : '#9fb4c6', 'center', 700);
    });
  }
  // Rows of beetles on a strip of ground. A cross marks the ones the bird has eaten.
  function strip(g, y, habitat, shades, eaten) {
    D.ground(g, habitat, 60, y, 880, 120);
    shades.forEach((s, i) => {
      const x = 60 + 880 * (i + 0.5) / shades.length, gone = eaten && eaten.includes(i);
      D.beetle(g, x, y + 60, 28, s, { alpha: gone ? 0.35 : 1 });
      if (gone) { g.line([[x - 26, y + 34], [x + 26, y + 86]], '#ff6b5e', 6); g.line([[x + 26, y + 34], [x - 26, y + 86]], '#ff6b5e', 6); }
    });
  }
  const MIX = [0.2, 0.7, 0.4, 0.8, 0.3, 0.6, 0.9, 0.5];
  const intro = [
    { t: 'Variation: everyone is a bit different', p: '<p>Here is a <b>population</b> of beetles: a group of the same species living in one place.</p><p>Some are pale and some are dark, because they have different <b>genes</b>. These differences are called <b>variation</b>. No beetle chose its colour, and it cannot change it.</p>',
      fig(g) { five(g, 0, 60); strip(g, 270, 'rock', MIX); g.text('same species, different shades', 500, 440, 24, '#ffd166', 'center', 700); },
      ask: ['Why are some beetles darker than others?', ['They want to hide', 'They have different genes', 'They are older'], 1, 'Differences like this come from genes. They are there before any bird arrives.'] },
    { t: 'Over-production and competition', p: '<p>Beetles lay <b>far more eggs than can survive</b>. This is <b>over-production</b>.</p><p>There is not enough food for all of them, and birds are hunting. Every beetle is in a struggle to stay alive. This is <b>competition</b>.</p>',
      fig(g, t) { five(g, t % 6 < 3 ? 1 : 2, 60); for (let i = 0; i < 80; i++) { const live = i % 2; g.ctx.globalAlpha = live ? 1 : 0.35; g.dot(130 + (i % 20) * 39, 290 + Math.floor(i / 20) * 40, 11, live ? '#ffe9b0' : '#8aa0b2'); } g.ctx.globalAlpha = 1; g.text('80 eggs, but food for only 40', 500, 480, 24, '#ffd166', 'center', 700); } },
    { t: 'Survival: who gets eaten?', p: '<p>This ground is <b>dark rock</b>. Birds spot the pale beetles easily and eat more of them.</p><p>Dark beetles match the rock. This <b>camouflage</b> helps them survive. A feature that helps survival is called an <b>adaptation</b>.</p>',
      fig(g) { five(g, 3, 60); strip(g, 270, 'rock', MIX, [0, 2, 4, 7]); D.bird(g, 180, 235, 42, 1); g.text('birds eat the ones they can see', 500, 440, 24, '#ffd166', 'center', 700); },
      ask: ['On pale sand, which beetles would survive best?', ['The dark ones again', 'The pale ones', 'All the same'], 1, 'The best shade depends on the place. There is no shade that is always best.'] },
    { t: 'Inheritance: passing it on', p: '<p>Only the survivors have young. They pass on their <b>genes</b>, so more of the next generation is dark.</p><p>After many generations, most of the population is dark. This change is <b>evolution</b>, and the process that caused it is <b>natural selection</b>.</p>',
      fig(g) { five(g, 4, 60); [[230, MIX, 'start'], [370, [0.7, 0.4, 0.8, 0.6, 0.9, 0.6, 0.7, 0.5], 'a few generations later'], [510, [0.8, 0.9, 0.8, 1, 0.9, 0.7, 0.9, 0.8], 'many generations later']].forEach(([y, s, n]) => { strip(g, y, 'rock', s); g.text(n, 70, y - 12, 16, '#ffd166', 'left', 700); }); },
      ask: ['What changed over time?', ['Each beetle got darker as it aged', 'The population: dark beetles became more common', 'The birds'], 1, 'Individual beetles never changed. The mix of beetles in the population did.'] },
    { t: 'Worked example: explain it in five steps', p: '<p><b>Why do most beetles on the dark rock end up dark?</b></p><ol><li><b>Variation:</b> some beetles were darker, because of their genes.</li><li><b>Over-production:</b> they laid more eggs than could survive.</li><li><b>Competition:</b> they competed for food and were hunted by birds.</li><li><b>Survival:</b> dark beetles were harder to see, so more of them survived and bred.</li><li><b>Inheritance:</b> they passed on genes for dark colour, so dark beetles became more common over many generations.</li></ol><p>Remember <b>VOCSI</b>: "<b>V</b>ery <b>O</b>ld <b>C</b>reatures <b>S</b>urvive <b>I</b>t".</p>',
      fig(g) { five(g, 'all', 200); g.text('the same five steps explain every example', 500, 370, 26, '#ffd166', 'center', 700); } },
  ];
  // Worked example for the real cases.
  const moths = [
    { t: 'Peppered moths: find what was there first', p: '<p>In England, most peppered moths used to be pale and speckled, like the tree bark they rest on. In the 1800s, factory smoke turned the bark black. Fifty years later, most moths near the factories were dark.</p><p><b>V. Variation:</b> start with the difference that was <b>already there</b>. A few moths were dark, because of a mutation. The smoke did not make them dark.</p><p><b>O. Over-production:</b> moths lay hundreds of eggs. Most never become adults.</p>',
      fig(g) { D.ground(g, 'sand', 60, 200, 420, 240); D.ground(g, 'rock', 520, 200, 420, 240); g.text('before the smoke', 270, 175, 22); g.text('after the smoke', 730, 175, 22); [[0.15, 0.1, 0.9, 0.2], [0.9, 0.9, 0.15, 0.85]].forEach((set, k) => set.forEach((s, i) => D.beetle(g, 120 + k * 460 + i * 100, 320, 30, s, { angle: i }))); g.text('(drawn as beetles)', 500, 480, 18, '#9fb4c6'); } },
    { t: 'Peppered moths: who survived, and what they passed on', p: '<p><b>C. Competition:</b> name the struggle. Birds were hunting the moths.</p><p><b>S. Survival:</b> say <b>who</b> survived and <b>why</b>. On black bark, dark moths were harder to see, so more of them survived and bred.</p><p><b>I. Inheritance:</b> finish with <b>genes</b> and <b>generations</b>. They passed on the gene for dark colour, so dark moths became more common over many generations.</p><p>When the air was cleaned up, the pale moths became common again.</p>',
      fig(g) { five(g, 'all', 200); g.text('who survived?  why?  what did they pass on?', 500, 370, 26, '#ffd166', 'center', 700); },
      ask: ['Which sentence would lose marks?', ['Dark moths survived more often on black bark', 'Moths turned dark so that they could hide', 'Genes for dark colour were passed on'], 1, 'Moths did not change on purpose. Dark moths were already there, and more of them survived.'] },
  ];
  root.SelectionLessons = { intro, moths };
})(window);
