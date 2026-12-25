// Chromatography Lab, activity 5: five cases, surprise cases and the forensic test.
(function (root) {
  'use strict';
  const M = root.ChromaModel, D = root.ChromaDraw, S = root.Stage, I = M.INKS, { chips, fb, btn, row } = root.Poe;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const from = (id, name, group) => Object.assign({}, I[id], { name, group: group || I[id].group });
  const sample = (id, name) => { const dyes = {}; Object.keys(I[id].dyes).forEach(k => { dyes[k] = I[id].dyes[k] * 0.75; }); return Object.assign(from(id, name, 'letter'), { dyes }); };
  const owner = (n, id) => from(id, `${n}: ${I[id].name}`);

  const CASES = [
    { title: 'The missing turtle', note: M.NOTES[0], story: 'The class turtle is gone, and there is a note in black pen. Four people had black pens in class that day. You soak a little ink out of the note and put it at A.', lanes: () => [sample('fox', 'Ink from the note'), owner('Zali', 'magpie'), owner('Theo', 'fox'), owner('Priya', 'swan'), owner('Mr Doyle', 'devil')],
      ask: 'Whose pen matches the note?', opts: [['Zali', 'Zali’s pen has light blue, yellow and red. The note has different colours.'], ['Theo', 'Both have green at the top, orange in the middle and purple near the bottom.', 1], ['Priya', 'Priya’s pen has a pink spot. The note doesn’t.'], ['Mr Doyle', 'Mr Doyle’s pen has four spots. The note has three.']],
      sure: ['Does this prove that Theo wrote the note?', [['Yes. The ink matches', 'The ink matches the pen, not the person. Who else could have used it?'], ['No. Someone else could have used that pen, or have the same kind', 'The strip is good evidence, but it isn’t proof on its own. It does rule out the other three pens.', 1], ['No. Chromatography never works on letters', 'It worked well. The question is what it can tell you.']]] },
    { title: 'The changed mark', note: 'Test score:   15 / 20', big: true, story: 'Sam’s test says 15 out of 20, but the teacher is sure that it was 5. Was the 1 added later with a different pen? You take a little ink from each number.', lanes: () => [sample('swan', 'Ink from the 5'), sample('devil', 'Ink from the 1'), owner('Teacher', 'swan'), owner('Sam', 'devil')],
      ask: 'What does the strip show?', opts: [['The same pen wrote both numbers', 'Compare A and B. Do they have the same spots at the same heights?'], ['The 5 matches the teacher’s pen, and the 1 matches Sam’s', 'A matches C, and B matches D. The 1 was written with a different pen from the 5.', 1], ['The 1 matches the teacher’s pen, and the 5 matches Sam’s', 'You have the right pairs, but the wrong way around. Check which letter is which.'], ['You can’t tell, because both pens are black', 'They look the same on paper, but look at the strip.']],
      sure: ['Which spots helped you most?', [['The dark blue spots', 'Both pens have dark blue at the same height, so it can’t tell them apart.'], ['The spots that only one of the pens has, such as pink or orange', 'Yes. Look for the differences. A colour that is in both inks doesn’t help.', 1]]] },
    { title: 'Graffiti on the sign', note: 'MR DOYLE’S SECRET NAP ROOM', big: true, story: 'Someone has written on the library sign in permanent marker. Two students own black permanent markers. Choose your liquid carefully.', lanes: () => [sample('marker', 'Ink from the sign'), owner('Jarrah', 'blowfly'), owner('Mei', 'marker')],
      ask: 'Whose marker matches the sign?', opts: [['Jarrah', 'Jarrah’s marker has no yellow spot. The sign does.'], ['Mei', 'Both have yellow, blue and purple spots at the same heights.', 1], ['Neither of them', 'Look at the heights and the colours again. One of them fits.']],
      sure: ['Why did you need alcohol for this case?', [['These dyes don’t dissolve in water, so they can’t travel in it', 'If the dyes can’t dissolve, every ink stays on the line and they all look the same.', 1], ['Alcohol makes the colours brighter', 'It isn’t about how bright they are. What did the dyes do in water?']]] },
    { title: 'The old treasure map', note: 'The gold is buried under the big fig tree.   12 May 1998', story: 'Someone is selling a “1998” treasure map, written with a Magpie pen. Magpie changed its ink mix in 2025. You have an old Magpie pen and a new one to compare.', lanes: () => [sample('magpieNew', 'Ink from the map'), from('magpie', 'Magpie, before 2025'), from('magpieNew', 'Magpie, 2025 or later')],
      ask: 'What does the strip tell you about the map?', opts: [['It could be from 1998', 'The ink in the map doesn’t match the old Magpie. Look at the orange and purple spots.'], ['It can’t be from 1998', 'The map has the new ink mix, which didn’t exist until 2025. It is a fake!', 1], ['It must have been written in 1998', 'Look at which Magpie pen it matches.']],
      sure: ['What if the ink had matched the old mix instead?', [['That would prove that the map is from 1998', 'Someone could have used an old pen last week.'], ['The map could be from 1998, but it could still be a fake', 'A match means “it fits”. A mismatch is stronger, because it can rule something out.', 1]]] },
    { title: 'The canteen note', note: M.NOTES[2], story: 'Somebody has taken every pie from the canteen and left a note. There are four suspects this time.', lanes: () => [sample('swan', 'Ink from the note'), owner('Coach Bell', 'swan'), owner('Zali', 'currawong'), owner('Ms Rossi', 'swan'), owner('Theo', 'magpie')],
      ask: 'Whose pen matches the note?', opts: [['Coach Bell', 'It does match. But check the other pens too.'], ['Zali', 'Zali’s pen has only one black dye.'], ['Ms Rossi', 'It does match. But check the other pens too.'], ['Theo', 'Theo’s pen has a red spot and no pink one.'], ['Two pens match, so you can’t tell which', 'Coach Bell and Ms Rossi have the same kind of pen. The strip has done its job, but it can’t choose between them.', 1]],
      sure: ['What should you do next?', [['Pick the one who looks guilty', 'Scientists go where the evidence goes, not where a guess goes.'], ['Run the same strip again until only one matches', 'It is the same ink, so it will match every time.'], ['Look for a different kind of evidence', 'You could check the handwriting, fingerprints, or who was near the canteen. You have already ruled out Zali and Theo.', 1]]] },
  ];
  const TWO = 'Two pens match, so you can’t tell which', NONE = 'None of these pens';
  function surprise(seed) {
    const r = M.randomCase(seed), letter = i => D.LETTER[i + 1], ans = r.answer === 'two' ? TWO : r.answer === 'none' ? NONE : r.answer;
    return { title: `Case number ${seed}`, seed, note: r.note, story: 'A new note has turned up, written in black pen. Four people had black pens nearby.', lanes: () => [sample(r.evidence, 'Ink from the note'), ...r.who.map(w => from(w[1], `${w[0]}’s black pen`))], ask: 'Whose pen matches the note?', answer: ans,
      opts: [...r.who.map(w => w[0]), TWO, NONE].map(o => [o, o === ans ? (ans === TWO ? 'Two of the pens gave the same strip as the note.' : ans === NONE ? 'Every pen has at least one spot that doesn’t match. You have ruled out all four pens.' : `Every spot matches ${letter(r.who.findIndex(w => w[0] === ans))}, in colour and height.`) : 'Check every spot in A against each pen, from the top to the bottom. Do they <b>all</b> match?', o === ans ? 1 : 0]) };
  }

  const q0 = new URLSearchParams(location.search), num = (k, max) => { const n = parseInt(q0.get(k), 10); return n >= 1 ? Math.min(max, n) : 0; };
  const TESTS = 4, st = { kind: 'case', solved: {}, set: num('test', 999) || 1 }, T = { on: false };
  function load(cs, i) { Object.assign(st, { cs, i, run: null, lanes: cs.lanes(), q: 0, on: false, over: false, liquid: null, used: null, pick: null, sure: null, lane: 0, all: false, opts: cs.seed ? cs.opts : cs.opts }); }
  const testCase = n => surprise(st.set * 10 + n);
  function startTest() { Object.assign(T, { on: true, n: 0, done: false, ans: [], why: ['', '', '', ''] }); load(testCase(0), -2); }
  load(CASES[(num('case', CASES.length) || 1) - 1], (num('case', CASES.length) || 1) - 1);
  if (num('test', 999)) st.kind = 'test';
  const still = () => st.lanes.every(l => M.stuck(l, st.used));
  const liquids = [['water', 'Slightly salty water'], ['alcohol', 'Alcohol mixed with water']];
  const inTest = () => st.kind === 'test';

  function finishTest() {
    const rows = T.ans.map((a, i) => { const c = testCase(i); return { n: i + 1, a, right: c.answer, ok: a === c.answer, why: T.why[i] }; }); return { rows, score: rows.filter(r => r.ok).length };
  }
  const mode = {
    draw(dt) {
      if (st.on) { st.q = Math.min(1, st.q + dt / (S.on('particles') ? 14 : 8)); if (st.q >= 1) { st.on = false; st.over = true; S.render(); } }
      if (inTest() && (!T.on || T.done)) { D.note(T.done ? 'Case closed.' : 'Forensic test: four notes, four matches.', { big: true, size: 38 }); return; }
      if (!st.run) { D.note(st.cs.note, { big: st.cs.big, size: st.cs.big ? 38 : 32 }); S.text(st.cs.title, 24, 34, 24, '#ffd166', 'left', 800); return; }
      D.scene(st.run, M.frontAt(st.q, st.run.front), { finish: st.over, dry: st.over, lane: S.on('particles') ? st.lane : undefined, keyTitle: 'On the paper' });
    },
    press(x, y) { if (!st.run || y < 60) return; const n = st.lanes.length, i = Math.round((x - 316) / 92 + (n - 1) / 2); if (i >= 0 && i < n) st.lane = i; },
    side() {
      const list = [...CASES.map((x, i) => [i, `${st.solved[i] ? '✓ ' : ''}Case ${i + 1}`]), ['s', 'Surprise case'], ['t', 'Forensic test']], sel = inTest() ? 't' : st.i === -1 ? 's' : st.i;
      const head = `<div class="parts">${chips('case', sel, list, { off: st.on })}</div>`;
      if (inTest() && !T.on) return head + `<h2>Forensic test</h2><p>Match four notes to the pens that wrote them. You won’t find out how you went until the end.</p><p>Everyone who types the same test number gets the same four cases. Your teacher might give you a number.</p><div class="field"><label for="setNo">Test number (1 to 999)</label><input id="setNo" inputmode="numeric" value="${st.set}"></div>${row(btn('data-begin="1"', 'Start the test'))}<p class="small muted">For each case, choose an answer and write down your evidence. You can print your answers at the end.</p>`;
      if (inTest() && T.done) {
        const f = finishTest();
        return head + `<h2>Your results</h2><p><b>${f.score} of ${TESTS} correct</b> on test ${st.set}.</p><table class="t"><tr><th>Case</th><th>You said</th><th>Answer</th></tr>${f.rows.map(r => `<tr><td>${r.n}</td><td>${r.a}</td><td>${r.ok ? '✓ ' : '✗ '}${r.right}</td></tr>`).join('')}</table>${fb('info', f.score === TESTS ? 'Every spot checked. Remember that a match links a note to a <b>pen</b>, not to a person.' : 'For each one you missed, ask: did <b>every</b> spot match, in colour <b>and</b> height? Did you check all four pens before you chose?')}${row(btn('data-print="1"', 'Print my answers'), btn('data-newtest="1"', 'Try another test', true))}`;
      }
      const cs = st.cs, choice = st.pick === null ? null : cs.opts[st.pick], right = choice && choice[2];
      let h = head + (inTest() ? `<p class="small muted">Test ${st.set}: case ${T.n + 1} of ${TESTS}</p>` : '') + `<h2>${cs.title}</h2><p>${cs.story}</p>`;
      if (st.on) return h + fb('info', 'The liquid is climbing. Which spots line up with A?');
      const choose = `<h3>${st.over ? 'Try a different liquid' : '1. Choose a liquid'}</h3>${chips('liquid', st.liquid, liquids)}${row(btn('data-run="1"', st.over ? 'Run it again' : 'Run the strip', st.over, !st.liquid))}`;
      if (!st.over) return h + choose;
      if (still()) return h + fb('bad', '<b>Nothing moved.</b> Every ink is still on the line, so you can’t compare them. What could you change?') + choose;
      h += `<h3>${inTest() ? 'Your answer: whose' : cs.ask.split(' ')[0]} ${inTest() ? 'pen matches the note?' : cs.ask.split(' ').slice(1).join(' ')}</h3><p class="small muted">Compare the colours and the heights. Every spot has to match.</p>${chips('pick', st.pick, cs.opts.map((o, i) => [i, o[0]]), { stack: true, off: !inTest() && right })}`;
      if (inTest()) return h + `<label class="think">What is your evidence?<textarea id="evid" rows="3" placeholder="The note has spots that are… They match pen… because…">${esc(T.why[T.n])}</textarea></label>${row(btn('data-nexttest="1"', T.n < TESTS - 1 ? 'Save and go to the next case' : 'Finish the test', false, st.pick === null))}`;
      if (choice) h += fb(right ? 'good' : 'bad', (right ? 'Yes. ' : '') + choice[1] + (right ? '' : ' Try again.'));
      if (!right) return h;
      if (cs.sure) {
        const s = st.sure === null ? null : cs.sure[1][st.sure]; h += `<h3>${cs.sure[0]}</h3>${chips('sure', st.sure, cs.sure[1].map((o, i) => [i, o[0]]), { stack: true, off: s && s[2] })}`;
        if (s) h += fb(s[2] ? 'good' : 'bad', s[1] + (s[2] ? '' : ' Try again.')); if (!s || !s[2]) return h;
      }
      if (st.all) h += '<div class="done"><h3>Well done: all five cases are solved.</h3><p>You matched inks, spotted a fake, and knew when the evidence wasn’t enough. Now try a surprise case, or take the forensic test.</p></div>';
      return h + row(st.i >= 0 && st.i < CASES.length - 1 ? btn(`data-case="${st.i + 1}"`, 'Next case') : btn('data-case="s"', st.i === -1 ? 'Another surprise case' : 'Try a surprise case'), btn('data-case="t"', 'Forensic test', true));
    },
    input(el) { if (el.id === 'evid') T.why[T.n] = el.value; if (el.id === 'setNo') { const n = parseInt(el.value, 10); if (n >= 1 && n <= 999) st.set = n; } },
    click(d) {
      if (d.case !== undefined && !st.on) {
        if (d.case === 't') { st.kind = 'test'; T.on = false; T.done = false; } else { st.kind = 'case'; T.on = false; if (d.case === 's') load(surprise(1000 + Math.floor(Math.random() * 9000)), -1); else load(CASES[+d.case], +d.case); }
      }
      if (d.begin) startTest(); if (d.newtest) { st.set = st.set % 999 + 1; T.on = false; T.done = false; }
      if (d.liquid && !st.on) st.liquid = d.liquid;
      if (d.run && st.liquid && !st.on) { st.used = st.liquid; st.run = M.run({ lanes: st.lanes, liquid: st.liquid }, (st.cs.seed || st.i) + 3); st.q = 0; st.on = true; st.over = false; st.pick = null; st.sure = null; }
      if (d.pick !== undefined && st.over) { st.pick = +d.pick; st.sure = null; if (!inTest() && st.cs.opts[st.pick][2] && !st.cs.sure && st.i >= 0) st.solved[st.i] = 1; }
      if (d.sure !== undefined) { st.sure = +d.sure; if (st.cs.sure[1][st.sure][2]) { st.solved[st.i] = 1; st.all = CASES.every((x, i) => st.solved[i]); } }
      if (d.nexttest && st.pick !== null) { T.ans[T.n] = st.cs.opts[st.pick][0]; if (T.n < TESTS - 1) { T.n++; load(testCase(T.n), -2); } else T.done = true; }
      if (d.print) { const f = finishTest(); root.ChromaReport(`Chromatography forensic test ${st.set}`, `<p>Score: ${f.score} of ${TESTS}</p><table><tr><th>Case</th><th>My answer</th><th>Correct answer</th><th>My evidence</th></tr>${f.rows.map(r => `<tr><td>${r.n}</td><td>${r.a}</td><td>${r.right}</td><td>${esc(r.why)}</td></tr>`).join('')}</table>`); }
    },
  };
  root.ChromaDetective = { mode, CASES, surprise };
})(window);
