// Data Lab: the page. Walkthrough, sample size, averages, odd results, investigations.
(function () {
  'use strict';
  const M = window.DataModel, G = window.Stage, P = window.Poe, L = window.Plot, Flow = window.Flow, { chips, fb, btn, row } = P, { tab } = window.Lesson, { text, line, box, dot } = G;
  const { GOLD, BLUE, RED, GREEN, PALE, CARD, WHITE } = L.C, fix = L.fix, like = L.like, rnd = Math.random;
  const CROWD = M.crowd(), plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

  // ---- the crowd picture -------------------------------------------------------------------
  const SP = 11.6, CX = 42, CY = 62, spot = i => [CX + (i % M.COLS) * SP, CY + Math.floor(i / M.COLS) * SP];
  // asked: list of people who have been asked so far. Everyone else stays grey.
  function drawCrowd(asked, o) {
    o = o || {}; const lit = new Set(asked);
    if (o.stall) { box(CX + M.STALL * SP - 7, CY - 9, 24 * SP + 4, 25 * SP + 8, 8, 'rgba(255,209,102,.13)'); L.pill('ZingPop stall', CX + (M.STALL + 12) * SP, CY - 14, 16, GOLD); }
    for (let i = 0; i < CROWD.likes.length; i++) { const [x, y] = spot(i), on = lit.has(i); dot(x, y, on ? 4.6 : 3, on ? (CROWD.likes[i] ? GOLD : BLUE) : '#3b5468'); }
    if (G.on('labels')) { dot(330, 372, 6, GOLD); text('likes ZingPop', 342, 372, 17, PALE, 'left'); dot(480, 372, 6, BLUE); text('doesn’t', 492, 372, 17, PALE, 'left'); dot(580, 372, 5, '#5d788c'); text('not asked', 592, 372, 17, PALE, 'left'); }
  }
  const SX = p => 230 + p * 7.2;
  function strip(y, name, list, colour, h) {
    text(name, 24, y - 10, 19, WHITE, 'left', 700); line([[SX(0), y], [SX(100), y]], '#47627a', 2);
    const seen = {}, tall = {}; list.forEach(v => { const k = Math.round(v); tall[k] = (tall[k] || 0) + 1; }); const gap = Math.min(9, (h - 12) / Math.max(1, ...Object.values(tall)));
    list.forEach((v, i) => { const k = Math.round(v); seen[k] = (seen[k] || 0) + 1; dot(SX(v), y - 6 - (seen[k] - 1) * gap, i === list.length - 1 ? 6.5 : 5, i === list.length - 1 ? '#fff' : colour); });
  }
  function strips(rows, top, truth) {
    const h = (602 - top) / rows.length, y0 = top - 6, y1 = 600; line([[SX(M.CLAIM), y0], [SX(M.CLAIM), y1]], RED, 2, [6, 5]); if (truth) line([[SX(M.TRUTH), y0], [SX(M.TRUTH), y1]], GREEN, 3);
    if (G.on('labels')) { L.pill('the ad: 80%', SX(M.CLAIM), y0, 16, RED); if (truth) L.pill('everyone: 60%', SX(M.TRUTH) - 10, y0, 16, GREEN); }
    rows.forEach(([name, list, colour], i) => strip(top + h * (i + 1) - 6, name, list, colour, h)); for (let v = 0; v <= 100; v += 20) text(v + '%', SX(v), 616, 16, PALE);
  }

  // ---- Start here --------------------------------------------------------------------------
  const demo = [62, 60, 64, 61, 63], AX = { x: 90, y: 470, w: 820, min: 50, max: 72, step: 2 };
  const intro = [
    { t: 'One result isn’t enough', p: '<p>You drop a ball and measure how high it bounces. You drop it again from the same height and get a <b>slightly different</b> number. That is normal.</p><p>Tiny things change every time: how you let go, where it lands, how you read the ruler. So scientists <b>repeat</b> the test.</p>' + like('You miss one shot at basketball. Does that make you a bad shooter? You would want to see a few more shots first.') + '',
      fig(g, t) { const X = L.axis({ ...AX, label: 'bounce height (cm)' }); L.dots(demo, X, 470, { r: 15, t: t % 8, gap: 0.9, drop: 300 }); text('Five drops of the same ball', 500, 120, 26, WHITE); },
      ask: ['You get 62 cm, then 60 cm. What does that mean?', ['You made a mistake', 'Results vary a little, so repeat the test a few more times', 'The ball is broken'], 1, 'Small differences are part of every experiment.'] },
    { t: 'The mean is the balance point', p: '<p>The <b>mean</b> is what most people call the average.</p><p><b>Add up all the results, then divide by how many there are.</b></p><p>62 + 60 + 64 + 61 + 63 = 310<br>310 ÷ 5 = <b>62 cm</b></p><p>If each dot were a weight on a plank, the plank would balance at the mean.</p>' + like('Five friends tip their hot chips into one pile, then share them out evenly. Each person’s share is the mean.') + '',
      fig() { const X = L.axis({ ...AX, label: 'bounce height (cm)' }); L.dots(demo, X, 470, { r: 15 }); L.pin('mean 62 cm', X(62), 330, 466, GOLD); L.balance(X(62), 478, GOLD); },
      ask: ['Three results are 4, 5 and 9. What is the mean?', ['5', '6', '9'], 1, '4 + 5 + 9 = 18, and 18 ÷ 3 = 6. (5 is the middle value, called the median.)'] },
    { t: 'The range shows the spread', p: '<p>The <b>range</b> tells you how spread out the results are.</p><p><b>Highest − lowest.</b> Here: 64 − 60 = <b>4 cm</b>.</p><p>A small range means your results agree with each other.</p>' + like('Two buses are on time <b>on average</b>. One is never more than 2 minutes out. The other can be 8 minutes early or 8 minutes late. Which one would you catch to an exam?') + '',
      fig() { [['Group A', demo, 300], ['Group B', [62, 54, 70, 57, 67], 520]].forEach(([n, a, y]) => { const X = L.axis({ ...AX, y, label: n === 'Group B' ? 'bounce height (cm)' : '' }); text(n, 90, y - 170, 22, WHITE, 'left', 800); L.dots(a, X, y, { r: 14 }); L.bracket(X(Math.min(...a)), X(Math.max(...a)), y - 70, `range ${M.range(a)} cm`, GREEN); L.pin('mean 62 cm', X(62), y - 120, y - 82, GOLD); }); },
      ask: ['Both groups have a mean of 62 cm. Whose results would you trust more?', ['Group A', 'Group B', 'Both the same'], 0, 'Group A’s results are close together. Group B got the same mean partly by luck.'] },
    { t: 'You can’t measure everything', p: '<p>Suppose you want to know what 2000 people think. You can’t ask them all, so you ask some of them. The people you ask are your <b>sample</b>.</p>' + like('A cook tastes one spoonful of soup to check the whole pot. That works, if the pot has been stirred.') + '<p>The next activity shows when you can trust a sample, and when you can’t.</p>',
      fig(g, t) { const ids = M.mix(CROWD.all, M.rng(3)).slice(0, 50); drawCrowd(ids.slice(0, Math.floor(t * 12))); text('2000 people. A sample of 50 lights up.', 500, 450, 24, WHITE); },
      ask: ['Why use a sample?', ['It is always exactly right', 'Asking or testing everyone would take too long or cost too much'], 1, 'A sample is quicker, but it is never perfect. That is fine if you know how far off it could be.'] },
    { t: 'Odd results need a decision', p: '<p>Sometimes one result is <b>far away</b> from the others. It is called an <b>outlier</b>.</p><p>It might be a mistake. It might also be real, and the most interesting thing you found! You never just delete it. You <b>investigate</b> it, then decide, then <b>tell people</b> what you did.</p>' + like('Nine friends loved a movie and one hated it. You wouldn’t pretend that the tenth friend doesn’t exist. You would ask them why.') + '',
      fig() { const a = [62, 60, 64, 61, 63, 52], X = L.axis({ ...AX, label: 'bounce height (cm)' }); L.dots(a, X, 470, { r: 15, colour: i => (i === 5 ? RED : BLUE), ring: i => i === 5 }); L.pill('outlier', X(52), 400, 20, RED); },
      ask: ['What should you do first with an outlier?', ['Delete it', 'Find out what happened', 'Move it closer to the others'], 1, 'You can’t make a fair decision until you know why it happened.'] },
  ];


  // ---- 1. Samples: the lolly barrel ----------------------------------------------------------
  const bar = (function () {
    const B = M.barrel(), NAMES = M.LOLLIES.map(l => l[0]), HUE = ['#a9744c', '#5aa9ff', '#ff9f43', '#58c878'], ALL = B.map((_, i) => i), TRUE = M.count(B, ALL).map(v => 100 * v / B.length);
    const BX = 50, BY = 92, BW = 400, BH = 470, px = l => [BX + l.x * BW, BY + l.y * BH], SPOTS = [['Near the top', 0.5, 0.05], ['Middle', 0.5, 0.5], ['Left edge', 0.12, 0.45], ['Right edge', 0.88, 0.6], ['Near the bottom', 0.5, 0.95]];
    const st = { at: 0, one: null, hands: [], q: {}, t: 0 };
    const taken = () => new Set([...(st.one === null ? [] : [st.one]), ...st.hands.flatMap(h => h.ids)]), pool = () => st.hands.flatMap(h => h.ids), pc = ids => M.count(B, ids).map(v => (ids.length ? 100 * v / ids.length : 0));
    const grab = (x, y, name) => { if (st.hands.length < 8) { st.hands.push({ ids: M.handful(B, x, y, 20, taken()), name: name || (y < 0.33 ? 'Top' : y < 0.67 ? 'Middle' : 'Bottom'), y }); st.t = 0; } };
    const spread = () => ['top', 'middle', 'bottom'].filter((_, k) => !st.hands.some(h => Math.min(2, Math.floor(h.y * 3)) === k));
    const words = a => NAMES.map((n, i) => [n, a[i]]).filter(v => v[1]).sort((a, b) => b[1] - a[1]).map(v => `${v[1]} ${v[0]}`).join(', ');
    const QS = {
      one: ['It’s blue! Are all of the lollies in the barrel blue?', [['y', 'Yes, they must be'], ['n', 'No, one lolly can’t tell you that']], 'n', 'All you know is that there is <b>at least one</b> blue lolly. One result can’t describe a whole barrel.', 'There are hundreds of lollies in there, and you have seen one.'],
      top: ['Most of this handful is blue. Is the whole barrel mostly blue?', [['y', 'Yes, 20 is plenty'], ['n', 'Maybe not. They all came from the same place']], 'n', 'All 20 came from the top. If the colours aren’t mixed evenly, the top could be different from the rest.', 'Did you look anywhere else in the barrel?'],
      end: ['Which sample came closest to the real barrel?', [['one', 'The single lolly'], ['top', 'The first handful from the top'], ['all', 'All of the handfuls together']], 'all', 'Lots of lollies, from lots of places. That is what a good sample needs.', 'Compare the bars with the white lines.'],
    };
    const ask = k => { const [q, o, r, w, no] = QS[k], v = st.q[k]; return `<h3>${q}</h3>${chips('bq', v, o, { stack: true, off: v === r })}${v ? fb(v === r ? 'good' : 'bad', v === r ? w : no) : ''}`; };
    return {
      draw(dt) {
        st.t += dt; const c = G.ctx, got = taken(), open = st.at === 3, half = y => (0.4 + 0.1 * Math.sin(Math.PI * y)) * BW + 14, side = d => Array.from({ length: 21 }, (_, i) => [BX + BW / 2 + d * half(i / 20), BY - 14 + i / 20 * (BH + 28)]);
        const L1 = side(-1), R1 = side(1); c.beginPath(); [...L1, ...R1.reverse()].forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = '#3a2718'; c.fill(); c.strokeStyle = '#8a5a34'; c.lineWidth = 8; c.stroke();
        B.forEach((l, i) => { const [x, y] = px(l), on = got.has(i), show = open && l.y < st.t * 0.6; dot(x, y, 7.6, show ? HUE[l.c] : on ? '#1d130b' : '#6b5442'); if (on && !show) { c.beginPath(); c.arc(x, y, 7, 0, 7); c.strokeStyle = HUE[l.c]; c.lineWidth = 2; c.stroke(); } });
        [0.2, 0.8].forEach(f => line([[BX + BW / 2 - half(f) - 2, BY + f * BH], [BX + BW / 2 + half(f) + 2, BY + f * BH]], 'rgba(190,198,206,.4)', 7));
        text(open ? 'The whole barrel' : st.at === 2 ? 'Click anywhere in the barrel' : 'A barrel of lollies', 250, 40, 22, GOLD, 'center', 800);
        if (st.one !== null && st.at === 0) { dot(740, 190, 46, HUE[B[st.one].c]); c.beginPath(); c.ellipse(724, 172, 14, 8, -0.6, 0, 7); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(); text('One lolly: blue', 740, 270, 24, WHITE); }
        st.hands.forEach((h, i) => { const y = 84 + i * 32, last = i === st.hands.length - 1; text(h.name, 510, y, 17, PALE, 'left', 700); [...h.ids].sort((a, b) => B[a].c - B[b].c).forEach((id, k) => { if (!last || st.t * 30 > k) dot(652 + k * 16.5, y, 7.4, HUE[B[id].c]); }); });
        if (st.hands.length) {
          const now = pc(pool()); text(st.hands.length === 1 ? 'In this handful' : `In all ${st.hands.length} handfuls together`, 510, 366, 20, GOLD, 'left', 800);
          NAMES.forEach((n, i) => { const y = 404 + i * 46; text(n, 510, y, 19, WHITE, 'left', 700); box(600, y - 13, 300, 26, 5, '#1b3145'); if (now[i]) box(600, y - 13, now[i] * 4.2, 26, 5, HUE[i]); if (open) line([[600 + TRUE[i] * 4.2, y - 19], [600 + TRUE[i] * 4.2, y + 19]], '#fff', 4); if (G.on('numbers')) text(`${fix(now[i], 0)}%${open ? ` (real: ${fix(TRUE[i], 0)}%)` : ''}`, open ? 990 : 960, y, 17, PALE, 'right', 700); });
          if (open) text('White line: the real barrel', 510, 592, 17, WHITE, 'left');
        } else if (st.at === 1) text('Your handful will appear here', 740, 220, 20, PALE);
      },
      press(x, y) { if (st.at !== 2) return; const u = (x - BX) / BW, v = (y - BY) / BH; if (u >= -0.02 && u <= 1.02 && v >= -0.03 && v <= 1.03) grab(u, Math.max(0, Math.min(1, v))); },
      side(next) {
        let h = '<h2>The lolly barrel</h2>';
        if (st.at === 0) { h += '<p>You want to know which colours are in this huge barrel. You can’t see inside, and you can’t count them all.</p>'; if (st.one === null) return h + row(btn('data-one="1"', 'Pull out one lolly')); h += ask('one'); return h + (st.q.one === 'n' ? row(btn('data-bnext="1"', 'Take a whole handful')) : ''); }
        if (st.at === 1) { h += '<p>This time, reach in and take <b>20 lollies</b> from the top.</p>'; if (!st.hands.length) return h + row(btn('data-top="1"', 'Take a handful')); h += fb('info', `You got ${words(M.count(B, st.hands[0].ids))}.`) + ask('top'); return h + (st.q.top === 'n' ? row(btn('data-bnext="1"', 'Try other places')) : ''); }
        if (st.at === 2) { const miss = spread(), n = st.hands.length, ok = n >= 5 && !miss.length; h += `<p>Take at least <b>5 handfuls</b> from different parts of the barrel. Click the barrel, or use the buttons.</p>${row(...SPOTS.map((s, i) => btn(`data-spot="${i}"`, s[0], true, n >= 8)))}<p>${plural(n, 'handful')} so far (${n * 20} lollies). Watch how much the bars change each time.</p>`; return h + (ok ? row(btn('data-bnext="1"', 'Tip out the barrel and check')) : `<p class="small muted">${miss.length ? `Not tried yet: the ${miss.join(' and the ')}.` : `Take ${5 - n} more.`}</p>`) + (n >= 8 && !ok ? row(btn('data-redo="1"', 'Put them back', true)) : ''); }
        h += '<p>Here is every lolly in the barrel. The white lines show the real percentages.</p>' + ask('end');
        return h + (st.q.end === 'all' ? G.finished('you sampled a barrel', 'Science works the same way. Whether it’s lollies, people, frogs or stars, take <b>enough</b>, from <b>lots of places</b>, then combine the results.') + row(btn(`data-part="${next[0]}"`, `Next: ${next[1].toLowerCase()}`)) : '');
      },
      click(d) {
        if (d.one) { st.one = M.handful(B, 0.5, 0, 1, new Set())[0]; st.t = 0; } if (d.top) grab(0.5, 0.05, 'Top'); if (d.spot) { const s = SPOTS[+d.spot]; grab(s[1], s[2], s[0].replace('Near the ', '').replace(/^./, m => m.toUpperCase())); }
        if (d.bq) st.q[['one', 'top', '', 'end'][st.at]] = d.bq; if (d.redo) st.hands = st.hands.slice(0, 1); if (d.bnext) { st.at++; st.t = 0; if (st.at === 1) st.one = null; } if (d.again) Object.assign(st, { at: 0, one: null, hands: [], q: {}, t: 0 });
      },
    };
  })();
  // ---- 1. Samples: how many? ----------------------------------------------------------------------
  const SIZES = [5, 50, 500], COL = { 5: RED, 50: BLUE, 500: GREEN };
  const size = (function () {
    const st = { n: 5, res: { 5: [], 50: [], 500: [] }, ids: [], t: 9, q: {}, wrap: false, all: false, last: null };
    const ready = () => SIZES.every(n => st.res[n].length >= 10);
    const share = () => { const a = st.res[5]; return [a.filter(v => v >= 80).length, a.length]; };
    const ASK = [
      ['jump', 'Which size of survey jumped around the most?', [['5', 'Surveys of 5'], ['50', 'Surveys of 50'], ['500', 'Surveys of 500']], '5', () => 'With only 5 people, one extra “yes” changes the result by 20%. With 500 people, one “yes” hardly matters.', 'Look for the row with the widest spread of dots.'],
      ['trick', 'Could the company have asked 5 people, got 80%, and not told a lie?', [['y', 'Yes, by luck'], ['n', 'No, it must have made it up']], 'y', () => `In your surveys of 5, ${share()[0]} out of ${share()[1]} gave 80% or more. If you only advertise the best one, it looks amazing.`, 'Look at the top row. Did any dot reach 80%?'],
      ['true', 'About what percentage of the whole crowd likes ZingPop?', [['40', 'About 40%'], ['60', 'About 60%'], ['80', 'About 80%']], '60', () => 'The surveys of 500 all agree with each other, close to 60%. The claim doesn’t hold up.', 'Use the row that you trust the most.'],
    ];
    const run = k => { let s; for (let i = 0; i < k && st.res[st.n].length < 40; i++) { s = M.survey(CROWD, st.n, 'all', rnd); st.res[st.n].push(s.pc); } if (s) { st.ids = s.ids; st.last = s; st.t = 0; } };
    return {
      draw(dt) {
        st.t += dt; const shown = st.all ? CROWD.all.slice(0, Math.floor(st.t * 1400)) : st.ids.slice(0, Math.ceil(st.ids.length * Math.min(1, st.t / 0.8)));
        drawCrowd(shown); text('“8 out of 10 people like ZingPop!”', 500, 28, 25, GOLD, 'center', 800); if (st.last && !st.all && G.on('numbers')) L.pill(`${st.last.yes} of ${st.last.n} = ${fix(st.last.pc, 0)}%`, 880, 372, 18, WHITE);
        strips(SIZES.map(n => [`${n} people`, st.res[n], COL[n]]), 412, st.all);
      },
      side(next) {
        let h = '<h2>Test the claim</h2>';
        if (st.wrap) {
          h += '<p>Use the three rows of dots to answer.</p>';
          for (const [k, q, opts, right, why, hint] of ASK) { const v = st.q[k]; h += `<h3>${q}</h3>${chips('a-' + k, v, opts, { off: v === right })}${v ? fb(v === right ? 'good' : 'bad', v === right ? why() : hint) : ''}`; if (v !== right) return h + row(btn('data-back="1"', 'Run more surveys', true)); }
          if (!st.all) return h + row(btn('data-all="1"', 'Ask all 2000 people'));
          return h + fb('good', 'Everyone was asked: 1200 out of 2000, which is <b>60%</b>.') + G.finished('you tested a claim', 'Small samples jump around, so they can fool you. Bigger samples settle down near the true value.') + row(btn(`data-part="${next[0]}"`, `Next: ${next[1].toLowerCase()}`));
        }
        const r = st.res[st.n], full = r.length >= 40;
        h += `<p>An ad says that <b>8 out of 10 people</b> like ZingPop. Here is a crowd of 2000 people. Each survey asks some of them, chosen at random.</p><h3>How many people will you ask?</h3>${chips('size', st.n, SIZES.map(n => [n, `${n} people`]))}${row(btn('data-run="1"', 'Run 1 survey', false, full), btn('data-run="10"', 'Run 10 surveys', true, full))}`;
        if (st.last && r.length) h += fb('info', `Your last survey asked ${st.last.n} people. <b>${st.last.yes}</b> said yes, which is <b>${fix(st.last.pc, 0)}%</b>.`);
        h += `<table class="t"><tr><th>Size</th><th>Surveys done</th><th>Lowest</th><th>Highest</th></tr>${SIZES.map(n => { const a = st.res[n]; return `<tr><td>${n} people</td><td>${a.length}</td><td>${a.length ? fix(Math.min(...a), 0) + '%' : '–'}</td><td>${a.length ? fix(Math.max(...a), 0) + '%' : '–'}</td></tr>`; }).join('')}</table>`;
        return h + (ready() ? row(btn('data-wrap="1"', 'What did you find?')) : `<p class="small muted">Run at least 10 surveys of each size, then compare them. Still to do: ${SIZES.filter(n => st.res[n].length < 10).map(n => `${n} people`).join(', ')}.</p>`);
      },
      click(d) {
        if (d.size) st.n = +d.size; if (d.run) run(+d.run); if (d.wrap) st.wrap = true; if (d.back) st.wrap = false; if (d.all) { st.all = true; st.t = 0; }
        ASK.forEach(a => { if (d['a-' + a[0]] || d['a' + a[0][0].toUpperCase() + a[0].slice(1)]) st.q[a[0]] = d['a' + a[0][0].toUpperCase() + a[0].slice(1)] || d['a-' + a[0]]; });
        if (d.again) Object.assign(st, { n: 5, res: { 5: [], 50: [], 500: [] }, ids: [], q: {}, wrap: false, all: false, last: null });
      },
    };
  })();

  // ---- 1. Samples: predict the family pack ------------------------------------------------------
  const pack = (function () {
    const HUE = ['#a9744c', '#5aa9ff', '#ff9f43', '#58c878', '#ff6b6b', '#ffe066'], N = M.BIG, st = {};
    const fresh = () => Object.assign(st, { g: M.packGame(rnd), c: 3, open: 0, rows: [], pc: '', guess: '', msg: '', ok: false, big: false, why: null, t: 9, own: {}, ownMsg: '' });
    fresh();
    const got = k => st.g.packs.slice(0, k), info = k => { const n = M.sum(got(k).map(p => p.length)), f = M.packCount(got(k), st.c); return { k, n, f, ...M.packGuess(f, n, N) }; };
    const name = () => M.PACK[st.c], num = v => parseFloat(String(v).replace(/[\s,%]/g, '')), field = (id, label, v, unit) => `<label class="field"><span>${label}</span><input id="${id}" inputmode="decimal" autocomplete="off" value="${String(v || '').replace(/"/g, '&quot;')}"> ${unit || ''}</label>`;
    const WHY = [['math', 'We made a mistake in the maths', 'The maths can be perfect and the guess can still be out by a few.'], ['luck', 'Every pack is filled by chance, so there is always some luck', ''], ['use', 'Sampling doesn’t work', 'Compare it with the guess from one pack. Sampling got you a lot closer.']];
    return {
      draw(dt) {
        st.t += dt; const c = G.ctx; text(st.big ? 'The family pack is open!' : `How many ${name()} lollies are in the family pack?`, 500, 28, 24, GOLD, 'center', 800);
        st.g.packs.forEach((p, i) => { const x = 30 + (i % 5) * 92, y = 62 + Math.floor(i / 5) * 106, on = i < st.open; box(x, y, 84, 98, 8, on ? '#20374c' : '#7d3f98'); if (!on) { box(x, y, 84, 10, 4, '#b58ac9'); box(x, y + 88, 84, 10, 4, '#b58ac9'); text('FUN', x + 42, y + 42, 18, '#fff', 'center', 800); text('SIZE', x + 42, y + 62, 18, '#fff', 'center', 800); return; } p.forEach((l, k) => { if (st.t * 40 > k) { const dim = l !== st.c; c.globalAlpha = dim ? 0.45 : 1; dot(x + 15 + (k % 4) * 18, y + 18 + Math.floor(k / 4) * 20, dim ? 6 : 7.5, HUE[l]); c.globalAlpha = 1; } }); });
        box(520, 62, 450, 330, 14, st.big ? '#20374c' : '#7d3f98');
        if (!st.big) { box(520, 62, 450, 22, 8, '#b58ac9'); box(520, 370, 450, 22, 8, '#b58ac9'); text('FAMILY PACK', 745, 200, 40, '#fff', 'center', 800); text(`${N} lollies`, 745, 246, 24, '#ecd9f5', 'center', 700); if (st.ok) L.pill(`your guess: ${st.guess} ${name()}`, 745, 310, 21, HUE[st.c]); }
        else st.g.big.forEach((l, k) => { if (st.t * 260 < k) return; const dim = l !== st.c; c.globalAlpha = dim ? 0.4 : 1; dot(538 + (k % 25) * 17.3, 80 + Math.floor(k / 25) * 19.6, dim ? 6.5 : 8, HUE[l]); c.globalAlpha = 1; });
        text(`${name()} lollies in ${N}, if the family pack is like your sample`, 520, 418, 16, PALE, 'left', 700);
        const X = v => 540 + Math.min(v, 200) * 2.05, y = 560; line([[540, y], [950, y]], '#7f9fb5', 2); for (let v = 0; v <= 200; v += 50) { line([[X(v), y], [X(v), y + 7]], '#7f9fb5', 2); text(v, X(v), y + 22, 16, PALE); }
        st.rows.forEach((r, i) => { const yy = 452 + i * 34; dot(X(r.guess), yy, 8, HUE[st.c]); text(`${r.k} pack${r.k > 1 ? 's' : ''}: ${fix(r.guess, 0)}`, X(r.guess) + (r.guess > 120 ? -16 : 16), yy, 17, WHITE, r.guess > 120 ? 'right' : 'left', 700); });
        if (st.big && st.t > 1.6) { const v = M.packCount([st.g.big], st.c); line([[X(v), 436], [X(v), y]], GREEN, 4); L.pill(`really ${v}`, X(v), 604, 18, GREEN); }
      },
      input(el) { if (el.id === 'pkPc') st.pc = el.value; if (el.id === 'pkGuess') st.guess = el.value; if (el.id.startsWith('own')) st.own[el.id] = el.value; },
      side(next) {
        const seen = st.open > 0; let h = `<h2>Win the family pack</h2><p>The person with the closest guess wins the whole pack! You can’t open it yet, but you have <b>25 fun-size packs</b> filled from the same factory.</p><h3>Which colour will you predict?</h3>${chips('col', st.c, M.PACK.map((n, i) => [i, `<span class="dot" style="background:${HUE[i]}"></span>${n}`]), { off: seen })}`;
        if (!st.ok) h += `<h3>Open some packs</h3>${row(...[1, 5, 25].map(k => btn(`data-open="${k}"`, k === 1 ? 'Open 1' : `Open ${k}`, true, st.open >= k)))}`;
        if (st.rows.length) h += `<table class="t"><tr><th>Packs</th><th>Lollies</th><th>${name()}</th><th>%</th><th>Guess for ${N}</th></tr>${st.rows.map(r => `<tr><td>${r.k}</td><td>${r.n}</td><td>${r.f}</td>${r.k < 25 || st.ok ? `<td>${fix(100 * r.p, 1)}</td><td>${fix(r.guess, 0)}</td>` : '<td>?</td><td>?</td>'}</tr>`).join('')}</table>`;
        if (st.open === 25 && !st.ok) { const r = info(25); h += `<h3>Your turn: use all 25 packs</h3><p>${name()} ÷ all lollies × 100 gives the percentage. Then find that percentage of ${N}.</p>${field('pkPc', `Percentage ${name()}`, st.pc, '%')}${field('pkGuess', `Guess for ${N} lollies`, st.guess, name())}${row(btn('data-lock="1"', 'Lock in my guess'))}${st.msg ? fb('bad', st.msg) : ''}`; }
        else if (!st.ok && seen) h += '<p class="small muted">Keep opening packs. Does the guess settle down?</p>';
        if (st.ok && !st.big) h += fb('good', `${info(25).f} ÷ ${info(25).n} × 100 = ${fix(100 * info(25).p, 1)}%, and that share of ${N} is about ${fix(info(25).guess, 0)}. Your guess is locked in.`) + row(btn('data-big="1"', 'Open the family pack'));
        if (st.big) {
          const v = M.packCount([st.g.big], st.c), me = num(st.guess), one = st.rows[0], q = info(25);
          h += fb('info', `There were <b>${v}</b> ${name()} lollies. You said ${st.guess}, so you were out by <b>${fix(Math.abs(v - me), 0)}</b>.${one.k === 1 ? ` Using only one pack, you would have been out by ${fix(Math.abs(v - M.round(one.guess, 0)), 0)}.` : ''}`) + `<h3>Why wasn’t the guess perfect?</h3>${chips('pwhy', st.why, WHY, { stack: true })}`;
          if (st.why) h += fb(st.why === 'luck' ? 'good' : 'bad', st.why === 'luck' ? `Even with 25 packs, luck alone can put a guess out by up to about ${fix(q.luck, 0)}. More packs make it smaller, but never zero.` : WHY.find(w => w[0] === st.why)[2]);
          if (st.why === 'luck') h += G.finished('you made a prediction from a sample', 'Play again, and the factory will use a new mix of colours.') + `<h3>Doing this with real lollies?</h3><p class="small">Type in your class’s numbers to check your own prediction.</p>${field('ownN', 'Lollies counted', st.own.ownN)}${field('ownF', 'Your colour', st.own.ownF)}${field('ownB', 'Lollies in the big pack', st.own.ownB)}${field('ownG', 'Your prediction', st.own.ownG)}${row(btn('data-own="1"', 'Check my prediction', true))}${st.ownMsg}${row(btn(`data-part="${next[0]}"`, `Next: ${next[1].toLowerCase()}`))}`;
        }
        return h;
      },
      click(d) {
        if (d.col && !st.open) st.c = +d.col; if (d.open) { st.open = +d.open; st.rows.push(info(st.open)); st.t = 0; }
        if (d.lock) { const r = info(25), p = num(st.pc), g = num(st.guess); if (Number.isNaN(p) || Number.isNaN(g)) st.msg = 'Fill in both boxes first.'; else if (Math.abs(p - 100 * r.p) > 0.55) st.msg = `Check the percentage: ${r.f} ÷ ${r.n} × 100.`; else if (Math.abs(g - r.guess) > 2.5) st.msg = `The percentage is right. Now divide it by 100, then multiply by ${N}.`; else { st.ok = true; st.msg = ''; } }
        if (d.big) { st.big = true; st.t = 0; } if (d.pwhy) st.why = d.pwhy;
        if (d.own) { const [n, f, b, g] = ['ownN', 'ownF', 'ownB', 'ownG'].map(k => num(st.own[k])); if (![n, f, b, g].every(v => v >= 0) || !n || !b || f > n) st.ownMsg = fb('bad', 'Fill in all four boxes. Your colour can’t be more than the number of lollies counted.'); else { const q = M.packGuess(f, n, b), ok = Math.abs(g - q.guess) <= Math.max(1, q.guess * 0.02); st.ownMsg = fb(ok ? 'good' : 'bad', ok ? `That matches your data: ${fix(f, 0)} ÷ ${fix(n, 0)} × ${fix(b, 0)} = ${fix(q.guess, 1)}. Because of luck, the real number will probably be between ${fix(Math.max(0, q.guess - q.luck), 0)} and ${fix(q.guess + q.luck, 0)}.` : 'That doesn’t match your data. Divide your colour by the lollies counted, then multiply by the number in the big pack.'); } }
        if (d.again) fresh();
      },
    };
  })();

  const who = (function () {
    const st = { guess: null, res: { random: [], stall: [] }, ids: [], t: 9, why: null, last: null };
    const OPT = [['stall', '500 people at the ZingPop stall'], ['random', '50 people chosen at random']], WHY = [['few', '500 people is too few', 'The surveys of 500 agree with each other very well. So the number isn’t the problem.'], ['who', 'People at the stall already like ZingPop, so they aren’t like the whole crowd', ''], ['lie', 'People at the stall told lies', 'They told the truth. Think about who goes to a ZingPop stall.']];
    const both = () => st.res.random.length >= 5 && st.res.stall.length >= 5;
    return {
      draw(dt) { st.t += dt; drawCrowd(st.ids.slice(0, Math.ceil(st.ids.length * Math.min(1, st.t / 0.8))), { stall: true }); if (st.last && G.on('numbers')) L.pill(`${st.last.yes} of ${st.last.n} = ${fix(st.last.pc, 0)}%`, 880, 372, 18, WHITE); strips([['50 at random', st.res.random, BLUE], ['500 at the stall', st.res.stall, GOLD]], 420, st.why === 'who'); },
      side(next) {
        const lock = st.res.random.length + st.res.stall.length > 0;
        let h = `<h2>Who did you ask?</h2><p>The same crowd again. This time you choose <b>where</b> to ask. Some people are lining up at the ZingPop stall.</p>${like('If you ask the crowd at a Panthers home game to name the best team in the NRL, you know what most of them will say.')}<h3>1. Predict: which survey will be closer to the truth?</h3>${chips('guess', st.guess, OPT, { stack: true, off: lock })}`;
        if (!st.guess) return h + '<p class="small muted">Choose a prediction first. It doesn’t matter if it is wrong.</p>';
        h += `<h3>2. Test it</h3><p>Run each survey five times.</p>${row(btn('data-ask="random"', `50 at random (${st.res.random.length})`, true, st.res.random.length >= 5), btn('data-ask="stall"', `500 at the stall (${st.res.stall.length})`, true, st.res.stall.length >= 5))}`;
        if (!both()) return h;
        h += `<h3>3. Explain: the surveys at the stall agree with each other, but they are far from the truth. Why?</h3>${chips('why', st.why, WHY, { stack: true })}`;
        if (st.why && st.why !== 'who') h += fb('bad', WHY.find(w => w[0] === st.why)[2]);
        if (st.why === 'who') h += fb('good', 'This is called <b>bias</b>: the sample is different from the whole crowd in a way that matters. A bigger biased sample is still biased.') + G.finished('you found the bias', `${st.guess === 'random' ? 'You predicted it. ' : 'Your prediction was the common one. '}Ask two questions about any survey: how many people, and which people?`) + row(btn(`data-part="${next[0]}"`, `Next: ${next[1].toLowerCase()}`));
        return h;
      },
      click(d) { if (d.guess && !st.res.random.length && !st.res.stall.length) st.guess = d.guess; if (d.ask) { const s = M.survey(CROWD, d.ask === 'stall' ? 500 : 50, d.ask, rnd); st.res[d.ask].push(s.pc); st.ids = s.ids; st.last = s; st.t = 0; } if (d.why) st.why = d.why; if (d.again) Object.assign(st, { guess: null, res: { random: [], stall: [] }, ids: [], why: null, last: null }); },
    };
  })();

  // Groups of people or things. lit: the share of each group that the chosen sample reaches.
  const groups = (names, lit) => (g, s) => {
    const w = 920 / names.length, f = lit[s.pick] || names.map(() => 0);
    names.forEach((n, i) => { const x = 40 + i * w; box(x + 6, 110, w - 12, 330, 12, CARD); text(n, x + w / 2, 140, 20, WHITE, 'center', 700); const r = M.rng(i + 5); for (let k = 0; k < 63; k++) { const on = r() < f[i] && s.t * 60 > k; dot(x + 26 + (k % 9) * (w - 52) / 8, 180 + Math.floor(k / 9) * 38, on ? 8 : 6, on ? GOLD : '#3b5468'); } });
    text(s.pick ? 'Gold: in the sample' : 'Choose a sample to see who it reaches', 500, 490, 22, PALE); if (s.pick) L.pill(s.ok ? 'Every group is in the sample' : 'Some groups are missing', 500, 545, 22, s.ok ? GREEN : RED);
  };
  const fair = P.cases({ title: 'Choose a fair sample', list: [
    { title: 'What should the canteen sell?', story: 'The student council wants to know what the <b>whole school</b> would buy. It has time to ask 60 students.', ask: 'Who should they ask?', options: [['60 students from Year 7', 'Easy to organise, but Year 7 might like different food from Year 10.', false, 'y7'], ['15 students from each year, picked by drawing names', 'Every year is included, and nobody chose their friends.', true, 'mix'], ['The first 60 people in the canteen line', 'Look who is missing: students who bring lunch because they don’t like what the canteen sells.', false, 'line']], draw: groups(['Year 7', 'Year 8', 'Year 9', 'Year 10'], { y7: [0.9, 0, 0, 0], mix: [0.25, 0.25, 0.25, 0.25], line: [0.6, 0.35, 0, 0] }) },
    { title: 'How big are the leaves on this tree?', story: 'You want the mean length of the leaves on <b>one tree</b>. You will measure 40 leaves.', ask: 'Which leaves should you pick?', options: [['The 40 easiest ones to reach', 'Leaves near the ground get less sun, so they may be a different size from the leaves at the top.', false, 'low'], ['The 40 biggest ones, because they are easier to measure', 'Then your mean will be much too big.', false, 'big'], ['10 from each height, picked without looking', 'All parts of the tree are included, and you didn’t choose the leaves by size.', true, 'mix']], draw: groups(['Bottom', 'Lower middle', 'Upper middle', 'Top'], { low: [0.9, 0.1, 0, 0], big: [0.7, 0.25, 0, 0], mix: [0.25, 0.25, 0.25, 0.25] }) },
    { title: 'Do Australians support a later school start?', story: 'A TV show asks viewers to vote on its website. <b>40 000 people vote</b>, and 85% say yes.', ask: 'What is the best thing to say about this result?', options: [['It must be right, because 40 000 is a huge sample', 'Size doesn’t fix bias. Remember the ZingPop stall?', false, 'tv'], ['It only tells us about the viewers who chose to vote', 'People with strong feelings are more likely to vote, and people who don’t watch the show are missing. A smaller random sample would tell you more.', true, 'ok'], ['It is useless, because surveys never work', 'Surveys work well when the sample is chosen fairly.', false, 'none']], draw(g, s) { groups(['Keen viewers', 'Other viewers', 'Don’t watch'], { tv: [0.9, 0.1, 0], ok: [0.9, 0.1, 0], none: [0, 0, 0] })(g, { ...s, ok: false }); } },
  ], done: ['you can spot an unfair sample', 'A good sample is big enough, and it includes every kind of person or thing you want to know about.'], next: ['Next: averages', 'average'] });

  // ---- 2. Averages ---------------------------------------------------------------------------
  const drag = (function () {
    const START = [240, 250, 260, 270, 280, 290, 300], AXD = { x: 70, y: 430, w: 860, min: 200, max: 600, step: 50, suffix: '' };
    const X = v => AXD.x + (v - AXD.min) / (AXD.max - AXD.min) * AXD.w;
    const st = { v: [...START], at: 0, hit: false, sel: 6, held: -1, q: {}, end: false };
    const moved = () => st.v.filter((v, i) => v !== START[i]).length;
    const JOBS = [
      { t: 'Push the mean up with one dot', p: '<p>Seven students tested their reaction time. The mean and the median are both <b>270 ms</b>.</p><p><b>Drag one dot</b> until the <b>mean</b> is 300 ms or more.</p>', goal: () => M.mean(st.v) >= 300 && moved() === 1, over: () => moved() > 1 && 'You have moved more than one dot. Press Reset and use only one.', ask: ['One dot moved a long way. What happened to the median?', [['same', 'It hardly changed'], ['more', 'It moved more than the mean']], 'same', 'The mean uses the size of every result, so one big result pulls it up. The median only depends on who is in the middle.' + like('A billionaire gets on your bus. <b>On average</b>, everyone on the bus is now a multi-millionaire! But the person in the middle has the same money as before.'), 'Look at the green line. It started at 270.'] },
      { t: 'Now move the median', p: '<p>The dots are back where they started. Move dots until the <b>median</b> is 300 ms or more.</p><p>Try to use as <b>few</b> dots as you can.</p>', goal: () => M.median(st.v) >= 300, ask: ['What is the smallest number of dots you need to move?', [['1', '1'], ['2', '2'], ['3', '3'], ['5', '5']], '3', 'The median is the 4th of the 7 results. One result is already at 300, so three more have to join it.', 'The 4th dot needs to be at 300. How many dots are there already?'] },
      { t: 'Same mean, more spread', p: '<p>Move dots until the <b>range</b> is 200 ms or more, but keep the <b>mean</b> between 265 and 275 ms.</p><p class="small muted">Tip: if one dot goes up, another has to go down.</p>', goal: () => M.range(st.v) >= 200 && M.mean(st.v) >= 265 && M.mean(st.v) <= 275, ask: ['You have two sets of results with the same mean. Are they the same?', [['yes', 'Yes, the mean tells you everything'], ['no', 'No, the spread can be very different']], 'no', 'That is why you report the mean <b>and</b> the range.', 'Compare your dots with where they started.'] },
    ];
    const reset = () => { st.v = [...START]; st.hit = false; };
    const setV = (i, v) => { if (!st.hit) st.v[i] = Math.max(200, Math.min(600, Math.round(v / 5) * 5)); };
    const test = () => { if (!st.hit && JOBS[st.at].goal()) st.hit = true; };
    return {
      draw() {
        text('Seven reaction times', 500, 28, 25, GOLD, 'center', 800); L.axis({ ...AXD, label: 'reaction time (ms)' });
        const m = M.mean(st.v), md = M.median(st.v), lo = Math.min(...st.v), hi = Math.max(...st.v);
        if (G.on('range')) L.bracket(X(lo), X(hi), 235, `range ${fix(hi - lo, 0)} ms`, WHITE);
        if (G.on('median')) L.pin(`median ${fix(md, 0)} ms`, X(md), 175, 425, GREEN); if (G.on('mean')) { L.pin(`mean ${fix(m, 0)} ms`, X(m), 115, 425, GOLD); L.balance(X(m), 500, GOLD); line([[70, 498], [930, 498]], '#7a5b32', 6); }
        L.dots(st.v, X, 430, { r: 15, colour: i => (st.v[i] !== START[i] ? RED : BLUE), ring: i => i === (st.held >= 0 ? st.held : st.sel) && !st.hit });
        text(st.hit ? 'Done! Answer the question beside the picture.' : 'Drag a dot left or right. The mean is where the plank balances.', 500, 580, 21, st.hit ? GREEN : PALE);
      },
      drag(kind, x, y) {
        if (st.hit || st.end) return false;
        if (kind === 'down') { let best = -1, d = 34; L.stack(st.v, X, 430, 15).forEach((s, i) => { const k = Math.hypot(s.x - x, s.y - y); if (k < d) { d = k; best = i; } }); st.held = best; if (best >= 0) st.sel = best; return best >= 0; }
        if (kind === 'move' && st.held >= 0) setV(st.held, AXD.min + (x - AXD.x) / AXD.w * (AXD.max - AXD.min)); if (kind === 'up' && st.held >= 0) { st.held = -1; test(); }
        return true;
      },
      side(next) {
        if (st.end) return '<h2>Mean, median and range</h2>' + G.finished('you know how each one behaves', 'One extreme result drags the mean, but hardly moves the median. The range shows the spread.') + row(btn(`data-part="${next[0]}"`, `Next: ${next[1].toLowerCase()}`));
        const j = JOBS[st.at], a = st.q[st.at], warn = !st.hit && j.over && j.over();
        let h = `<p class="small muted">Challenge ${st.at + 1} of ${JOBS.length}</p><h2>${j.t}</h2>${j.p}`;
        if (!st.hit) h += `<p class="small">No mouse? Choose a dot, then move it with the buttons.</p>${chips('dot', st.sel, st.v.map((v, i) => [i, `${v}`]))}${row(btn('data-nudge="-50"', '−50', true), btn('data-nudge="-10"', '−10', true), btn('data-nudge="10"', '+10', true), btn('data-nudge="50"', '+50', true), btn('data-reset="1"', 'Reset', true))}${warn ? fb('bad', warn) : ''}`;
        else { h += fb('good', `You did it. Mean ${fix(M.mean(st.v), 0)} ms, median ${fix(M.median(st.v), 0)} ms, range ${fix(M.range(st.v), 0)} ms. You moved ${plural(moved(), 'dot')}.`) + `<h3>${j.ask[0]}</h3>${chips('q', a, j.ask[1])}`; if (a) h += fb(a === j.ask[2] ? 'good' : 'bad', a === j.ask[2] ? j.ask[3] : j.ask[4]); if (a === j.ask[2]) h += row(btn('data-nextjob="1"', st.at < JOBS.length - 1 ? 'Next challenge' : 'Finish')); }
        return h;
      },
      click(d) { if (d.dot) st.sel = +d.dot; if (d.nudge) { setV(st.sel, st.v[st.sel] + +d.nudge); test(); } if (d.reset) reset(); if (d.q) st.q[st.at] = d.q; if (d.nextjob) { if (st.at < JOBS.length - 1) { st.at++; reset(); } else st.end = true; } if (d.again) { st.at = 0; st.q = {}; st.end = false; reset(); } },
    };
  })();

  // Dots with the averages marked on them once the answer is right.
  const dataPic = (vals, ax, label, pins) => (g, s) => { const X = L.axis({ x: 90, y: 440, w: 820, ...ax, label }); L.dots(vals, X, 440, { r: 14 }); if (s.pick) (pins || [['mean', M.mean(vals), GOLD, 170], ['median', M.median(vals), GREEN, 120]]).forEach(([n, v, c, y]) => L.pin(`${n} ${fix(v, String(v).includes('.') ? 1 : 0)}`, X(v), y, 436, c)); };
  const POCKET = [10, 10, 12, 15, 15, 18, 200], SHOES = [6, 7, 7, 8, 8, 8, 8, 9, 9, 10], REPS = [4.1, 4.2, 4.0, 4.3, 4.2], RIVER = [0.3, 0.5, 0.6, 0.7, 0.9, 1.4, 2.6];
  const which = P.cases({ title: 'Which number should you use?', list: [
    { title: 'Pocket money', story: 'Seven friends get these amounts each week: $10, $10, $12, $15, $15, $18 and $200.', ask: 'Which number best describes a <b>typical</b> friend?', options: [['The mean, $40', 'Six of the seven friends get much less than $40. One very big value pulled the mean up.', false], ['The median, $15', 'It is the middle value, and the $200 doesn’t drag it up. News reports use the median house price for the same reason.', true], ['The range, $190', 'The range tells you about the spread, not about a typical friend.', false]], draw: dataPic(POCKET, { min: 0, max: 220, step: 20 }, 'pocket money ($ per week)') },
    { title: 'Ordering shoes', story: 'A shop looks at the last ten pairs it sold: sizes 6, 7, 7, 8, 8, 8, 8, 9, 9 and 10. It wants to order extra pairs of <b>one size</b>.', ask: 'Which number should the shop use?', options: [['The mode: the most common size', 'Size 8 sold the most. The mode is useful when you want the most popular choice.', true], ['The range', 'That tells the shop how many different sizes to stock, not which one is the most popular.', false], ['The highest size', 'Only one person bought size 10.', false]], draw: dataPic(SHOES, { min: 5, max: 11, step: 1 }, 'shoe size', [['mode', 8, GOLD, 150]]) },
    { title: 'Five careful trials', story: 'You timed a toy car five times: 4.1, 4.2, 4.0, 4.3 and 4.2 s. There are no outliers.', ask: 'Which number should you use as your result?', options: [['The mean, 4.16 s', 'It uses every trial, so the small random errors partly cancel out. This is the usual choice for repeated measurements.', true], ['The fastest time, 4.0 s', 'One trial could be fast by luck. Use all of your evidence.', false], ['The mode, 4.2 s', 'Two trials happened to match. That could easily be luck with only five trials.', false]], draw: dataPic(REPS, { min: 3.8, max: 4.5, step: 0.1 }, 'time (s)', [['mean', 4.16, GOLD, 150]]) },
    { title: 'Crossing the river', story: 'A sign says, “<b>Mean depth: 1.0 m</b>”. You are 1.6 m tall and you can’t swim.', ask: 'What else do you need to know before you wade across?', options: [['Nothing. 1.0 m is fine', 'One part of this river is 2.6 m deep!', false], ['The deepest part', 'The deepest part is 2.6 m. A mean can hide the value that matters the most.', true], ['The median depth', 'The median is only 0.7 m. That hides the deep part even more.', false]], draw(g, s) {
      const d = RIVER.length, w = 880 / d, y0 = 170, k = 120, order = [0.3, 0.6, 0.9, 2.6, 1.4, 0.7, 0.5]; box(60, y0, 880, 2.95 * k, 0, '#5b4633'); order.forEach((v, i) => { G.ctx.fillStyle = '#2c6f9a'; G.ctx.fillRect(60 + i * w, y0, w + 1, v * k); if (s.pick) text(`${v} m`, 60 + (i + 0.5) * w, y0 + v * k + 20, 19, WHITE); }); line([[60, y0 + k], [940, y0 + k]], GOLD, 3, [8, 6]); L.pill('mean depth 1.0 m', 170, y0 + k, 18, GOLD);
      text(s.pick ? 'The river bed, measured in seven places' : 'You can’t see the bottom', 500, 580, 22, PALE); if (!s.pick) { G.ctx.fillStyle = '#2c6f9a'; G.ctx.fillRect(60, y0, 880, 2.95 * k); L.pill('mean depth 1.0 m', 500, y0 + k, 18, GOLD); } } },
  ], done: ['you can choose the right number', 'Mean for careful repeats. Median when there are extreme values. Mode for the most popular. And always check the spread.'] });

  const list = a => a.join(', '), showDots = (vals, step, unit, pins) => (g, s) => { const sc = L.scale(vals, step, 1), X = L.axis({ x: 90, y: 440, w: 820, ...sc, label: unit }); text(list(vals), 500, 90, 25, WHITE); L.dots(vals, X, 440, { r: 14 }); if (s.solved) pins.forEach(([n, v, c, dp], i) => L.pin(`${n} ${fix(v, dp)}`, X(v), 170 + i * 46, 436, c)); };
  const five = (r, base, gap, n, dp) => { let a; do a = Array.from({ length: n }, () => M.round(base + gap * r(), dp)); while (new Set(a).size < n); return a; };
  const evenMean = (r, base, gap, n) => { let a; do a = five(r, base, gap, n, 0); while (M.sum(a) % n); return a; };
  const calc = P.numbers({ title: 'Work it out', make: [
    r => { const a = evenMean(r, 20, 15, 5), m = M.mean(a); return { title: 'Mean', story: `Five seedlings are ${list(a)} mm tall.`, ask: 'What is the mean height?', answer: m, unit: 'mm', tip: 'Add up all five, then divide the total by 5.', work: `${a.join(' + ')} = ${M.sum(a)}. Then ${M.sum(a)} ÷ 5 = <b>${m} mm</b>.`, draw: showDots(a, 2, 'height (mm)', [['mean', m, GOLD]]) }; },
    r => { const a = five(r, 60, 40, 7, 0), m = M.median(a); return { title: 'Median', story: `Seven pulse rates: ${list(a)} beats per minute.`, ask: 'What is the median?', answer: m, unit: 'bpm', tip: 'Write them in order, from smallest to biggest. Then find the one in the middle.', work: `In order: ${M.sorted(a).map((v, i) => (i === 3 ? `<b>${v}</b>` : v)).join(', ')}. The middle one is the 4th: <b>${m} bpm</b>.`, draw: showDots(a, 5, 'pulse (beats per minute)', [['median', m, GREEN]]) }; },
    r => { const a = five(r, 10, 20, 6, 0), s = M.sorted(a), m = M.median(a); return { title: 'Median with an even number', story: `Six ant trails are ${list(a)} cm long.`, ask: 'What is the median?', answer: m, unit: 'cm', tip: 'With six values there are two in the middle. Go halfway between them.', work: `In order: ${s.join(', ')}. The middle two are ${s[2]} and ${s[3]}. Halfway: (${s[2]} + ${s[3]}) ÷ 2 = <b>${m} cm</b>.`, draw: showDots(a, 2, 'length (cm)', [['median', m, GREEN, String(m).includes('.') ? 1 : 0]]) }; },
    r => { const a = five(r, 3, 3, 5, 1), v = M.round(M.range(a), 1); return { title: 'Range', story: `Five cooling times: ${list(a.map(x => fix(x, 1)))} min.`, ask: 'What is the range?', answer: v, unit: 'min', tol: 0.001, tip: 'Highest minus lowest.', work: `${fix(Math.max(...a), 1)} − ${fix(Math.min(...a), 1)} = <b>${fix(v, 1)} min</b>.`, draw: showDots(a, 0.5, 'time (min)', []) }; },
    r => { const a = evenMean(r, 60, 12, 4), o = 20 + Math.floor(r() * 10), k = Math.floor(r() * 5), all = [...a.slice(0, k), o, ...a.slice(k)], m = M.mean(a); return { title: 'Mean without an outlier', story: `Five bounce heights: ${list(all)} cm. In the ${o} cm trial, the ball hit a table leg, so you decide to leave it <b>out of the mean</b>.`, ask: 'What is the mean of the results you are using?', answer: m, unit: 'cm', tip: `You are using 4 results now. Add those 4, then divide by 4, not by 5.`, work: `${a.join(' + ')} = ${M.sum(a)}. Then ${M.sum(a)} ÷ <b>4</b> = <b>${m} cm</b>. The ${o} stays in your table with a note.`, draw: showDots(all, 5, 'bounce height (cm)', [['mean of 4', m, GOLD]]) }; },
  ], done: ['all five are done', 'Start again for new numbers.'], next: ['Next: odd results', 'odd'] });

  // ---- 3. Odd results ------------------------------------------------------------------------
  const DO = [['fix', 'It is a writing mistake. Cross it out neatly and write the right value beside it'], ['leave', 'Keep it in the table, leave it out of the mean, and say why'], ['keep', 'Use it. There isn’t a good reason to leave it out'], ['del', 'Delete it from the table']];
  const DEL = 'Never delete a result. If you hide it, nobody can check your decision, and you can’t change your mind later.';
  const decide = (right, say) => DO.map(([k, l]) => [k, l, k === 'del' ? DEL : say[k]]);
  const fld = (id, label, answer, dp, unit) => ({ id, label, answer, tol: 0.5 * 10 ** -dp, unit, show: M.round(answer, dp).toFixed(dp) });
  // c: { vals, dp, unit, what, odd, note, act, ax, axFixed, fixTo, names, ... }
  function oddCase(c) {
    const others = c.vals.filter((_, i) => i !== c.odd), good = c.right === 'fix' ? c.vals.map((v, i) => (i === c.odd ? c.fixTo : v)) : c.right === 'leave' ? others : c.vals;
    const names = c.names || c.vals.map((_, i) => `Trial ${i + 1}`), n = v => fix(v, c.dp), nb = { x: 60, y: 54, w: 880, title: c.title2 || 'Lab notebook', head: [c.col || 'Trial', `${c.what[0].toUpperCase() + c.what.slice(1)} (${c.unit})`, 'Notes'], cols: [0, 170, 420], rh: 34 };
    let book;
    return () => ({ title: c.title, story: c.story,
      draw(g, s) {
        const seen = s.ok.look, dec = s.ok.decide, act = dec && c.right;
        book = L.notebook({ ...nb, rows: c.vals.map((v, i) => { const o = i === c.odd; return { cells: [names[i], n(v) + (o && act === 'fix' ? `   ${n(c.fixTo)}` : ''), o && seen ? c.note + (act === 'leave' ? ' (not used in the mean)' : '') : ''], strike: o && act === 'fix' ? -1 : undefined, mark: o && (s.ok.spot || s.pick.spot === String(i)) ? '#ffe08a' : s.pick.spot === String(i) && !s.ok.spot ? '#f3d2cc' : undefined }; }) });
        if (act === 'fix') { const y = nb.y + 50 + nb.rh * (c.odd + 1.5); line([[nb.x + 194, y], [nb.x + 202 + n(c.vals[c.odd]).length * 11, y]], '#b3261e', 3); }
        const fixed = act === 'fix', vals = fixed ? good : c.vals, ax = fixed ? c.axFixed : c.ax, X = L.axis({ x: 90, y: 560, w: 820, ...ax, label: `${c.what} (${c.unit})` });
        L.dots(vals, X, 560, { r: 11, colour: i => (i === c.odd && s.ok.spot && !fixed ? GOLD : BLUE), off: i => i === c.odd && act === 'leave', ring: i => i === c.odd && s.ok.spot && !dec, t: s.at ? undefined : s.clock, gap: 0.15 });
        const all = M.mean(vals), use = M.mean(good), dp = c.dp + 1;
        if (s.ok.calc && c.pins) c.pins.forEach(([t, v, col, y, d]) => L.pin(`${t} ${fix(v, d === undefined ? dp : d)}`, X(v), y, 556, col));
        else if (s.ok.calc) { if (act === 'leave') { L.pin(`with it: ${fix(all, dp)}`, X(all), 468, 556, PALE, [6, 5]); L.pin(`mean used: ${fix(use, dp)}`, X(use), 432, 556, GOLD); } else L.pin(`mean ${fix(use, dp)}`, X(use), 450, 556, GOLD); }
      },
      press(x, y, s, flow) { if (s.at === 0 && !s.ok.spot && book) { const k = book.rowAt(x, y); if (k >= 0) flow.click({ fpick: String(k) }); } },
      steps: [
        { k: 'spot', t: 'Spot it', p: '<p>Look at the dots, or read down the table. You can click a row in the notebook.</p>', ask: 'Which result is the odd one out?', opts: c.vals.map((v, i) => [String(i), `${n(v)} ${c.unit}`, 'That one sits with the others. Find the one that is far away.']), right: String(c.odd), why: `${n(c.vals[c.odd])} ${c.unit} is a long way from the rest. It is an <b>outlier</b>.` },
        { k: 'look', t: 'Find out what happened', p: '<p>Don’t decide yet. First look for a <b>reason</b>.</p>', act: c.act || 'Read the notes', after: () => fb('info', c.found) },
        { k: 'decide', t: 'Decide what to do', p: c.like ? like(c.like) : '', ask: 'What is the honest thing to do?', opts: decide(c.right, c.say), right: c.right, why: c.why },
        { k: 'calc', t: 'Calculate', p: c.calcP, fields: c.fields(good, others), tip: c.tip, work: c.work },
        { k: 'tell', t: 'Tell people what you did', p: '', ask: 'Which sentence belongs in your report?', opts: c.tell, right: c.tellRight, why: c.tellWhy },
      ] });
  }
  const NOREASON = 'Is there a reason written in the notebook? “It looks wrong” isn’t enough.';
  const oddCases = [
    oddCase({ title: 'The table leg', like: 'When someone deletes a message in the group chat, everybody wonders what it said. A result that vanishes from your table looks just as suspicious.', story: 'You drop a ball from 1 m, five times, and measure each bounce.', what: 'bounce', unit: 'cm', dp: 0, vals: [61, 63, 62, 26, 60], odd: 3, note: 'Ball hit the table leg', ax: { min: 20, max: 70, step: 5 }, found: 'Trial 4 has a note: <b>the ball hit the table leg</b>. So this trial didn’t test what you wanted to test.', right: 'leave',
      say: { fix: 'The number was written down correctly. The ball really did bounce 26 cm, because it hit the table.', keep: 'Something went wrong in this trial, and it is written in the notebook. That is a good reason to leave it out.' }, why: 'You know <b>why</b> it is different, and it isn’t part of the question. It stays in the table so that everyone can see it.',
      calcP: '<p>Use the four good trials: <b>61, 63, 62 and 60</b>.</p><p>Add them up. Then divide by <b>how many you used</b>.</p>', fields: g => [fld('m', 'Mean bounce', M.mean(g), 1, 'cm')], tip: 'You are using 4 results, so divide by 4. If you got 49.2, you divided by 5.', work: '61 + 63 + 62 + 60 = 246, and 246 ÷ <b>4</b> = <b>61.5 cm</b>. With trial 4 included it would have been 54.4 cm.',
      tell: [['a', 'The mean bounce was 61.5 cm.', 'True, but your reader doesn’t know that you left a result out.'], ['b', 'The mean bounce was 61.5 cm. Trial 4 (26 cm) was left out because the ball hit the table leg.', ''], ['c', 'The mean bounce was 61.5 cm. One result was wrong.', 'Which one? What was wrong with it? Tell your reader.']], tellRight: 'b', tellWhy: 'It gives the value, says that it was left out, and gives the reason. Now anyone can check your decision.' }),
    oddCase({ title: 'A slip of the pen', story: 'Five students measure the same bean seedling with a ruler.', what: 'height', unit: 'cm', dp: 1, col: 'Student', names: ['Ash', 'Bo', 'Cam', 'Dee', 'Eli'], vals: [12.4, 12.1, 124, 12.6, 12.3], odd: 2, note: 'Read the ruler in mm', ax: { min: 0, max: 130, step: 10 }, axFixed: { min: 11.8, max: 13, step: 0.2 }, fixTo: 12.4, act: 'Ask Cam', found: 'Cam checks the ruler: “I read it in <b>millimetres</b>. It says 124 mm.” That is the same as <b>12.4 cm</b>.', right: 'fix',
      say: { leave: 'You could, but you would throw away a good measurement. You know exactly what the right value is.', keep: 'A bean seedling 124 cm tall? You know that this number has the wrong unit.' }, why: 'You can <b>prove</b> what the right value is, so you can correct it. Cross it out with one line, so that the old number can still be read.',
      calcP: '<p>The corrected values are <b>12.4, 12.1, 12.4, 12.6 and 12.3</b>. All five are used.</p>', fields: g => [fld('m', 'Mean height (2 d.p.)', M.mean(g), 2, 'cm')], tip: 'You are using all 5 results. Add them, then divide by 5.', work: '12.4 + 12.1 + 12.4 + 12.6 + 12.3 = 61.8, and 61.8 ÷ 5 = <b>12.36 cm</b>.',
      tell: [['a', 'The mean height was 12.36 cm. Cam’s value was recorded in mm (124), so it was changed to 12.4 cm.', ''], ['b', 'The mean height was 12.36 cm. Cam’s value looked too big, so we made it smaller.', 'That sounds as if you made a number up. Say what the mistake was and how you know.'], ['c', 'The mean height was 12.36 cm.', 'The notebook shows a crossed-out value. Explain it.']], tellRight: 'a', tellWhy: 'Correcting a mistake is honest when you can show what the mistake was.' }),
    oddCase({ title: 'The tired student', story: 'Seven students test their reaction time. You want to describe a <b>typical</b> student.', what: 'time', unit: 'ms', dp: 0, col: 'Student', names: [1, 2, 3, 4, 5, 6, 7].map(i => `Student ${i}`), vals: [262, 285, 271, 540, 254, 290, 275], odd: 3, note: 'Retested: 528, 546', act: 'Test student 4 again', ax: { min: 200, max: 600, step: 50 }, found: 'Student 4 does the test twice more and gets <b>528 ms</b> and <b>546 ms</b>. They say that they slept for three hours last night.', right: 'keep',
      say: { fix: 'It wasn’t a writing mistake. The repeats gave nearly the same time.', leave: 'Nothing went wrong with the test. Student 4 really is that slow today, and the repeats prove it.' }, why: 'The result is <b>real</b>. Real people vary. If you left out everyone who is unusual, your data would only describe the people you expected.',
      calcP: '<p>The mean of all seven is 311 ms, but six of the seven students were faster than that. So use the <b>median</b> as well.</p><p>Put all seven in order and find the middle one.</p>', fields: g => [fld('m', 'Median time', M.median(g), 0, 'ms')], tip: 'In order: 254, 262, 271, … The middle one is the 4th.', work: '254, 262, 271, <b>275</b>, 285, 290, 540. The median is <b>275 ms</b>. The slow result is still in the list, but it doesn’t drag the median.', pins: [['mean', 2177 / 7, PALE, 468, 0], ['median', 275, GREEN, 432, 0]],
      tell: [['a', 'The median time was 275 ms. We ignored one student who was too slow.', 'You didn’t ignore them. They are one of the seven values.'], ['b', 'The median time was 275 ms. One student was much slower (540 ms, confirmed by two more tests).', ''], ['c', 'All of the students took about 311 ms.', 'None of them did! Look at the dots around 311.']], tellRight: 'b', tellWhy: 'The reader gets a typical value and knows about the unusual one too.' }),
    oddCase({ title: 'No idea why', story: 'Six plants got the same fertiliser. Yesterday you measured them, and then the plants were thrown out.', what: 'height', unit: 'cm', dp: 1, col: 'Plant', names: [1, 2, 3, 4, 5, 6].map(i => `Plant ${i}`), vals: [14.2, 13.8, 14.6, 8.1, 14.0, 13.9], odd: 3, note: 'Nothing written down', ax: { min: 7, max: 16, step: 1 }, found: 'There is <b>nothing</b> in the notes about plant 4. The plants are gone, so you can’t measure it again.', right: 'keep',
      say: { fix: 'You don’t know what the right value would be. You can’t fix a number by guessing.', leave: NOREASON }, why: 'With no reason, it has to stay. Perhaps some plants just grow slowly. But you can show your reader how much this one result matters.',
      calcP: '<p>Work out the mean <b>both ways</b>.</p><p>All six add up to 78.6. Without plant 4 they add up to 70.5.</p>', fields: (g, o) => [fld('m', 'Mean of all six', M.mean(g), 1, 'cm'), fld('w', 'Mean without plant 4', M.mean(o), 1, 'cm')], tip: 'Divide 78.6 by 6. Divide 70.5 by 5.', work: '78.6 ÷ 6 = <b>13.1 cm</b>. 70.5 ÷ 5 = <b>14.1 cm</b>.', pins: [['all six', 13.1, GOLD, 432, 1], ['without plant 4', 14.1, PALE, 468, 1]],
      tell: [['a', 'The mean height was 14.1 cm.', 'You left out a plant and didn’t say so.'], ['b', 'The mean height was 13.1 cm. Plant 4 was much shorter (8.1 cm) and we don’t know why. Without it, the mean is 14.1 cm.', ''], ['c', 'The mean height was 14.1 cm. Plant 4 was sick, so it was left out.', 'You don’t know that it was sick. Never invent a reason.']], tellRight: 'b', tellWhy: 'Giving both numbers is honest and useful. Your reader can see how much one plant changes the answer.' }),
    oddCase({ title: 'It spoils my result', like: 'A player who only argues with the ref when the call goes against them isn’t being fair. Your rule for leaving out results has to work both ways.', story: 'Your hypothesis: <b>music makes people faster at puzzles</b>. Without music, the mean time was <b>46 s</b>. Here are five people with music.', what: 'time', unit: 's', dp: 0, col: 'Person', names: ['Person 1', 'Person 2', 'Person 3', 'Person 4', 'Person 5'], vals: [41, 44, 39, 72, 43], odd: 3, note: 'No problems. Very focused!', ax: { min: 35, max: 75, step: 5 }, found: 'Nothing went wrong. Person 4 followed all of the rules. But if you left them out, the mean would be 41.8 s, and your hypothesis would look <b>right</b>.', right: 'keep',
      say: { fix: 'It was written down correctly.', leave: 'You only want to leave it out because it spoils your result. Would you leave out person 4 if they had been very fast?' }, why: 'Test yourself: <b>would I leave this out if it helped my hypothesis?</b> If the answer is no, it stays.',
      calcP: '<p>Find the mean of <b>all five</b>, and compare it with 46 s for no music.</p>', fields: g => [fld('m', 'Mean with music', M.mean(g), 1, 's')], tip: 'Add all five, including 72. Then divide by 5.', work: '41 + 44 + 39 + 72 + 43 = 239, and 239 ÷ 5 = <b>47.8 s</b>. That is slower than 46 s, not faster.', pins: [['no music', 46, PALE, 468, 0], ['with music', 47.8, GOLD, 432, 1]],
      tell: [['a', 'Music made people faster (mean 41.8 s).', 'That hides person 4. It is a kind of cheating, even if every number in it is real.'], ['b', 'Music made people slower (mean 47.8 s).', 'One person made most of that difference. Five people isn’t enough to say this.'], ['c', 'The mean with music was 47.8 s, so our hypothesis wasn’t supported. One person was much slower, so we should test more people.', '']], tellRight: 'c', tellWhy: 'A hypothesis that isn’t supported is still a good result. You also said what to do next.' }),
  ];
  const oddFlow = Flow({ word: 'Case', title: 'You can deal with odd results', list: oddCases, done: ['you handled five outliers honestly', 'Spot it, find out why, decide, calculate, and tell people what you did.'], next: ['Next: your own investigation', 'investigate'] });
  const oddSide = oddFlow.side;
  // A true story to finish on, below the end message.
  oddFlow.side = () => { const h = oddSide(); return h.includes('class="done"') ? h + '<h3>A true story: the ozone hole</h3><p class="small">In 1983, a NASA satellite measured so little ozone above Antarctica that a computer check marked the values as possible errors. NASA <b>flagged them and kept them</b>. British scientists on the ground had also seen the drop, and published it first, in 1985. NASA went back to its flagged values, and they showed how big the hole was. If they had been deleted, that evidence would have been lost.</p><p class="small muted">Source: NASA ozone team history, told at RealClimate (2017).</p>' : h; };

  // ---- 4. Investigations -----------------------------------------------------------------------
  const VERDICT = d => [
    ['yes', `Yes. ${d.t.more[0].toUpperCase() + d.t.more.slice(1)}, and the two groups don’t overlap`, 'Look at the two rows of dots. They overlap a lot, so the gap between the means could be luck.'],
    ['unsure', 'We can’t tell. The two groups overlap a lot, so the gap could be luck', 'Look at the two rows of dots. The results you used don’t overlap at all, so there is a clear difference.'],
    ['none', 'No. This proves that there is no difference', 'A small test can’t prove that. It can only fail to find a clear difference.'],
  ];
  function invest(getT, getN, want, diy) {
    return () => {
      const t = getT(), n = getN(), d = M.investigation(t, n, rnd, want), o = d.odd, u = d.used, f = v => fix(v, t.dp), g = o.g === 'a' ? t.a : t.b, bad = d[o.g][o.i], right = o.real ? 'leave' : 'keep', dp = t.dp + 1;
      const sc = L.scale([...d.a, ...d.b], t.axis), note = o.real ? `${t.why[0].toUpperCase() + t.why.slice(1)}` : 'nothing unusual', cnt = k => u[k].length;
      const say = { fix: 'There is no sign of a writing mistake, so you can’t correct it.', leave: 'The note says that nothing unusual happened. You need a reason to leave it out.', keep: 'Read the note. Something went wrong in that trial, so it isn’t a fair test.' };
      const steps = [
        { k: 'run', t: diy ? 'Collect the data' : 'Run the trials', p: `<p>Test each group ${n} times.</p>`, act: 'Run the trials', after: () => (diy ? '<p class="small muted">Done. Your results are in the notebook.</p>' : fb('info', `You have ${n} results for each group. The notes column shows anything that happened.`)) },
        { k: 'odd', t: 'Deal with the odd result', p: `<p>One result is a long way from the others in its group. Read the note beside it.</p>`, ask: diy ? 'One result looks odd. Find it and read its note. What will you do?' : `<b>${f(bad)} ${t.unit}</b> (${g.toLowerCase()}, trial ${o.i + 1}) looks odd. What will you do?`, opts: decide(right, say), right, why: o.real ? 'You have a written reason, so it is fair to leave it out of the mean. It stays in the table.' : 'Nothing went wrong, so it stays in.' },
        { k: 'mean', t: 'Find each mean', p: `<p>Add the results you are <b>using</b>, then divide by how many you used: <b>${cnt('a')}</b> for ${t.a.toLowerCase()} and <b>${cnt('b')}</b> for ${t.b.toLowerCase()}.</p>`, fields: [fld('ma', t.a, M.mean(u.a), dp, t.unit), fld('mb', t.b, M.mean(u.b), dp, t.unit)], tip: `Check which results you used, and how many. Give at least ${dp} decimal place${dp > 1 ? 's' : ''}.`, work: `${t.a}: ${f(M.sum(u.a))} ÷ ${cnt('a')} = <b>${fix(M.mean(u.a), dp)} ${t.unit}</b>. ${t.b}: ${f(M.sum(u.b))} ÷ ${cnt('b')} = <b>${fix(M.mean(u.b), dp)} ${t.unit}</b>.` },
        { k: 'range', t: 'Find each range', p: '<p>Highest − lowest, using the <b>same results</b> as you used for the mean.</p>', fields: [fld('ra', t.a, M.range(u.a), t.dp, t.unit), fld('rb', t.b, M.range(u.b), t.dp, t.unit)].map(x => ({ ...x, tol: 0.001 })), tip: 'Highest minus lowest. If you left a result out of the mean, leave it out here too.', work: `${t.a}: ${f(Math.max(...u.a))} − ${f(Math.min(...u.a))} = <b>${f(M.range(u.a))} ${t.unit}</b>. ${t.b}: ${f(Math.max(...u.b))} − ${f(Math.min(...u.b))} = <b>${f(M.range(u.b))} ${t.unit}</b>.` },
        { k: 'end', t: 'Write a conclusion', p: '<p>Compare the <b>gap between the means</b> with how <b>spread out</b> each group is. Do the two rows of dots overlap?</p>' + like('Year 7s and Year 12s are easy to tell apart by height, because the two groups hardly overlap. Year 9s and Year 10s overlap a lot, so a small gap between their means doesn’t tell you much.'), ask: t.q, opts: VERDICT(d), right: d.verdict === 'clear' ? 'yes' : 'unsure', why: d.verdict === 'clear' ? 'The gap between the groups is much bigger than the spread inside each group, so luck is a poor explanation.' : `The spread inside each group is as big as the gap between them. ${n < 8 ? 'More trials would help you decide.' : 'If there is a difference, it is small compared with the spread.'}` },
      ];
      return { title: t.title, story: `${t.q} You measure the <b>${t.what}</b> in ${t.unit}.`, steps,
        extra: s => (diy ? `<h3>How many trials for each group?</h3>${chips('trials', n, [[4, '4'], [6, '6'], [10, '10']], { off: !!s.ok.run })}<p class="small muted">No hints this time. Use a calculator or a spreadsheet.</p>${s.ok.run ? row(btn('data-copy="1"', s.copied ? 'Copied. Paste it into a spreadsheet' : 'Copy the data', true)) : ''}` : ''),
        set(x) { if (x.trials && +x.trials !== nDiy) { nDiy = +x.trials; return true; } return false; },
        copy: () => [`${t.a} (${t.unit})\t${t.b} (${t.unit})`, ...d.a.map((v, i) => `${v.toFixed(t.dp)}\t${d.b[i].toFixed(t.dp)}`)].join('\n'),
        draw(_, s) {
          const got = s.ok.run, rh = n > 6 ? 25 : 36, dec = s.ok.odd && right === 'leave', col = o.g === 'a' ? 1 : 2;
          L.notebook({ x: 40, y: 50, w: 920, title: 'Lab notebook', size: n > 6 ? 18 : 20, rh, head: ['Trial', `${t.a} (${t.unit})`, `${t.b} (${t.unit})`, 'Notes'], cols: [0, 80, 300, 540], rows: d.a.map((v, i) => { const on = got && s.since0 > i * 0.25, od = i === o.i && on; return { cells: [String(i + 1), on ? f(v) : '', on ? f(d.b[i]) : '', od ? `${o.g === 'a' ? t.a : t.b}: ${o.real ? t.why : note}` : ''], mark: od && !diy && s.at >= 1 ? '#ffe08a' : undefined }; }) });
          const top = n > 6 ? 400 : 370, y1 = top + 88, y2 = y1 + 92, X = L.axis({ x: 190, y: y2 + 4, w: 760, ...sc, label: `${t.what} (${t.unit})` });
          line([[190, y1], [950, y1]], '#47627a', 2);
          [['a', t.a, y1, BLUE], ['b', t.b, y2, GOLD]].forEach(([k, name, y, c]) => { text(name, 24, y - 16, 19, c, 'left', 800); if (got) L.dots(d[k], X, y, { r: 9, colour: c, t: s.since0, gap: 0.25, drop: 40, off: i => o.g === k && o.i === i && dec }); if (s.ok.mean && G.on('mean')) L.pin(`mean ${fix(M.mean(u[k]), dp)}`, X(M.mean(u[k])), y - 46, y, WHITE); if (s.ok.range && G.on('range')) line([[X(Math.min(...u[k])), y - 30], [X(Math.max(...u[k])), y - 30]], c, 3); });
          if (!got) text('Press “Run the trials” to collect your data', 560, y1 - 30, 20, PALE);
        } };
    };
  }
  let nDiy = 6, lastT = -1;
  const fresh = () => { let k; do k = Math.floor(rnd() * M.TESTS.length); while (k === lastT); lastT = k; return M.TESTS[k]; };
  let diyT = null; const pickT = () => { const t = diyT || fresh(); diyT = null; return t; };
  const timed = f => { const d = f.draw; let t = 0; f.draw = dt => { const s = f.state; t = s.ok.run ? t + dt : 0; s.since0 = t; d(dt); }; return f; };
  const guided = timed(Flow({ word: 'Investigation', title: 'Two investigations done', list: [invest(() => M.TESTS[0], () => 5, 'clear'), invest(() => M.TESTS[2], () => 5, 'unclear')], done: ['you analysed two experiments', 'You dealt with the odd result, compared the means, checked the spread, and only then made a conclusion.'] }));
  const alone = timed(Flow({ word: 'Investigation', title: 'Your own investigation', diy: true, list: [invest(pickT, () => nDiy, null, true)], done: ['you did a full analysis on your own', 'Try another set of data. Then use the same five steps on your own experiment.'] }));
  const aloneSide = alone.side; alone.side = x => aloneSide(x) + '<p class="small muted">Ready for more? The <a href="../stats-lab/">Statistics Lab</a> goes beyond Year 10. It shows how scientists work out if a gap could be luck.</p>';

  const modes = {
    start: tab(intro, ['Open the lolly barrel', 'data-mode="sample"']),
    sample: L.parts('sample', [['barrel', 'Lolly barrel', bar], ['size', 'How many?', size], ['pack', 'Win the pack', pack], ['who', 'Who did you ask?', who], ['fair', 'Fair samples', fair]]),
    average: L.parts('average', [['move', 'Move the dots', drag], ['which', 'Which one?', which], ['calc', 'Calculate', calc]]),
    odd: oddFlow,
    investigate: L.parts('investigate', [['guided', 'With help', guided], ['own', 'On your own', alone]]),
  };
  // Dragging dots with a mouse, pen or finger.
  const cv = document.getElementById('stage'), at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 1000 / r.width, (e.clientY - r.top) * 640 / r.height]; };
  const dragOn = () => G.started && G.mode === 'average' && modes.average.part() === 'move'; let holding = false;
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', e => { if (dragOn() && modes.average.drag('down', ...at(e))) { holding = true; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', e => { if (holding) modes.average.drag('move', ...at(e)); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, e => { if (holding) { holding = false; modes.average.drag('up', ...at(e)); G.render(); } }));
  G.start({ modes });
})();
