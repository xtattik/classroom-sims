// Same Stuff or New Stuff? The page: walkthrough, watch, test, build a rule, zoom in, predict and test, case files.
(function () {
  'use strict';
  const M = window.ChangeModel, D = window.ChangeDraw, Z = window.ChangeZoom, S = window.Stage, C = M.CHANGES;
  const { chips, fb, btn, row } = window.Poe, url = new URLSearchParams(location.search), GOLD = D.GOLD;
  const title = t => S.text(t, 500, 30, 26, GOLD, 'center', 800), esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]), low = s => s[0].toLowerCase() + s.slice(1);
  const KIND = { physical: 'physical', chemical: 'chemical', both: 'both', unsure: 'not sure' }, signName = k => ({ light: 'light', vanish: 'something disappearing', solid: 'a new solid', sound: 'a sound' })[k] || M.SIGNS.find(s => s.k === k).name.toLowerCase();
  const startAt = (key, ids) => (ids.includes(url.get('item')) && url.get('mode') === key ? url.get('item') : ids[0]);

  // ---- Start here ----------------------------------------------------------------------------------------------
  const loop = (id, secs) => (g, t) => { const p = Math.min(1, Math.max(0, (t - 0.4) / secs)); D.scene(id, p, S.clock); title(C[id].name); };
  const tested = (id, key, secs, name) => (g, t) => { D.test(id, key, Math.min(1, t / secs), S.clock); title(name); };
  const intro = [
    { t: 'One spoon of sugar, two endings', p: '<p>Things change all the time. Ice melts, toast burns and nails go rusty.</p><p>Sometimes you end up with the <b>same stuff</b> that looks different. Sometimes you end up with <b>new stuff</b>.</p><p>How can you tell? Let’s find out with two spoons of sugar.</p>',
      fig: () => { D.begin(); D.bench(); title('Same stuff, or new stuff?'); [260, 720].forEach((x, i) => { D.dish(x, 150); D.heap(x, D.BENCH - 6, 90, 36, '#f4f8fb', 60); D.chip(i ? 'heat this one' : 'stir this one into water', x, 340, { size: 22 }); }); } },
    { t: 'Two kinds of change', p: '<p>A <b>substance</b> is a particular kind of stuff, such as water, salt or iron.</p><ul><li><b>Physical change:</b> it is still the same substance. Only its shape, size or state changes.</li><li><b>Chemical change:</b> one or more <b>new substances</b> are made.</li></ul><p>Think of a haircut. You look different, but you are still you. That is like a physical change.</p>',
      fig: () => { D.begin(); D.bench(); title('What has changed?'); D.icon('boil', 260, 300, 0.72, S.clock); D.icon('candle', 740, 300, 0.72, S.clock); D.chip('Physical: same stuff', 260, 600, { size: 24, col: '#2b6ea3' }); D.chip('Chemical: new stuff', 740, 600, { size: 24, col: '#b0532a' }); },
      ask: ['You tear a piece of paper into tiny bits. What do you have now?', ['A new substance', 'Paper, in small pieces'], 1, 'The shape changed, but it is still paper. That is a physical change.'] },
    { t: 'Spoon 1: stir it into water', p: '<p>Watch the sugar. It seems to disappear.</p><p>Is it gone? Has it turned into something else? You can’t tell just by looking, so we need a <b>test</b>.</p>', fig: loop('sugar', 7) },
    { t: 'Test it: let the water evaporate', p: '<p>If the sugar is still in there, it will be left behind when the water is gone.</p>', fig: tested('sugar', 'evap', 7, 'What is left in the dish?'),
      ask: ['White sugar crystals are left. So what happened to the sugar?', ['It turned into something new', 'It was still sugar the whole time'], 1, 'We got back what we started with. Dissolving is a physical change.'] },
    { t: 'Spoon 2: heat it', p: '<p>Now heat the other spoon of sugar until it goes black.</p><p>It looks different too. But is it still sugar?</p>', fig: loop('burn', 8) },
    { t: 'Test it: does it still act like sugar?', p: '<p>Sugar dissolves in water. If the black solid is still sugar, it should dissolve too.</p>', fig: tested('burn', 'stir', 7, 'Will it dissolve?'),
      ask: ['It won’t dissolve. What does that tell you?', ['It is something new', 'It is just dirty sugar'], 0, 'It has different <b>properties</b>. That means it is a different substance, so this was a chemical change.'] },
    { t: 'Signs are clues, not proof', p: '<p>While a change happens you might see bubbles, a colour change that stays, or light. These are <b>signs</b>.</p><p>Think of a detective. A muddy footprint is a clue, but it doesn’t prove who did it. You need to check.</p>',
      fig: () => { D.begin(); D.bench(); title('Two lots of bubbles'); D.icon('boil', 260, 300, 0.72, S.clock); D.icon('bicarb', 740, 300, 0.72, S.clock); D.chip('boiling water', 260, 600, { size: 22 }); D.chip('bicarb soda and vinegar', 740, 600, { size: 22 }); },
      ask: ['Both of these have bubbles. Does that prove they are the same kind of change?', ['Yes', 'No'], 1, 'You will test both of them soon. Get ready for a surprise.'] },
    { t: 'You are ready', p: '<p>Here is the plan:</p><ol><li><b>Watch</b> some changes and make a first guess.</li><li><b>Test</b> what is left.</li><li><b>Build a rule</b>, and see what breaks it.</li></ol><p>Your first guesses won’t be marked. Some of these are meant to fool you.</p>', fig: () => { D.begin(); D.bench(); title('Which ones will fool you?'); [['clear', 180], ['bulb', 500], ['wool', 820]].forEach(([id, x]) => D.icon(id, x, 330, 0.56, S.clock)); } },
  ];

  // ---- shared: one record for each change ------------------------------------------------------------------------
  const log = {}, rec = id => log[id] || (log[id] = { seen: false, ticks: [], told: false, heat: null, guess: null, tests: [], verdict: null, done: false });
  const show = { more: false }, ids = () => (show.more ? M.IDS : M.SHORT);
  const picker = (id, ok) => `<div class="chips pick">${ids().map(k => `<button type="button" class="chip" data-item="${k}" aria-pressed="${k === id}">${ok(k) ? '✓ ' : ''}${C[k].name}</button>`).join('')}</div>${show.more ? '' : row(btn('data-more="1"', 'Show 6 more changes', true))}`;
  const nextOf = (id, ok) => { const all = ids(), i = all.indexOf(id); return [...all.slice(i + 1), ...all.slice(0, i)].find(k => !ok(k)); };
  if (M.EXTRA.includes(url.get('item')) || url.get('all')) show.more = true;

  // ---- 1. Watch and record --------------------------------------------------------------------------------------
  const W = { id: startAt('watch', M.IDS), p: 0, on: false };
  const guessed = k => !!rec(k).guess, openW = id => Object.assign(W, { id, p: 0, on: false });
  const watch = {
    draw(dt) { const c = C[W.id]; if (W.on) { W.p = Math.min(1, W.p + dt / c.secs); if (W.p >= 1) { W.on = false; rec(W.id).seen = true; S.render(); } } D.scene(W.id, W.p, S.clock); title(c.name); },
    side() {
      const id = W.id, c = C[id], r = rec(id), n = ids().filter(guessed).length;
      let h = `<p class="small muted">You have recorded ${n} of ${ids().length}.</p>${picker(id, guessed)}<h2>${c.name}</h2><p>${c.about}</p>`;
      h += row(btn('data-go="1"', W.on ? 'Watch the screen…' : r.seen ? 'Watch it again' : 'Start the change', r.seen, W.on));
      if (!r.seen) return h;
      h += `${fb('info', c.saw)}<h3>1. What signs did you notice?</h3><p class="small muted">Tick as many as you like. A <b>permanent</b> colour change is still there after everything has cooled down.</p><div class="chips">${M.SIGNS.map(s => `<button type="button" class="chip" data-sign="${s.k}" aria-pressed="${r.ticks.includes(s.k)}" ${r.told ? 'disabled' : ''}>${s.name}</button>`).join('')}</div>`;
      if (!r.told) return h + row(btn('data-tell="1"', 'Compare with ours', false, !r.ticks.length));
      const miss = c.signs.filter(s => !r.ticks.includes(s)), more = r.ticks.filter(s => !c.signs.includes(s));
      h += fb(miss.length || more.length ? 'info' : 'good', `${miss.length || more.length ? '' : 'You noticed the same things. '}We noticed: ${list(c.signs.map(signName))}.${more.length ? ` You also ticked ${list(more.map(signName))}. Watch again. Can you point to it?` : ''}`);
      if (c.heat) {
        h += `<h3>Was something else heating or cooling it?</h3>${chips('heat', r.heat, [['outside', 'Yes'], ['itself', 'No, it did it by itself']])}`;
        if (!r.heat) return h;
        h += r.heat === c.heat ? fb('good', { boil: 'The hotplate was heating it.', bulb: 'Electricity was heating the wire.', burn: 'The hotplate was heating it.', crystals: 'The cooler room was cooling it down.', bicarb: 'It started at room temperature and got colder with nothing cooling it.', epsom: 'It started at room temperature and got colder with nothing cooling it.', wool: 'It started at room temperature and warmed up with nothing heating it.', candle: 'The match only started it. After that, the candle kept itself hot.' }[id]) : fb('bad', c.heat === 'outside' ? 'Look again. Is it plugged in, or is the room a different temperature?' : 'Look at the thermometer. It starts at room temperature. Is anything on the bench heating it or cooling it?');
      }
      h += `<h3>2. What is your first guess?</h3>${chips('guess', r.guess, M.GUESSES, { stack: true })}`;
      if (!r.guess) return h;
      const nx = nextOf(id, guessed); h += '<p class="small">Saved. We won’t tell you if it is right yet.</p>';
      if (nx) return h + row(btn(`data-item="${nx}"`, `Next: ${low(C[nx].name)}`));
      return h + `<div class="done"><h3>You have recorded all ${ids().length}.</h3><p>You said that ${ids().filter(k => rec(k).guess === 'chemical').length} were chemical and ${ids().filter(k => rec(k).guess === 'physical').length} were physical. Now find out what the evidence says.</p></div>` + row(btn('data-mode="test"', 'Next: test what is left'));
    },
    click(d) {
      const r = rec(W.id); if (d.more) show.more = true; if (d.item) openW(d.item); if (d.go && !W.on) { W.p = 0; W.on = true; }
      if (d.sign && !r.told) r.ticks = r.ticks.includes(d.sign) ? r.ticks.filter(k => k !== d.sign) : [...r.ticks, d.sign];
      if (d.tell) r.told = true; if (d.heat) r.heat = d.heat; if (d.guess) r.guess = d.guess;
    },
  };

  // ---- 2. Test what is left --------------------------------------------------------------------------------------
  const E = { id: startAt('test', M.IDS), key: null, q: 0, on: false }, proved = k => rec(k).done, openT = id => Object.assign(E, { id, key: null, q: 0, on: false });
  const settled = id => { const c = C[id], strong = c.tests.filter(t => t[3]).map(t => t[0]), did = rec(id).tests; return c.needAll ? strong.every(k => did.includes(k)) : strong.some(k => did.includes(k)); };
  const testMode = {
    draw(dt) {
      const c = C[E.id], t = c.tests.find(x => x[0] === E.key); if (E.on) { E.q = Math.min(1, E.q + dt / 6); if (E.q >= 1) { E.on = false; const r = rec(E.id); if (!r.tests.includes(E.key)) r.tests.push(E.key); S.render(); } }
      if (t) D.test(E.id, E.key, E.q, S.clock); else D.scene(E.id, 1, S.clock); title(t ? t[1] : c.name); D.verdict(E.id, rec(E.id).done && !E.on);
    },
    side() {
      const id = E.id, c = C[id], r = rec(id), n = ids().filter(proved).length; let h = `<p class="small muted">You have tested ${n} of ${ids().length}.</p>${picker(id, proved)}<h2>${c.name}</h2><p>${c.saw}</p>`;
      if (!r.guess) return h + `<h3>First, what is your guess?</h3>${chips('guess', null, M.GUESSES, { stack: true })}`;
      h += `<p class="small">Your first guess: <b>${KIND[r.guess]}</b>.</p><h3>1. Choose a test</h3><div class="chips stack">${c.tests.map(t => `<button type="button" class="chip" data-test="${t[0]}" aria-pressed="${E.key === t[0]}" ${E.on ? 'disabled' : ''}>${r.tests.includes(t[0]) ? '✓ ' : ''}${t[1]}</button>`).join('')}</div>`;
      if (E.on) return h + '<p class="small muted">Watch the screen…</p>';
      const t = c.tests.find(x => x[0] === E.key); if (t) h += fb('info', `<b>${t[2]}</b><br>${t[4]}`);
      if (!r.tests.length) return h;
      if (!settled(id)) return h + `<p class="small"><b>${c.needAll ? 'Two things happen to the wax, so do both tests.' : 'That test doesn’t settle it. Try the other one.'}</b></p>`;
      h += `<h3>2. Is it still the same stuff?</h3>${chips('verdict', r.verdict, M.VERDICTS, { stack: true, off: r.done })}`;
      if (r.verdict && !r.done) h += fb('bad', c.kind === 'both' ? (r.verdict === 'chemical' ? 'That is true for the wax that burns. But what about the drip of wax that went hard again?' : 'That is true for the drip of wax. But where did the water and carbon dioxide come from?') : r.verdict === 'both' ? 'Only one kind of change is happening here. Read the test result again.' : c.kind === 'physical' ? 'Look at the test result. Has anything turned into a different substance?' : 'Look at the test result. Does it still act like the stuff you started with?');
      if (!r.done) return h;
      const right = r.guess === c.kind || (c.kind === 'both' && r.guess === 'chemical');
      h += fb('good', c.end) + `<p class="small">${right ? 'Your first guess was right, and now you have the evidence.' : r.guess === 'unsure' ? 'You weren’t sure at first. The test gave you the evidence.' : `Your first guess was “${KIND[r.guess]}”, and the evidence changed your mind. That is good science.`}</p>`;
      const nx = nextOf(id, proved); if (nx) return h + row(btn(`data-item="${nx}"`, `Next: ${low(C[nx].name)}`));
      const fooled = ids().filter(k => rec(k).guess !== C[k].kind && !(C[k].kind === 'both' && rec(k).guess === 'chemical') && rec(k).guess !== 'unsure');
      return h + `<div class="done"><h3>You tested all ${ids().length}.</h3><p>${fooled.length ? `These fooled you at first: ${list(fooled.map(k => low(C[k].name)))}. ` : 'None of them fooled you! '}Can you write a rule that would never be fooled?</p></div>` + row(btn('data-mode="rule"', 'Next: build a rule'));
    },
    click(d) { const r = rec(E.id); if (d.more) show.more = true; if (d.item) openT(d.item); if (d.guess && !r.guess) r.guess = d.guess; if (d.test && !E.on) Object.assign(E, { key: d.test, q: 0, on: true }); if (d.verdict && !r.done) { r.verdict = d.verdict; if (d.verdict === C[E.id].kind) r.done = true; } },
  };

  // ---- 3. Build a rule --------------------------------------------------------------------------------------------
  const R = { rule: [], need: 'any', tried: new Set(), pos: {}, why: null }, wrongs = () => { const e = M.judge(R.rule, R.need); return { ...e, n: e.in.length + e.out.length }; };
  const RNAME = k => [...M.SIGNS, ...M.CHECKS].find(s => s.k === k).rule, unlocked = () => R.tried.size >= 3;
  const SHORTN = { boil: 'boiling water', bicarb: 'bicarb + vinegar', epsom: 'Epsom salts', wool: 'steel wool', bulb: 'light globe', candle: 'candle', glass: 'smashed glass', clear: 'two liquids', sugar: 'sugar in water', burn: 'black sugar', cordial: 'cordial', paint: 'paint', oil: 'eucalyptus oil', crystals: 'crystals' };
  const sentence = () => { const a = R.rule.map(RNAME); return `It’s chemical if ${a.length < 2 ? a[0] : R.need === 'two' && a.length > 2 ? `at least two of these are true: ${list(a)}` : a.slice(0, -1).join(', ') + (R.need === 'any' ? ' or ' : ' and ') + a[a.length - 1]}.`; };
  const ruleMode = {
    draw(dt) {
      D.begin(); S.box(8, 54, 484, 580, 14, 'rgba(226,120,60,.15)'); S.box(508, 54, 484, 580, 14, 'rgba(80,160,220,.15)'); title(R.rule.length ? 'What your rule says' : 'Choose a sign to start your rule'); S.text('CHEMICAL', 250, 76, 21, '#ffb88f', 'center', 800); S.text('PHYSICAL', 750, 76, 21, '#a5d4f5', 'center', 800);
      const inn = M.IDS.filter(id => M.says(id, R.rule, R.need)), out = M.IDS.filter(id => !inn.includes(id)), k = Math.min(1, dt * 5);
      [[inn, 8], [out, 508]].forEach(([l, x0]) => l.forEach((id, i) => {
        const cols = 4, rows = 4, cw = 119, ch = 134, x = x0 + 5 + cw * ((i % cols) + 0.5), y = 92 + ch * (Math.floor(i / cols) + 0.5), p = R.pos[id] || (R.pos[id] = [x, y]); p[0] += (x - p[0]) * k; p[1] += (y - p[1]) * k;
        const bad = R.rule.length && M.isChemical(id) !== inn.includes(id), c = S.ctx, X = p[0], Y = p[1]; S.box(X - 57, Y - 64, 114, 128, 10, bad ? 'rgba(196,62,44,.55)' : R.rule.length ? 'rgba(46,140,86,.32)' : 'rgba(255,255,255,.08)');
        c.save(); c.beginPath(); c.roundRect(X - 52, Y - 59, 104, 92, 8); c.clip(); S.box(X - 52, Y - 59, 104, 92, 0, '#122536'); D.icon(id, X, Y - 12, 0.225, S.clock); c.restore(); S.text(SHORTN[id], X, Y + 48, SHORTN[id].length > 14 ? 12.5 : 14, '#fff', 'center', 700); if (bad) { S.dot(X + 44, Y - 52, 13, '#ff6b52'); S.text('✗', X + 44, Y - 51, 18, '#fff', 'center', 800); }
      }));
    },
    side() {
      const e = wrongs(), has = k => R.rule.includes(k), signs = a => `<div class="chips">${a.map(s => `<button type="button" class="chip" data-rule="${s.k}" aria-pressed="${has(s.k)}">${s.name}</button>`).join('')}</div>`, names = a => (a.length ? list(a.map(k => SHORTN[k])) : 'none');
      let h = `<h2>Build a rule</h2><p>Choose signs to make a rule for <b>chemical</b> changes. The rule sorts all 14 changes. A red card with a cross is in the wrong place.</p><p><b>Goal:</b> zero wrong. Every candle has some wax that burns, so it belongs with the chemical changes.</p><h3>It’s chemical if…</h3>${signs(M.SIGNS)}`;
      if (unlocked()) h += `<p class="small" style="margin:10px 0 0"><b>New:</b> two things that you can only find out by <b>testing</b>.</p>${signs(M.CHECKS)}`;
      if (!R.rule.length) return h + '<p class="small muted">Click a sign to add it. Click it again to take it out.</p>';
      if (R.rule.length > 1) h += `<h3>How many must be true?</h3>${chips('need', R.need, [['any', 'Any one of them'], ...(R.rule.length > 2 ? [['two', 'At least two']] : []), ['all', 'All of them']])}`;
      h += fb(e.n ? 'info' : 'good', `<b>${sentence()}</b><br><b>${e.n ? e.n + ' wrong.' : 'Zero wrong!'}</b><br>Called chemical, but isn’t: ${names(e.in)}.<br>Chemical, but missed: ${names(e.out)}.`) + row(btn('data-clear="1"', 'Clear my rule', true));
      if (e.n) {
        const only = R.rule.length === 1 && R.rule[0];
        if (only === 'undo') h += '<p><b>So close!</b> You can’t un-smash a glass or un-mix paint. Are they new substances?</p>';
        else if (e.in.length) h += `<p class="small"><b>What beat your rule?</b> Look at the ${SHORTN[e.in[0]]}. ${C[e.in[0]].end}</p>`;
        if (!unlocked()) h += `<p class="small muted">Try at least three different rules. You have tried ${R.tried.size}.</p>`;
        else if (!has('fresh') && R.tried.size > 7) h += '<p class="small"><b>Hint:</b> no list of signs can get all 14 right. What did you find out in activity 2 that you couldn’t see by just watching?</p>';
        else if (has('fresh')) h += '<p class="small"><b>Hint:</b> try “a new substance is made” with no signs at all.</p>';
        return h;
      }
      h += `<div class="done"><h3>You found it.</h3><p>A change is chemical if <b>a new substance is made</b>.${has('undo') ? ' Take out “you can’t get it back”. The rule still works, so you don’t need it. In the case files, you will meet a change that breaks it.' : ''} We checked every rule that you can make from the signs, and they all get at least one wrong.</p></div><h3>So what are the signs good for?</h3>${chips('why', R.why, [['none', 'Nothing. Ignore them'], ['clue', 'They tell you when to look more closely'], ['proof', 'Three signs together are proof']], { stack: true })}`;
      if (R.why && R.why !== 'clue') h += fb('bad', R.why === 'none' ? 'Every chemical change here had at least one sign. They are still useful.' : 'Boiling water has bubbles, a sound and a temperature change. That is three signs, and it is still water.');
      if (R.why === 'clue') h += fb('good', 'Yes. Signs are clues. When you see them, ask <b>“is it still the same substance?”</b> and test it.') + row(btn('data-mode="zoom"', 'Next: zoom in'));
      return h;
    },
    click(d) { if (d.rule) { R.rule = R.rule.includes(d.rule) ? R.rule.filter(k => k !== d.rule) : [...R.rule, d.rule]; R.why = null; } if (d.need) R.need = d.need; if (d.clear) { R.rule = []; R.why = null; } if (R.rule.length < 2 || (R.rule.length < 3 && R.need === 'two')) R.need = 'any'; if ((d.rule || d.need) && R.rule.length) R.tried.add([...R.rule].sort().join() + R.need); if (d.why) R.why = d.why; },
  };

  // ---- 4. Zoom in ---------------------------------------------------------------------------------------------------
  const ZID = Object.keys(M.ZOOMS), ORDER = { boil: ['joined', 'moved', 'gone'], sugar: ['gone', 'joined', 'moved'], candle: ['gone', 'moved', 'joined'], bicarb: ['joined', 'gone', 'moved'], wool: ['moved', 'joined', 'gone'] }, right = id => (M.isChemical(id) ? 'joined' : 'moved');
  const OPT = { moved: 'The same groups, in new places', joined: 'The same atoms, joined in new groups', gone: 'Some of the atoms have gone' };
  const Q = {}, openZ = id => Object.assign(Q, { id, pick: null, p: 0, on: false, over: false, left: [], right: [], msg: '', ok: false }), zdone = new Set(); openZ(startAt('zoom', ZID));
  const zoomMode = {
    draw(dt) {
      const id = Q.id; if (Q.on) { Q.p = Math.min(1, Q.p + dt / 9); if (Q.p >= 1) { Q.on = false; Q.over = true; S.render(); } } D.begin();
      if (!Q.on && !Q.over) {
        title(`${C[id].name}: what will the particles do?`); Z.draw(S, Z.items(id, 0, S.clock), 500, 190, 1.06); D.chip('before', 260, 190, { size: 22 });
        ORDER[id].forEach((k, i) => { const x = 175 + i * 325; if (Q.pick === k) S.box(x - 158, 342, 316, 286, 14, '#ffd166'); else S.box(x - 158, 342, 316, 286, 14, '#22384c'); Z.draw(S, Z.option(id, k), x, 472, 1.12); S.text('ABC'[i], x, 610, 26, Q.pick === k ? '#1b2b3a' : '#fff', 'center', 800); });
      } else { title(C[id].name); const now = Z.items(id, Q.p, S.clock); Z.draw(S, now, 500, 285, 2.12); D.chip(Q.over ? 'after' : 'changing…', 110, 90, { size: 22 }); Z.tally(S, now, 500, 556, 800); if (S.on('labels')) D.chip('atoms in the box', 110, 556, { size: 18 }); }
    },
    side() {
      const id = Q.id, z = M.ZOOMS[id], chem = M.isChemical(id); let h = `${chips('item', id, ZID.map(k => [k, (zdone.has(k) ? '✓ ' : '') + C[k].name]))}<h2>${C[id].name}</h2>`;
      if (!Q.over) h += `<p>${{ boil: 'Each group of three balls is one water particle: one oxygen atom (red) joined to two hydrogen atoms (white).', sugar: 'One whole sugar particle has 45 atoms, so we draw it as one shape. The small groups are water.', candle: 'The black and white groups are short pieces of wax. Real wax is a much longer chain. The red pairs are oxygen from the air.', bicarb: 'The bigger groups are vinegar and bicarb soda. Look for the purple sodium atoms.', wool: 'The brown balls are iron atoms. The red pairs are oxygen from the air.' }[id]}</p><h3>1. Predict: which picture shows the particles afterwards?</h3>${chips('pick', Q.pick, ORDER[id].map((k, i) => [k, `${'ABC'[i]}. ${OPT[k]}`]), { stack: true, off: Q.on })}${row(btn('data-run="1"', Q.on ? 'Watch the screen…' : 'Run it', false, !Q.pick || Q.on))}`;
      if (!Q.over) return h;
      const hit = Q.pick === right(id);
      h += fb(hit ? 'good' : 'info', `${hit ? 'You predicted it. ' : 'Not what you predicted, and that is useful. '}${{ boil: 'The water particles moved far apart, but each one is still two hydrogen atoms and one oxygen atom.', sugar: 'The sugar particles spread out between the water particles. Each one is still whole.', candle: 'The groups broke up, and the atoms joined in new ways. Now there are carbon dioxide and water particles.', bicarb: 'The atoms swapped partners. Look for the carbon dioxide: one black atom between two red ones.', wool: 'The oxygen pairs split up and joined with the iron.' }[id]}`)
        + `<p class="small">Count the atoms. There are the same number of each kind as at the start. ${chem ? '<b>Chemical change: the same atoms, in new groups.</b>' : '<b>Physical change: the same groups, in new places.</b>'}</p>` + row(btn('data-run="1"', 'Watch it again', true));
      const pool = (side, name) => `<p class="small" style="margin:8px 0 0"><b>${name}</b></p><div class="chips">${z.pool.map(x => `<button type="button" class="chip" data-${side}="${x}" aria-pressed="${Q[side].includes(x)}" ${Q.ok ? 'disabled' : ''}>${x}</button>`).join('')}</div>`;
      h += `<h3>2. Finish the word equation</h3><p class="small">Choose every substance that belongs on each side.</p>${pool('left', 'Before (reactants)')}${pool('right', 'After (products)')}<div class="fb info"><b>${Q.left.join(' + ') || '…'} → ${Q.right.join(' + ') || '…'}</b></div>`;
      if (!Q.ok) return h + row(btn('data-check="1"', 'Check', false, !Q.left.length || !Q.right.length)) + (Q.msg ? fb('bad', Q.msg) : '');
      h += fb('good', `<b>${z.line}</b><br>${chem ? 'The names on the right are different. New substances were made.' : 'The names are the same on both sides. Nothing new was made, so this is <b>not</b> a reaction.'}${id === 'wool' ? ' Real rust has some water in it too.' : ''}`);
      const nx = ZID.find(k => !zdone.has(k)); return h + (nx ? row(btn(`data-item="${nx}"`, `Next: ${low(C[nx].name)}`)) : '<div class="done"><h3>You have looked inside all five.</h3><p>In every one, no atoms were made or lost. The only question is whether they are in new groups.</p></div>' + row(btn('data-mode="predict"', 'Next: predict and test')));
    },
    click(d) {
      if (d.item) openZ(d.item); if (d.pick && !Q.over && !Q.on) Q.pick = d.pick; if (d.run && Q.pick && !Q.on) { Q.p = 0; Q.on = true; }
      ['left', 'right'].forEach(s => { if (d[s] && !Q.ok) { Q[s] = Q[s].includes(d[s]) ? Q[s].filter(x => x !== d[s]) : [...Q[s], d[s]]; Q.msg = ''; } });
      if (d.check) { const z = M.ZOOMS[Q.id], l = M.same(Q.left, z.left), r = M.same(Q.right, z.right); Q.ok = l && r; if (Q.ok) zdone.add(Q.id); else Q.msg = !l && !r ? 'Check both sides. What was there before the change, and what is there after it?' : !l ? 'The right side is correct. Look at the left side. What was there at the start?' : 'The left side is correct. Look at the right side. What is in the box at the end?'; }
    },
    press(x, y) { if (!Q.on && !Q.over && y > 342) zoomMode.click({ pick: ORDER[Q.id][Math.max(0, Math.min(2, Math.floor((x - 12) / 325)))] }); },
  };

  // ---- 5. Predict and test ---------------------------------------------------------------------------------------
  const predict = window.Poe.predict({ title: 'Predict and test', rounds: window.ChangeRounds, done: ['you tested seven everyday changes', 'You kept asking the same question: is it still the same substance? Next, see if you can win an argument with it.'], next: ['Next: case files', 'cases'] });

  // ---- 6. Case files ----------------------------------------------------------------------------------------------
  const G = { i: 0, end: false }, blank = () => ({ seen: false, p: 0, on: false, did: [], key: null, q: 0, run: false, v: null, extra: null, text: ['', '', ''], shown: false }), files = M.CASES.map(blank);
  const cn = parseInt(url.get('case'), 10); if (cn >= 1 && cn <= M.CASES.length) G.i = cn - 1;
  const strong = (c, f) => f.did.filter(k => c.tests.find(t => t[0] === k)[3]).length, allowed = (c, f) => (f.did.length < 2 || strong(c, f) === 0);
  const caseMode = {
    draw(dt) {
      if (G.end) { D.begin(); D.bench(); title('Case closed'); [['bicarb', 180], ['candle', 500], ['clear', 820]].forEach(([id, x]) => D.icon(id, x, 330, 0.56, S.clock)); return; }
      const c = M.CASES[G.i], f = files[G.i]; if (f.on) { f.p = Math.min(1, f.p + dt / 8); if (f.p >= 1) { f.on = false; f.seen = true; S.render(); } } if (f.run) { f.q = Math.min(1, f.q + dt / 6); if (f.q >= 1) { f.run = false; if (!f.did.includes(f.key)) f.did.push(f.key); S.render(); } }
      if (c.id === 'ice' && f.v === c.kind && !f.run) { D.begin(); D.bench(); D.graphs(1); title('Where did the heat come from?'); return; }
      D.file(c.id, f.key, f.key ? f.q : f.p, S.clock); const t = c.tests.find(x => x[0] === f.key); title(t ? t[1] : c.title);
    },
    side() {
      if (G.end) return '<h2>Case files</h2>' + S.finished('you closed all four cases', 'You judged claims by their evidence. One case was a chemical change that can be undone, and one gave off light without getting hot. The question still worked every time: is it the same stuff, or new stuff?');
      const c = M.CASES[G.i], f = files[G.i]; let h = `${chips('case', G.i, M.CASES.map((x, i) => [i, `${files[i].shown ? '✓ ' : ''}${i + 1}. ${x.title}`]))}<h2>${c.title}</h2><blockquote>“${c.claim}”</blockquote><p>${c.about}</p>`;
      if (!f.seen) return h + row(btn('data-see="1"', f.on ? 'Watch the screen…' : 'Watch what happened', false, f.on));
      const can = allowed(c, f), left = Math.max(1, 2 - f.did.length);
      h += `<h3>1. Choose your tests</h3><p class="small">${can ? (f.did.length < 2 ? `You only have time for two. Which ones could settle it? You have ${left} left.` : 'Neither of those can settle it. You can have one more.') : 'You have used your tests.'}</p><div class="chips stack">${c.tests.map(t => `<button type="button" class="chip" data-ct="${t[0]}" aria-pressed="${f.key === t[0]}" ${f.run || (!can && !f.did.includes(t[0])) ? 'disabled' : ''}>${f.did.includes(t[0]) ? '✓ ' : ''}${t[1]}</button>`).join('')}</div>`;
      if (f.run) return h + '<p class="small muted">Watch the screen…</p>';
      h += f.did.map(k => { const t = c.tests.find(x => x[0] === k); return `<div class="fb ${t[3] ? 'good' : 'info'}"><b>${t[2]}</b><br>${t[4]}</div>`; }).join('');
      if (can) return h;
      h += `<p class="small">${strong(c, f) >= 2 ? 'Both of your tests gave strong evidence.' : 'One of your tests gave strong evidence. The other one couldn’t settle it.'}</p><h3>2. What kind of change is it?</h3>${chips('cv', f.v, M.VERDICTS.slice(0, 2), { stack: true, off: f.v === c.kind })}`;
      if (!f.v) return h; if (f.v !== c.kind) return h + fb('bad', c.kind === 'physical' ? 'Look at your evidence. Is there anything there that wasn’t there before?' : 'Look at your evidence. Does it still act like the stuff you started with?');
      h += fb('good', 'Your evidence supports that.') + `<h3>3. ${c.extra[0]}</h3>${chips('cx', f.extra, c.extra[1], { stack: true, off: f.extra === c.extra[2] })}`;
      if (!f.extra) return h; if (f.extra !== c.extra[2]) return h + fb('bad', c.extra[4]);
      h += fb('good', c.extra[3]) + `<h3>4. Write your answer to the claim</h3>${[['My claim', 'It is a … change.'], ['My evidence', 'When I tested it, …'], ['My reasoning', 'This means that … because …']].map(([a, b], i) => `<label class="think">${a}<textarea data-cer="${i}" rows="2" placeholder="${b}">${esc(f.text[i])}</textarea></label>`).join('')}`;
      if (!f.shown) return h + row(btn('data-model="1"', 'Compare with ours'));
      return h + fb('info', `<b>Claim:</b> ${c.model[0]}<br><b>Evidence:</b> ${c.model[1]}<br><b>Reasoning:</b> ${c.model[2]}`) + '<p class="small">Did you say what the test showed, and why it matters? Add anything that you missed.</p>' + row(G.i < M.CASES.length - 1 ? btn(`data-case="${G.i + 1}"`, 'Next case') : btn('data-close="1"', 'Finish'));
    },
    input(el) { if (el.dataset.cer !== undefined) files[G.i].text[+el.dataset.cer] = el.value; },
    click(d) {
      const c = M.CASES[G.i], f = files[G.i]; if (d.case !== undefined) { G.i = +d.case; return; } if (d.again) { files.forEach((_, i) => { files[i] = blank(); }); G.i = 0; G.end = false; return; } if (d.close) { G.end = true; return; }
      if (d.see && !f.on) { f.p = 0; f.on = true; } if (d.ct && !f.run && (allowed(c, f) || f.did.includes(d.ct))) Object.assign(f, { key: d.ct, q: 0, run: true }); if (d.cv && f.v !== c.kind) f.v = d.cv; if (d.cx && f.extra !== c.extra[2]) f.extra = d.cx; if (d.model) f.shown = true;
    },
  };

  S.start({ modes: { start: window.Lesson.tab(intro, ['Start watching', 'data-mode="watch"']), watch, test: testMode, rule: ruleMode, zoom: zoomMode, predict, cases: caseMode } });
})();
