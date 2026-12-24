// Statistics Lab toolkit, part 2: correlation, chi-squared and choosing a test. Adds its activities to window.StatTools for app.js.
(function (root) {
  'use strict';
  const M = root.DataModel, G = root.Stage, P = root.Poe, L = root.Plot, Flow = root.Flow, { chips, fb, btn, row } = P, { tab } = root.Lesson, { text, line, box, dot } = G;
  const { GOLD, BLUE, RED, GREEN, PALE, WHITE, CARD } = L.C, { fix, like, fld, sheet, band, pill } = L, { quiz, answer, onward, fresh, copyBtn, cap } = root.StatKit, rnd = Math.random;
  const pSay = p => (p < 0.001 ? 'less than 0.001' : fix(p, 3));
  const strength = r => { const a = Math.abs(r), d = r > 0 ? 'positive' : 'negative'; return a < 0.2 ? 'almost none' : `${a < 0.5 ? 'weak' : a < 0.8 ? 'moderate' : 'strong'} ${d}`; };

  // ---- pictures ----------------------------------------------------------------------------
  // A scatter graph with tidy axes. o: { x, y, w, h, xl, yl, line, colour(i) }. Returns [X, Y].
  function scatter(xs, ys, o) {
    const a = L.ticks(xs, 7), b = L.ticks(ys, 6), g = { x: 130, y: 70, w: 800, h: 460, ...o }, [X, Y] = L.graph({ ...g, x0: a.lo, x1: a.hi, xs: a.step, y0: b.lo, y1: b.hi, ys: b.step });
    if (o.line) { const f = M.fitLine(xs, ys), c = G.ctx; c.save(); c.beginPath(); c.rect(g.x, g.y, g.w, g.h); c.clip(); line([[X(a.lo), Y(f.a + f.b * a.lo)], [X(a.hi), Y(f.a + f.b * a.hi)]], GOLD, 3); c.restore(); }
    xs.forEach((v, i) => dot(X(v), Y(ys[i]), o.r || 9, o.colour ? o.colour(i) : BLUE)); return [X, Y];
  }
  // A scatter graph with no numbers, for showing a shape. pts are in units of about -3 to 3.
  function shape(c, x, y, w, h, colour, name) { box(x, y, w, h, 12, CARD); line([[x + 22, y + 14], [x + 22, y + h - 22], [x + w - 14, y + h - 22]], '#7f9fb5', 2); c.x.forEach((v, i) => { const px = x + w / 2 + v * w / 6.6, py = y + h / 2 - c.y[i] * h / 6.6; if (px > x + 24 && px < x + w - 6 && py > y + 8 && py < y + h - 24) dot(px, py, 5, colour); }); if (name) text(name, x + w / 2, y + h + 22, 20, colour, 'center', 800); }
  const demo = (r, s, n) => M.cloud(r, n || 40, M.rng(s));

  // ---- Correlation: the idea ------------------------------------------------------------------
  const ICE = (() => { const r = M.rng(12), t = Array.from({ length: 24 }, (_, i) => 12 + i); return { t, x: t.map(v => 20 + v * 4 + 9 * M.normal(r)), y: t.map(v => v * 0.9 - 6 + 2.2 * M.normal(r)) }; })();
  const corrIdea = [
    { t: 'Do two things change together?', p: `<p>A <b>scatter graph</b> has one dot for each person, plant or trial. If the dots make a sloping pattern, the two things are <b>correlated</b>.</p>${like('Two friends on a group ride. If one speeds up whenever the other does, they are correlated. If one wanders off to look at a dog, they aren’t.')}`, fig() { shape(demo(0.93, 2), 60, 110, 420, 380, GREEN, 'Moving together'); shape(demo(0, 6), 520, 110, 420, 380, PALE, 'Nothing to do with each other'); },
      ask: ['What does one dot stand for?', ['One person or thing, with two measurements', 'One measurement'], 0, 'Read across for one measurement, and up for the other.'] },
    { t: 'One number: r', p: '<p>The <b>correlation coefficient</b>, r, goes from −1 to +1.</p><ul><li><b>+1</b>: the dots sit on a line going up.</li><li><b>0</b>: no straight-line pattern.</li><li><b>−1</b>: the dots sit on a line going down.</li></ul>', fig() { [[1, 'r = 1'], [0.7, 'r = 0.7'], [0, 'r = 0'], [-0.7, 'r = −0.7'], [-1, 'r = −1'], [-0.3, 'r = −0.3']].forEach(([r, n], i) => shape(demo(r, 20 + i), 40 + (i % 3) * 312, 70 + Math.floor(i / 3) * 270, 296, 210, r > 0 ? GREEN : r < 0 ? RED : PALE, n)); },
      ask: ['Which is the stronger pattern?', ['r = 0.4', 'r = −0.9'], 1, 'The sign only gives the direction. For strength, look at how close it is to 1 or −1.'] },
    { t: 'r is not the slope', p: '<p>r says how <b>tightly</b> the dots follow a line. It doesn’t say how <b>steep</b> the line is.</p><p>Use r for “how reliable is the pattern?” Use the slope (gradient) for “how much does y change?”</p>', fig() { const c = demo(0.95, 9), f = k => ({ x: c.x, y: c.y.map(v => v * k) }); shape(f(1), 60, 110, 420, 380, GREEN, 'r = 0.95'); shape(f(0.3), 520, 110, 420, 380, GREEN, 'r = 0.95 too'); },
      ask: ['Both graphs have r = 0.95. What is different?', ['The steepness', 'How tightly the dots follow the line'], 0, 'Same reliability, different size of effect.'] },
    { t: 'The big trap', p: '<p>Ice cream sales and sunburn go up together. So does ice cream cause sunburn?</p><p>No. A <b>third thing</b>, hot sunny weather, causes both. <b>Correlation doesn’t prove causation.</b></p>', fig(g, t) { scatter(ICE.x, ICE.y, { xl: 'ice creams sold', yl: 'people with sunburn', colour: i => (t < 2 ? BLUE : `hsl(${210 - (ICE.t[i] - 12) * 8.8},85%,68%)`) }); if (t >= 2) text('blue = cool days, red = hot days', 530, 45, 20, GOLD); },
      ask: ['You ban ice cream. What happens to sunburn?', ['It goes down', 'Nothing'], 1, 'The sun doesn’t care about your ice cream. You would have to change the real cause.'] },
  ];

  // ---- Correlation: draw your own dots -----------------------------------------------------------
  const corrExplore = (function () {
    const BX = { x: 110, y: 70, w: 840, h: 500, x0: 0, x1: 10, xs: 1, y0: 0, y1: 10, ys: 1, values: false }, st = { p: [], won: {} };
    const X = v => BX.x + v / 10 * BX.w, Y = v => BX.y + BX.h - v / 10 * BX.h, xs = l => l.map(p => p[0]), ys = l => l.map(p => p[1]), r = l => (l.length < 3 ? 0 : M.pearson(xs(l), ys(l)));
    const GOALS = [
      ['up', 'Strong and positive: r above 0.9, with 6 dots or more', l => l.length >= 6 && r(l) > 0.9, () => [1, 2.4, 3.6, 5, 6.3, 7.7, 9].map((x, i) => [x, x * 0.8 + [0.9, 0.3, 1.1, 0.4, 1.2, 0.6, 1][i]]), 'Dots that climb from left to right.'],
      ['down', 'Strong and negative: r below −0.9, with 6 dots or more', l => l.length >= 6 && r(l) < -0.9, () => [1, 2.4, 3.6, 5, 6.3, 7.7, 9].map((x, i) => [x, 9.6 - x * 0.85 + [0.2, -0.4, 0.4, -0.3, 0.3, -0.2, 0.2][i]]), 'r is negative because y goes down as x goes up.'],
      ['curve', 'A clear curve, but r between −0.2 and 0.2, with 7 dots or more', l => l.length >= 7 && Math.abs(r(l)) < 0.2 && M.curveFit(xs(l), ys(l)) > 0.75, () => [0.8, 2, 3.4, 5, 6.6, 8, 9.2].map(x => [x, 9 - 0.42 * (x - 5) ** 2]), 'r only looks for <b>straight</b> lines. Enzymes and temperature make a curve like this one, and r misses it completely. Always draw the graph.'],
      ['odd', 'One dot does it all: r above 0.7, but under 0.3 without that dot (7 dots or more)', l => l.length >= 7 && r(l) > 0.7 && l.some((_, i) => Math.abs(r(l.filter((__, k) => k !== i))) < 0.3), () => [[1, 1.4], [1.8, 2.3], [2.6, 1.2], [1.3, 2.6], [2.2, 1.7], [2.9, 2.2], [1.7, 1], [9.2, 9.3]], 'A single outlier can invent a correlation, or hide one.'],
    ];
    const test = () => GOALS.forEach(([k, , ok]) => { if (ok(st.p)) st.won[k] = true; });
    return {
      draw() {
        L.graph(BX); const v = r(st.p); if (st.p.length > 2 && G.on('numbers')) { const f = M.fitLine(xs(st.p), ys(st.p)), c = G.ctx; c.save(); c.beginPath(); c.rect(BX.x, BX.y, BX.w, BX.h); c.clip(); line([[X(0), Y(f.a)], [X(10), Y(f.a + 10 * f.b)]], 'rgba(255,209,102,.6)', 3); c.restore(); }
        st.p.forEach(p => dot(X(p[0]), Y(p[1]), 12, BLUE)); text(st.p.length < 3 ? 'Click or tap here to add dots' : `r = ${fix(v, 2)}`, 530, 36, 28, GOLD, 'center', 800); if (st.p.length > 2) text(strength(v), 530, 606, 22, PALE);
      },
      press(x, y) { const k = st.p.findIndex(p => Math.hypot(X(p[0]) - x, Y(p[1]) - y) < 18); if (k >= 0) st.p.splice(k, 1); else if (x > BX.x && x < BX.x + BX.w && y > BX.y && y < BX.y + BX.h && st.p.length < 40) st.p.push([(x - BX.x) / BX.w * 10, 10 - (y - BX.y) / BX.h * 10]); test(); },
      side(next) {
        const left = GOALS.filter(g => !st.won[g[0]]);
        return `<h2>Make your own correlation</h2><p>Click the graph to add a dot. Click a dot to remove it. Can you make all four?</p>${row(btn('data-wipe="1"', 'Clear the graph', true))}<ul class="goals">${GOALS.map(([k, t, , , w]) => `<li>${st.won[k] ? '✓' : '○'} ${t}${st.won[k] ? `<br><span class="small muted">${w}</span>` : row(btn(`data-ex="${k}"`, 'Show me one', true))}</li>`).join('')}</ul>` + (left.length ? '' : G.finished('you know what r can and can’t see', 'It finds straight-line patterns only, and one odd dot can fool it. Draw the graph before you trust r.') + onward(next));
      },
      click(d) { if (d.wipe) st.p = []; if (d.ex) { st.p = GOALS.find(g => g[0] === d.ex)[3](); test(); } if (d.again) Object.assign(st, { p: [], won: {} }); },
    };
  })();

  const corrGuess = (function () {
    const ALL = [0.95, 0.75, 0.5, 0, -0.4, -0.65, -0.9], N = 6, st = {};
    const load = i => Object.assign(st, { i, c: M.cloud(st.todo[i], 35, rnd), g: 0, shown: false }), start = () => { st.todo = M.mix(ALL, rnd).slice(0, N); st.off = []; st.done = false; load(0); }; start();
    return {
      draw() { text('What is r?', 500, 28, 25, GOLD, 'center', 800); shape(st.c, 150, 60, 700, 480, BLUE); const X = v => 500 + v * 330; line([[X(-1), 590], [X(1), 590]], '#7f9fb5', 3); [-1, -0.5, 0, 0.5, 1].forEach(v => { line([[X(v), 584], [X(v), 596]], PALE, 2); text(fix(v, v % 1 ? 1 : 0), X(v), 616, 17, PALE); }); dot(X(st.g), 590, 11, GOLD); if (st.shown) { dot(X(st.todo[st.i]), 590, 11, GREEN); pill(`r = ${fix(st.todo[st.i], 2)}`, X(st.todo[st.i]), 560, 18, GREEN); } },
      side(next) {
        if (st.done) return '<h2>Guess r</h2>' + G.finished('you have an eye for correlation', `On average, you were ${fix(M.mean(st.off), 2)} away. ${M.mean(st.off) <= 0.15 ? 'That is excellent.' : 'Most people are about 0.2 away at first. Play again to improve.'}`) + onward(next);
        const o = st.off[st.i]; return `<p class="small muted">Graph ${st.i + 1} of ${N}</p><h2>Guess r</h2><p>Look at the dots. Do they go up or down? How tightly do they follow a line?</p><label class="slide">Your guess: <b>${fix(st.g, 2)}</b><input type="range" id="gr-g" min="-1" max="1" step="0.05" value="${st.g}" ${st.shown ? 'disabled' : ''}></label>` + (st.shown ? fb(o <= 0.15 ? 'good' : 'info', `${o <= 0.15 ? 'Great eye.' : 'Not far off is good enough for a first look.'} r is <b>${fix(st.todo[st.i], 2)}</b>, so you were ${fix(o, 2)} away.`) + row(btn('data-gnext="1"', st.i < N - 1 ? 'Next graph' : 'See how you went')) : row(btn('data-lockr="1"', 'Lock in my guess')));
      },
      input(el) { if (el.id === 'gr-g') { st.g = +el.value; el.parentNode.querySelector('b').textContent = fix(st.g, 2); } },
      click(d) { if (d.lockr && !st.shown) { st.shown = true; st.off[st.i] = Math.abs(st.g - st.todo[st.i]); } if (d.gnext) { if (st.i < N - 1) load(st.i + 1); else st.done = true; } if (d.again) start(); },
    };
  })();

  // Boxes joined by arrows, to show what causes what. links: [[from, to, colour]]
  function causes(nodes, links, note) { const W = 250; links.forEach(([a, b, c]) => { const [x0, y0] = nodes[a].slice(1), [x1, y1] = nodes[b].slice(1), k = Math.atan2(y1 - y0, x1 - x0), r = Math.min((W / 2 + 6) / Math.max(1e-6, Math.abs(Math.cos(k))), 48 / Math.max(1e-6, Math.abs(Math.sin(k)))), X = x1 - Math.cos(k) * r, Y = y1 - Math.sin(k) * r; line([[x0, y0], [X, Y]], c, 5); line([[X - 18 * Math.cos(k - 0.5), Y - 18 * Math.sin(k - 0.5)], [X, Y], [X - 18 * Math.cos(k + 0.5), Y - 18 * Math.sin(k + 0.5)]], c, 5); }); nodes.forEach(([t, x, y, c]) => { box(x - W / 2, y - 40, W, 80, 14, '#24455f'); text(t, x, y, 20, c || WHITE, 'center', 800); }); if (note) text(note, 500, 590, 21, PALE); }
  const two = (a, b) => [[a, 230, 420], [b, 770, 420]], ask = (a, b, r) => { causes(two(a, b), []); text('?', 500, 420, 60, GOLD, 'center', 800); pill(`r = ${fix(r, 2)}`, 500, 330, 22, WHITE); };
  const corrCause = P.cases({ title: 'Correlation and causation', word: 'Headline', list: [
    { title: '“More fire trucks cause more damage”', story: 'In a big set of data, the more fire trucks that go to a fire, the more damage there is.', ask: 'What is the best explanation?', options: [['Fire trucks cause damage', 'Would the building be safer if nobody came?', false, 'a'], ['Bigger fires cause both', 'The size of the fire is a <b>confounding variable</b>: a hidden third thing that drives both.', true, 'b'], ['It must be a coincidence', 'With a big set of data, a pattern this strong isn’t luck. There is a reason, but not the one in the headline.', false, 'c']], draw(g, s) { if (s.ok) causes([...two('Fire trucks', 'Damage'), ['Size of the fire', 500, 170, GOLD]], [[2, 0, GOLD], [2, 1, GOLD]], 'One hidden cause, two effects'); else ask('Fire trucks', 'Damage', 0.82); } },
    { title: '“Eating breakfast gets you better marks”', story: 'A survey finds that students who eat breakfast get higher marks.', ask: 'What would help you to find out if breakfast is really the cause?', options: [['Survey ten times as many students', 'You would be more certain of the correlation, but just as unsure about the cause.', false, 'a'], ['An experiment: choose at random who gets breakfast', 'Random groups share out the sleep, money and stress evenly. If marks still differ, breakfast is the likely cause.', true, 'b'], ['Nothing. The survey already shows it', 'Students who eat breakfast might also sleep more, or have calmer mornings.', false, 'c']], draw(g, s) { if (s.ok) causes([['Coin toss', 500, 150, GOLD], ['Breakfast', 230, 320], ['No breakfast', 770, 320], ['Marks', 230, 490], ['Marks', 770, 490]], [[0, 1, GOLD], [0, 2, GOLD], [1, 3, WHITE], [2, 4, WHITE]], 'Only breakfast is different between the groups'); else ask('Breakfast', 'Marks', 0.41); } },
    { title: '“Windmills make it windy”', story: 'A visitor notices that whenever the windmills spin faster, it is windier.', ask: 'What went wrong?', options: [['The arrow is the wrong way round', 'Wind turns the windmill. r is exactly the same both ways, so it can’t tell you which one is the cause.', true, 'a'], ['A third thing causes both', 'Not this time. One of these really does cause the other.', false, 'b'], ['There is no real link', 'There is a very real link.', false, 'c']], draw(g, s) { if (s.ok) causes(two('Windmill speed', 'Wind'), [[1, 0, GOLD]], 'It was the other way round'); else ask('Windmill speed', 'Wind', 0.96); } },
    { title: '“Cheese and tangled bed sheets”', story: 'Someone compares <b>thousands</b> of lists of numbers with each other. They find two that match beautifully: cheese eaten, and people tangled in their bed sheets.', ask: 'Why does this happen?', options: [['Cheese gives you wild dreams', 'It is a good story. Good stories make coincidences easy to believe.', false, 'a'], ['If you compare enough things, some will match by luck', 'It is like the green lollies: test thousands of pairs, and a few will look amazing. Decide what you are testing <b>before</b> you look.', true, 'b'], ['r was calculated wrongly', 'The calculation can be right and still mean nothing.', false, 'c']], draw(g, s) { if (s.ok) { for (let i = 0; i < 200; i++) dot(120 + (i % 25) * 32, 130 + Math.floor(i / 25) * 46, 10, i === 87 ? GREEN : '#3b5468'); text('Hundreds of comparisons, one lucky match', 500, 540, 22, PALE); } else ask('Cheese', 'Tangled sheets', 0.95); } },
    { title: '“Keep adding fertiliser!”', story: 'You test 0 to 50 g of fertiliser. The more you add, the taller the tomato plants grow (r = 0.97). Your uncle wants to use <b>500 g</b>.', ask: 'What do you tell him?', options: [['Go for it. r is nearly 1', 'r only describes the amounts that you tested.', false, 'a'], ['Don’t. We only know what happens up to 50 g', 'Going far outside your data is called <b>extrapolating</b>. Too much fertiliser kills plants.', true, 'b'], ['Fertiliser doesn’t matter', 'Your experiment says that it does, between 0 g and 50 g.', false, 'c']], draw(g, s) { const [X, Y] = L.graph({ x: 130, y: 80, w: 800, h: 450, x0: 0, x1: 500, xs: 100, y0: 0, y1: 120, ys: 20, xl: 'fertiliser (g)', yl: 'height (cm)' }); [[0, 32], [10, 41], [20, 47], [30, 58], [40, 63], [50, 74]].forEach(([x, y]) => dot(X(x), Y(y), 8, BLUE)); line([[X(0), Y(32)], [X(50), Y(73)]], GOLD, 3); line([[X(50), Y(73)], [X(107), Y(120)]], GOLD, 3, [8, 8]); if (s.ok) { band(X(50), X(500), Y(120), Y(0), 'rgba(255,139,117,.13)'); text('Nobody has tested this part', X(275), Y(60), 24, RED, 'center', 800); } } },
  ], done: ['you won’t be fooled by a headline', 'Look for a hidden third cause, a backwards arrow, a coincidence, or someone going past the data.'] });

  function corrHand(getS) {
    return () => {
      const s = getS(), n = 5, mx = 3, my = M.mean(s.y), dx = s.x.map(v => v - mx), dy = s.y.map(v => v - my), pr = dx.map((v, i) => v * dy[i]), top = M.sum(pr), sx = M.sum(dx.map(v => v * v)), sy = M.sum(dy.map(v => v * v)), root2 = Math.sqrt(sx * sy), sg = v => fix(v, 0), ids = [0, 1, 2, 3, 4];
      const steps = [
        { k: 'mean', t: 'Find the two means', p: `<p>x: <b>${s.x.join(', ')}</b><br>y: <b>${s.y.join(', ')}</b></p>`, fields: [fld('mx', 'Mean of x', mx, 0), fld('my', 'Mean of y', my, 0)], tip: 'Add the five numbers and divide by 5.', work: `The means are <b>${mx}</b> and <b>${sg(my)}</b>. They split the graph into four corners.` },
        { k: 'pr', t: 'Multiply the distances', p: `<p>For each dot, find how far x is from ${mx} and how far y is from ${sg(my)}. Multiply them together.</p><p>Example: the first dot is (${s.x[0]}, ${s.y[0]}), so (${sg(dx[0])}) × (${sg(dy[0])}) = <b>${sg(pr[0])}</b>.</p>`, fields: ids.slice(1).map(i => fld('p' + i, `(${sg(dx[i])}) × (${sg(dy[i])})`, pr[i], 0)), tip: 'Two negatives make a positive. A negative and a positive make a negative.', work: `The products are ${pr.map(sg).join(', ')}. Dots in the <b>green</b> corners give positive numbers. Dots in the <b>red</b> corners give negative numbers.` },
        { k: 'top', t: 'Add them up', p: '<p>If most dots are in the green corners, the total is positive.</p>', fields: [fld('top', 'Total', top, 0)], tip: `Add ${pr.map(sg).join(', ')}.`, work: `The total is <b>${sg(top)}</b>, so the pattern goes ${top > 0 ? 'up' : 'down'}.` },
        { k: 'r', t: 'Scale it so that it fits between −1 and 1', p: `<p>The squared distances add up to <b>${sg(sx)}</b> for x and <b>${sg(sy)}</b> for y. Divide your total by √(${sg(sx)} × ${sg(sy)}) = <b>${sg(root2)}</b>.</p>`, fields: [fld('r', 'r', s.r, 1)], tip: `${sg(top)} ÷ ${sg(root2)}.`, work: `r = ${sg(top)} ÷ ${sg(root2)} = <b>${fix(s.r, 1)}</b>: ${strength(s.r)}. In a spreadsheet: ${sheet('=CORREL(x values, y values)')}.` },
      ];
      return { title: s.r > 0 ? 'r by hand' : 'r by hand, going down', story: 'You will never need to do this for real data. Do it once, and you will know what r is measuring.', steps,
        draw(_, st) {
          const g = { x: 130, y: 70, w: 780, h: 460, x0: 0, x1: 6, xs: 1, y0: Math.min(...s.y) - 2, y1: Math.max(...s.y) + 2, ys: 1, xl: 'x', yl: 'y' }, X = v => g.x + v / 6 * g.w, Y = v => g.y + g.h - (v - g.y0) / (g.y1 - g.y0) * g.h;
          if (st.ok.mean) [[0, mx, my, g.y1, 0], [mx, 6, my, g.y1, 1], [0, mx, g.y0, my, 1], [mx, 6, g.y0, my, 0]].forEach(([a, b, c, d, good]) => band(X(a), X(b), Y(d), Y(c), good ? 'rgba(126,224,161,.12)' : 'rgba(255,139,117,.12)'));
          L.graph(g); if (st.ok.mean) { line([[X(mx), Y(g.y0)], [X(mx), Y(g.y1)]], GOLD, 2, [7, 6]); line([[X(0), Y(my)], [X(6), Y(my)]], GOLD, 2, [7, 6]); }
          s.x.forEach((v, i) => { const x = X(v), y = Y(s.y[i]); if (st.ok.mean && !st.ok.r) { line([[x, y], [X(mx), y]], PALE, 2); line([[x, y], [x, Y(my)]], PALE, 2); } dot(x, y, 12, BLUE); if (st.ok.pr) pill(`${pr[i] > 0 ? '+' : ''}${sg(pr[i])}`, x + 34, y - 22, 18, pr[i] > 0 ? GREEN : pr[i] < 0 ? RED : PALE); }); if (st.ok.r) { const f = M.fitLine(s.x, s.y); line([[X(0.4), Y(f.a + 0.4 * f.b)], [X(5.6), Y(f.a + 5.6 * f.b)]], GOLD, 3); }
        } };
    };
  }
  function corrTask(getS, diy) {
    return () => {
      const s = getS(), t = s.t, n = s.n, crit = M.round(M.rCrit(n), 2), f = v => M.round(v, 2), r2 = s.r * s.r, why = s.sig ? (t.set ? 'set' : 'link') : 'no', nm = v => v.replace(/ \(.*/, ''), dpx = t.xdp || 0, dpy = t.dp || 0;
      const steps = [
        { k: 'look', t: 'Look at the graph first', p: '', ask: 'Is there anything that would make r misleading?', opts: [['ok', 'No. There is no curve and no single far-away dot', ''], ['curve', 'Yes, the dots make a clear curve', 'Look again. There isn’t a bend that the dots follow.'], ['odd', 'Yes, one dot is a long way from all the others', 'Some dots are further out than others, but none is on its own.']], right: 'ok', why: 'It is safe to use r. Always check this first.' },
        { k: 'r', t: 'Find r', p: `<p>Copy the data into a spreadsheet and use ${sheet('=CORREL(A2:A' + (n + 1) + ', B2:B' + (n + 1) + ')')}.</p>`, fields: [fld('r', 'r', s.r, 2, '', 0.011)], tip: `Press Copy the data, then paste it into cell A1. x is in column A and y is in column B.${s.r < 0 ? ' Check for a minus sign.' : ''}`, work: `r = <b>${fix(s.r, 2)}</b>: ${strength(s.r)}.` },
        { k: 'r2', t: 'Find r²', p: `<p>r² tells you how much of the ups and downs in y go along with x.</p>${diy ? '' : like('Your phone bill goes up and down. If r² with “videos watched” is 80%, then videos explain most of it. The other 20% is everything else.')}`, fields: [fld('q', 'r² as a percentage', 100 * r2, 0, '%', 2.1)], tip: `Multiply ${fix(s.r, 2)} by itself, then by 100.`, work: `${fix(s.r, 2)}² × 100 = about <b>${fix(100 * r2, 0)}%</b>. The other ${fix(100 - 100 * r2, 0)}% comes from other things, including measurement error.` },
        { k: 'sig', t: 'Could it be luck?', p: `<p>With ${n} dots, r must be past <b>${fix(crit, 2)}</b> (or −${fix(crit, 2)}) to be significant at 0.05.</p>`, ask: 'Is your r significant?', opts: [['y', 'Yes', `Compare ${fix(Math.abs(s.r), 2)} with ${fix(crit, 2)}.`], ['n', 'No', `Compare ${fix(Math.abs(s.r), 2)} with ${fix(crit, 2)}.`]], right: s.sig ? 'y' : 'n', why: `The exact value is p = <b>${pSay(s.p)}</b>. With fewer dots, r has to be bigger before you can believe it.` },
        { k: 'end', t: 'Write a conclusion', p: t.set ? '<p>This was an <b>experiment</b>. You chose the x values yourself, and you kept everything else the same.</p>' : '<p>You <b>measured</b> things as they were. You didn’t change anything.</p>', ask: t.q, opts: [['set', `Yes. Changing the ${nm(t.x)} probably causes the change in ${nm(t.y)}`, s.sig ? 'You didn’t change anything, so a hidden third thing might be the cause.' : 'r isn’t significant, so there is no clear pattern to explain.'], ['link', 'They are linked, but this data can’t tell us the cause', s.sig ? 'You can say more than that. It was a fair test: you changed one thing and controlled the rest.' : 'r isn’t significant, so we can’t even say that they are linked.'], ['no', 'There is no clear link in this data', 'r is past the critical value, so there is a clear link.']], right: why, why: { set: 'A significant r from a fair test is good evidence for a cause.', link: 'To find out about the cause, you would need an experiment.', no: 'Report it honestly. “No clear link” is a real result.' }[why] },
      ];
      return { title: t.title, story: `${t.q} You have ${n} results.`, steps, extra: copyBtn, copy: () => [`${t.x}\t${t.y}`, ...s.x.map((v, i) => `${v.toFixed(dpx)}\t${s.y[i].toFixed(dpy)}`)].join('\n'),
        draw(_, st) { scatter(s.x, s.y, { xl: t.x, yl: t.y, line: st.ok.r && G.on('numbers'), gap: 74 }); if (st.ok.r) pill(`r = ${fix(f(s.r), 2)}`, 870, 42, 21, GOLD); if (st.ok.sig) pill(s.sig ? 'significant' : 'not significant', 140, 42, 18, s.sig ? GREEN : RED); } };
    };
  }
  const anyLink = fresh(M.LINKS);
  const corrGuided = Flow({ word: 'Task', title: 'Correlation, step by step', list: [corrHand(() => M.neatPairs(rnd, 0.6, 0.9)), corrTask(() => M.linked(M.LINKS[0], 10, rnd)), corrTask(() => M.linked(M.LINKS[3], 10, rnd))], done: ['you can find r and explain it', 'Graph first, then r, r², significance, and a careful sentence about the cause.'] });
  const corrOwn = Flow({ word: 'Task', title: 'Your own correlation', diy: true, list: [corrTask(() => M.linked(anyLink(), M.pickOne([10, 12], rnd), rnd), true)], done: ['that is a full correlation analysis', 'Eight different topics can come up, and some of them have no pattern at all.'], next: ['Next: chi-squared', 'chi'] });

  // ---- Chi-squared -------------------------------------------------------------------------------
  // Pairs of bars: what you expected and what you counted. o: { top, h, x, w }
  function pairsOf(cats, e, ob, o) {
    const g = { x: 80, w: 860, y: 90, h: 380, ...o }, top = Math.max(...e, ...(ob || [0])) * 1.12, bw = Math.min(90, g.w / cats.length * 0.34), base = g.y + g.h; line([[g.x, base], [g.x + g.w, base]], '#7f9fb5', 2);
    cats.forEach((c, i) => { const x = g.x + g.w * (i + 0.5) / cats.length; [[e && e[i], x - bw - 3, 'rgba(169,198,216,.35)', PALE], [ob && ob[i], x + 3, BLUE, WHITE]].forEach(([v, l, f, tc]) => { if (v === undefined || v === null) return; const h = v / top * g.h; box(l, base - h, bw, h, 5, f); text(fix(v, v % 1 ? 1 : 0), l + bw / 2, base - h - 15, 19, tc, 'center', 700); }); text(c, x, base + 24, cats.length > 5 ? 18 : 20, WHITE, 'center', 700); });
    [['expected', 'rgba(169,198,216,.35)', g.key || 700], ['observed', BLUE, (g.key || 700) + 130]].forEach(([t, c, x]) => { box(x, 52, 18, 18, 4, c); text(t, x + 26, 62, 18, PALE, 'left'); });
  }
  // A line from 0 up, with the critical value and your chi-squared marked on it.
  function meter(x2, df, y, cap2) { const crit = M.chiCrit(df), W = Math.max(crit * 2, Math.min(crit * 5, (x2 || 0) * 1.15)), X = v => 100 + Math.min(v, W) / W * 800; band(X(0), X(crit), y - 15, y + 15, 'rgba(255,139,117,.28)'); band(X(crit), X(W), y - 15, y + 15, 'rgba(126,224,161,.32)'); line([[X(crit), y - 22], [X(crit), y + 22]], WHITE, 3); text(`critical value ${fix(crit, 2)}`, X(crit), y + 40, 18, WHITE); text('0', X(0), y + 40, 17, PALE); if (cap2) text(cap2, 895, y + 40, 17, PALE, 'right'); if (x2 !== null) { line([[X(x2), y - 20], [X(x2), y + 20]], GOLD, 6); pill(`χ² = ${fix(x2, 2)}`, X(x2), y - 40, 19, GOLD); } }
  const chiIdea = [
    { t: 'When you count instead of measure', p: `<p>Sometimes your results are <b>counts</b>: 45 purple flowers and 15 white ones. You can’t find a mean of colours.</p><p>The <b>chi-squared test</b> (say “kye squared”, written χ²) compares what you <b>observed</b> with what you <b>expected</b>.</p>${like('The canteen says that its lucky dip is 50:50 chips and stickers. You buy ten and get nine stickers. Unlucky, or is someone fibbing?')}`, fig() { pairsOf(['Chips', 'Stickers'], [5, 5], [1, 9]); },
      ask: ['Which of these is count data?', ['The heights of 20 seedlings', 'How many of 20 seeds sprouted'], 1, 'Each seed sprouted or it didn’t. You just count them.'] },
    { t: 'What did you expect?', p: '<p>Start with a prediction, called the <b>null hypothesis</b>: “the dice is fair”, “the ratio is 3 : 1”, “it makes no difference”.</p><p>Use it to work out the <b>expected</b> numbers. For 60 rolls of a fair dice: 60 ÷ 6 = <b>10 of each</b>.</p>', fig() { pairsOf(['1', '2', '3', '4', '5', '6'], [10, 10, 10, 10, 10, 10], [8, 11, 9, 12, 7, 13]); },
      ask: ['A cross should give a 3 : 1 ratio. You grow 80 plants. How many of each do you expect?', ['60 and 20', '40 and 40', '77 and 3'], 0, 'Three quarters of 80 is 60, and one quarter is 20.'] },
    { t: 'How far off is too far off?', p: `<p>For each group, work out <b>(observed − expected)² ÷ expected</b>. Then add them all up. That total is χ².</p><p>Why divide by expected? Because 5 too many matters more when you expected 10 than when you expected 1000.</p>${like('Five extra people at a dinner for 10 is a big problem. Five extra people at the footy? Nobody notices.')}`, fig() { [['Expected 10, observed 15', 10, 15, 180], ['Expected 1000, observed 1005', 1000, 1005, 400]].forEach(([t, e, o, y]) => { text(t, 500, y, 26, WHITE); text(`(${o} − ${e})² ÷ ${e} = 25 ÷ ${e} = ${25 / e}`, 500, y + 56, 30, GOLD, 'center', 800); }); },
      ask: ['Your counts match the expected numbers perfectly. What is χ²?', ['0', '1', '100'], 0, 'No distance, so no χ². The bigger it is, the worse the match.'] },
    { t: 'Compare with the critical value', p: '<p>Luck always makes χ² a bit bigger than 0. If it goes past the <b>critical value</b>, luck is a poor explanation: p is below 0.05.</p><p>For a list of groups, the <b>degrees of freedom</b> = number of groups − 1.</p><p><b>Two rules:</b> use real counts, never percentages. Every <b>expected</b> number should be 5 or more.</p>', fig() { text('Critical values of χ² (p = 0.05)', 500, 100, 25, WHITE); [1, 2, 3, 4, 5].forEach((d, i) => { const y = 170 + i * 72, v = M.chiCrit(d); text(`${d + 1} groups, df = ${d}`, 300, y, 22, PALE, 'right', 700); box(330, y - 22, v * 46, 44, 6, BLUE); text(fix(v, 2), 345 + v * 46, y, 22, WHITE, 'left', 800); }); },
      ask: ['A dice has 6 sides, so df = 5. Your χ² is 4.0. What do you say?', ['The dice is probably loaded', 'This could easily be a fair dice'], 1, '4.0 is well below 11.07. A fair dice does this all the time.'] },
  ];

  const dice = (function () {
    const FAIR = [1, 1, 1, 1, 1, 1], BAD = [0.85, 0.85, 0.85, 0.85, 0.85, 1.95], N = ['Red', 'Blue', 'Green'], HX = ['#e0604c', '#4f9fe0', '#46b06f'], st = {}, crit = M.chiCrit(5);
    const PILE = (() => { const r = M.rng(3); return Array.from({ length: 1000 }, () => M.chi2(M.tally(FAIR, 60, r), Array(6).fill(10))); })();
    const start = () => Object.assign(st, { bad: Math.floor(rnd() * 3), i: 0, o: N.map(() => [0, 0, 0, 0, 0, 0]), q: {}, small: false }); start();
    const n = i => M.sum(st.o[i]), x2 = i => (n(i) ? M.chi2(st.o[i], Array(6).fill(n(i) / 6)) : 0);
    const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]], face = (x, y, s, k, c) => { box(x, y, s, s, s / 6, c); PIPS[k].forEach(p => dot(x + s * (0.25 + 0.25 * (p % 3)), y + s * (0.25 + 0.25 * Math.floor(p / 3)), s / 11, '#fff')); };
    const Q2 = ['why', 'Could a fair dice ever go past the critical value?', [['y', 'Yes, about 1 time in 20'], ['n', 'No, never']], 'y', 'That is what p = 0.05 means. Look at the pile: a few of the fair dice are past the line. So a significant result is a good reason to <b>test again</b>.', 'Look at the grey pile. Are there any bars past the white line?'];
    return {
      draw() {
        const i = st.i, k = n(i), o = st.o[i], e = k / 6, v = x2(i), top = Math.max(5, ...o) * 1.15; text(`${N[i]} dice: ${k} rolls`, 500, 28, 25, GOLD, 'center', 800); o.forEach((c, j) => { const x = 120 + j * 132, h = c / top * 210; box(x, 290 - h, 92, h, 6, HX[i]); text(c, x + 46, 276, 20, WHITE, 'center', 800); face(x + 27, 300, 38, j, HX[i]); }); line([[100, 290], [900, 290]], '#7f9fb5', 2); if (k) { const y = 290 - e / top * 210; line([[100, y], [900, y]], GOLD, 3, [9, 7]); text(`expected ${fix(e, e % 1 ? 1 : 0)}`, 990, y - 14, 17, GOLD, 'right', 700); }
        const W = 26, X = u => 100 + Math.min(u, W) / W * 800; L.hist(PILE, { min: 0, width: W / 52, n: 52 }, { x: 100, y: 560, w: 800, h: 130, colour: m => (m > crit ? '#c98d3a' : '#54708a') }); line([[100, 560], [900, 560]], '#7f9fb5', 2); line([[X(crit), 420], [X(crit), 560]], WHITE, 3); text(`critical value ${fix(crit, 2)}`, X(crit) + 10, 432, 18, WHITE, 'left'); [0, 5, 10, 15, 20, 25].forEach(u => text(u, X(u), 580, 17, PALE)); text('grey pile: χ² from 1000 fair dice', 500, 610, 18, PALE); if (k) { line([[X(v), 400], [X(v), 560]], GOLD, 5); pill(`χ² = ${fix(v, 1)}${v > W ? ' →' : ''}`, X(v), 386, 19, GOLD); }
      },
      side(next) {
        const k = n(st.i), all = N.every((_, i) => n(i) >= 300), v = x2(st.i); let h = `<h2>Find the loaded dice</h2><p>One of these three dice is <b>loaded</b>: it rolls too many sixes. Use χ² to catch it.</p><h3>Choose a dice</h3>${chips('die', st.i, N.map((x, i) => [i, `${x}${n(i) ? ` (${n(i)})` : ''}`]))}${row(btn('data-roll="30"', 'Roll 30 times', true, k >= 3000), btn('data-roll="300"', 'Roll 300 times', false, k >= 3000))}`;
        if (k) h += fb('info', `${N[st.i]}: χ² = <b>${fix(v, 1)}</b>, so p = <b>${pSay(M.chiP(v, 5))}</b>. ${v > crit ? 'That is past the critical value.' : 'A fair dice could easily do this.'}`); if (st.small) h += like('One cold day doesn’t mean that summer is over. Thirty rolls is a small sample, so even a loaded dice can look fair.');
        if (!all) return h + '<p class="small muted">Roll each dice at least 300 times before you accuse anyone.</p>';
        const q = st.q.who, ok = q === String(st.bad); h += `<h3>Which one is loaded?</h3>${chips('who', q, N.map((x, i) => [i, x]), { off: ok })}`; if (q !== undefined) h += fb(ok ? 'good' : 'bad', ok ? `Caught! The ${N[st.bad].toLowerCase()} dice has a χ² that luck can’t explain.` : 'Compare the three χ² values. Which one is far past the critical value? If two are, roll them both again.'); if (!ok) return h;
        const [z, fin] = quiz(st, [Q2], 'dq'); return h + z + (fin ? G.finished('you caught the cheat', 'More rolls make it easier to tell a loaded dice from an unlucky one. It is the same with plants, pebbles or patients.') + onward(next) : '');
      },
      click(d) { if (d.die) st.i = +d.die; if (d.roll) { const t = M.tally(st.i === st.bad ? BAD : FAIR, +d.roll, rnd); st.o[st.i] = st.o[st.i].map((v, j) => v + t[j]); st.small = n(st.i) < 100; } if (d.who) st.q.who = d.who; answer(st, [Q2], 'dq', d); if (d.again) start(); },
    };
  })();

  function chiTask(getS, diy) {
    return () => {
      const s = getS(), t = s.t, tb = !!s.table, N = M.sum(s.o), names = tb ? t.rows.flatMap(r => t.cols.map(c => `${r}: ${c.toLowerCase()}`)) : t.cats, short = tb ? names.map((_, i) => `${t.rows[i >> 1]}|${t.cols[i % 2]}`) : t.cats, part = s.o.map((v, i) => M.round((v - s.e[i]) ** 2 / s.e[i], 2)), tot = M.sum(part), crit = M.round(M.chiCrit(s.df), 2), ids = s.o.map((_, i) => i), sh = M.sum(t.share || [1]), colT = tb ? [s.o[0] + s.o[2], s.o[1] + s.o[3]] : null, nul = tb ? 'it makes no difference' : t.say;
      const far = ids.reduce((a, i) => (part[i] > part[a] ? i : a), 0), eT = tb ? `${t.n} × ${colT[0]} ÷ ${N}` : `${N} × ${t.share[0]} ÷ ${sh}`;
      const steps = [
        { k: 'exp', t: 'Find the expected numbers', p: tb ? `<p>Pretend that it <b>makes no difference</b>. Then both rows should have the same mix.</p><p><b>Expected = row total × column total ÷ grand total.</b> ${diy ? '' : `Each row has ${t.n}. The “${t.cols[0].toLowerCase()}” column has ${colT[0]}.`}</p>` : `<p>Pretend that the prediction is right: <b>${t.say}</b>. You counted ${N} ${t.thing}.</p>`, fields: ids.map(i => fld('e' + i, names[i], s.e[i], 0)), tip: `The first one is ${eT}. The expected numbers must add up to ${N}.`, work: `The first one is ${eT} = <b>${s.e[0]}</b>. They are all 5 or more, so we can use the test.` },
        { k: 'part', t: 'How far off is each one?', p: `<p>For each group: (observed − expected)² ÷ expected. Give 2 decimal places.</p>${diy ? '' : `<p>Example: (${s.o[0]} − ${s.e[0]})² ÷ ${s.e[0]} = <b>${fix(part[0], 2)}</b>.</p>`}`, fields: ids.slice(diy ? 0 : 1).map(i => fld('p' + i, diy ? names[i] : `(${s.o[i]} − ${s.e[i]})² ÷ ${s.e[i]}`, (s.o[i] - s.e[i]) ** 2 / s.e[i], 2, '', 0.0101)), tip: 'Subtract, square the answer, then divide by the expected number.', work: `The biggest one is ${names[far].toLowerCase()} (${fix(part[far], 2)}). That is where the counts are furthest from the prediction.` },
        { k: 'sum', t: 'Add them up', p: '<p>The total is χ².</p>', fields: [fld('x', 'χ²', tot, 2, '', 0.035)], tip: `${part.map(v => fix(v, 2)).join(' + ')}.`, work: `${part.map(v => fix(v, 2)).join(' + ')} = <b>${fix(tot, 2)}</b>.` },
        { k: 'crit', t: 'Compare with the critical value', p: tb ? `<p>For a table, df = (rows − 1) × (columns − 1) = 1 × 1 = <b>1</b>. The critical value is <b>${fix(crit, 2)}</b>.</p>` : `<p>There are ${ids.length} groups, so df = ${ids.length} − 1 = <b>${s.df}</b>. The critical value is <b>${fix(crit, 2)}</b>.</p>`, ask: 'Is your χ² past the critical value?', opts: [['y', 'Yes, so p is below 0.05', `Compare ${fix(tot, 2)} with ${fix(crit, 2)}.`], ['n', 'No, so p is above 0.05', `Compare ${fix(tot, 2)} with ${fix(crit, 2)}.`]], right: s.sig ? 'y' : 'n', why: `A spreadsheet gives the exact value: ${sheet('=CHISQ.TEST(observed, expected)')} = <b>${pSay(s.p)}</b>.` },
        { k: 'end', t: 'Write a conclusion', p: '', ask: 'What do the counts tell you?', opts: tb ? [['sig', 'There is a significant difference between the two rows', 'χ² isn’t past the critical value.'], ['no', 'We can’t tell if it makes a difference', 'χ² is past the critical value, so luck is a poor explanation.'], ['proof', 'It is proved that it makes no difference', 'A test can’t prove that. A bigger experiment might find a difference.']] : [['sig', `The counts don’t fit the prediction (${t.say})`, 'χ² isn’t past the critical value, so the counts are close enough.'], ['no', `The counts fit the prediction (${t.say}) well enough`, 'χ² is past the critical value, so the match is too poor to be luck.'], ['proof', 'The prediction is proved', 'Other predictions might fit too. A good match supports an idea, but it doesn’t prove it.']], right: s.sig ? 'sig' : 'no', why: `For a report: “${s.sig ? (tb ? `${t.rows[0]} and ${t.rows[1].toLowerCase()} gave significantly different results` : `The counts were significantly different from ${t.say}`) : (tb ? 'There was no significant difference between the two rows' : `The counts were not significantly different from ${t.say}`)} (χ² = ${fix(s.x, 2)}, df = ${s.df}, p ${s.p < 0.001 ? '< 0.001' : '= ' + pSay(s.p)}).”` },
      ];
      return { title: t.title, story: `${t.q} ${tb ? `You test ${t.n} ${t.thing} in each row.` : `You count ${N} ${t.thing}.`}`, steps, extra: copyBtn, copy: () => ['\tObserved\tExpected', ...names.map((c, i) => `${c}\t${s.o[i]}\t`)].join('\n'),
        draw(_, st) {
          const o = st.ok, low = o.sum ? 215 : 370;
          if (tb) { const cx = [330, 540, 750], rw = 74, cell = (t2, x, y, c, w) => text(t2, x, y, 22, c || WHITE, 'center', w || 700); box(60, 62, 880, 240, 12, CARD); t.cols.forEach((c, i) => cell(c, cx[i] + 40, 90, PALE)); cell('Total', cx[2] + 90, 90, PALE); t.rows.forEach((r, i) => { const y = 145 + i * rw; text(r, 80, y, 21, WHITE, 'left', 800); [0, 1].forEach(j => { cell(s.o[2 * i + j], cx[j] + (o.exp ? 6 : 40), y, WHITE, 800); if (o.exp) text(`expected ${s.e[2 * i + j]}`, cx[j] + 34, y, 17, GOLD, 'left'); }); cell(t.n, cx[2] + 90, y, PALE); line([[70, y - 32], [930, y - 32]], 'rgba(127,159,181,.3)', 1); }); line([[70, 255], [930, 255]], 'rgba(127,159,181,.5)', 1); text('Total', 80, 280, 20, PALE, 'left', 700); colT.forEach((v, i) => cell(v, cx[i] + (o.exp ? 6 : 40), 280, PALE)); cell(N, cx[2] + 90, 280, PALE); }
          pairsOf(short.map(x => x.split('|').pop()), o.exp ? s.e : [], s.o, tb ? { y: 340, h: o.sum ? 105 : 200, key: 2000 } : { h: low + 45 }); const top = tb ? 340 : 90; if (tb) t.rows.forEach((r, i) => text(r, 80 + 430 * i + 215, (o.sum ? 445 : 540) + 48, 18, PALE));
          if (o.part && !o.sum) ids.forEach(i => pill(fix(part[i], 2), 80 + 860 * (i + 0.5) / ids.length, tb ? 612 : top + low + 45 + 62, 19, i === far ? GOLD : PALE)); if (o.sum) meter(tot, s.df, 570, `df = ${s.df}`);
        } };
    };
  }
  const anyChi = (() => { const a = fresh(M.COUNTS), b = fresh(M.TABLES); return () => (rnd() < 0.5 ? M.counts(a(), rnd) : M.table2(b(), rnd)); })();
  const chiGuided = Flow({ word: 'Test', title: 'Three chi-squared tests', list: [chiTask(() => M.counts(M.COUNTS[0], rnd, 'no')), chiTask(() => M.counts(M.COUNTS[1], rnd, 'yes')), chiTask(() => M.table2(M.TABLES[0], rnd, 'yes'))], done: ['you ran three chi-squared tests', 'Expected, how far off, add up, compare. It works for ratios, for lists, and for two-way tables.'] });
  const chiOwn = Flow({ word: 'Test', title: 'Your own chi-squared test', diy: true, list: [chiTask(anyChi, true)], done: ['you did a chi-squared test on your own', 'You get new counts each time, in a list or in a table.'], next: ['Next: which test?', 'which'] });

  // ---- Which test? ---------------------------------------------------------------------------------
  const TOOL = {
    bar: ['Mean with error bars', 'How sure am I about this value?', '=AVERAGE() and =STDEV.S()', 'bars', 'Error bars'],
    sep: ['t-test, separate groups', 'Are these two means really different?', '=T.TEST(first, second, 2, 3)', 'ttest', 't-test'],
    pair: ['t-test, paired', 'Did the same things really change?', '=T.TEST(before, after, 2, 1)', 'ttest', 't-test'],
    corr: ['Correlation (r)', 'Do these two measurements change together?', '=CORREL(x values, y values)', 'corr', 'Correlation'],
    chi: ['Chi-squared test', 'Do my counts fit what I expected?', '=CHISQ.TEST(observed, expected)', 'chi', 'Chi-squared'],
    many: ['Three or more groups', 'Is any group different?', 'ANOVA (outside this lab)', null, ''],
  };
  const MAP = {
    top: ['What did you collect?', [['count', 'Counts: how many in each group'], ['one', 'One measurement on each thing'], ['two', 'Two different measurements on each thing']]],
    one: ['How many groups do you have?', [['bar', 'One group, or one value that I repeated'], ['g2', 'Two groups'], ['many', 'Three or more groups']]],
    g2: ['Did you measure the same things twice?', [['pair', 'Yes, such as before and after'], ['sep', 'No, they are different things']]],
  };
  const NODE = { top: [500, 95, 'What did you collect?'], count: [150, 215, 'Counts'], one: [500, 215, 'One measurement'], two: [850, 215, 'Two measurements'], bar: [265, 345, 'One group'], g2: [500, 345, 'Two groups'], many: [735, 345, 'Three or more'], pair: [390, 470, 'Same things twice'], sep: [610, 470, 'Different things'] }, EDGE = [['top', 'count'], ['top', 'one'], ['top', 'two'], ['one', 'bar'], ['one', 'g2'], ['one', 'many'], ['g2', 'pair'], ['g2', 'sep']];
  const END = { count: 'chi', two: 'corr', bar: 'bar', many: 'many', pair: 'pair', sep: 'sep' };
  function tree(path) {
    EDGE.forEach(([a, b]) => { const lit = path.includes(a) && path.includes(b); line([[NODE[a][0], NODE[a][1] + 28], [NODE[b][0], NODE[b][1] - 28]], lit ? GOLD : '#3b5468', lit ? 5 : 3); });
    Object.entries(NODE).forEach(([k, [x, y, t]]) => { const lit = path.includes(k), w = k === 'top' ? 280 : 200; box(x - w / 2, y - 28, w, 56, 12, lit ? '#6b5418' : '#24384c'); text(t, x, y, 19, lit ? '#fff' : '#a9bccb', 'center', 700); if (END[k]) { const n = { chi: 'Chi-squared', corr: 'Correlation', bar: 'Error bars', many: 'ANOVA', pair: 'Paired t-test', sep: 'Separate t-test' }[END[k]]; text(n, x, y + 48, 19, lit ? GREEN : PALE, 'center', lit ? 800 : 600); } });
  }
  const whichMap = (function () {
    let path = ['top'];
    return {
      draw() { text('Find the right tool', 500, 28, 25, GOLD, 'center', 800); tree(path); const e = END[path[path.length - 1]]; if (e) pill(TOOL[e][0], 500, 600, 26, GREEN); },
      side(next) {
        const end = END[path[path.length - 1]], ks = path.filter(k => MAP[k]); let h = '<h2>Which test do I need?</h2><p>Think about <b>your own</b> project, and answer one question at a time.</p>';
        ks.forEach((k, i) => { h += `<h3>${MAP[k][0]}</h3>${chips('m' + i, path[i + 1], MAP[k][1], { stack: true })}`; });
        if (end) { const [n, q, f, m, l] = TOOL[end]; h += `<div class="fb good"><b>${n}</b><br>It answers: “${q}”<br>${m ? `In a spreadsheet: ${sheet(f)}` : 'A t-test only compares two groups. For more, scientists use a test called <b>ANOVA</b>. It is outside this lab. For now, draw a graph with 95% error bars. If you run lots of t-tests instead, one of them may be “significant” by luck.'}</div>` + row(btn(`data-mode="${m || 'bars'}"`, m ? `Open ${l.toLowerCase().replace('t-test', 'the t-test')}` : 'Open error bars'), btn('data-mclear="1"', 'Start again', true)); }
        return h + onward(next);
      },
      click(d) { [0, 1, 2].forEach(i => { if (d['m' + i]) path = [...path.slice(0, i + 1), d['m' + i]]; }); if (d.mclear) path = ['top']; },
    };
  })();
  const PICKS = [['sep', 't-test, separate groups'], ['pair', 't-test, paired'], ['corr', 'Correlation'], ['chi', 'Chi-squared'], ['bar', 'Just the mean, with an error bar']];
  const ROUTE = { sep: ['top', 'one', 'g2', 'sep'], pair: ['top', 'one', 'g2', 'pair'], corr: ['top', 'two'], chi: ['top', 'count'], bar: ['top', 'one', 'bar'] };
  const HINT = { sep: 'That compares the means of two groups of <b>different</b> things.', pair: 'That needs the <b>same</b> things measured twice.', corr: 'That needs <b>two measurements</b> on each thing.', chi: 'That is for <b>counts</b>: how many are in each group.', bar: 'That is for a single group, with nothing to compare it to.' };
  const project = (title, story, right, why) => ({ title, story, ask: 'Which tool would you use?', fixed: true, options: PICKS.map(([k, l]) => [l, k === right ? why : HINT[k], k === right, k]), draw(g, s) { tree(s.ok ? ROUTE[right] : ['top']); } });
  const whichTry = P.cases({ title: 'Choose the test', word: 'Project', list: [
    project('Enzymes and pH', 'You time how long an enzyme takes to break down starch: 10 trials at pH 5 and 10 trials at pH 7.', 'sep', 'Two means from two separate sets of trials.'),
    project('Lichen on gravestones', 'You measure the age of 25 gravestones, and the width of the biggest patch of lichen on each one.', 'corr', 'Two measurements, age and width, on every gravestone.'),
    project('Crabs under rocks', 'You count the crabs under rocks in the high, middle and low parts of a beach. Do crabs prefer one part?', 'chi', 'You counted crabs in each group. Expect equal numbers if you turned over the same number of rocks in each part.'),
    project('Battery life', 'You test 12 phones with the screen bright, then the <b>same</b> 12 phones with the screen dim.', 'pair', 'Each phone is compared with itself.'),
    project('The speed of sound', 'You measure the speed of sound 15 times, and want to report your result.', 'bar', 'One value, repeated. Give the mean with a 95% error bar, and see if the accepted value is inside it.'),
    project('Hand sanitiser', 'Of 40 dishes wiped with sanitiser, 9 grew bacteria. Of 40 dishes that weren’t, 28 did.', 'chi', 'Each dish grew bacteria or it didn’t, so these are counts in a two-way table.'),
    project('Salt and boiling', 'You add 0, 10, 20, 30, 40 and 50 g of salt to water, and measure the boiling point each time.', 'corr', 'You have two measurements for each trial, and you want to know if they change together. A line of best fit helps too.'),
    project('Spelling and time of day', 'One class does a spelling test in the morning. A <b>different</b> class does it in the afternoon.', 'sep', 'Two groups of different people. Even if p is small, be careful: the classes might have been different to begin with.'),
  ], done: ['you can choose the right tool', 'Ask yourself: counts or measurements? How many groups? Were the same things measured twice?'] });

  root.StatTools = Object.assign(root.StatTools || {}, {
    corr: L.parts('corr', [['idea', 'The idea', tab(corrIdea, ['Next: make your own', 'data-part="explore"'])], ['explore', 'Make your own', corrExplore], ['guess', 'Guess r', corrGuess], ['cause', 'What causes what?', corrCause], ['guided', 'With help', corrGuided], ['own', 'On your own', corrOwn]]),
    chi: L.parts('chi', [['idea', 'The idea', tab(chiIdea, ['Next: find the loaded dice', 'data-part="explore"'])], ['explore', 'Loaded dice', dice], ['guided', 'With help', chiGuided], ['own', 'On your own', chiOwn]]),
    which: L.parts('which', [['map', 'Find my test', whichMap], ['practice', 'Practise choosing', whichTry]]),
  });
})(window);
