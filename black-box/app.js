// Black Box Circuits: the screen. Physics and puzzles are in model.js, pictures in draw.js.
(function () {
  'use strict';
  const M = window.BoxModel, D = window.BoxDraw, $ = id => document.getElementById(id), url = new URLSearchParams(location.search), MODES = ['start', 'lineup', 'build', 'friend'];
  const whole = (k, lo, hi, other) => { const v = Math.round(+url.get(k)); return url.get(k) && v >= lo && v <= hi ? v : other; }, N = x => M.NAMES[x];
  let mode = MODES.includes(url.get('mode')) ? url.get('mode') : 'start', G = null, step = 0, S = null, focus = null;
  const level = { lineup: mode === 'lineup' ? whole('level', 1, M.LINEUP.length, 1) - 1 : 0, build: mode === 'build' ? whole('level', 1, M.BUILD.length, 1) - 1 : 0, friend: 0 };
  let units = url.get('meter') === 'amps' ? 'amps' : 'ohms', setNo = 0;
  let stars = {}; try { stars = JSON.parse(localStorage.getItem('black-box-stars')) || {}; } catch (e) { stars = {}; }
  const keep = (id, n) => { if (n > (stars[id] || 0)) { stars[id] = n; try { localStorage.setItem('black-box-stars', JSON.stringify(stars)); } catch (e) { /* stars last until the page closes */ } } };
  const random = () => 1 + Math.floor(Math.random() * 999);

  // ---- small builders ----
  const btn = (act, label, ghost, off) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-act="${act}" ${off ? 'disabled' : ''}>${label}</button>`;
  const chips = (key, value, l) => `<div class="chips">${l.map(([v, t]) => `<button type="button" class="chip" data-set="${key}" data-value="${v}" aria-pressed="${String(v) === String(value)}">${t}</button>`).join('')}</div>`;
  const fb = (kind, t) => `<div class="fb ${kind}" role="status">${t}</div>`, s = n => (n === 1 ? '' : 's');
  const starRow = n => `<div class="stars" role="img" aria-label="${n} out of 3 stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></div>`;
  const meter = () => (mode === 'start' ? 'ohms' : G.fixed || units), unit = m => (m === 'ohms' ? 'Ω' : 'A');
  const value = (m, v) => (m === 'lamp' ? `lamp ${v}` : v === 'OL' ? 'OL (no path)' : v === 'HI' ? 'HI (short circuit)' : `${v} ${unit(m)}`);
  const pair = r => (G && G.oneWay ? `red on ${N(r.p)}, black on ${N(r.q)}` : `${N(r.p)} to ${N(r.q)}`);
  const reading = (c, r) => ({ p: r.p, q: r.q, show: M.show(c, meter(), r.p, r.q) }), readings = () => G.tests.map(t => reading(G.truth, t));
  const diode = '<svg viewBox="-34 -26 68 52" aria-hidden="true"><path d="M-34 0H34M-16 -20V20L16 0ZM17 -21V21" fill="#fff" stroke="#22303f" stroke-width="5" stroke-linejoin="round"/></svg>';

  // The written working for one reading of one circuit.
  function working(c, r) {
    const m = meter(), R = M.solve(c, r.p, r.q).R;
    if (m === 'lamp') return R === Infinity ? `There is no path from ${N(r.p)} to ${N(r.q)}, so the lamp would stay off.` : `There is a path from ${N(r.p)} to ${N(r.q)}, so the lamp would light.`;
    const l = M.explain(c, r.p, r.q).join(' '); if (m === 'ohms' || R === Infinity) return l;
    return R < 0.5 ? `${l} That much current trips the cut-out.` : `${l} Current = 12 V ÷ ${Math.round(R * 10) / 10} Ω = ${(12 / R).toFixed(2)} A.`;
  }

  // ---- starting a box ----
  function begin(kind, seed, made) {
    const lv = made ? made.level : level[kind], L = (kind === 'lineup' ? M.LINEUP : M.BUILD)[lv], b = made || (kind === 'lineup' ? M.lineup(lv, seed) : M.build(lv, seed));
    G = { kind, level: lv, seed, L, inside: b.inside, fixed: L.meter, set: b.set, truth: kind === 'lineup' ? b.suspects[b.answer] : b.circuit, answer: b.answer, list: kind === 'lineup' ? b.suspects : M.universe(lv, b.set), tests: [], out: new Set(), placed: b.set ? b.set.map(() => null) : [], sel: null, wrong: 0, msg: null, done: null, red: null, black: null, live: false };
    G.oneWay = M.oneWay(G.truth); if (G.truth.n === 2) { G.red = 0; G.black = 1; }
  }
  const again = () => (G.code ? begin('friend', 0, M.unpack(G.code)) : begin(G.kind, G.seed));

  // ---- the box and the meter ----
  function drawRig() {
    const start = mode === 'start', st = STEPS[step], c = start ? st.c : G.truth, st0 = start ? S : G, m = meter(), open = start ? !st.shut : !!G.done, ready = st0.red !== null && st0.black !== null;
    const r = ready ? { p: st0.red, q: st0.black } : null, known = ready && (st0.live || (!start && G.tests.some(t => same(t, r)))), v = known ? M.show(c, m, r.p, r.q) : null;
    const now = open && known ? M.solve(c, r.p, r.q) : null, one = !start && G.oneWay;
    const screen = m === 'lamp' ? D.lamp(v === null ? null : v === 'on') : D.digits(v === null ? '---' : v) + `<span>${unit(m)}</span>`;
    const lead = `${st0.red === null ? 'Tap a terminal to connect the <span class="lead r">red</span> lead.' : st0.black === null ? `<span class="lead r">Red</span> is on ${N(st0.red)}. Tap another terminal for the <span class="lead k">black</span> lead.` : `<span class="lead r">Red</span> is on ${N(st0.red)} and <span class="lead k">black</span> is on ${N(st0.black)}.${v === 'OL' ? ' <b>OL means there is no path.</b>' : v === 'HI' ? ' <b>Short circuit: the cut-out tripped.</b>' : ''}`}`;
    const book = start ? '' : `<div class="book"><h3>Your readings: ${G.tests.length}</h3>${G.tests.length ? `<table>${readings().map((t, i) => `<tr><td>${i + 1}</td><td>${pair(t).replace(/^r/, 'R')}</td><td>${value(m, t.show)}</td></tr>`).join('')}</table>` : '<p class="small muted">Nothing yet.</p>'}${m === 'amps' ? '<p class="small muted" style="margin:6px 0 0">The meter pushes with 12 V. Resistance = 12 ÷ current.</p>' : ''}</div>`;
    $('rig').innerHTML = `${start ? '' : `<p><b>${G.code ? 'Your friend’s box' : `Box ${G.seed}`}.</b> Inside: ${G.inside}.</p>`}${D.bench(c, { open: open && !st0.opening, opening: open && st0.opening, red: st0.red, black: st0.black, I: now && now.I, label: start ? '' : G.code ? 'Friend’s box' : `Box ${G.seed}` })}
      <div class="meter"><div class="screen">${screen}</div><div class="keys">${btn('measure', 'Measure', false, !ready || known)}${one ? btn('swap', 'Swap leads', true, !ready) : ''}</div><p class="where">${lead}${open && known && now.R !== Infinity ? ' The orange dots show the current.' : ''}${!start && G.done && !known ? ' The box is solved, so extra readings are free.' : ''}</p></div>${book}`;
    st0.opening = false;
  }
  const same = (t, r) => (t.p === r.p && t.q === r.q) || (!(G && G.oneWay) && t.p === r.q && t.q === r.p);
  function post(i) {
    const t = mode === 'start' ? S : G; t.live = false;
    if (t.red === i) t.red = null; else if (t.black === i) t.black = null; else if (t.red === null) t.red = i; else if (t.black === null) t.black = i; else { t.red = i; t.black = null; }
  }
  function measure() {
    if (mode === 'start') { S.live = true; S.measured = true; return; }
    G.live = true; if (!G.done) { G.tests.push({ p: G.red, q: G.black }); G.msg = null; }
  }

  // ---- judging an answer ----
  function judge(c, name) {
    const all = readings(), bad = all.find(r => M.show(c, meter(), r.p, r.q) !== r.show), m = meter();
    if (M.signature(c, m) === M.signature(G.truth, m)) {
      const fit = M.stillFit(G.list, m, all), e = M.expert(G.list, m, G.truth), sure = M.behaviours(fit, m) === 1;
      const lean = G.tests.length <= e.length && !G.wrong, n = !sure ? 1 : lean ? 3 : 2;
      G.done = { sure, e, n, mine: c, other: sure ? null : fit.find(x => M.signature(x, m) !== M.signature(G.truth, m)), fits: M.behaviours(fit, m) };
      G.opening = true; G.msg = null; G.live = false; G.sel = null; if (!G.code) keep(G.kind + G.level, n); return true;
    }
    G.wrong++;
    G.msg = ['bad', bad ? `<b>The box stays shut.</b> ${name} doesn’t match your reading for ${pair(bad)}. ${working(c, bad)} The meter showed ${value(m, bad.show)}.` : `<b>The box stays shut.</b> ${name} fits ${all.length ? 'every reading you took' : 'what you know so far'}, but it isn’t what’s inside. More than one circuit fits, so you need another reading.`];
    return false;
  }
  function openLineup() {
    const i = G.list.findIndex((_, k) => !G.out.has(k)); if (judge(G.list[i], `Suspect ${i + 1}`)) return;
    G.out = new Set([i]); G.msg[1] += ` Everyone except suspect ${i + 1} is back in the line-up.`;
  }
  function checkCrosses() {
    const all = readings(), m = meter(), wrong = [...G.out].find(i => M.fits(G.list[i], m, all)), extra = G.list.filter((c, i) => !G.out.has(i) && !M.fits(c, m, all)).length;
    if (!all.length) G.msg = ['info', 'Take a reading first. Until then, every suspect fits.'];
    else if (wrong !== undefined) { const r = all[all.length - 1]; G.msg = ['bad', `Bring back suspect ${wrong + 1}. It fits ${all.length > 1 ? 'all your readings' : 'your reading'}. For ${pair(r)}: ${working(G.list[wrong], r)}`]; }
    else if (extra) G.msg = ['info', `Everything you crossed off is right. ${extra} more suspect${s(extra)} can go too.`];
    else G.msg = ['good', G.list.length - G.out.size === 1 ? 'Only one suspect fits. Open the box!' : 'All correct. Every suspect left fits your readings, so you need another reading.'];
  }
  const mine = () => ({ n: G.L.n, kind: G.L.kind, parts: M.placedParts(G.L.n, G.L.kind, G.set, G.placed) });
  const complete = () => { const c = mine(); return c.parts.includes(null) ? 'Put every part on the drawing first.' : !M.legal(c.n, c.parts) ? 'The hidden joint only leads to one terminal, so it does nothing. Join it to another terminal, or leave it empty.' : ''; };

  // ---- the right-hand side of a game ----
  function setup() {
    const list = mode === 'lineup' ? M.LINEUP : M.BUILD, id = mode === 'lineup' ? 'lineup' : 'build';
    return `<div class="setup">${chips('level', level[mode], list.map((l, i) => { const n = mode === 'friend' ? 0 : stars[id + i] || 0; return [i, `${mode === 'friend' ? '' : `${i + 1}. `}${l.name}${n ? ` <span class="st" aria-label="${n} star${s(n)}">${'★'.repeat(n)}</span>` : ''}`]; }))}<p class="small muted" style="margin:4px 0">${list[level[mode]].about}</p>${list[level[mode]].meter ? '' : `<div class="field small"><span>Meter shows:</span>${chips('units', units, [['ohms', 'resistance (Ω)'], ['amps', 'current from 12 V (A)']])}</div>`}</div>`;
  }
  function result() {
    const d = G.done, n = G.tests.length, k = d.e.length, twin = G.kind !== 'lineup' && !M.same(d.mine, G.truth), list = readings();
    const last = level[G.kind] === (G.kind === 'lineup' ? M.LINEUP : M.BUILD).length - 1;
    return `<div class="done"><h2>${d.sure ? 'Case closed!' : 'Right, but was it luck?'}</h2>${starRow(d.n)}<ul class="marks"><li>✓ You found the circuit.</li><li>${d.sure ? '✓ Your readings prove it. Nothing else fits.' : `☐ Your readings didn’t prove it. ${d.fits - 1} other circuit${s(d.fits - 1)} fit${d.fits === 2 ? 's' : ''} them too.`}</li><li>${d.n === 3 ? '✓' : '☐'} You used ${n} reading${s(n)}${G.wrong ? ` and ${G.wrong} wrong answer${s(G.wrong)}` : ''}. The expert needed ${k}.${d.n === 3 && n < k ? ' You beat the expert!' : ''}</li></ul>
      ${d.other ? `<div class="twins"><figure><figcaption>This one fits your readings too</figcaption>${D.card(d.other)}</figure></div>` : ''}
      ${twin ? `<p><b>Your drawing isn’t the same as the inside, but you’re right.</b> The two circuits act the same from every terminal, so no meter could ever tell them apart.</p><div class="twins"><figure><figcaption>Yours</figcaption>${D.card(d.mine)}</figure><figure><figcaption>Inside the box</figcaption>${D.card(G.truth)}</figure></div>` : ''}
      <div class="row">${G.code ? btn('again', 'Try it again') + btn('make', 'Make a box', true) : btn('new', 'New box') + (d.n < 3 ? btn('again', 'Same box again', true) : '') + (last ? '' : btn('up', 'Next level', true))}</div>
      ${last && d.n > 1 && !G.code ? `<p>That was the last level. ${G.kind === 'lineup' ? 'Next, try <b>Draw it yourself</b>, where there are no suspects to help you.' : 'You can find out what’s inside something without ever opening it. Now try to <b>stump a friend</b>.'}</p>` : ''}</div>
      <details><summary>Why did the meter show that?</summary><ol>${list.map(r => `<li><b>${pair(r).replace(/^r/, 'R')}: ${value(meter(), r.show)}.</b> ${working(G.truth, r)}</li>`).join('') || '<li>You took no readings.</li>'}</ol></details>
      <details><summary>How the expert did it</summary><ol>${d.e.map(e => `<li><b>${pair(e).replace(/^r/, 'R')}: ${value(meter(), e.show)}.</b> This reading could split ${e.before} circuits into ${e.groups.length} groups (the biggest had ${e.groups[0]}). It left ${e.left}.</li>`).join('')}</ol><p class="small muted">The expert always picks the reading that keeps the biggest group as small as possible. A reading that gives the same answer for every suspect tells you nothing.</p></details>
      <p class="small muted">The box is open now. Move the leads and measure again to watch the current.</p>`;
  }
  function drawLineup() {
    const left = G.list.length - G.out.size, only = left === 1 ? G.list.findIndex((_, i) => !G.out.has(i)) + 1 : 0;
    const wall = `<div class="wall ${G.list.length < 10 ? 'few' : ''}">${G.list.map((c, i) => `<button type="button" class="suspect ${G.out.has(i) ? 'out' : ''} ${G.done && i === G.answer ? 'it' : ''}" data-suspect="${i}" aria-pressed="${G.out.has(i)}" aria-label="Suspect ${i + 1}: ${D.words(c)}${G.out.has(i) ? ', crossed off' : ''}" ${G.done ? 'disabled' : ''}><b>${i + 1}</b>${D.card(c)}</button>`).join('')}</div>`;
    $('side').innerHTML = setup() + (G.done ? result() : `<p class="say">One of these ${G.list.length} circuits is in the box. Take a reading, then <b>tap each suspect that would give a different reading</b> to cross it off. ${G.fixed === 'lamp' ? 'The lamp lights if there is a path.' : 'Numbers on the parts are in ohms.'}</p>${G.msg ? fb(...G.msg) : ''}
      <div class="row" style="margin:0 0 10px">${btn('open', only ? `Open the box: it’s suspect ${only}` : `Open the box (${left} suspects left)`, false, !only)}${btn('check', 'Check my crosses', true)}${G.out.size ? btn('reset', 'Bring everyone back', true) : ''}</div>`) + wall;
  }
  const tray = () => `<div class="tray">${G.set.map((x, i) => (G.placed[i] ? '' : `<button type="button" class="chip" data-pick="${i}" aria-pressed="${G.sel === i}">${x === 'd' ? `${diode} Diode` : `${x} Ω`}</button>`)).join('')}${G.placed.every(Boolean) ? '<span class="muted">Every part is on the drawing.</span>' : ''}${G.set.some((x, i) => x === 'd' && G.placed[i]) ? btn('flip', 'Flip the diode', true) : ''}${G.placed.some(Boolean) ? btn('clear', 'Clear', true) : ''}</div>`;
  const how = '<p class="small muted">Choose a part, then tap a dotted line to put it there. Tap a part on the drawing to take it off. Two parts can share a line.</p>';
  function drawBuild() {
    $('side').innerHTML = (G.code ? '' : setup()) + (G.done ? result() : `<p class="say">Use readings to work out where each part goes, then draw it. Every part is used.${G.L.kind === 'joint' ? ' The dot in the middle is a <b>hidden joint</b>. It might not be used, and you can’t put a lead on it.' : ''}</p>${tray()}${how}${G.msg ? fb(...G.msg) : ''}${D.builder(G.L.n, G.L.kind, G.set, G.placed, G.sel)}
      <div class="row">${btn('open', 'Open the box', false, !!complete())}${btn('count', 'How many circuits still fit?', true)}</div>${G.placed.every(Boolean) && complete() ? fb('info', complete()) : ''}`);
  }
  function count() {
    const m = meter(), n = M.behaviours(M.stillFit(G.list, m, readings()), m);
    G.msg = ['info', n === 1 ? 'Only one kind of circuit fits your readings. You have enough to work it out.' : `${n} different circuits still fit your readings.`];
  }

  // ---- stump a friend ----
  let maker = null;
  function newMaker() { const L = M.BUILD[level.friend]; setNo = Math.min(setNo, L.sets.length - 1); maker = true; G = { kind: 'friend', making: true, L, set: L.sets[setNo], placed: L.sets[setNo].map(() => null), sel: null, msg: null, fixed: L.meter }; }
  function drawMaker() {
    const L = G.L, c = mine();
    $('rig').innerHTML = `<h2>Make a box</h2><p>Hide a circuit, then challenge someone to work it out.</p><ol><li>Choose a kind of box and the parts.</li><li>Put every part on the drawing.</li><li>Lock it. Pass your screen over, or send the link.</li></ol><h3 style="color:var(--gold)">How to make it tricky</h3><ul><li>Put a part on a dead end, where most readings miss it.</li><li>Put two parts side by side on one line.</li>${L.kind === 'joint' ? '<li>Use the hidden joint.</li>' : ''}</ul>`;
    if (G.locked) {
      const link = `${location.origin === 'null' ? '' : location.origin + location.pathname}?mode=friend&code=${G.locked}`;
      $('side').innerHTML = `<h2>The box is locked</h2>${fb('good', 'Your circuit is hidden. Pass the screen to your friend, or send them this link.')}<label class="small" for="link">Link to this box</label><input class="link" id="link" readonly value="${link}"><div class="row">${btn('play', 'I’m the tester. Start!')}${btn('copy', G.copied ? 'Copied' : 'Copy the link', true)}${btn('unlock', 'Go back and change it', true)}</div>`; return;
    }
    $('side').innerHTML = `${setup().replace(/<div class="field small">.*?<\/div><\/div>/, '')}<h3>Parts</h3>${chips('parts', setNo, L.sets.map((x, i) => [i, x.map(y => (y === 'd' ? 'diode' : y + ' Ω')).join(', ')]))}${tray()}${how}${D.builder(L.n, L.kind, G.set, G.placed, G.sel)}<div class="row">${btn('lock', 'Lock the box', false, !!complete())}</div>${c.parts.includes(null) ? '' : complete() ? fb('info', complete()) : ''}`;
  }

  // ---- Start here ----
  const r = (a, b, x) => ({ k: 'r', r: x, a, b }), T = M.fromTree;
  const EX = [{ n: 3, parts: [r(0, 1, 12), r(1, 2, 12)] }, { n: 3, parts: [r(0, 1, 12), r(0, 2, 12)] }, { n: 3, parts: [r(0, 2, 12), r(2, 1, 12)] }, { n: 3, parts: [r(0, 1, 12), r(0, 1, 12)] }].map(c => Object.assign(c, { kind: 'side' }));
  const cards = (out, it) => `<div class="wall few">${EX.map((c, i) => `<div class="suspect ${out.includes(i) ? 'out' : ''} ${it === i ? 'it' : ''}" style="cursor:default"><b>${i + 1}</b>${D.card(c)}</div>`).join('')}</div>`;
  const STEPS = [
    { t: 'A box you can’t open', c: T(['s', ['p', 12, 12], 12]), shut: true, p: '<p>Shake a wrapped present and you can guess what’s inside without opening it. Scientists do the same with things they can’t open, such as an atom, the centre of the Earth or a living brain. They test it from the outside and work out what must be inside.</p><p>This box has a circuit inside. The brass knobs are <b>terminals</b>. They’re the only places you can connect your meter.</p>' },
    { t: 'One resistor', c: T(12), p: '<p>These practice boxes are open, so you can see how the inside links to the reading.</p><p>The meter measures <b>resistance</b> in <b>ohms (Ω)</b>. Resistance is how much a part holds back the current.</p>', task: 'Press <b>Measure</b>.', after: 'The current has to go through one 12 Ω resistor, so the meter shows 12.0 Ω. The orange dots show the current.' },
    { t: 'In series: one after the other', c: T(['s', 12, 12]), p: '<p>Now there are two 12 Ω resistors <b>in series</b>. There is only one path, so all of the current goes through both.</p>', ask: 'What will the meter show?', opts: [['6 Ω', 'That would be easier to get through than one resistor. Here the current has to push through both.'], ['12 Ω', 'That’s one resistor. The current goes through a second one as well.'], ['24 Ω', '']], ok: 2, why: 'In series, resistances add up: 12 + 12 = 24 Ω. Measure it to check.' },
    { t: 'In parallel: side by side', c: T(['p', 12, 12]), p: '<p>These two are <b>in parallel</b>. The current can split and use both paths.</p><p>Think of a supermarket. When a second checkout opens, people get through faster, even though each checkout is just as slow as before.</p>', ask: 'What will the meter show?', opts: [['24 Ω', 'That’s series, where the current has to go through both. Here it can share.'], ['12 Ω', 'That’s one path on its own. A second path makes it easier for current to get through.'], ['6 Ω', '']], ok: 2, why: 'Two equal paths let through twice the current, so the resistance halves: 12 ÷ 2 = 6 Ω. For any resistors, 1/R = 1/R₁ + 1/R₂. Two in parallel are always less than the smaller one.' },
    { t: 'Dead ends don’t count', c: Object.assign({ kind: 'side' }, { n: 3, parts: [r(0, 1, 12), r(1, 2, 6)] }), p: '<p>This box has three terminals. The meter only finds paths between the two terminals you connect.</p>', ask: 'Red is on A and black is on B. What will the meter show?', opts: [['18 Ω', 'The 6 Ω resistor only leads to C, and nothing is connected there.'], ['12 Ω', ''], ['4 Ω', 'That would be parallel. The 6 Ω resistor doesn’t go back to A.']], ok: 1, why: 'The 6 Ω resistor is on a dead end, so no current goes through it. Measure A to B, then try A to C.' },
    { t: 'No path at all', c: Object.assign({ kind: 'side' }, { n: 3, parts: [r(0, 1, 12)] }), p: '<p>Sometimes nothing joins two terminals. A real multimeter then shows <b>OL</b>, which stands for overload: the resistance is too big to measure.</p><p>OL is still a useful clue. It rules out every circuit that has a path there.</p>', task: 'Put the leads on <b>A and C</b>, then measure.', want: [0, 2], after: 'OL. There is no path from A to C.' },
    { t: 'Worked example: the first reading', c: EX[2], shut: true, p: `<p>One of these four circuits is in the box. We measure A to B and get <b>24.0 Ω</b>. Which suspects can’t give 24 Ω?</p>${cards([0, 1, 3])}<ul><li><b>1 and 2</b> have one 12 Ω resistor between A and B. They would read 12 Ω.</li><li><b>4</b> has two in parallel. It would read 6 Ω.</li><li><b>3</b> goes from A through C to B. 12 + 12 = 24 Ω. It fits.</li></ul><p>One reading was enough. We know it’s suspect 3 because <b>nothing else fits</b>.</p>` },
    { t: 'Worked example: an unlucky reading', c: EX[1], shut: true, p: `<p>Same four suspects, new box. This time A to B reads <b>12.0 Ω</b>. That rules out 3 and 4, but <b>1 and 2 both fit</b>.</p>${cards([2, 3])}<p>Now choose a reading that would be <b>different</b> for 1 and 2. B to C is a good one. Suspect 1 would read 12 Ω, and suspect 2 would read 24 Ω.</p><p>You could guess and be right half the time, but a guess isn’t proof.</p>` },
    { t: 'You’re ready', c: T(['p', ['s', 12, 12], 12]), shut: true, p: '<p>To get three stars:</p><ul><li>find the circuit</li><li>take enough readings to <b>prove</b> it, so nothing else fits</li><li>use no more readings than the expert.</li></ul><p>Before each reading, ask what each suspect would show. If they would all show the same thing, that reading is a waste.</p>', end: true },
  ];
  function goStep(i) { step = Math.max(0, Math.min(STEPS.length - 1, i)); const n = STEPS[step].c.n; S = { red: n === 2 || step === 4 ? 0 : null, black: n === 2 || step === 4 ? 1 : null, live: false, measured: false, pick: null, opening: false }; }
  function drawStart() {
    const t = STEPS[step], met = S.live && t.want && !t.want.every(x => x === S.red || x === S.black) ? false : S.measured;
    const quiz = t.ask ? `<h3>${t.ask}</h3>${chips('quiz', S.pick, t.opts.map((o, i) => [i, o[0]]))}${S.pick === null ? '' : S.pick === t.ok ? fb('good', t.why) : fb('bad', t.opts[S.pick][1] + ' Try again.')}` : '';
    const task = t.task ? (met && S.live ? fb('good', t.after) : fb('info', t.task)) : '';
    $('side').innerHTML = `<p class="small muted">Walkthrough: step ${step + 1} of ${STEPS.length}</p><div class="steps">${STEPS.map((x, i) => `<button type="button" data-step="${i}" aria-label="Step ${i + 1}: ${x.t}" aria-current="${i === step ? 'step' : 'false'}"></button>`).join('')}</div><h2>${t.t}</h2>${t.p}${quiz}${task}<div class="row">${step ? btn('back', 'Back', true) : ''}${t.end ? btn('go', 'Start the line-up') : btn('next', 'Next')}</div>`;
    drawRig(); if (t.shut) $('rig').querySelector('.meter').remove(); if (t.shut) $('rig').querySelectorAll('.post').forEach(x => { x.removeAttribute('role'); x.removeAttribute('tabindex'); x.style.pointerEvents = 'none'; });
  }

  // ---- everything else ----
  function render() {
    const a = document.activeElement, key = a && a.dataset ? ['act', 'set', 'step', 'post', 'line', 'take', 'pick', 'suspect'].filter(k => a.dataset[k] !== undefined).map(k => `[data-${k}="${a.dataset[k]}"]${k === 'set' ? `[data-value="${a.dataset.value}"]` : ''}`)[0] : null;
    document.querySelectorAll('nav [data-mode]').forEach(b => { if (b.dataset.mode === mode) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (mode === 'start') drawStart(); else if (G.making) drawMaker(); else { drawRig(); if (G.kind === 'lineup') drawLineup(); else drawBuild(); }
    const el = (focus && document.querySelector(focus)) || (key && document.querySelector(key)); focus = null; if (el && !el.disabled) el.focus({ preventScroll: true });
  }
  function address() {
    try { const p = new URLSearchParams({ mode }); if (mode === 'lineup' || mode === 'build') { p.set('level', G.level + 1); p.set('box', G.seed); if (!G.fixed && units === 'amps') p.set('meter', 'amps'); } if (mode === 'friend' && G.code && !G.making) p.set('code', G.code); history.replaceState(null, '', '?' + p); } catch (e) { /* a preview without an address */ }
  }
  function tab(m, seed) { mode = m; if (m === 'start') { G = null; goStep(0); } else if (m === 'friend') newMaker(); else begin(m, seed || random()); }
  function friend(code) { const b = M.unpack(code); if (!b) return false; begin('friend', 0, b); G.code = code; return true; }

  const top = () => { const el = $('side'); if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); };
  const ACT = {
    next: () => goStep(step + 1), back: () => goStep(step - 1), go: () => tab('lineup'), measure, swap: () => { [G.red, G.black] = [G.black, G.red]; G.live = false; },
    open: () => { if (G.kind === 'lineup') openLineup(); else judge(mine(), 'Your drawing'); if (G.done) setTimeout(top, 0); }, check: checkCrosses, reset: () => { G.out.clear(); G.msg = null; }, count,
    new: () => begin(G.kind, random()), again: () => { const code = G.code; again(); G.code = code; }, up: () => { level[G.kind]++; begin(G.kind, random()); }, make: newMaker,
    flip: () => { G.placed.forEach((z, i) => { if (z && G.set[i] === 'd') z.flip = !z.flip; }); G.msg = null; }, clear: () => { G.placed = G.set.map(() => null); G.sel = null; G.msg = null; },
    lock: () => { G.locked = M.pack(level.friend, setNo, mine().parts); }, unlock: () => { G.locked = null; G.copied = false; }, play: () => friend(G.locked),
    copy: () => { const box = $('link'); box.select(); const ok = () => { G.copied = true; render(); }; if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(ok, () => {}); else if (document.execCommand('copy')) ok(); },
  };
  const SET = { level: v => { level[mode] = +v; if (mode === 'friend') newMaker(); else begin(mode, random()); }, units: v => { units = v; G.msg = null; if (G.done) again(); }, parts: v => { setNo = +v; newMaker(); }, quiz: v => { S.pick = +v; } };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-mode],[data-act],[data-set],[data-step],[data-post],[data-line],[data-take],[data-pick],[data-suspect]'); if (!el || el.disabled) return; const d = el.dataset;
    if (d.mode) tab(d.mode); else if (d.act) ACT[d.act](); else if (d.set) SET[d.set](d.value); else if (d.step) goStep(+d.step); else if (d.post) post(+d.post);
    else if (d.suspect) { const i = +d.suspect; if (G.out.has(i)) G.out.delete(i); else G.out.add(i); G.msg = null; }
    else if (d.pick) { G.sel = G.sel === +d.pick ? null : +d.pick; G.msg = null; }
    else if (d.take) { G.placed[+d.take] = null; G.msg = null; }
    else if (d.line) { if (G.sel === null) G.msg = ['info', 'Choose a part first, then tap the line.']; else { G.placed[G.sel] = { line: +d.line, flip: false }; const next = G.placed.findIndex(z => !z); G.sel = next < 0 ? null : next; G.msg = null; } }
    render(); address();
  });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('svg [data-post], svg [data-line], svg [data-take]')) { e.preventDefault(); e.target.closest('[role=button]').dispatchEvent(new MouseEvent('click', { bubbles: true })); } });

  goStep(0);
  if (mode === 'friend') { if (!friend(url.get('code'))) newMaker(); } else if (mode !== 'start') tab(mode, whole('box', 1, 9999, 0));
  render(); address();
})();
