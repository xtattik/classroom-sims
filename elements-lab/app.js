// Elements, Compounds and Mixtures Lab. The page: walkthrough, iron and sulfur, build the particles, sort the pictures, pull it apart, predict and explain, any amount, mystery samples.
(function () {
  'use strict';
  const M = window.ElementsModel, D = window.ElementsDraw, S = window.Stage, { chips, fb, btn, row } = window.Poe, { ease, title, chip } = D;
  const url = new URLSearchParams(location.search), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pickPart = (mode, name, max) => (url.get('mode') === mode ? clamp(Math.round(+url.get(name)) || 1, 1, max) - 1 : 0);
  const CALM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), pace = CALM ? 0.4 : 1, ANS = [['element', 'Element'], ['compound', 'Compound'], ['mixture', 'Mixture']], an = a => (a === 'element' ? 'an element' : `a ${a}`);
  const Q = {}, answered = id => !!(Q[id] && Q[id].ok), forget = (...ids) => ids.forEach(i => delete Q[i]);
  // A question in the panel. It remembers the answer. options: [label, why it is wrong]
  const quiz = (id, ask, options, right, because) => { const v = Q[id] && Q[id].v; return `<h3>${ask}</h3>${chips('quiz', v === undefined ? null : `${id}:${v}:${right}`, options.map((o, i) => [`${id}:${i}:${right}`, o[0]]), { stack: true })}${v === undefined ? '' : v === right ? fb('good', because) : fb('bad', options[v][1] + ' Try again.')}`; };
  const onQuiz = d => { if (d.quiz) { const [id, v, r] = d.quiz.split(':'); Q[id] = { v: +v, ok: v === r }; } };
  const TWO = '<div class="two"><b>The two questions</b><ol><li>Is there more than one substance? <b>Yes: mixture.</b></li><li>If there is only one, does it have more than one kind of atom? <b>Yes: compound. No: element.</b></li></ol></div>';
  const sub = f => S.sub(f);

  // ---- Start here ----------------------------------------------------------------------------------------------
  const RED = '#e5483f', BLUE = '#3b7fe0', tubs = () => {
    D.begin(); D.bench(470); [170, 500, 830].forEach((x, n) => { D.glass(x - 125, 210, 250, 260); for (let i = 0; i < 12; i++) { const X = x - 108 + (i % 3) * 76, Y = 432 - Math.floor(i / 3) * 52; if (n === 0) D.brick(X, Y, RED); if (n === 1) D.brick(X, Y, D.rnd(i + 3) < 0.5 ? RED : BLUE); if (n === 2 && i < 6) { const y2 = 432 - Math.floor(i / 3) * 84; D.brick(X, y2 - 28, BLUE); D.brick(X, y2, RED); } } });
  };
  const still = (key, x, y, k, a) => D.particle(M.SUB[key].p, x, y, a || 0, k);
  const intro = [
    { t: 'Everything is made of atoms', p: '<p><b>Atoms</b> are far too small to see. There are only about 118 kinds, and everything you can touch is made from them.</p><p>In this lab, each ball is <b>one atom</b>. The letters are its symbol: <b>O</b> is oxygen, <b>H</b> is hydrogen. The colours are only a code to help you.</p><p>A <b>white bar</b> means that two atoms are <b>joined</b>. Joined atoms move around together.</p>',
      fig: (g, t) => { D.begin(); D.atom('O', 250, 300 + Math.sin(t * 2) * 6, 3.2); chip('one oxygen atom', 250, 410, { size: 20 }); still('H2O', 680, 300 + Math.sin(t * 2 + 1) * 6, 3.2); chip('three atoms, joined', 680, 410, { size: 20 }); title('Atoms and joins'); },
      ask: ['How many atoms are joined in the group on the right?', ['1', '2', '3'], 2, 'One oxygen atom is joined to two hydrogen atoms. This is water.'] },
    { t: 'Three tubs of bricks', p: '<p><b>Think of it like this:</b> atoms are like toy building bricks.</p><ul><li><b>Tub 1</b> has only one kind of brick.</li><li><b>Tub 2</b> has two kinds, all loose.</li><li><b>Tub 3</b> has two kinds, but every red brick is <b>clicked on</b> to a blue one.</li></ul>',
      fig: () => { tubs(); [['Tub 1', 170], ['Tub 2', 500], ['Tub 3', 830]].forEach(([l, x]) => S.text(l, x, 510, 26, '#fff', 'center', 800)); title('Three tubs of bricks'); },
      ask: ['From which tub can you easily pick out only the red bricks?', ['Tub 2', 'Tub 3', 'Both'], 0, 'The bricks in Tub 2 are loose. In Tub 3, you would have to pull every pair apart first.'] },
    { t: 'What scientists call them', p: '<ul><li><b>Element:</b> one kind of atom. (Tub 1)</li><li><b>Mixture:</b> two or more substances that <b>aren’t joined</b> to each other. (Tub 2)</li><li><b>Compound:</b> one substance, with two or more kinds of atom <b>joined</b>. (Tub 3)</li></ul><p>A substance is <b>pure</b> if there is only one of it. So elements and compounds are pure, and mixtures aren’t.</p>',
      fig: () => { tubs(); [['Element', 170], ['Mixture', 500], ['Compound', 830]].forEach(([l, x]) => S.text(l, x, 510, 28, '#ffd166', 'center', 800)); title('Element, mixture, compound'); } },
    { t: 'Two questions to ask', p: `<p>You can sort any picture with two questions. Ask them in this order.</p>${TWO}<p><b>Worked example.</b> Look at every group in the picture. They are all the same: one carbon with two oxygens. So there is only <b>one substance</b>. Does it have more than one kind of atom? Yes, carbon and oxygen. It is a <b>compound</b>.</p>`,
      fig: (g, t) => { D.begin(); D.frame(180, 100, 640, 420); D.slots(8, 180, 100, 640, 420, 4, 4).forEach((s, i) => still('CO2', s.x + Math.sin(t + i) * 5, s.y, 1.6, s.a)); D.key(['C', 'O'], 580); title('Worked example'); } },
    { t: 'Your turn', p: '<p>Ask the two questions about this picture.</p>', fig: (g, t) => { D.begin(); D.frame(180, 100, 640, 420); D.slots(10, 180, 100, 640, 420, 9, 5).forEach((s, i) => still(i % 2 ? 'H2O' : 'O2', s.x + Math.sin(t + i) * 5, s.y, 1.7, s.a)); D.key(['H', 'O'], 580); title('Your turn'); },
      ask: ['What is it?', ['Element', 'Compound', 'Mixture'], 2, 'There are two different groups in there, so there is more than one substance. One of them is a compound, but the whole picture is a mixture.'] },
    { t: 'What you will do', p: '<ol><li><b>Test</b> iron and sulfur</li><li><b>Build</b> a picture of their atoms that passes the same tests</li><li><b>Sort</b> trickier and trickier pictures, and draw your own</li><li><b>Pull</b> three substances apart</li><li><b>Predict</b> four everyday puzzles</li><li>Find out if the <b>amounts</b> matter</li><li>Name six <b>mystery</b> samples</li></ol><p>Activities 1 to 3 are enough for one lesson. It is fine to get a prediction wrong. That is how you find out something new.</p>',
      fig: () => { tubs(); title('Ready?'); } },
  ];

  // ---- 1. Iron and sulfur ------------------------------------------------------------------------------------------
  const NAME = { iron: 'Iron', sulfur: 'Sulfur', stirred: 'Stirred together', heated: 'Heated together' }, TN = { look: 'Look closely', magnet: 'Magnet', water: 'Drop in water' };
  const SAW = { look: { grey: 'grey all over', yellow: 'yellow all over', specks: 'grey and yellow specks', black: 'black all over' }, magnet: { all: 'it all jumps up', none: 'nothing moves', some: 'only the iron jumps up' }, water: { sinks: 'sinks, doesn’t dissolve' } };
  const fresh = () => ({ iron: {}, sulfur: {}, stirred: {}, heated: {} }), A = { s: 'iron', t: 'look', time: null, rec: fresh(), made: { iron: 1, sulfur: 1 }, making: null, guess: {} };
  const full = s => M.TESTS.every(t => A.rec[s][t]), DUR = 2.6;
  function bench(kind, test, t, x) {
    const go = t === null ? 0 : t; D.bench(500);
    if (test === 'water') { const k = ease(go / 1.8); D.liquid(x - 125, 300, 250, 196); D.pile(kind, x, 190 + 302 * k, { w: 92, h: kind === 'heated' ? 60 : 50 }); D.glass(x - 125, 230, 250, 266); if (go > 2.2 && S.on('labels')) chip('It sinks. The water stays clear.', x, 560, { size: 19 }); return; }
    D.dish(x, 486, 170); const down = test === 'magnet' ? ease(go / 0.8) : 0, my = 90 + 220 * down, lift = test === 'magnet' ? clamp((go - 0.8) / 1.5, 0, 1) : 0;
    D.pile(kind, x, 486, { lift, mx: x, my: my + 6 }); if (test === 'magnet' && go) { D.magnet(x, my); if (S.on('labels')) chip('magnet in a plastic bag', x + 200, my - 60, { size: 16 }); }
    if (test === 'look' && go) D.lens(x + 280, 250, 30 + 105 * ease(go / 1), kind, [x + 30, 450]);
  }
  const iron = {
    draw(dt) {
      D.begin();
      if (A.making) { const m = A.making; m.t += dt * pace; D.bench(500); const k = clamp(m.t / m.d, 0, 1);
        if (m.s === 'stirred') { D.dish(500, 486, 200); const g = ease(k * 1.3); if (g < 0.95) { D.pile('iron', 500 - 190 * (1 - g), 486, { w: 120, h: 62 }); D.pile('sulfur', 500 + 190 * (1 - g), 486, { w: 120, h: 62 }); } else D.pile('stirred', 500, 486); const a = m.t * 5; S.line([[500 + Math.cos(a) * 70, 440 + Math.sin(a) * 14], [560 + Math.cos(a) * 30, 230]], '#dfe8ef', 9); title('Stirring 7 g of iron with 4 g of sulfur'); }
        else { S.box(486, 512, 28, 90, 4, '#8995a3'); S.box(450, 600, 100, 18, 6, '#6d7a86'); const c = S.ctx, f = 46 + Math.sin(S.clock * 14) * 4; c.beginPath(); c.moveTo(482, 512); c.quadraticCurveTo(486, 512 - f * 0.6, 500, 512 - f); c.quadraticCurveTo(514, 512 - f * 0.6, 518, 512); c.closePath(); c.fillStyle = 'rgba(90,170,255,.85)'; c.fill(); const y = 440; if (k < 0.55) D.pile('stirred', 500, y); else D.lump(500, y, 150, 74); const gl = Math.sin(Math.PI * clamp((k - 0.2) / 0.75, 0, 1)); if (gl > 0) D.glow(500, y - 34, 210, `rgba(255,110,30,${(gl * 0.75).toFixed(2)})`); D.dish(500, y, 190); title('Heating them until they glow'); if (S.on('labels')) chip('In a real lab, only do this with your teacher', 500, 90, { size: 17 }); }
        if (k >= 1) { A.made[m.s] = 1; A.s = m.s; A.t = 'look'; A.time = null; A.making = null; S.render(); } return; }
      if (A.time !== null) { const was = A.time; A.time += dt * pace; if (was < DUR && A.time >= DUR) { A.rec[A.s][A.t] = M.FACT[A.s][A.t]; S.render(); } }
      bench(A.s, A.t, A.time, A.t === 'look' ? 380 : 500); title(`${NAME[A.s]}: ${TN[A.t].toLowerCase()}`);
    },
    side() {
      const busy = A.making || (A.time !== null && A.time < DUR), got = A.rec[A.s][A.t], ask = A.t === 'magnet' && (A.s === 'stirred' || A.s === 'heated') && !got, g = A.guess[A.s], shown = M.SAMPLES.filter(s => A.made[s]);
      let h = '<h2>Iron and sulfur</h2><p>Iron and sulfur are both <b>elements</b>. Put them through three tests. Then stir them together and test again. Then heat them together, and test once more.</p>';
      h += `${chips('s', A.s, shown.map(s => [s, `${full(s) ? '✓ ' : ''}${NAME[s]}`]), { off: busy })}${chips('t', A.t, M.TESTS.map(t => [t, `${A.rec[A.s][t] ? '✓ ' : ''}${TN[t]}`]), { off: busy })}`;
      if (ask) h += `<h3>Predict: what will the magnet do?</h3>${chips('g', g, [['all', 'Pick up everything'], ['some', 'Pick up only the iron'], ['none', 'Pick up nothing']], { stack: true, off: busy })}`;
      h += row(btn('data-run="1"', busy ? 'Watch…' : got ? 'Watch it again' : 'Do the test', !!got, busy || (ask && !g)));
      if (got && !busy) { const guess = A.t === 'magnet' && g ? (g === got ? 'You predicted it. ' : 'Not what you predicted, and that is useful. ') : ''; h += fb(guess && g === got ? 'good' : 'info', `${guess}Written in your table: <b>${SAW[A.t][got]}</b>.`); if (!full(A.s)) h += row(btn('data-next="1"', 'Next test')); }
      if (!busy && full('iron') && full('sulfur') && !A.made.stirred) h += row(btn('data-make="stirred"', 'Stir them together'));
      if (!busy && A.made.stirred && full('stirred') && !A.made.heated) h += row(btn('data-make="heated"', 'Now heat them together'));
      h += `<h3>Your results</h3><table class="t"><tr><th></th>${M.TESTS.map(t => `<th>${TN[t]}</th>`).join('')}</tr>${M.SAMPLES.map(s => `<tr><td>${A.made[s] ? NAME[s] : '?'}</td>${M.TESTS.map(t => `<td>${A.rec[s][t] ? SAW[t][A.rec[s][t]] : '?'}</td>`).join('')}</tr>`).join('')}</table>`;
      if (full('heated')) {
        h += quiz('useful', 'Which test could <b>not</b> tell any of the samples apart?', [['Look closely', 'All four samples looked different from each other.'], ['Magnet', 'The magnet gave three different results.'], ['Drop in water', '']], 2, 'All four did the same thing in water. One test is often not enough, so scientists use several.');
        if (answered('useful')) h += quiz('new', 'After stirring, was there a new substance?', [['Yes, the grey and yellow powder', 'Look at your table. You could still see grey specks and yellow specks, and the magnet still picked up the iron.'], ['No, it was still iron and sulfur', '']], 1, 'Each part still looked and acted like itself. That is a <b>mixture</b>.');
        if (answered('new')) h += quiz('heat', 'And after heating?', [['Still iron and sulfur, but black', 'If the iron was still iron, what would the magnet do?'], ['The iron was gone', 'Nothing left the dish. The iron must be in there somewhere.'], ['Something new, with new properties', '']], 2, 'It is a <b>compound</b> called <b>iron sulfide</b>. It doesn’t look like iron or sulfur, and it doesn’t act like them.');
        if (answered('heat')) h += S.finished('you made a mixture, then a compound', 'But why can’t the magnet get the iron back? The iron must still be in there. Next, you will work out what the atoms are doing.') + row(btn('data-mode="build"', 'Next: build the particles'));
      }
      return h;
    },
    click(d) {
      onQuiz(d); if (A.making) return; const go = (s, t) => { A.s = s; A.t = t; A.time = A.rec[s][t] ? 9 : null; };
      if (d.s) go(d.s, M.TESTS.find(t => !A.rec[d.s][t]) || 'look'); if (d.t) go(A.s, d.t); if (d.g) A.guess[A.s] = d.g; if (d.run) A.time = 0; if (d.next) go(A.s, M.TESTS.find(t => !A.rec[A.s][t]) || 'look');
      if (d.make) A.making = { s: d.make, t: 0, d: d.make === 'stirred' ? 3 : 5 };
      if (d.again) { Object.assign(A, { s: 'iron', t: 'look', time: null, rec: fresh(), made: { iron: 1, sulfur: 1 }, guess: {} }); forget('useful', 'new', 'heat'); }
    },
  };

  // ---- 2. Build the particles ----------------------------------------------------------------------------------------
  const PART = [['atoms', 'Which atoms are in it?', [['iron', 'Only iron'], ['sulfur', 'Only sulfur'], ['both', 'Iron and sulfur']]], ['order', 'How are they spread out?', [['patches', 'In patches of each'], ['even', 'Evenly, one by one']]], ['join', 'Is the iron joined to the sulfur?', [['no', 'Not joined'], ['yes', 'Joined']]]];
  const B = { i: 0, c: {}, run: null, res: null, tries: 0, end: false, tests: 0 }, ready = () => B.c.atoms && (B.c.atoms !== 'both' || (B.c.order && B.c.join)), LOOK = { same: 'the same all over', specks: 'specks of two colours' }, MAG = { all: 'everything lifts', none: 'nothing moves', some: 'only the iron lifts', drag: 'the iron drags sulfur with it' };
  const GOOD = [{ atoms: 'iron' }, { atoms: 'sulfur' }, { atoms: 'both', order: 'patches', join: 'no' }, { atoms: 'both', order: 'even', join: 'yes' }];
  const build = {
    draw(dt) {
      D.begin();
      if (B.end) { GOOD.forEach((m, i) => { const x = 70 + (i % 2) * 480, y = 96 + Math.floor(i / 2) * 262; D.frame(x, y, 390, 216); S.ctx.save(); S.ctx.beginPath(); S.ctx.roundRect(x, y, 390, 216, 14); S.ctx.clip(); D.drawLattice(m, x + 60, y + 20, 30, 0, S.clock); S.ctx.restore(); chip(['iron: element', 'sulfur: element', 'stirred: mixture', 'heated: compound'][i], x + 195, y + 226, { size: 18 }); }); title('Four pictures that work'); return; }
      const s = M.SAMPLES[B.i]; let t = 0, phase = null; if (B.run !== null) { B.run += dt * pace; t = B.run; phase = t < 2.6 ? 'look' : 'magnet'; if (t >= 5.8) { B.run = null; phase = null; B.res = M.judge(s, B.c); B.tries++; S.render(); } }
      const mt = phase === 'magnet' ? t - 2.6 : 0; D.bench(500); D.dish(230, 486, 150); const down = ease(mt / 0.8), lift = clamp((mt - 0.8) / 1.3, 0, 1);
      D.pile(s, 230, 486, { w: 120, h: 64, lift, mx: 230, my: 296 }); if (phase === 'look') D.lens(230, 250, 30 + 80 * ease(t), s, [240, 450]); if (mt) D.magnet(230, 70 + 220 * down);
      const X = 500, Y = 210, W = 440, H = 340; D.frame(X, 80, W, 470); S.ctx.save(); S.ctx.beginPath(); S.ctx.roundRect(X, 80, W, 470, 14); S.ctx.clip();
      if (ready()) { D.drawLattice(B.c, X + 40, Y + 54, 40, lift, S.clock); if (mt) D.magnet(X + W / 2, 40 + 100 * down); if (phase === 'look') { S.box(X, 80, W, 470, 0, `rgba(8,16,28,${0.75 * ease(t)})`); D.lens(X + W / 2, 300, 30 + 100 * ease(t), B.c.atoms !== 'both' ? B.c.atoms : B.c.order === 'patches' ? 'stirred' : 'even'); } } else S.text('?', X + W / 2, 320, 120, 'rgba(255,255,255,.3)', 'center', 800);
      S.ctx.restore(); S.text('Real sample', 230, 590, 24, '#fff', 'center', 800); S.text(phase === 'look' ? 'A whole pile of your atoms' : 'Your picture of its atoms', X + W / 2, 590, 24, '#fff', 'center', 800); title(phase ? `Test: ${TN[phase].toLowerCase()}` : `Build a picture of the sample: ${NAME[s].toLowerCase()}`);
    },
    side() {
      const s = M.SAMPLES[B.i], busy = B.run !== null, r = B.res;
      if (B.end) return '<h2>What did you find?</h2><p>You put the same atoms in the last two pictures. Only the joins and the spacing changed.</p>'
        + quiz('why', 'Why can’t the magnet get the iron out of iron sulfide?', [['The iron atoms were destroyed', 'Count them in the picture. They are all still there.'], ['Every iron atom is joined to sulfur atoms', ''], ['The magnet is too weak', 'It is the same magnet that lifted the iron before.']], 1, 'There are no bits of iron left to pick up. The iron atoms are spread out and <b>joined to sulfur</b>, so they act like a new substance.')
        + (answered('why') ? quiz('atom', 'Iron metal is shiny and grey. Is one iron atom shiny and grey?', [['Yes, just much smaller', 'Shine and colour come from how light bounces off a huge number of atoms together.'], ['No', '']], 1, 'Shine, colour and hardness belong to a <b>lot of atoms together</b>. That is why the same iron atoms can be part of a shiny grey metal or a dull black solid.') : '')
        + (answered('atom') ? TWO + S.finished('your pictures passed the tests', 'Now you know what “joined” does. Use the two questions to sort some pictures.') + row(btn('data-mode="sort"', 'Next: sort the pictures')) : '');
      let h = `<p class="small muted">Picture ${B.i + 1} of 4</p><h2>${NAME[s]}</h2><p>Choose what you think its atoms look like. Then test your picture next to the real sample.</p>${PART.filter(p => p[0] === 'atoms' || B.c.atoms === 'both').map(([k, ask, list]) => `<div class="choice"><b>${ask}</b>${chips(k, B.c[k], list, { off: busy })}</div>`).join('')}`;
      if (!r || !r.ok) h += row(btn('data-run="1"', busy ? 'Watch both sides…' : 'Test my picture', false, busy || !ready()));
      if (r) {
        const rows = [['look', LOOK], ['magnet', MAG]]; h += `<table class="t"><tr><th>Test</th><th>Real sample</th><th>Your picture</th></tr>${rows.map(([t, w]) => `<tr><td>${TN[t]}</td><td>${w[r.want[t]]}</td><td class="${r.got[t] === r.want[t] ? 'yes' : 'no'}">${r.got[t] === r.want[t] ? '✓' : '✗'} ${w[r.got[t]]}</td></tr>`).join('')}</table>`;
        if (r.ok) h += fb('good', `<b>Your picture acts like the real sample.</b> ${['Every atom is iron. It is an <b>element</b>.', 'Every atom is sulfur. It is an <b>element</b> too.', 'There are bits of iron and bits of sulfur, side by side. Real grains have billions of atoms, so these patches are far too small. The iron isn’t joined to the sulfur, so it is a <b>mixture</b>.', 'The iron and sulfur atoms are joined in one repeating pattern. There is only one substance, with two kinds of atom, so it is a <b>compound</b>.'][B.i]}`) + row(btn('data-next="1"', B.i < 3 ? 'Next picture' : 'Compare your four pictures'));
        else if (r.pass) h += fb('bad', `It passes both tests, but think about what went into the dish. ${B.i === 1 ? 'Nobody put any iron in it.' : 'You put in <b>both</b> iron and sulfur, and atoms don’t disappear. Where is the iron?'}`);
        else h += fb('bad', `Your picture did something that the real sample doesn’t do. ${B.tries > 1 ? `<b>Hint:</b> ${!r.atoms ? 'Which elements went into the dish?' : r.got.look !== r.want.look ? (r.want.look === 'specks' ? 'You could see separate specks of each element. How would the atoms be spread out?' : 'It looked the same all over. Could it have patches?') : r.want.magnet === 'some' ? 'The magnet lifted the iron and left the sulfur behind. Could they be joined?' : 'The magnet couldn’t pull any iron out. What could be holding it?'}` : 'Look at the row with a ✗. What could you change?'}`);
      }
      return h;
    },
    click(d) {
      onQuiz(d); if (B.run !== null) return; PART.forEach(([k]) => { if (d[k]) { B.c[k] = d[k]; B.res = null; if (k === 'atoms' && d[k] !== 'both') { delete B.c.order; delete B.c.join; } } });
      if (d.run && ready()) { B.run = 0; B.res = null; } if (d.next) { if (B.i < 3) B.i++; else B.end = true; Object.assign(B, { c: {}, res: null, tries: 0 }); }
      if (d.again) { Object.assign(B, { i: 0, c: {}, res: null, tries: 0, end: false }); forget('why', 'atom'); }
    },
  };

  // ---- 3. Sort the pictures --------------------------------------------------------------------------------------------
  const FX = 100, FY = 66, FW = 800, FH = 470, T = { lev: pickPart('sort', 'level', 5), done: {} };
  const load = () => { const p = T.list[T.i]; T.box = D.moving(p, FW, FH, 1.5); Object.assign(T, { pick: null, wrong: false, right: false, proof: [], proved: false, msg: '' }); };
  const setLevel = l => { T.lev = l; T.i = 0; T.first = 0; T.total = 0; T.end = false; if (l < 4) { T.list = M.set(l); load(); } else P.reset(0); };
  const els = b => b.ps.flatMap(q => q.p.atoms.map(a => a[0]));
  const NAMES = [...M.LEVELS.map((l, i) => `${i + 1}. ${l.name}`), '5. Draw your own'];
  // --- level 5: drawing
  const PAL = ['H', 'O', 'N', 'C'], P = { reset(i) { Object.assign(P, { i, atoms: [], joins: [], sel: null, tool: 'O', msg: null, ok: false }); } }; P.reset(0);
  const spot = (x, y) => P.atoms.findIndex(a => Math.hypot(a[1] - x, a[2] - y) < M.EL[a[0]].r * 1.5 + 4);
  const paint = {
    draw() { D.frame(FX, FY, FW, FH); P.joins.forEach(([i, j]) => { const a = P.atoms[i], b = P.atoms[j]; S.line([[a[1], a[2]], [b[1], b[2]]], 'rgba(255,255,255,.35)', 10); }); P.atoms.forEach(a => D.atom(a[0], a[1], a[2], 1.5)); P.joins.forEach(([i, j]) => { const a = P.atoms[i], b = P.atoms[j]; D.join(a[1], a[2], b[1], b[2], 1.5); });
      if (P.sel !== null) { const a = P.atoms[P.sel]; S.ctx.beginPath(); S.ctx.arc(a[1], a[2], M.EL[a[0]].r * 1.5 + 6, 0, 7); S.ctx.strokeStyle = '#ffd166'; S.ctx.lineWidth = 4; S.ctx.stroke(); } if (!P.atoms.length) S.text('Tap here to add atoms', 500, 300, 28, 'rgba(255,255,255,.45)'); D.key(PAL, 580); title('Draw your own'); },
    side() {
      const t = M.TASKS[P.i]; let h = `<p class="small muted">Drawing ${P.i + 1} of ${M.TASKS.length}</p><h2>Draw ${t.ask}</h2><p>Choose an atom, then tap the box to add it. To join two atoms, choose <b>Join</b>, then tap one and then the other. Draw at least two particles.</p>${chips('tool', P.tool, [...PAL.map(e => [e, `Add ${M.EL[e].name}`]), ['join', 'Join'], ['rub', 'Rub out']], { off: P.ok })}`;
      if (!P.ok) h += row(btn('data-check="1"', 'Check my drawing', false, P.atoms.length < 2), btn('data-wipe="1"', 'Start this drawing again', true, !P.atoms.length));
      if (P.msg) h += fb(P.ok ? 'good' : 'bad', P.msg); if (P.ok) h += row(btn('data-nextdraw="1"', P.i < M.TASKS.length - 1 ? 'Next drawing' : 'Finish')); return h;
    },
    press(x, y) {
      if (P.ok) return; if (x < FX + 24 || x > FX + FW - 24 || y < FY + 24 || y > FY + FH - 24) return; const i = spot(x, y); P.msg = null;
      if (P.tool === 'rub') { if (i >= 0) { P.atoms.splice(i, 1); P.joins = P.joins.filter(j => !j.includes(i)).map(j => j.map(k => (k > i ? k - 1 : k))); } return; }
      if (P.tool === 'join') { if (i < 0) { P.sel = null; return; } if (P.sel === null) { P.sel = i; return; } if (P.sel !== i) { const k = P.joins.findIndex(j => j.includes(i) && j.includes(P.sel)), a = P.atoms[i], b = P.atoms[P.sel]; if (k >= 0) P.joins.splice(k, 1); else if (Math.hypot(a[1] - b[1], a[2] - b[2]) > 130) P.msg = 'Those two are too far apart to join. Add your atoms closer together.'; else P.joins.push([P.sel, i]); } P.sel = null; return; }
      if (i >= 0) { P.msg = 'There is already an atom there.'; return; } if (P.atoms.length < 40) P.atoms.push([P.tool, x, y]);
    },
    click(d) {
      if (d.tool) { P.tool = d.tool; P.sel = null; } if (d.wipe) P.reset(P.i);
      if (d.check) { const r = M.mark(M.TASKS[P.i].key, P.atoms, P.joins); P.ok = r.ok; P.sel = null; P.msg = r.ok ? `Yes. Your drawing is ${an(r.answer)}.${r.real ? '' : ' It follows the rules, but a particle with exactly those joins may not exist in real life.'}` : r.why; }
      if (d.nextdraw) { if (P.i < M.TASKS.length - 1) P.reset(P.i + 1); else { T.end = true; T.done[4] = true; } }
    },
  };
  const PROOF = { element: 'Prove it. What tells you that?', compound: 'Prove it. Tap <b>two different kinds of atom that are joined</b> to each other.', mixture: 'Prove it. Tap <b>two different substances</b> in the picture.' };
  const sort = {
    draw(dt) {
      D.begin(); if (T.lev === 4 && !T.end) return paint.draw(); if (T.end) { D.frame(FX, FY, FW, FH); [['element', 'O2'], ['compound', 'H2O'], ['mixture', null]].forEach(([a, k], n) => { const x = 230 + n * 270; for (let i = 0; i < 6; i++) still(k || (i % 2 ? 'CO2' : 'O2'), x + (i % 2 - 0.5) * 100, 180 + Math.floor(i / 2) * 90, 1.05, D.rnd(i + n * 9) * 2); S.text(a, x, 470, 26, '#ffd166', 'center', 800); }); title('Element, compound, mixture'); return; }
      D.picture(T.box, FX, FY, dt * pace, T.proof); D.key(els(T.box), 566); const p = T.list[T.i]; if (T.proved) chip(M.nameOf(p) + (S.on('formulas') ? `: ${sub(M.formulaOf(p))}` : ''), 500, 612, { size: 21, col: '#2b8a3e' }); title(T.right && !T.proved && p.answer !== 'element' ? 'Now prove it' : 'Element, compound or mixture?');
    },
    side() {
      let h = `<div class="parts">${chips('lev', T.lev, NAMES.map((t, i) => [i, (T.done[i] ? '✓ ' : '') + t]))}</div>`;
      if (T.end) return h + `<h2>${NAMES[T.lev].slice(3)}</h2>${S.finished(T.lev < 4 ? `you sorted ${T.total} pictures` : 'you drew all five', T.lev < 4 ? `You chose the right answer first time in ${T.first} of ${T.total}.${T.first < T.total - 1 ? ' Try this level again. You will get new pictures.' : ''}` : 'If you can draw it, you understand it. Swap drawings with a partner and sort theirs.')}${row(T.lev < 4 ? btn(`data-lev="${T.lev + 1}"`, `Next: ${NAMES[T.lev + 1].slice(3).toLowerCase()}`) : btn('data-mode="apart"', 'Next: pull it apart'))}`;
      if (T.lev === 4) return h + paint.side();
      const p = T.list[T.i], ok = T.right; h += `<p class="small muted">Picture ${T.i + 1} of ${T.list.length}</p><h2>${M.LEVELS[T.lev].name}</h2><p>${M.LEVELS[T.lev].tip}</p>${TWO}<h3>What is it?</h3>${chips('a', T.pick, ANS, { off: ok })}`;
      if (T.pick && !ok) h += fb('bad', { mixture: p.solid ? 'Look closely at every atom in the solid. Is there more than one kind, with no joins?' : 'Go back to question 1. Compare the groups. Are they all the same?', compound: T.pick === 'mixture' ? `There are two kinds of atom, but look at the joins.${p.state === 'both' ? ' Some of it is solid and some is liquid, but is it a different substance?' : p.solid ? ' They are all part of one pattern.' : ' Is any group different from the others?'}` : 'You are right that there is only one substance. Now go to question 2. How many kinds of atom does it have?', element: T.pick === 'compound' ? `Go to question 2. How many <b>kinds</b> of atom can you see?${p.solid ? '' : ' Atoms can join to their own kind.'}` : 'Go back to question 1. Is any particle different from the others?' }[p.answer]);
      if (ok) {
        h += fb('good', `Yes, it is <b>${an(p.answer)}</b>.`) + `<h3>${PROOF[p.answer]}</h3>`;
        if (p.answer === 'element') h += chips('e', T.why, [['same', 'All the particles are the same'], ['kind', 'There is only one kind of atom'], ['loose', 'None of the atoms are joined']], { stack: true, off: T.proved });
        if (T.msg) h += fb(T.proved ? 'good' : 'bad', T.msg);
        if (T.proved) h += row(btn('data-nextpic="1"', T.i < T.list.length - 1 ? 'Next picture' : 'Finish this level'));
      }
      return h;
    },
    press(x, y) {
      if (T.lev === 4 && !T.end) return paint.press(x, y); if (T.end || !T.right || T.proved) return; const p = T.list[T.i]; if (p.answer === 'element') return;
      const hit = D.hit(T.box, x - FX, y - FY); if (!hit) return; if (T.proof.length > 1) T.proof = []; T.msg = ''; if (T.proof.some(m => m.q === hit.q && m.i === hit.i)) return; T.proof.push(hit); if (T.proof.length < 2) return;
      const [a, b] = T.proof, ea = a.q.p.atoms[a.i][0], eb = b.q.p.atoms[b.i][0];
      if (p.answer === 'mixture') { if (M.signature(a.q.p) !== M.signature(b.q.p)) { T.proved = true; T.msg = 'Those are two different substances, and they aren’t joined to each other.'; } else T.msg = a.q === b.q ? 'Those atoms are in the same group. Tap one group, then a different one.' : 'Those two are the same substance. Find a different one.'; }
      else if (a.q !== b.q) T.msg = 'Those two aren’t in the same group, so they aren’t joined. Tap two atoms with a white bar between them.'; else if (ea === eb) T.msg = 'Those are the same kind of atom. Find two different kinds that are joined.';
      else if (!a.q.p.joins.some(j => j.includes(a.i) && j.includes(b.i))) T.msg = 'They are in the same pattern, but not joined directly. Tap two atoms with a white bar between them.'; else { T.proved = true; T.msg = `${M.EL[ea].name[0].toUpperCase() + M.EL[ea].name.slice(1)} is joined to ${M.EL[eb].name}, and the same pattern repeats all through the picture.`; }
    },
    click(d) {
      if (d.lev !== undefined) return setLevel(+d.lev); if (d.again) return setLevel(T.lev); if (T.lev === 4 && !T.end) return paint.click(d); if (T.end) return;
      const p = T.list[T.i]; if (d.a && !T.right) { T.pick = d.a; T.right = d.a === p.answer; T.why = null; T.msg = ''; if (T.right) { T.total++; if (!T.wrong) T.first++; else if (T.list.length < 9) T.list.push(M.another(T.lev, p.answer)); } else T.wrong = true; }
      if (d.e) { T.why = d.e; T.proved = d.e === 'kind'; T.msg = { same: 'That tells you there is only one substance. A compound is like that too. What makes this an element?', loose: M.particles(p)[0].joins.length ? 'Look again. Some of them are joined.' : 'That is true here, but some elements have joined atoms, like oxygen. What is always true of an element?', kind: 'One kind of atom means it is an element, whether or not the atoms are joined.' }[d.e]; }
      if (d.nextpic) { if (T.i < T.list.length - 1) { T.i++; load(); } else { T.end = true; T.done[T.lev] = true; } }
    },
  };
  setLevel(T.lev);

  // ---- 4. Pull it apart ------------------------------------------------------------------------------------------------
  const ZX = 430, ZY = 86, ZW = 530, ZH = 430, WAY = { filter: 'Filter it', heat: 'Heat it', elec: 'Use electricity' }, WHAT = { salt: 'Salt water', water: 'Water', copper: 'Copper' };
  const RES = {
    salt: { filter: ['no', 'It all went straight through. The holes in filter paper are huge next to these particles.'], heat: ['phys', 'The water left as a gas, and the salt stayed behind. No joins <b>inside the water</b> were broken. The sodium and chlorine came back together in their pattern.'], elec: ['stop', 'The lab stops you. Electricity would change the salt too, and make poisonous chlorine gas. You already have a safe way to separate salt water.'] },
    water: { filter: ['no', 'It all went straight through.'], heat: ['no', 'It turned into a gas, but look at the groups. Every one still has one oxygen and two hydrogens. It is still <b>water</b>, just spread out.'], elec: ['chem', 'Bubbles! The groups broke up, and the atoms joined in a new way. You made two new substances: <b>hydrogen</b> gas and <b>oxygen</b> gas. There is twice as much hydrogen.'] },
    copper: { filter: ['no', 'It is a solid lump. It just sits on the paper.'], heat: ['no', 'It melted. The atoms aren’t in rows any more, but they are all still <b>copper</b>.'], elec: ['no', 'The current went through easily, but nothing new was made. It is still all <b>copper</b>.'] },
  };
  const at = (key, s) => ({ key, x: s.x, y: s.y, a: s.a }), ion = (e, s) => ({ p: { atoms: [[e, 0, 0]], joins: [] }, x: s.x, y: s.y, a: 0 });
  const saltBefore = (y, h) => D.slots(18, ZX + 8, y, ZW - 16, h, 5, 6).map((s, i) => (i % 9 === 2 || i % 9 === 6 ? ion(i % 9 === 2 ? 'Na' : 'Cl', s) : at('H2O', s))).sort((a, b) => (a.p ? 1 : 0) - (b.p ? 1 : 0));
  const down = l => l.map(m => ({ ...m, y: m.y + 210 })), cu = (y, k, jumble) => M.block('Cu', 8, 4).map((b, i) => ({ p: { atoms: b.atoms, joins: [] }, x: ZX + ZW / 2 + b.x * k * (jumble ? 1.22 : 1) + (jumble ? (D.rnd(i) - 0.5) * 26 : 0), y: y + b.y * k * (jumble ? 0.86 : 1) + (jumble ? (D.rnd(i + 50) - 0.5) * 22 : 0), a: 0 }));
  const scenes = {}; function scene(w, t) {
    const id = w + t; if (scenes[id]) return scenes[id]; let a, b, same = 0, k = 1;
    if (w === 'copper') { a = cu(t === 'filter' ? 190 : 330, 1.35); b = t === 'heat' ? cu(360, 1.35, true) : a; same = a.length; k = 1.35; }
    else if (t === 'filter') { a = w === 'salt' ? saltBefore(ZY, 200) : D.slots(15, ZX + 8, ZY, ZW - 16, 200, 5, 5).map(s => at('H2O', s)); b = down(a); same = a.length; k = 0.84; }
    else if (w === 'salt') { a = saltBefore(ZY + 40, ZH - 40); const w0 = a.filter(m => m.key), n = w0.length; b = [...w0.map((m, i) => ({ ...m, x: ZX + 40 + D.rnd(i) * (ZW - 80), y: ZY - 70 - 30 * D.rnd(i + 9) })), { p: { atoms: [['Na', -18, -18], ['Cl', 18, -18], ['Cl', -18, 18], ['Na', 18, 18]], joins: [[0, 1], [0, 2], [1, 3], [2, 3]] }, x: ZX + ZW / 2, y: ZY + ZH - 48, a: 0 }]; same = n; k = 1.05; }
    else if (t === 'heat') { a = D.slots(12, ZX + 60, ZY + 230, ZW - 120, 190, 5, 4).map(s => at('H2O', s)); b = D.slots(12, ZX + 6, ZY + 4, ZW - 12, ZH - 8, 21, 4).map(s => at('H2O', { ...s, a: s.a * 2 })); same = 12; }
    else { a = D.slots(12, ZX + 8, ZY + 8, ZW - 16, ZH - 16, 5, 4).map(s => at('H2O', s)); b = [...D.slots(12, ZX + 10, ZY + 10, ZW * 0.56, ZH - 20, 31, 3).map(s => at('H2', s)), ...D.slots(6, ZX + ZW * 0.62, ZY + 10, ZW * 0.36, ZH - 20, 41, 2).map(s => at('O2', s))]; }
    return (scenes[id] = D.change(a, b, k, same));
  }
  const X = { w: 'salt', t: 'filter', time: null, rec: { salt: {}, water: {}, copper: {} } }, XD = 5, xn = () => Object.values(X.rec).reduce((s, r) => s + Object.keys(r).length, 0);
  function gear(w, t, on, k) {
    const x = 210, col = w === 'copper' ? null : undefined; D.bench(500);
    if (t === 'filter') { const c = S.ctx; S.line([[x - 110, 200], [x - 14, 320], [x - 14, 370]], 'rgba(214,234,247,.8)', 5); S.line([[x + 110, 200], [x + 14, 320], [x + 14, 370]], 'rgba(214,234,247,.8)', 5); c.beginPath(); c.moveTo(x - 92, 208); c.lineTo(x, 322); c.lineTo(x + 92, 208); c.closePath(); c.fillStyle = 'rgba(244,240,226,.92)'; c.fill(); if (w === 'copper') S.box(x - 34, 218, 68, 44, 6, '#d17a40'); else { const l = 1 - ease(k); if (l > 0.02) { c.beginPath(); c.moveTo(x - 78 * l, 306 - 80 * l); c.lineTo(x, 306); c.lineTo(x + 78 * l, 306 - 80 * l); c.closePath(); c.fillStyle = 'rgba(80,160,230,.6)'; c.fill(); } D.liquid(x - 80, 498 - 80 * ease(k), 160, 80 * ease(k)); } D.glass(x - 80, 390, 160, 108); }
    if (t === 'heat') { D.hotplate(x - 110, 500, 220, on); if (w === 'copper') { const m = ease(k); S.box(x - 60 - 30 * m, 496 - 70 + 40 * m, 120 + 60 * m, 70 - 40 * m, 6 + 10 * m, D.grad(0, 420, 0, 500, m > 0.3 ? '#ffb45c' : '#e79a63', '#b45f2c')); D.glass(x - 100, 340, 200, 158); } else { const h = 120 * (1 - (w === 'salt' ? 1 : 0.7) * ease(k)); D.liquid(x - 100, 498 - h, 200, h); if (on && h > 10) D.bubbles(x - 100, 498 - h, 200, h, 1, S.clock); if (on) D.cloud(x, 330, 100, 1, S.clock); if (w === 'salt' && k > 0.6) for (let i = 0; i < 60; i++) S.box(x - 80 + D.rnd(i) * 160, 488 - D.rnd(i + 70) * 12, 7, 7, 1, '#fff'); D.glass(x - 100, 340, 200, 158); } }
    if (t === 'elec') { S.box(x - 40, 180, 80, 44, 6, '#2b3640'); S.text('−   +', x, 203, 24, '#ffd166', 'center', 800); if (w === 'copper') { S.line([[x - 30, 224], [x - 110, 330], [x - 70, 455]], '#5aa9ff', 5); S.line([[x + 30, 224], [x + 110, 330], [x + 70, 455]], '#e5484d', 5); S.box(x - 80, 440, 160, 50, 6, '#d17a40'); } else { D.liquid(x - 110, 370, 220, 128); D.glass(x - 110, 340, 220, 158); S.line([[x - 30, 224], [x - 50, 300], [x - 50, 470]], '#5aa9ff', 5); S.line([[x + 30, 224], [x + 50, 300], [x + 50, 470]], '#e5484d', 5); if (on) { D.bubbles(x - 92, 370, 84, 128, 1, S.clock); D.bubbles(x + 8, 370, 84, 128, 0.5, S.clock); } if (S.on('labels')) chip(w === 'water' ? 'a little sodium sulfate helps the current flow' : 'stopped', x, 545, { size: 15 }); } }
  }
  const apart = {
    draw(dt) {
      D.begin(); const stop = X.w === 'salt' && X.t === 'elec', on = X.time !== null && X.time < XD && !stop; if (X.time !== null) { const was = X.time; X.time += dt * pace; const end = stop ? 0.4 : XD; if (was < end && X.time >= end) { X.rec[X.w][X.t] = 1; S.render(); } }
      const k = X.time === null || stop ? 0 : clamp(X.time / (XD - 0.8), 0, 1); gear(X.w, X.t, on, k); D.frame(ZX, ZY, ZW, ZH); const c = S.ctx; c.save(); c.beginPath(); c.roundRect(ZX, ZY, ZW, ZH, 14); c.clip();
      if (X.t === 'filter') for (let i = 0; i < 9; i++) S.box(ZX + i * 62 - 6, ZY + 206, 34, 12, 6, '#f4f0e2'); D.drawChange(scene(X.w, stop ? 'filter' : X.t), k, S.clock);
      if (X.w === 'copper' && X.t === 'elec' && on) for (let i = 0; i < 14; i++) { const x = ZX + ((D.rnd(i) + S.clock * 0.5) % 1) * ZW; S.line([[x, ZY + 235 + i * 14], [x + 26, ZY + 235 + i * 14]], 'rgba(255,225,120,.9)', 3); } c.restore();
      if (X.t === 'filter' && S.on('labels')) chip('filter paper', ZX + ZW - 80, ZY + 238, { size: 15 }); if (X.w === 'water' && X.t === 'elec' && k === 1) { chip(S.on('formulas') ? `hydrogen: ${sub('H2')}` : 'hydrogen', ZX + 150, ZY + ZH + 22, { size: 19 }); chip(S.on('formulas') ? `oxygen: ${sub('O2')}` : 'oxygen', ZX + 430, ZY + ZH + 22, { size: 19 }); }
      if (X.w === 'salt' && S.on('labels')) chip(X.t === 'heat' && k === 1 ? 'The salt has joined up in its pattern again' : 'When salt dissolves, its pattern comes apart into separate pieces', ZX + ZW / 2, ZY + ZH + 24, { size: 16 }); D.key(X.w === 'copper' ? ['Cu'] : X.w === 'water' ? ['H', 'O'] : ['H', 'O', 'Na', 'Cl'], 604); title(`${WHAT[X.w]}: ${WAY[X.t].toLowerCase()}`);
    },
    side() {
      const got = X.rec[X.w][X.t], stop = X.w === 'salt' && X.t === 'elec', busy = X.time !== null && !got; const word = { no: 'not pulled apart', phys: 'pulled apart, nothing new made', chem: 'pulled apart into new substances', stop: 'not safe here' };
      let h = `<h2>Pull it apart</h2><p>Salt water is a mixture. Water is a compound. Copper is an element. Which ones can you pull apart, and how? Try all three ways on each one, and watch the <b>joins</b>.</p>${chips('w', X.w, Object.entries(WHAT).map(([k, l]) => [k, (Object.keys(X.rec[k]).length === 3 ? '✓ ' : '') + l]), { off: busy })}${chips('way', X.t, Object.entries(WAY).map(([k, l]) => [k, (X.rec[X.w][k] ? '✓ ' : '') + l]), { off: busy })}${row(btn('data-run="1"', busy ? 'Watch…' : got ? 'Watch it again' : 'Try it', !!got, busy))}`;
      if (got) h += fb(stop ? 'bad' : 'info', RES[X.w][X.t][1]) + (xn() < 9 ? row(btn('data-next="1"', 'Next')) : '');
      h += `<h3>Your results</h3><table class="t"><tr><th></th>${Object.values(WAY).map(w => `<th>${w}</th>`).join('')}</tr>${Object.entries(WHAT).map(([k, l]) => `<tr><td>${l}</td>${Object.keys(WAY).map(t => `<td>${X.rec[k][t] ? word[RES[k][t][0]] : '?'}</td>`).join('')}</tr>`).join('')}</table>`;
      if (xn() === 9) {
        h += quiz('react', 'Which one was a chemical reaction?', [['Boiling the salt water', 'The water and the salt were there at the start. Nothing new was made.'], ['Boiling the water', 'It was water before, and water after.'], ['Passing electricity through the water', '']], 2, 'Only there did joins break and new substances form. You need a <b>chemical reaction</b> to pull a compound apart.');
        if (answered('react')) h += quiz('sep', 'Why is a mixture easier to separate than a compound?', [['Its parts aren’t joined to each other', ''], ['Its parts are bigger', 'Size can help with filtering, but that isn’t the main reason. Look at the joins.'], ['Mixtures are weaker', 'Try to say it using the word “joined”.']], 0, 'Boiling, filtering or a magnet can move whole particles away from each other. They can’t break the joins inside a compound.');
        if (answered('sep')) h += S.finished('you pulled a mixture and a compound apart', 'No chemical reaction can split copper into anything simpler, because it has only one kind of atom. That is what makes it an <b>element</b>. For more ways to separate mixtures, try the <a href="../separation-lab/" target="_blank" rel="noopener">Separation Lab</a>.') + row(btn('data-mode="predict"', 'Next: predict and explain'));
      }
      return h;
    },
    click(d) {
      onQuiz(d); const go = (w, t) => { X.w = w; X.t = t; X.time = X.rec[w][t] ? 99 : null; }, free = w => Object.keys(WAY).find(t => !X.rec[w][t]); if (d.w) go(d.w, free(d.w) || 'filter'); if (d.way) go(X.w, d.way); if (d.run) X.time = 0;
      if (d.next) { const w = [X.w, ...Object.keys(WHAT)].find(free); if (w) go(w, free(w)); } if (d.again) { X.rec = { salt: {}, water: {}, copper: {} }; go('salt', 'filter'); forget('react', 'sep'); }
    },
  };

  // ---- 6. Any amount? ----------------------------------------------------------------------------------------------------
  const R = { h: 8, o: 2, guess: null, time: null, runs: [], ch: null, res: null }, RX = 130, RY = 90, RW = 740, RH = 400, RD = 4.5;
  const mixNow = () => { const s = D.slots(R.h + R.o, RX + 10, RY + 10, RW - 20, RH - 20, 13), order = M.shuffle(s.map((_, i) => i), (() => { let q = 7; return () => (q = (q * 16807) % 2147483647) / 2147483647; })()); const a = order.map((j, i) => at(i < R.h ? 'H2' : 'O2', s[j])), r = M.burn(R.h, R.o), keep = [...a.slice(R.h - r.h, R.h), ...a.slice(R.h, R.h + r.o)], used = [...a.slice(0, R.h - r.h), ...a.slice(R.h + r.o)]; const w = D.slots(r.water + keep.length, RX + 10, RY + 10, RW - 20, RH - 20, 29); return { r, ch: D.change([...keep, ...used], [...keep.map((m, i) => at(m.key, w[i])), ...w.slice(keep.length).map(s2 => at('H2O', s2))], 1.12, keep.length) }; };
  const set = () => { Object.assign(R, mixNow(), { time: null, guess: null }); }; set();
  const exact = () => new Set(R.runs.filter(q => !q.r.h && !q.r.o).map(q => q.h)).size;
  const recipe = {
    draw(dt) {
      D.begin(); if (R.time !== null) { const was = R.time; R.time += dt * pace; if (was < RD && R.time >= RD) { R.runs.push({ h: R.h, o: R.o, r: R.r, g: R.guess }); S.render(); } }
      const t = R.time === null ? 0 : R.time, k = clamp((t - 0.8) / 2.6, 0, 1); D.frame(RX, RY, RW, RH); S.ctx.save(); S.ctx.beginPath(); S.ctx.roundRect(RX, RY, RW, RH, 14); S.ctx.clip(); const f = t > 0.3 && t < 3.6 ? Math.sin(Math.PI * (t - 0.3) / 3.3) : 0; if (f > 0) D.glow(500, 290, 420, `rgba(255,150,50,${(0.5 * f).toFixed(2)})`); D.drawChange(R.ch, k, S.clock); S.ctx.restore();
      if (S.on('labels')) chip('behind a safety screen: only a teacher does this', 500, 516, { size: 16 }); D.key(['H', 'O'], 560); chip(k === 1 ? `${R.r.water} water${R.r.h ? `, ${R.r.h} hydrogen left over` : ''}${R.r.o ? `, ${R.r.o} oxygen left over` : ''}${R.r.h || R.r.o ? '' : ', nothing left over'}` : `${R.h} hydrogen groups and ${R.o} oxygen groups`, 500, 608, { size: 21, col: k === 1 ? '#2b8a3e' : undefined }); title(k === 1 ? 'After the reaction' : t ? 'Lighting it' : 'A mixture of hydrogen and oxygen');
    },
    side() {
      const busy = R.time !== null && R.time < RD, over = R.time !== null && R.time >= RD, left = q => (q.r.h ? 'h' : q.r.o ? 'o' : 'n'), word = { h: 'hydrogen', o: 'oxygen', n: 'nothing' };
      let h = `<h2>Any amount, or a fixed recipe?</h2><p>Mix any amounts of hydrogen and oxygen you like. When you light them, they join to make <b>water</b>${S.on('formulas') ? ` (${sub('H2O')})` : ''}. <b>Your goal:</b> find two different mixes with <b>nothing left over</b>.</p>`;
      if (!busy && !over) h += `<label class="small" for="rh"><b>Hydrogen: <span id="rhv">${R.h}</span></b></label><input type="range" id="rh" min="2" max="12" step="2" value="${R.h}"><label class="small" for="ro"><b>Oxygen: <span id="rov">${R.o}</span></b></label><input type="range" id="ro" min="1" max="6" step="1" value="${R.o}"><h3>Predict: what will be left over?</h3>${chips('left', R.guess, [['h', 'Some hydrogen'], ['o', 'Some oxygen'], ['n', 'Nothing']])}`;
      h += over ? fb(left({ r: R.r }) === R.guess ? 'good' : 'info', `${left({ r: R.r }) === R.guess ? 'You predicted it. ' : 'Not what you predicted. '}${R.r.h ? 'The oxygen ran out, so some hydrogen had nothing to join with.' : R.r.o ? 'The hydrogen ran out, so some oxygen had nothing to join with.' : 'Every atom found a place. This is a perfect recipe.'}`) + (exact() < 2 ? row(btn('data-mix="1"', 'Try another mix')) : row(btn('data-mix="1"', 'Try another mix', true))) : row(btn('data-light="1"', busy ? 'Watch…' : 'Light it', false, busy || !R.guess));
      if (R.runs.length) h += `<h3>Your mixes</h3><table class="t"><tr><th>Hydrogen</th><th>Oxygen</th><th>Water made</th><th>Left over</th></tr>${R.runs.slice(-7).map(q => `<tr><td>${q.h}</td><td>${q.o}</td><td>${q.r.water}</td><td class="${left(q) === 'n' ? 'yes' : ''}">${left(q) === 'n' ? '✓ nothing' : `${q.r.h || q.r.o} ${word[left(q)]}`}</td></tr>`).join('')}</table>`;
      if (R.runs.length > 3 && exact() < 2) h += fb('info', '<b>Hint:</b> look at one water group. How many hydrogen atoms does it need for each oxygen atom?');
      if (exact() > 1) {
        h += quiz('ratio', 'What is the recipe for water?', [['One hydrogen atom for each oxygen atom', 'Look at one water group and count.'], ['Two hydrogen atoms for each oxygen atom', ''], ['It depends on how much you mix', 'You changed the amounts, but did any water group look different?']], 1, `Every water group is the same, however much you started with${S.on('formulas') ? `. That is what the little 2 in ${sub('H2O')} means` : ''}. A <b>compound</b> has a <b>fixed recipe</b>.`);
        if (answered('ratio')) h += quiz('any', 'Before you lit it, was there a wrong amount to mix?', [['Yes', 'You could mix any amounts, and it was always hydrogen and oxygen mixed together.'], ['No', '']], 1, 'A <b>mixture</b> can have <b>any amounts</b>. Weak cordial and strong cordial are both cordial.');
        if (answered('any')) h += S.finished('you found the recipe for water', 'Mixtures: any amounts. Compounds: always the same recipe.') + row(btn('data-mode="mystery"', 'Next: mystery samples'));
      }
      return h;
    },
    input(e) { if (e.id === 'rh') { R.h = +e.value; document.getElementById('rhv').textContent = R.h; } if (e.id === 'ro') { R.o = +e.value; document.getElementById('rov').textContent = R.o; } if (e.type === 'range') { const g = R.guess; set(); R.guess = g; } },
    click(d) { onQuiz(d); if (d.left) R.guess = d.left; if (d.light && R.guess) R.time = 0; if (d.mix) set(); if (d.again) { R.runs = []; set(); forget('ratio', 'any'); } },
  };

  // ---- 7. Mystery samples --------------------------------------------------------------------------------------------------
  const Y = { i: pickPart('mystery', 'sample', 6), tests: [], out: [], pick: null, sure: null, told: false, log: [], end: false }, clear = i => Object.assign(Y, { i, tests: [], out: [], pick: null, sure: null, told: false }), LV = { sure: 'Sure. The tests prove it', likely: 'Fairly sure. The tests point that way', open: 'Just guessing' };
  function jar(k, x, y) { // each sample in its jar; x is the middle, y the bottom
    if (k === 'B' || k === 'C') D.liquid(x - 90, y - 120, 180, 120); if (k === 'A') D.pile('stirred', x, y - 2, { w: 84, h: 96 }); if (k === 'D') { S.box(x - 62, y - 74, 124, 70, 8, D.grad(x - 60, 0, x + 60, 0, '#f3b083', '#c96f38', '#8e4a20')); S.box(x - 48, y - 64, 50, 8, 4, 'rgba(255,255,255,.4)'); }
    if (k === 'E' || k === 'F') for (let i = 0; i < 260; i++) { const u = D.rnd(i) + D.rnd(i + 300) - 1, s = k === 'E' ? 10 : 6; S.box(x + u * 82 - s / 2, y - 8 - D.rnd(i + 600) * (1 - Math.abs(u)) * 84, s, s, 1, i % 3 ? '#fff' : '#d3dfe8'); } D.glass(x - 90, y - 190, 180, 190);
  }
  const mystery = {
    draw() {
      D.begin(); D.bench(470); if (Y.end) { M.MYSTERY.forEach((m, i) => { const x = 180 + (i % 3) * 320; S.ctx.save(); S.ctx.translate(x, i < 3 ? 250 : 520); S.ctx.scale(0.72, 0.72); jar(m.key, 0, 0); S.ctx.restore(); chip(`${m.key}: ${m.is}`, x, i < 3 ? 276 : 546, { size: 17 }); S.text(m.answer, x, i < 3 ? 306 : 578, 19, '#ffd166', 'center', 800); }); title('The six samples'); return; }
      const m = M.MYSTERY[Y.i]; jar(m.key, 220, 468); S.text(`Sample ${m.key}`, 220, 510, 26, '#fff', 'center', 800); S.text(m.look0, 220, 542, 19, '#cfe0ec', 'center', 600); S.text('What could it be?', 690, 110, 24, '#dbe8f1', 'center', 700);
      ANS.forEach(([k, l], i) => { const y = 145 + i * 100, off = Y.out.includes(k); S.box(500, y, 380, 80, 14, off ? 'rgba(255,255,255,.07)' : '#3d3680'); S.text(l, 690, y + 41, 30, off ? 'rgba(255,255,255,.35)' : '#fff', 'center', 800); if (off) S.line([[530, y + 40], [850, y + 40]], '#ff8a7a', 6); }); S.text('Tap one to cross it out', 690, 455, 18, '#cfe0ec', 'center', 600);
      S.text(`Tests left: ${M.BUDGET - Y.tests.length}`, 690, 540, 26, '#ffd166', 'center', 800); if (Y.told) chip(`It is ${m.is}`, 690, 596, { size: 21, col: '#2b8a3e' }); title('Mystery samples');
    },
    side() {
      if (Y.end) { const n = Y.log.filter(q => q === 'yes').length; return `<h2>Mystery samples</h2><p>In 1789, the French chemist Antoine Lavoisier made a list of simple substances that he couldn’t break down. <b>Lime</b>, the white powder used in cement, was on it. He guessed that it might be a compound, and he was right. Better tests, using electricity, later showed that it has calcium joined to oxygen.</p><p>So “I couldn’t split it” doesn’t prove that something is an element. You may just need a better test.</p>${S.finished('you tested all six', `You named ${n} of 6 correctly. The best scientists also say how sure they are.`)}`; }
      const m = M.MYSTERY[Y.i], left = M.BUDGET - Y.tests.length, e = M.evidence(m, Y.tests); let h = `<p class="small muted">Sample ${Y.i + 1} of 6</p><h2>Sample ${m.key}: ${m.look0}</h2><p>Is it an element, a compound or a mixture? You can only afford <b>${M.BUDGET} tests</b>. After each one, cross out what the sample can’t be.</p><h3>Choose a test (${left} left)</h3>${chips('mt', null, Object.entries(M.MT).filter(([k]) => !Y.tests.includes(k)).map(([k, l]) => [k, l]), { off: !left || Y.told })}`;
      if (Y.tests.length) h += `<table class="t"><tr><th>Test</th><th>Result</th></tr>${Y.tests.map(t => `<tr><td>${M.MT[t]}</td><td>${m.r[t][0]}</td></tr>`).join('')}</table>`;
      h += `<h3>What can’t it be?</h3>${chips('out', null, ANS.map(([k, l]) => [k, `${Y.out.includes(k) ? '✗ ' : ''}${l}`]), { off: Y.told })}`;
      if (Y.tests.length) h += `<h3>Your answer</h3>${chips('pick', Y.pick, ANS, { off: Y.told })}<h3>How sure are you?</h3>${chips('sure', Y.sure, Object.entries(LV), { stack: true, off: Y.told })}` + (Y.told ? '' : row(btn('data-tell="1"', 'Check my answer', false, !Y.pick || !Y.sure)));
      if (Y.told) {
        const ok = Y.pick === m.answer, no = Y.tests.filter(t => m.r[t][1].length).map(t => `<li><b>${M.MT[t]}:</b> it can’t be ${m.r[t][1].map(an).join(' or ')}.</li>`).join(''), bad = Y.out.filter(o => e.left.includes(o));
        h += fb(ok ? 'good' : 'bad', `${ok ? 'Yes.' : 'Not this time.'} It is <b>${m.is}</b>, ${an(m.answer)}.`) + `<h3>What your tests showed</h3>${no ? `<ul>${no}</ul>` : '<p>None of these tests ruled anything out.</p>'}`;
        h += fb(Y.sure === e.level ? 'good' : 'info', { sure: 'Your tests left only one possible answer, so you can be <b>sure</b>.', likely: 'Heating showed that it is pure, and electricity didn’t split it. That <b>points</b> to an element. It isn’t proof, because a different test might still split it. <b>Fairly sure</b> is the best answer.', open: `Your tests still allow ${e.left.map(an).join(' or ')}, so nobody could be sure yet.` }[e.level] + (Y.sure === e.level ? ' You judged that well.' : ''));
        if (bad.length) h += fb('bad', `You crossed out ${bad.map(an).join(' and ')}, but your tests didn’t show that.`); if (m.key === 'D') h += '<p class="small">Mixtures usually melt over a range of temperatures. One steady melting point is strong evidence that something is pure.</p>';
        h += row(btn('data-nexts="1"', Y.i < 5 ? 'Next sample' : 'Finish'), e.level === 'open' ? btn('data-redo="1"', 'Try different tests', true) : '');
      }
      return h;
    },
    press(x, y) { if (Y.end || Y.told || x < 500 || x > 880) return; const i = Math.floor((y - 145) / 100); if (i >= 0 && i < 3 && (y - 145) % 100 < 80) mystery.click({ out: ANS[i][0] }); },
    click(d) {
      if (d.again) { Object.assign(Y, { log: [], end: false }); clear(0); return; } if (Y.end) return;
      if (!Y.told) { if (d.mt && Y.tests.length < M.BUDGET) Y.tests.push(d.mt); if (d.out) Y.out = Y.out.includes(d.out) ? Y.out.filter(o => o !== d.out) : [...Y.out, d.out]; if (d.pick) Y.pick = d.pick; if (d.sure) Y.sure = d.sure; if (d.tell) { Y.told = true; Y.log[Y.i] = Y.pick === M.MYSTERY[Y.i].answer ? 'yes' : 'no'; } return; }
      if (d.redo) clear(Y.i); if (d.nexts) { if (Y.i < 5) clear(Y.i + 1); else Y.end = true; }
    },
  };

  const predict = window.Poe.predict({ title: 'Four everyday puzzles', rounds: window.ElementsRounds, done: ['you explained four everyday puzzles', 'They all come back to the same two questions.'], next: ['Next: any amount?', 'recipe'] });
  S.start({ modes: { start: window.Lesson.tab(intro, ['Start with iron and sulfur', 'data-mode="iron"']), iron, build, sort, apart, predict, recipe, mystery } });
})();
