// Statistics Lab toolkit, part 1: error bars and t-tests. Adds its activities to window.StatTools for app.js.
(function (root) {
  'use strict';
  const M = root.DataModel, G = root.Stage, P = root.Poe, L = root.Plot, Flow = root.Flow, { chips, fb, btn, row } = P, { tab } = root.Lesson, { text, line, dot } = G;
  const { GOLD, BLUE, RED, GREEN, PALE, WHITE } = L.C, { fix, like, fld, sheet, band, whisker, pill } = L, rnd = Math.random, cap = s => s[0].toUpperCase() + s.slice(1);
  const onward = next => row(btn(`data-part="${next[0]}"`, `Next: ${next[1].toLowerCase()}`));
  // A few questions, one after the other, under an activity. st.q holds the answers. q: [key, question, options, right, why, hint]
  const quiz = (st, QS, pre) => { let h = ''; for (const [k, q, o, r, w, no] of QS) { const v = st.q[k]; h += `<h3>${q}</h3>${chips(pre + k, v, o, { stack: true, off: v === r })}${v ? fb(v === r ? 'good' : 'bad', v === r ? w : no) : ''}`; if (v !== r) return [h, false]; } return [h, true]; };
  const answer = (st, QS, pre, d) => QS.forEach(q => { if (d[pre + q[0]]) st.q[q[0]] = d[pre + q[0]]; });
  // Chooses a random item from a list, but never the same one twice in a row.
  const fresh = list => { let last = null; return () => { let t; do t = M.pickOne(list, rnd); while (t === last); last = t; return t; }; };

  // ---- pictures ----------------------------------------------------------------------------
  // A small sideways shift, always the same for the same dot, so that dots don't hide each other.
  const jit = k => { const v = Math.sin(k * 12.99 + 4) * 43758.5; return (v - Math.floor(v)) * 46 - 23; };
  // Two groups on a graph. rows: [{ name, m, bar, colour, data }]. bar is how far the error bar goes each way.
  function columns(rows, o) {
    const [, Y] = L.graph({ x: 130, y: 80, w: 780, h: 450, x0: 0, x1: 1, ys: o.ys, y0: o.y0, y1: o.y1, yl: o.yl, values: o.values });
    rows.forEach((r, i) => {
      const x = 130 + 780 * (i + 0.5) / rows.length; text(r.name, x, 556, 21, r.colour, 'center', 800);
      if (r.data) r.data.forEach((v, k) => dot(x - 78 + jit(k), Y(v), o.r || 7, r.colour));
      if (r.m === undefined) return; if (r.bar) whisker(x + 40, Y(r.m - r.bar), Y(r.m + r.bar), WHITE); dot(x + 40, Y(r.m), 11, r.colour); if (o.means) text(`mean ${fix(r.m, o.dp || 0)}`, x + 66, Y(r.m), 18, PALE, 'left', 700);
    });
    return Y;
  }
  // The t curve with the "luck hardly ever goes here" tails, and a pointer at t.
  function curve(df, t, o) {
    const crit = M.tCrit(df), W = Math.max(6, Math.min(12, Math.abs(t || 0) * 1.15)), X = v => 500 + v / W * 420, f = v => (1 + v * v / df) ** (-(df + 1) / 2), y = o.y, h = o.h;
    [[-W, -crit], [crit, W]].forEach(([a, b]) => band(X(a), X(b), y - h, y, 'rgba(126,224,161,.14)')); const pts = []; for (let v = -W; v <= W; v += W / 100) pts.push([X(v), y - f(v) * h * 0.92]); line(pts, BLUE, 3); line([[80, y], [920, y]], '#7f9fb5', 2);
    [-crit, 0, crit].forEach(v => { line([[X(v), y], [X(v), y + 8]], WHITE, 2); text(fix(v, v ? 2 : 0), X(v), y + 24, 17, v ? GREEN : PALE); }); text('green: luck goes this far only 5% of the time', 500, y + 50, 17, GREEN);
    if (t !== null && t !== undefined) { const x = X(Math.max(-W, Math.min(W, t))); line([[x, y - h - 4], [x, y]], GOLD, 5); pill(`your t = ${fix(t, 2)}`, x, y - h - 18, 19, GOLD); }
  }

  // ---- Error bars ---------------------------------------------------------------------------
  const seedy = (s, n, m, sd) => { const r = M.rng(s), a = Array.from({ length: n }, () => M.normal(r)), k = M.sd(a), q = M.mean(a); return a.map(v => m + sd * (v - q) / k); };
  const KIND = { sd: ['SD', a => M.sd(a)], se: ['SE', a => M.se(a)], ci: ['95%', a => M.tCrit(a.length - 1) * M.se(a)] };
  const demo = [seedy(6, 12, 50, 9), seedy(17, 12, 58, 9)];
  const barsIdea = [
    { t: 'A mean on its own hides a lot', p: '<p>Two groups of 12 plants were measured. A graph that shows only the means looks very neat.</p><p>But the plants in each group were all different. <b>Error bars</b> put that information back on the graph.</p>', fig(g, t) { columns([['Group A', BLUE], ['Group B', GOLD]].map(([name, colour], i) => ({ name, colour, m: M.mean(demo[i]), data: t > 1.6 ? demo[i] : null })), { y0: 20, y1: 80, ys: 10, yl: 'height (cm)', means: true }); },
      ask: ['Every plant in Group B is taller than every plant in Group A. True?', ['True', 'False'], 1, 'Look at the dots. The groups overlap a lot, and the two means don’t show you that.'] },
    { t: 'Three kinds of error bar', p: '<p>All three can be drawn on the same data:</p><ul><li><b>SD</b>: how spread out the results are.</li><li><b>SE</b>: how much the mean would wobble if you did it again.</li><li><b>95%</b>: a range that catches the true mean about 19 times out of 20.</li></ul>', fig() { columns(['sd', 'se', 'ci'].map((k, i) => ({ name: ['SD', 'SE', '95%'][i], colour: [BLUE, GOLD, GREEN][i], m: M.mean(demo[0]), bar: KIND[k][1](demo[0]), data: demo[0] })), { y0: 20, y1: 80, ys: 10, yl: 'height (cm)' }); },
      ask: ['Which bar is the shortest here?', ['SD', 'SE', '95%'], 1, 'The SE bar looks the most impressive. That is why some people choose it, and why you must always say which kind you used.'] },
    { t: 'So label them', p: `<p>A graph with error bars needs a caption such as: <b>“Error bars show ± 1 SD, n = 12.”</b> Without it, nobody can read your graph.</p>${like('A friend texts, “I’ll be there in 10.” Ten minutes? Ten songs? Without the unit, you don’t know when to leave.')}`, fig() { columns([['Group A', BLUE], ['Group B', GOLD]].map(([name, colour], i) => ({ name, colour, m: M.mean(demo[i]), bar: KIND.sd[1](demo[i]) })), { y0: 20, y1: 80, ys: 10, yl: 'height (cm)' }); text('Error bars show ± 1 SD, n = 12 in each group', 500, 604, 21, GREEN); },
      ask: ['What must a caption tell you?', ['Which kind of bar it is, and how many results there were', 'Only the colour of the bars'], 0, 'With the kind and n, a reader can work out the rest.'] },
  ];
  const barsExplore = (function () {
    const st = { k: 'sd', n: 8, sd: 9, q: {} };
    const QS = [
      ['a', 'Choose SD. Slide from 4 results up to 80. What do the bars do?', [['stay', 'They stay about the same'], ['small', 'They shrink a lot']], 'stay', 'SD describes the <b>plants</b>. Measuring more plants doesn’t make them more alike.', 'Try it again, with SD chosen. Watch the length of the white bars.'],
      ['b', 'Now choose SE and do the same. What do the bars do?', [['stay', 'They stay about the same'], ['small', 'They shrink a lot']], 'small', 'SE describes your <b>knowledge of the mean</b>. More results, more certain.', 'Make sure that SE is chosen, then slide from 4 to 80.'],
      ['c', 'You want to show how <b>different</b> the students in a class are. Which bar?', [['sd', 'SD'], ['se', 'SE'], ['ci', '95%']], 'sd', 'SD is the one for “how varied are they?”', 'Which bar is about the students themselves, and not about the mean?'],
      ['d', 'You want to show how sure you are about a <b>mean</b>. Which bar?', [['sd', 'SD'], ['ci', '95%']], 'ci', 'The 95% bar is the easiest to read: the true mean is probably somewhere inside it.', 'SD doesn’t shrink when you collect more data, so it can’t show how sure you are.'],
    ];
    return {
      draw() {
        const g = [M.tidy(st.n, 50, st.sd), M.tidy(st.n, 58, st.sd)], f = KIND[st.k][1]; text(`${KIND[st.k][0]} error bars, n = ${st.n} in each group`, 500, 30, 25, GOLD, 'center', 800);
        columns([['Group A', BLUE], ['Group B', GOLD]].map(([name, colour], i) => ({ name, colour, m: M.mean(g[i]), bar: f(g[i]), data: g[i] })), { y0: 10, y1: 100, ys: 10, yl: 'height (cm)', r: st.n > 30 ? 5 : 7 }); if (G.on('numbers')) pill(`each bar goes ${fix(f(g[0]), 1)} cm up and down`, 500, 604, 20, WHITE);
      },
      side(next) {
        const [h, ok] = quiz(st, QS, 'eb'); return `<h2>Three bars, same data</h2>${like('SD is how different the players on a team are. SE is how well you know the team’s average. Watching more games doesn’t change the players, but you get to know the average better.')}<h3>Error bar</h3>${chips('kind', st.k, [['sd', 'SD'], ['se', 'SE'], ['ci', '95%']])}<label class="slide">Results in each group: <b>${st.n}</b><input type="range" id="eb-n" min="4" max="80" step="4" value="${st.n}"></label><label class="slide">Spread of the plants (SD): <b>${st.sd}</b><input type="range" id="eb-sd" min="2" max="14" step="1" value="${st.sd}"></label>${h}` + (ok ? G.finished('you know your error bars', 'SD for the spread of the results. SE or 95% for how sure you are about the mean.') + onward(next) : '');
      },
      input(el) { const k = el.id.slice(3); if (k in st) { st[k] = +el.value; el.parentNode.querySelector('b').textContent = el.value; } },
      click(d) { if (d.kind) st.k = d.kind; answer(st, QS, 'eb', d); if (d.again) st.q = {}; },
    };
  })();
  const graphCase = (rows, o, cap) => (g, s) => { columns(rows.map(([name, m, bar, colour]) => ({ name, m, bar, colour })), o); if (cap) text(cap.call ? cap(s) : cap, 500, 604, 20, PALE); };
  const barsRead = P.cases({ title: 'Read the error bars', word: 'Graph', list: [
    { title: 'What are those bars?', story: 'A poster shows how much two battery brands hold. The error bars have no label.', ask: 'What do the bars tell you?', options: [['The means are accurate, because the bars are short', 'You can’t know that. Short bars could be SE from a messy experiment.', false, 'a'], ['Nothing certain, until someone says which kind they are', 'They could be SD, SE, 95%, or the range. Ask, and always label your own.', true, 'b'], ['The highest and lowest results', 'They might be. Some graphs do use the range, but this one doesn’t say.', false, 'c']], draw: graphCase([['Brand A', 62, 5, BLUE], ['Brand B', 71, 5, GOLD]], { y0: 40, y1: 90, ys: 10, yl: 'energy (kJ)' }, s => (s.ok ? 'Error bars show … ?' : '')) },
    { title: 'A clear space between them', story: 'The rate of a reaction was measured with and without a catalyst. The bars are <b>95%</b> bars, and they don’t overlap.', ask: 'What can you say?', options: [['The difference is statistically significant', 'If 95% bars don’t overlap, a t-test will give p below 0.05.', true, 'a'], ['The catalyst doubled the rate in every trial', 'The graph shows means and how sure we are of them, not every trial.', false, 'b'], ['You can’t tell anything from a graph', 'You can here. There is a clear space between two 95% bars.', false, 'c']], draw: graphCase([['No catalyst', 32, 5, BLUE], ['Catalyst', 58, 6, GOLD]], { y0: 0, y1: 80, ys: 10, yl: 'gas per minute (mL)' }, 'Error bars show 95% ranges, n = 10') },
    { title: 'A small overlap', story: 'Soil was tested on two farms. These <b>95%</b> bars overlap a little.', ask: 'Is the difference significant?', options: [['No. Any overlap means that it isn’t significant', 'This is a very common mistake. 95% bars can overlap a little when p is still below 0.05.', false, 'a'], ['It might be. Do a t-test to find out', 'A small overlap is a “maybe”. Only when one mean sits inside the other bar can you be fairly sure that it isn’t significant.', true, 'b'], ['Yes, because the means are different', 'Means are nearly always a bit different, even when nothing is going on.', false, 'c']], draw: graphCase([['Farm 1', 41, 5, BLUE], ['Farm 2', 49, 5, GOLD]], { y0: 20, y1: 70, ys: 10, yl: 'nitrogen (mg/kg)' }, 'Error bars show 95% ranges, n = 10') },
    { title: 'The short bars trick', story: 'An ad for a study app says, “The bars don’t even overlap!” The small print says that they are <b>SE</b> bars.', ask: 'How convincing is that?', options: [['Very. No overlap means that it is significant', 'That works for 95% bars. SE bars are less than half as long.', false, 'a'], ['Not very. 95% bars would be more than twice as long, and they would overlap', 'Look at the picture now. Always check the kind of bar before you trust the space.', true, 'b'], ['The study must be fake', 'The numbers may be fine. The problem is how the ad uses them.', false, 'c']], draw(g, s) { columns([['No app', 61, s.ok ? 5.2 : 2.4, BLUE], ['App', 67, s.ok ? 5.2 : 2.4, GOLD]].map(([name, m, bar, colour]) => ({ name, m, bar, colour })), { y0: 40, y1: 80, ys: 5, yl: 'test mark (%)' }); text(s.ok ? 'The same data with 95% bars' : 'Error bars show ± 1 SE, n = 12', 500, 604, 20, s.ok ? GREEN : PALE); } },
    { title: 'A line through the bars', story: 'You hang masses on a spring. Each point has an error bar for the uncertainty in your reading. A straight line misses the middle of most points, but it passes through <b>every</b> bar.', ask: 'Is a straight line a good model?', options: [['No, the line should go through the middle of every point', 'Real points never sit exactly on the line. That is what the bars are for.', false, 'a'], ['Yes, the line fits within the uncertainty', 'If the line misses many of the bars, then you need a different model, or you have missed a source of error.', true, 'b'], ['No, you should join the dots', 'Joining the dots treats every small error as if it were real.', false, 'c']],
      draw(g, s) { const [X, Y] = L.graph({ x: 130, y: 80, w: 780, h: 440, x0: 0, x1: 600, xs: 100, y0: 0, y1: 14, ys: 2, xl: 'mass (g)', yl: 'stretch (cm)' }); if (s.pick) line([[X(0), Y(0)], [X(600), Y(12)]], GREEN, 3); [[100, 2.4], [200, 3.6], [300, 6.3], [400, 7.7], [500, 10.4]].forEach(([x, y]) => { whisker(X(x), Y(y - 0.6), Y(y + 0.6), WHITE, 10); dot(X(x), Y(y), 9, BLUE); }); } },
  ], done: ['you can read other people’s error bars', 'Find the label first. Then look at the overlap.'] });

  // Keeps trying until the picture is clear: 95% bars that don't touch, or each mean inside the other bar.
  function barStudy(t, n, want) { for (;;) { const s = M.twoGroups(t, n, rnd, want), [ma, mb] = [M.mean(s.a), M.mean(s.b)], [x, y] = [s.a, s.b].map(KIND.ci[1]), gap = Math.abs(ma - mb); if (Math.max(...s.a, ...s.b) - Math.min(...s.a, ...s.b) > 0 && (s.sig ? gap > (x + y) * 1.08 : gap < Math.min(x, y) * 0.92)) return s; } }
  const dataPage = (s, o) => L.notebook({ x: 30, y: 48, w: 940, title: `${cap(s.t.what)} (${s.t.unit})`, size: 19, rh: 32, head: ['', ...s.a.map((_, i) => String(i + 1)), ...(o.head || [])], cols: [0, ...s.a.map((_, i) => 160 + i * (740 / s.n))], rows: o.rows });
  const copyTwo = s => [`${s.t.a} (${s.t.unit})\t${s.t.b} (${s.t.unit})`, ...s.a.map((v, i) => `${v}\t${s.b[i]}`)].join('\n');
  const copyBtn = st => row(btn('data-copy="1"', st.copied ? 'Copied. Paste it into a spreadsheet' : 'Copy the data', true));
  function barTask(getS, diy) {
    return () => {
      const s = getS(), t = s.t, n = s.n, u = t.unit, both = [[t.a, s.a], [t.b, s.b]], tc = M.round(M.tCrit(n - 1), 2), sds = both.map(([, a]) => M.round(M.sd(a), 1)), ses = sds.map(v => M.round(v / Math.sqrt(n), 2)), ms = both.map(([, a]) => M.mean(a)), hw = ses.map(v => tc * v);
      const two = (id, v, dp, tol) => both.map(([l], i) => fld(id + i, l, v[i], dp, u, tol));
      const steps = [
        { k: 'mean', t: 'Find the means', p: `<p>Use a calculator, or a spreadsheet with ${sheet('=AVERAGE()')}.</p>`, fields: two('m', ms, 1), tip: `Add up the ${n} results and divide by ${n}. Give 1 decimal place.`, work: both.map(([l], i) => `${l}: <b>${fix(ms[i], 1)} ${u}</b>`).join('. ') + '.' },
        { k: 'se', t: 'Find the standard errors', p: `<p>${sheet('=STDEV.S()')} gives an SD of <b>${fix(sds[0], 1)}</b> for ${t.a.toLowerCase()} and <b>${fix(sds[1], 1)}</b> for ${t.b.toLowerCase()}.</p><p>SE = SD ÷ √n, and √${n} = ${fix(Math.sqrt(n), 2)}.</p>`, fields: two('e', ses, 2, 0.021), tip: `Divide each SD by ${fix(Math.sqrt(n), 2)}.`, work: both.map(([l], i) => `${l}: ${fix(sds[i], 1)} ÷ ${fix(Math.sqrt(n), 2)} = <b>${fix(ses[i], 2)}</b>`).join('. ') + '.' },
        { k: 'ci', t: 'Stretch them to 95% bars', p: `<p>With lots of results, a 95% bar is about <b>2 × SE</b> each way. With only ${n}, use a bigger number: <b>${fix(tc, 2)}</b>. It comes from a table called the <b>t-table</b>, or ${sheet(`=T.INV.2T(0.05, ${n - 1})`)}.</p>${diy ? '' : like('You guess a stranger’s age after one quick look, so you give yourself some extra room. With less information, you need a wider range.')}`, fields: two('c', hw, 1, 0.11), tip: `Multiply each SE by ${fix(tc, 2)}.`, work: both.map(([l], i) => `${l}: ${fix(tc, 2)} × ${fix(ses[i], 2)} = ± <b>${fix(hw[i], 1)} ${u}</b>`).join('. ') + '.' },
        { k: 'see', t: 'Read the graph', p: '<p>Look at the 95% bars in the picture.</p>', ask: 'What do the bars tell you?', opts: [['sig', 'They don’t overlap, so the difference is significant', 'Look again at the ends of the two bars. Is there a space between them?'], ['no', 'Each mean is inside the other bar, so there is no clear evidence of a difference', 'Look again. Is each mean really inside the other bar?'], ['same', 'They prove that the groups are the same', 'Error bars can never prove that two groups are the same.']], right: s.sig ? 'sig' : 'no', why: s.sig ? 'There is a clear space between two 95% bars.' : 'A difference this small could easily be luck. We can’t tell without more data.' },
        { k: 'cap', t: 'Write the caption', p: '', ask: 'Which caption belongs under this graph?', opts: [['a', `Error bars show 95% ranges for the mean, n = ${n}.`, ''], ['b', `Error bars show ± 1 SD, n = ${n}.`, 'You multiplied the SE by a number from the t-table. That isn’t the SD.'], ['c', 'Error bars show the errors that we made.', 'They show how sure you are about the mean, not your mistakes.']], right: 'a', why: 'It gives the kind of bar and the number of results. Your graph is ready for a report.' },
      ];
      return { title: t.title, story: `${t.q} You measure ${t.what} in ${u}, with ${n} in each group.`, steps, extra: copyBtn, copy: () => copyTwo(s),
        draw(_, st) {
          const o = st.ok, all = [...s.a, ...s.b, ...both.flatMap((x, i) => [ms[i] - hw[i], ms[i] + hw[i]])], k = L.ticks(all, 5), [, Y] = L.graph({ x: 130, y: 218, w: 780, h: 308, x0: 0, x1: 1, y0: k.lo, y1: k.hi, ys: k.step, yl: `${t.what} (${u})` });
          dataPage(s, { rows: both.map(([l, a]) => ({ cells: [l, ...a.map(v => fix(v, t.dp))] })) });
          both.forEach(([l, a], i) => { const x = 325 + i * 390, c = i ? GOLD : BLUE; text(l, x, 552, 21, c, 'center', 800); a.forEach((v, j) => dot(x - 78 + jit(j), Y(v), 7, c)); if (o.ci) whisker(x + 40, Y(ms[i] - hw[i]), Y(ms[i] + hw[i]), WHITE); else if (o.se) whisker(x + 40, Y(ms[i] - ses[i]), Y(ms[i] + ses[i]), PALE); if (o.mean) dot(x + 40, Y(ms[i]), 11, c); });
          text(o.cap ? `Error bars show 95% ranges for the mean, n = ${n}` : o.ci ? '95% bars' : o.se ? 'SE bars' : '', 500, 604, 20, GREEN);
        } };
    };
  }
  const pickBar = fresh(M.GROUPS);
  const barsGuided = Flow({ word: 'Graph', title: 'Two graphs with error bars', list: [barTask(() => barStudy(M.GROUPS[0], 8, 'yes')), barTask(() => barStudy(M.GROUPS[4], 8, 'no'))], done: ['you made 95% error bars', 'Mean, SD, SE, then multiply the SE by the number from the t-table.'] });
  const barsOwn = Flow({ word: 'Graph', title: 'Your own error bars', diy: true, list: [barTask(() => barStudy(pickBar(), M.pickOne([6, 8, 10], rnd)), true)], done: ['your graph is ready for a report', 'A graph with labelled error bars will make any depth study stronger.'], next: ['Next: t-tests', 'ttest'] });

  // ---- t-tests -------------------------------------------------------------------------------
  // Two results compared on a shirt: the same stain, plain or patterned.
  function shirt(x, busy, name) { const c = G.ctx; c.fillStyle = '#e9eef2'; c.beginPath(); [[-60, -110], [60, -110], [150, -50], [112, 0], [84, -20], [84, 130], [-84, 130], [-84, -20], [-112, 0], [-150, -50]].forEach(([a, b], i) => (i ? c.lineTo(x + a, 300 + b) : c.moveTo(x + a, 300 + b))); c.closePath(); c.save(); c.fill(); c.clip(); if (busy) { const r = M.rng(5); for (let i = 0; i < 260; i++) dot(x - 150 + 300 * r(), 185 + 250 * r(), 7 + 9 * r(), ['#8a5a3c', '#c79a6b', '#5b4636', '#d8c3a5'][i % 4]); } dot(x + 20, 320, 19, '#6b3f1f'); c.restore(); text(name, x, 480, 22, WHITE, 'center', 700); }
  const ladder = (a, b, o) => { // the same people measured twice: two columns of dots, joined up if o.join
    const all = [...a, ...b], k = L.ticks(all, 6), [, Y] = L.graph({ x: 130, y: o.y, w: o.w || 480, h: o.h, x0: 0, x1: 1, y0: k.lo, y1: k.hi, ys: k.step, yl: o.yl }), xa = 130 + (o.w || 480) * 0.25, xb = 130 + (o.w || 480) * 0.75;
    a.forEach((v, i) => { if (o.join) line([[xa, Y(v)], [xb, Y(b[i])]], b[i] > v ? GREEN : b[i] < v ? RED : PALE, 3); }); a.forEach((v, i) => { dot(xa, Y(v), 10, BLUE); dot(xb, Y(b[i]), 10, GOLD); }); text(o.names[0], xa, o.y + o.h + 24, 20, BLUE, 'center', 800); text(o.names[1], xb, o.y + o.h + 24, 20, GOLD, 'center', 800);
  };
  const tIdea = [
    { t: 'Is the gap big, compared with the mess?', p: `<p>A <b>t-test</b> compares two means. It asks one thing: is the gap between them <b>big compared with how messy the data is?</b></p>${like('A coffee stain on a plain white shirt is easy to see. The same stain on a busy pattern is hard to see. The stain didn’t change. The background did.')}`, fig() { shirt(270, false, 'Little mess: easy to see'); shirt(730, true, 'Lots of mess: hard to see'); },
      ask: ['In an experiment, what is the “busy pattern”?', ['The natural spread of the results', 'The difference between the means'], 0, 'The gap is the stain. The spread is the pattern.'] },
    { t: 'One number: t', p: '<p><b>t = gap between the means ÷ standard error of the gap</b></p><p>So t counts how many standard errors apart the two means are.</p><ul><li>t near 0: the gap is no bigger than the usual wobble.</li><li>t far from 0: the gap stands out.</li></ul>', fig(g, t) { curve(14, Math.min(3.4, t * 0.9), { y: 480, h: 300 }); },
      ask: ['The gap is 6 cm, and its standard error is 2 cm. What is t?', ['3', '12', '4'], 0, '6 ÷ 2 = 3. The means are 3 standard errors apart.'] },
    { t: 'How big is big enough?', p: '<p>Compare your t with a <b>critical value</b>. If only luck is at work, t goes past it just 5% of the time.</p><p>It depends on the <b>degrees of freedom</b> (df): roughly, how many results you have, minus one for each mean.</p>', fig() { text('Critical values of t (p = 0.05)', 500, 90, 25, WHITE); [4, 8, 14, 20, 30, 60].forEach((d, i) => { const y = 150 + i * 66, v = M.tCrit(d); text(`df = ${d}`, 250, y, 22, PALE, 'right', 700); G.box(280, y - 20, v * 170, 40, 6, BLUE); text(fix(v, 2), 295 + v * 170, y, 22, WHITE, 'left', 800); }); },
      ask: ['Two groups of 8 have df = 8 + 8 − 2 = 14. Your t is 2.9. Is it significant?', ['Yes, 2.9 is bigger than 2.14', 'No, it has to be smaller than 2.14'], 0, 'Your t is past the critical value, so p is below 0.05. A minus sign doesn’t matter: −2.9 would be significant too.'] },
    { t: 'Separate groups, or paired?', p: '<p>There are two kinds of t-test:</p><ul><li><b>Separate groups</b>: different people, plants or trials in each group.</li><li><b>Paired</b>: the <b>same</b> things measured twice, such as before and after.</li></ul><p>Paired data has a superpower. You will see it next.</p>', fig() { const a = [62, 70, 66, 78, 73], b = [66, 73, 71, 81, 78]; ladder(a, b, { y: 80, h: 420, w: 780, join: true, names: ['Before', 'After'], yl: 'pulse (bpm)' }); },
      ask: ['You test the reactions of 10 students, then test the same 10 after lunch. Which kind is it?', ['Separate groups', 'Paired'], 1, 'Each student has two results that belong together.'] },
  ];
  const tExplore = (function () {
    const Z = [-1.35, -0.9, -0.45, -0.1, 0.2, 0.5, 0.85, 1.25], D = [3.1, 5.2, 2.2, 4.8, 3.4, 1.7, 5.5, 4.1], st = { b: 9, join: false, q: {} }, data = () => { const a = Z.map(z => 70 + z * st.b); return [a, a.map((v, i) => v + D[i])]; };
    const QS = [
      ['a', 'Leave them as separate groups. Make the people <b>more different</b>. What happens to t?', [['up', 'It gets bigger'], ['down', 'It gets smaller']], 'down', 'The people are the “busy pattern”. They hide a gap of about 4 bpm.', 'Move the slider to the right, then read t again.'],
      ['b', 'Now choose Paired. Move the slider again. What happens to t?', [['same', 'It doesn’t change'], ['down', 'It gets smaller']], 'same', 'Each person is compared <b>with themselves</b>, so it doesn’t matter how different they are from each other.', 'Choose Paired first. Then watch the paired number while you move the slider.'],
      ['c', 'Can you use a paired test for 8 boys and 8 different girls?', [['yes', 'Yes, because there are 8 in each group'], ['no', 'No, because no result has a partner']], 'no', 'Pairs must really belong together: the same person, the same creek, the same battery. Joining random partners would be cheating.', 'Which girl would you join to which boy? Is there any reason for your choice?'],
    ];
    return {
      draw() {
        const [a, b] = data(), w = M.tTest(a, b), q = M.pairedT(a, b); text('Pulse of 8 people, sitting and then standing', 500, 30, 25, GOLD, 'center', 800); ladder(a, b, { y: 70, h: 470, join: st.join, names: ['Sitting', 'Standing'], yl: 'pulse (bpm)' });
        [['Separate groups', w, !st.join], ['Paired', q, st.join]].forEach(([n, v, on], i) => { const y = 90 + i * 236; G.ctx.globalAlpha = on ? 1 : 0.35; G.box(660, y, 310, 208, 14, '#1b3145'); text(n, 815, y + 32, 24, WHITE, 'center', 800); if (on) { text(`t = ${fix(v.t, 2)}`, 815, y + 80, 34, GOLD, 'center', 800); text(`p = ${v.p < 0.001 ? 'less than 0.001' : fix(v.p, 3)}`, 815, y + 124, 22, WHITE); text(v.p < 0.05 ? 'Significant' : 'Not significant', 815, y + 168, 24, v.p < 0.05 ? GREEN : RED, 'center', 800); } else text('not used', 815, y + 105, 20, PALE); G.ctx.globalAlpha = 1; });
      },
      side(next) {
        const [h, ok] = quiz(st, QS, 'tt'); return `<h2>The superpower of pairs</h2><p>Everyone’s pulse goes up a little when they stand up. Can a t-test see it?</p>${like('Did your little cousin grow? Don’t compare them with other kids. Check the pencil marks on the kitchen door.')}<h3>How do you analyse it?</h3>${chips('join', st.join ? 'y' : 'n', [['n', 'Separate groups'], ['y', 'Paired']])}<label class="slide">How different the people are: <b>${st.b}</b><input type="range" id="tt-b" min="1" max="14" step="1" value="${st.b}"></label>${h}` + (ok ? G.finished('you know when to use pairs', 'If you can measure the same things twice, do it. A paired test finds small changes with fewer results.') + onward(next) : '');
      },
      input(el) { if (el.id === 'tt-b') { st.b = +el.value; el.parentNode.querySelector('b').textContent = el.value; } },
      click(d) { if (d.join) st.join = d.join === 'y'; answer(st, QS, 'tt', d); if (d.again) st.q = {}; },
    };
  })();

  function tTask(getS, diy) {
    return () => {
      const s = getS(), t = s.t, n = s.n, u = t.unit, pr = !!s.paired, df = pr ? n - 1 : 2 * n - 2, crit = M.round(M.tCrit(df), 2), ma = M.mean(s.a), mb = M.mean(s.b), both = [[t.a, s.a], [t.b, s.b]], d = s.a.map((v, i) => M.round(s.b[i] - v, 1)), md = M.mean(d), q = pr ? M.pairedT(s.a, s.b) : M.tTest(s.a, s.b), gap = M.round(md, 1);
      const sd = both.map(([, a]) => M.round(M.sd(a), 1)), ses = sd.map(v => M.round(v / Math.sqrt(n), 2)), seg = M.round(pr ? M.se(d) : Math.hypot(ses[0], ses[1]), 2), tv = gap / seg, form = sheet(`=T.TEST(first, second, 2, ${pr ? 1 : 3})`), pt = q.p < 0.001 ? 'less than 0.001' : fix(q.p, 3), loose = Math.max(0.08, Math.abs(tv) * 0.04);
      const kind = { k: 'kind', t: 'Choose the test', p: '', ask: 'Which t-test fits this data?', opts: [['sep', 'Separate groups', `Look at how the data was collected. Every ${pr ? t.each : ''} was measured twice.`], ['pair', 'Paired', 'Nothing was measured twice, so the results in one group have no partners in the other.']], right: pr ? 'pair' : 'sep', why: pr ? `Each ${t.each} was measured twice, so its two results belong together.` : 'The two groups are made of different things, so nothing can be paired.' };
      const mid = pr ? [
        { k: 'gap', t: 'Find the change for each one', p: `<p>${t.b} − ${t.a.toLowerCase()}, for every ${t.each}, is in the table. Now find the <b>mean change</b>.</p>`, fields: [fld('g', 'Mean change', md, 1, u)], tip: `Add up the ${n} changes and divide by ${n}. Watch the minus signs.`, work: `The changes add up to ${fix(M.sum(d), 0)}, and ${fix(M.sum(d), 0)} ÷ ${n} = <b>${fix(md, 1)} ${u}</b>.` },
        { k: 'se', t: 'Find the standard error of the change', p: `<p>The SD of the changes is <b>${fix(M.sd(d), 2)}</b>. Divide it by √${n} = ${fix(Math.sqrt(n), 2)}.</p>`, fields: [fld('e', 'SE', M.se(d), 2, u, 0.021)], tip: `${fix(M.sd(d), 2)} ÷ ${fix(Math.sqrt(n), 2)}.`, work: `${fix(M.sd(d), 2)} ÷ ${fix(Math.sqrt(n), 2)} = <b>${fix(M.se(d), 2)}</b>.` },
      ] : [
        { k: 'gap', t: 'Find the gap between the means', p: diy ? `<p>${t.b} − ${t.a.toLowerCase()}.</p>` : `<p>The mean for ${t.a.toLowerCase()} is <b>${fix(ma, 2)}</b>. The mean for ${t.b.toLowerCase()} is <b>${fix(mb, 2)}</b>. Work out second − first.</p>`, fields: [fld('g', 'Gap', mb - ma, 1, u, 0.051)], tip: `${fix(mb, 2)} − ${fix(ma, 2)}. If the second mean is smaller, the gap is negative.`, work: `${fix(mb, 2)} − ${fix(ma, 2)} = <b>${fix(gap, 1)} ${u}</b>.` },
        { k: 'se', t: 'Find the standard error of the gap', p: `<p>The two standard errors (SD ÷ √n) are <b>${fix(ses[0], 2)}</b> and <b>${fix(ses[1], 2)}</b>. To combine them: square each one, add them, then take the square root.</p>`, fields: [fld('e', 'SE of the gap', seg, 2, u, 0.021)], tip: `√(${fix(ses[0], 2)}² + ${fix(ses[1], 2)}²).`, work: `√(${fix(ses[0], 2)}² + ${fix(ses[1], 2)}²) = √${fix(ses[0] ** 2 + ses[1] ** 2, 2)} = <b>${fix(seg, 2)}</b>.` },
      ];
      const steps = [kind, ...mid,
        { k: 't', t: 'Calculate t', p: '<p>t = gap ÷ standard error.</p>', fields: [fld('t', 't', tv, 2, '', loose)], tip: `${fix(gap, 1)} ÷ ${fix(seg, 2)}.`, work: `${fix(gap, 1)} ÷ ${fix(seg, 2)} = <b>${fix(tv, 2)}</b>. The ${pr ? 'mean change' : 'gap'} is ${fix(Math.abs(tv), 1)} standard errors away from zero.` },
        { k: 'crit', t: 'Compare with the critical value', p: `<p>df = ${pr ? `${n} − 1` : `${n} + ${n} − 2`} = <b>${df}</b>, so the critical value is <b>${fix(crit, 2)}</b>. Ignore any minus sign.</p>`, ask: 'Is your t past the critical value?', opts: [['y', 'Yes, so p is below 0.05', `Compare ${fix(Math.abs(tv), 2)} with ${fix(crit, 2)}.`], ['n', 'No, so p is above 0.05', `Compare ${fix(Math.abs(tv), 2)} with ${fix(crit, 2)}.`]], right: s.sig ? 'y' : 'n', why: `A spreadsheet gives the exact value: ${form} = <b>${pt}</b>.` },
        { k: 'end', t: 'Write a conclusion', p: '', ask: t.q, opts: [['sig', 'There is a significant difference', `Your t isn’t past the critical value.`], ['no', 'We can’t tell from this data', 'Your t is past the critical value, so luck is a poor explanation.'], ['proof', 'It is proved', 'A t-test never proves anything. Luck can still fool you.'], ['none', 'There is definitely no difference', 'A t-test can’t show that. A bigger test might find one.']], right: s.sig ? 'sig' : 'no', why: s.sig ? `For a report: “${cap(t.what)} was ${md > 0 ? 'higher' : 'lower'} for ${t.b.toLowerCase()} than for ${t.a.toLowerCase()}, by ${fix(Math.abs(md), 1)} ${u} on average (${pr ? 'paired ' : ''}t-test, t = ${fix(q.t, 2)}, p ${q.p < 0.001 ? '< 0.001' : '= ' + pt}).”` : `For a report: “The means were ${fix(Math.abs(md), 1)} ${u} apart, but this wasn’t significant (${pr ? 'paired ' : ''}t-test, t = ${fix(q.t, 2)}, p = ${pt}).”` },
      ];
      return { title: t.title, story: `${t.q} ${pr ? `You measure the ${t.what} of the same ${n} ${t.many} twice, in ${u}.` : `You measure ${t.what} in ${u}. There are ${n} in each group, all different.`}`, steps, extra: copyBtn, copy: () => copyTwo(s),
        draw(_, st) {
          const o = st.ok, show = pr && (o.kind || diy), rows = both.map(([l, a]) => ({ cells: [l, ...a.map(v => fix(v, t.dp))] })); if (show) rows.push({ cells: ['Change', ...d.map(v => (v > 0 ? '+' : '') + fix(v, t.dp))], mark: 'rgba(255,209,102,.45)' }); const page = dataPage(s, { rows });
          if (o.t) { curve(df, o.crit ? q.t : tv, { y: 540, h: 500 - page.h - 48 }); return; }
          const all = [...s.a, ...s.b], k = L.ticks(all, 7), sc = { min: k.lo, max: k.hi, step: k.step };
          if (pr && o.kind) { const X = L.axis({ x: 150, y: 560, w: 800, ...sc, label: `${t.what} (${u})` }), g = (510 - page.h - 70) / n; d.forEach((v, i) => { const y = 70 + page.h + g * (i + 0.6); line([[X(s.a[i]), y], [X(s.b[i]), y]], v > 0 ? GREEN : RED, 4); dot(X(s.a[i]), y, 8, BLUE); dot(X(s.b[i]), y, 8, GOLD); text(`${cap(t.each)} ${i + 1}`, 24, y, 17, PALE, 'left'); }); return; }
          both.forEach(([l, a], i) => { const y = 380 + i * 150, X = L.axis({ x: 190, y, w: 760, ...sc, label: i ? `${t.what} (${u})` : '' }), c = i ? GOLD : BLUE; text(l, 24, y - 18, 20, c, 'left', 800); L.dots(a, X, y, { r: 10, colour: c }); if (o.gap && !pr) L.pin(`mean ${fix(i ? mb : ma, 1)}`, X(i ? mb : ma), y - 74, y - 2, WHITE); });
        } };
    };
  }
  const anyT = (() => { const a = fresh(M.GROUPS), b = fresh(M.PAIRS); return () => (rnd() < 0.5 ? M.twoGroups(a(), 8, rnd) : M.pairs(b(), 8, rnd)); })();
  const tGuided = Flow({ word: 'Test', title: 'Three t-tests', list: [tTask(() => M.twoGroups(M.GROUPS[2], 8, rnd, 'yes')), tTask(() => M.pairs(M.PAIRS[1], 8, rnd, 'yes')), tTask(() => M.twoGroups(M.GROUPS[5], 8, rnd, 'no'))], done: ['you ran three t-tests by hand', 'Gap, standard error, t, critical value, conclusion. A spreadsheet does it in one step, but now you know what it is doing.'] });
  const tOwn = Flow({ word: 'Test', title: 'Your own t-test', diy: true, list: [tTask(anyT, true)], done: ['you did a t-test on your own', 'You get different data every time, and it may be paired or separate.'], next: ['Next: correlation', 'corr'] });

  root.StatTools = Object.assign(root.StatTools || {}, {
    bars: L.parts('bars', [['idea', 'The idea', tab(barsIdea, ['Next: compare the three', 'data-part="explore"'])], ['explore', 'Compare the three', barsExplore], ['read', 'Read graphs', barsRead], ['guided', 'Draw them, with help', barsGuided], ['own', 'On your own', barsOwn]]),
    ttest: L.parts('ttest', [['idea', 'The idea', tab(tIdea, ['Next: the superpower of pairs', 'data-part="explore"'])], ['explore', 'Separate or paired', tExplore], ['guided', 'With help', tGuided], ['own', 'On your own', tOwn]]),
  });
  root.StatKit = { quiz, answer, onward, fresh, copyBtn, cap };
})(window);
