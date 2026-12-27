// F(x) Apothecary: the screen. The machines, orders and checks are in rules.js.
(function () {
  'use strict';
  const R = window.FxRules, url = new URLSearchParams(location.search), $ = id => document.getElementById(id), N = R.num;
  const MODES = ['start', 'brew', 'back', 'mystery', 'shop'], TITLE = { brew: 'Brew', back: 'Work backwards', mystery: 'Mystery machine', shop: 'Busy day' };
  const LEVEL = {
    brew: ['', 'Two machines', 'Three machines', 'Below zero', 'Squares'], back: ['', 'Two machines', 'Three machines', 'Below zero', 'Squares'],
    mystery: ['', 'One machine', 'Two machines', 'Below zero', 'Squares'], shop: ['', 'Quiet', 'Steady', 'Below zero', 'Squares'] };
  const whole = (k, lo, hi, other) => { const v = Math.floor(+url.get(k)); return v >= lo && v <= hi ? v : other; };
  let mode = MODES.includes(url.get('mode')) ? url.get('mode') : 'start', showAlg = (url.get('show') || '').includes('algebra');
  const lvl = whole('level', 1, 4, 1), level = { brew: lvl, back: lvl, mystery: lvl, shop: lvl }; let set = whole('set', 1, 9999, 1);
  let S = null, P = null, timer = 0; // S is the set of orders, P the order being filled
  const learn = { i: 0, text: '', fb: null, done: false, run: null };
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let best = {}; try { best = JSON.parse(localStorage.getItem('fx-apothecary-best')) || {}; } catch (e) { best = {}; }
  const keep = (id, n) => { if (n > (best[id] || 0)) { best[id] = n; try { localStorage.setItem('fx-apothecary-best', JSON.stringify(best)); } catch (e) { /* no storage: lasts until the page closes */ } } };

  // ---- pictures ----
  const COL = { '+': ['#8ee0a8', '#3f9b60'], '-': ['#93cdf5', '#3b7fb4'], '*': ['#ffc27a', '#cf7d25'], '/': ['#cdb2f2', '#7e55b8'], sq: ['#ff9fbe', '#c44672'] };
  const machPic = k => `<svg viewBox="0 0 82 112" aria-hidden="true"><path d="M14 4h54L54 30H28z" fill="#c07a3e" stroke="#6d3d18" stroke-width="2"/><rect x="29" y="28" width="24" height="12" fill="#8d5426"/><rect x="5" y="38" width="72" height="58" rx="11" fill="${COL[k][1]}"/><rect x="5" y="38" width="72" height="52" rx="11" fill="${COL[k][0]}"/><path d="M12 45h58" stroke="#fff" stroke-width="3" opacity=".55" stroke-linecap="round"/><circle cx="13" cy="83" r="2.6" fill="#0004"/><circle cx="69" cy="83" r="2.6" fill="#0004"/><path d="M16 96h12v12H16zM54 96h12v12H54z" fill="#6d3d18"/></svg>`;
  const dropPic = '<svg viewBox="0 0 66 74" aria-hidden="true"><path d="M33 3C44 21 60 32 60 48a27 24 0 0 1-54 0C6 32 22 21 33 3z" fill="#8fdcec" stroke="#3b93a8" stroke-width="2.5"/><path d="M17 45c0-8 5-13 9-18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></svg>';
  const bottlePic = (fill, col) => `<svg viewBox="0 0 84 108" aria-hidden="true"><defs><clipPath id="glass"><path d="M33 22v18C14 48 6 60 6 74c0 18 14 30 36 30s36-12 36-30c0-14-8-26-27-34V22z"/></clipPath></defs><rect x="30" y="4" width="24" height="14" rx="4" fill="#b9814f"/><g clip-path="url(#glass)"><rect width="84" height="108" fill="#ffffff1c"/><rect y="${108 - fill * 66}" width="84" height="80" fill="${col}"/><circle cx="28" cy="88" r="${fill ? 4 : 0}" fill="#fff6"/><circle cx="56" cy="78" r="${fill ? 3 : 0}" fill="#fff6"/></g><path d="M33 22v18C14 48 6 60 6 74c0 18 14 30 36 30s36-12 36-30c0-14-8-26-27-34V22zM28 20h28" fill="none" stroke="#e8dcf0" stroke-width="3.5" stroke-linecap="round"/></svg>`;
  const boxPic = '<svg viewBox="0 0 190 128" aria-hidden="true"><path d="M70 4h50l-14 24H84z" fill="#c07a3e" stroke="#6d3d18" stroke-width="2"/><rect x="8" y="28" width="174" height="88" rx="14" fill="#8d5426"/><rect x="8" y="28" width="174" height="82" rx="14" fill="#d9c08f"/><path d="M20 28c6 30 4 55 0 82M50 28c4 30 4 55 0 82M80 28c4 30 4 55 0 82M110 28c-4 30-4 55 0 82M140 28c-4 30-4 55 0 82M170 28c-6 30-4 55 0 82" stroke="#b7955a" stroke-width="5" fill="none"/><circle cx="95" cy="70" r="25" fill="#fffaf0"/></svg>';
  const FACES = [['Fergus the frog', '#7cc66a', '<circle cx="24" cy="20" r="13"/><circle cx="58" cy="20" r="13"/>', ''], ['Boo the ghost', '#e6ecfa', '<path d="M10 45v43l10-8 10 8 11-8 11 8 10-8 10 8V45z"/>', ''], ['Marmalade the cat', '#f0a050', '<path d="M12 34L14 6l20 14zM70 34L68 6 48 20z"/>', '<path d="M4 50h16M4 58h16M62 50h16M62 58h16" stroke="#5b3a1c" stroke-width="2"/>'], ['Rusty the robot', '#a9b6c6', '<rect x="37" y="2" width="8" height="18"/><rect x="10" y="18" width="62" height="60" rx="8"/>', '<circle cx="41" cy="5" r="5" fill="#ff7a6b"/>'], ['Olive the owl', '#b58b63', '<path d="M12 38L10 10l22 12zM70 38l2-28-22 12z"/>', '<path d="M36 52h10l-5 10z" fill="#f2b233"/>'], ['Ember the dragon', '#d9705f', '<path d="M18 28L14 2l16 18zM64 28L68 2 52 20z"/>', '<circle cx="35" cy="58" r="2.5" fill="#5b1c14"/><circle cx="47" cy="58" r="2.5" fill="#5b1c14"/>']];
  const face = (i, mood) => { const f = FACES[i % FACES.length], y = 70; return `<svg viewBox="0 0 82 88" role="img" aria-label="${f[0]}"><g fill="${f[1]}">${f[2]}<ellipse cx="41" cy="50" rx="33" ry="34"/></g><circle cx="29" cy="40" r="8.5" fill="#fff"/><circle cx="53" cy="40" r="8.5" fill="#fff"/><circle cx="30" cy="41" r="4" fill="#221"/><circle cx="54" cy="41" r="4" fill="#221"/>${f[3]}<path d="${mood === 'good' ? `M27 ${y - 2}q14 14 28 0` : mood === 'bad' ? `M30 ${y + 4}q11 -8 22 0` : `M31 ${y}q10 5 20 0`}" stroke="#221" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`; };
  const POTIONS = ['Giggle Juice', 'Homework Helper', 'Extra-Loud Whisper', 'Anti-Hiccup Syrup', 'Bottled Weekend', 'Sock Finder', 'Slow-Motion Tonic', 'Bed-Hair Tamer', 'Instant Echo', 'Seagull Repellent', 'Never-Lost Hat Oil', 'Bus Catcher'];

  // ---- small builders ----
  const btn = (act, label, ghost, off) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-act="${act}" ${off ? 'disabled' : ''}>${label}</button>`;
  const chip = (act, v, on, label) => `<button type="button" class="chip" data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  const starRow = n => `<div class="stars" role="img" aria-label="${n} out of 3 stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></div>`;
  const s1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, or = l => l.map(N).join(' or ');
  const chain = (vals, ops) => vals.map((v, i) => (i ? `<i>${R.label(ops[i - 1])}</i>${N(v)}` : N(v))).join(' ');
  const mach = (m, o = {}) => `<${o.act ? 'button type="button"' : 'div'} class="mach ${o.cls || ''}" ${o.act ? `data-act="${o.act}" data-v="${o.v}" aria-label="${o.say}"` : ''} ${o.off ? 'disabled' : ''}>${machPic(m[0])}<b>${R.label(m)}</b></${o.act ? 'button' : 'div'}>`;
  const pipe = '<span class="pipe"></span>', long = v => String(v).length > 3;
  const startNode = (v, cap) => `<div class="node start ${long(v) ? 'long' : ''}" data-node="0"><div class="big">${dropPic}<b>${typeof v === 'number' ? N(v) : v}</b></div><span class="cap">${cap}</span></div>`;
  const inputNode = (text, off, cap) => `<div class="node start" data-node="0"><input data-key="in" inputmode="text" autocomplete="off" maxlength="5" aria-label="${cap}" value="${text}" ${off ? 'disabled' : ''}><span class="cap">${cap}</span></div>`;
  const bottleNode = (i, v, cap, state) => `<div class="node bottle ${state || ''} ${v !== null && long(v) ? 'long' : ''}" data-node="${i}"><div class="pic">${bottlePic(v === null ? 0 : 1, state === 'good' ? '#2f9d5c' : state === 'bad' ? '#8a6a3a' : '#8a3fa8')}<b>${v === null ? '' : N(v)}</b></div><span class="cap">${cap}</span></div>`;
  // Typed numbers: accepts - and − , returns null if it isn't a whole number
  const read = t => { const s = String(t).trim().replace(/[−–]/g, '-'); return /^[+-]?\d{1,4}$/.test(s) ? +s || 0 : null; };

  // The line of machines. o: { ops, first, run, clues, bottle, slot, tap }
  function rig(o) {
    const k = o.run ? o.run.k : -1, n = o.ops.length; let h = o.first;
    o.ops.forEach((m, i) => {
      const jam = o.run && o.run.jam === i && k >= o.run.vals.length - 1 && !o.run.busy;
      h += pipe + mach(m, { cls: (jam ? 'jam' : o.run && o.run.busy && k === i ? 'busy' : ''), act: o.tap ? 'takeout' : '', v: i, say: `Take out ${R.label(m)}, machine ${i + 1}`, off: !o.tap });
      if (i < n - 1 || o.slot) { const v = o.run && k > i ? N(o.run.vals[i + 1]) : null, c = o.clues && o.clues[i + 1]; h += pipe + `<div class="gauge ${v !== null ? 'on' : c ? 'clue' : ''}" data-node="${i + 1}">${v !== null ? v : c || '?'}</div>`; }
    });
    return `<div class="rig">${h}${o.slot ? pipe + `<div class="slot">${o.slot}</div>` : ''}${pipe}${o.bottle}</div>`;
  }
  // Send a drop along the machines, one at a time, then call done
  function pour(host, ops, x, done) {
    clearTimeout(timer); const t = R.trace(ops, x), run = host.run = { x, vals: t.vals, jam: t.jam, out: t.out, k: 0, busy: true }, ms = calm() ? 60 : 480;
    const next = () => {
      const last = run.k >= t.vals.length - 1; if (last && t.jam < 0) { run.busy = false; done(run); render(); return; }
      render(); blob(run.k, run.k + 1, ms);
      timer = setTimeout(() => { if (last) { run.busy = false; done(run); render(); return; } run.k++; next(); }, ms);
    };
    next();
  }
  function blob(a, b, ms) {
    const rigEl = document.querySelector('.rig'); if (!rigEl || calm() || !rigEl.animate) return;
    const box = rigEl.getBoundingClientRect(), at = i => { const e = rigEl.querySelector(`[data-node="${i}"]`) || rigEl.querySelector('.slot') || rigEl.querySelector('.bottle'); const r = e.getBoundingClientRect(); return `translate(${r.left - box.left + r.width / 2}px, ${r.top - box.top + r.height / 2}px)`; };
    const d = document.createElement('div'); d.className = 'blob'; rigEl.append(d); d.animate([{ transform: at(a) }, { transform: at(b) }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  }

  // ---- Start here ----
  const STEPS = [
    { t: 'What a machine does', ops: [['*', 3]], x: 4, p: '<p>Each machine does <b>one thing</b> to the number that goes in.</p><p>This one multiplies by 3. Press Pour and watch 4 go through.</p>', say: 'A drop of <strong>4</strong> goes into a <strong>×3</strong> machine.', watch: true, after: '4 × 3 = 12, so the potion has a strength of <strong>12</strong>.' },
    { t: 'Two machines in a row', ops: [['*', 4], ['-', 6]], x: 5, ask: 'What comes out?', want: 14, p: '<p>The number that comes out of the first machine goes into the second.</p><p>Do one machine at a time. What is 5 × 4? Then what does the next machine do to that?</p>', say: 'What strength will this potion be? Type it, then press Check.', right: '5 × 4 = 20, then 20 − 6 = 14.', wrong: v => (v === 20 ? '20 is what comes out of the first machine. It still has to go through −6.' : v === -10 ? 'That puts −6 first. The drop meets ×4 first.' : 'Start with 5 × 4, then take away 6.') },
    { t: 'Does the order matter?', ops: [['+', 5], ['*', 3]], x: 3, ask: 'What comes out?', want: 24, p: '<p>Putting 3 through ×3 and then +5 gives 9, then <b>14</b>.</p><p>Here are the same two machines, swapped around. Will you still get 14?</p>', say: 'Same drop, same machines, other order. What comes out now?', right: '3 + 5 = 8, then 8 × 3 = 24. The 5 was added first, so it got multiplied too. <strong>Order matters.</strong>', wrong: v => (v === 14 ? '14 is what you get from ×3 first. Here +5 comes first.' : 'Start with 3 + 5, then multiply that answer by 3.') },
    { t: 'Going backwards', ops: [['*', 2], ['+', 3]], out: 17, ask: 'What went in?', want: 7, back: true, p: '<p>Sometimes you know the potion and need to find the drop. To go backwards, <b>undo</b> each machine:</p><ul><li>− undoes +, and + undoes −</li><li>÷ undoes ×, and × undoes ÷</li></ul><p>Undo the <b>last</b> machine first. It’s like shoes and socks: socks go on first, but shoes come off first.</p>', say: 'The potion has a strength of <strong>17</strong>. What drop went in?', right: 'Undo +3: 17 − 3 = 14. Then undo ×2: 14 ÷ 2 = 7.', wrong: v => (v === 5.5 ? '' : v === 14 ? '14 is halfway. You have undone +3, so now undo ×2.' : v === 37 ? 'That runs 17 forwards. You need to go backwards from 17.' : 'Undo +3 first. What is 17 − 3? Then halve it.') },
    { t: 'Why F(x)?', ops: [['*', 2], ['+', 3]], x: 10, ask: 'What is f(10)?', want: 23, alg: true, p: '<p>In maths, a machine like this is called a <b>function</b>. Each number you put in gives exactly one answer.</p><p>We can call the drop <b>x</b>, because it could be any number. After ×2 it is 2x, and after +3 it is 2x + 3.</p><p>We write that as <b>f(x) = 2x + 3</b>. So f(10) means “put 10 in”.</p>', say: 'This line of machines is <strong>f(x) = 2x + 3</strong>. What is f(10)?', right: '2 × 10 + 3 = 23. You can see the algebra for any order by turning on “Show the algebra”.', wrong: () => 'Put 10 in: double it, then add 3.' },
    { t: 'Open for business', end: true, p: '<p>You can run machines forwards, you know the order matters, and you can work backwards.</p><p>This shop only sells <b>whole drops</b>. If a ÷ machine can’t divide exactly, it jams.</p>', say: '<strong>Training complete.</strong> The first customer is at the door.' },
  ];
  function drawLearn() {
    const s = STEPS[learn.i], L = learn, busy = L.run && L.run.busy, ok = L.done;
    let mid = '';
    if (s.end) mid = `<div class="rig" style="gap:14px">${['+', '-', '*', '/', 'sq'].map(k => mach([k, 2])).join('')}</div>`;
    else mid = rig({ ops: s.ops, run: L.run, first: s.back ? (ok ? startNode(s.want, 'Drop') : inputNode(L.text, busy, 'What went in?')) : startNode(s.x, 'Drop'), bottle: s.back ? bottleNode(2, L.run ? (L.run.busy ? null : L.run.out) : s.out, 'Potion', ok && L.run && !busy ? 'good' : L.run && !busy ? 'bad' : '') : bottleNode(s.ops.length, L.run && !busy ? L.run.out : null, 'Potion', ok && !busy ? 'good' : '') }) + (s.alg ? `<p class="alg">${R.algebra(s.ops).join(' &nbsp;→&nbsp; ')}</p>` : '');
    const ask = !s.end && !s.watch && !s.back && !ok && !busy ? `<label class="cap" style="margin:0;font-size:1rem" for="ans">${s.ask}</label><input id="ans" data-key="in" autocomplete="off" maxlength="5" value="${L.text}">` : '';
    $('shop').innerHTML = `<div class="order">${face(learn.i, L.fb ? L.fb[0] : '')}<div class="bubble ${L.fb ? L.fb[0] : ''}" role="status">${L.fb ? L.fb[1] : s.say}</div></div>${mid}<div class="acts">${ask}${s.end ? btn('gobrew', 'Start brewing') : s.watch && !ok ? btn('lpour', 'Pour', false, busy) : !ok ? btn('lcheck', 'Check', false, busy) : btn('lnext', 'Next')}${learn.i ? btn('lback', 'Back', true, busy) : ''}${!s.end && !ok ? btn('lnext', 'Skip', true, busy) : ''}</div>`;
    $('side').innerHTML = `<p class="small muted">Walkthrough: step ${learn.i + 1} of ${STEPS.length}</p><div class="steps">${STEPS.map((x, i) => `<button type="button" data-act="step" data-v="${i}" aria-label="Step ${i + 1}: ${x.t}" aria-current="${i === learn.i ? 'step' : 'false'}"></button>`).join('')}</div><h2>${s.t}</h2>${s.p}`;
  }
  function step(i) { clearTimeout(timer); Object.assign(learn, { i: Math.max(0, Math.min(STEPS.length - 1, i)), text: '', fb: null, done: false, run: null }); }
  function learnCheck() {
    const s = STEPS[learn.i], v = read(learn.text); if (v === null) { learn.fb = ['bad', 'Type a whole number first.']; return; }
    learn.fb = null; if (s.back) { pour(learn, s.ops, v, () => { learn.done = v === s.want; learn.fb = learn.done ? ['good', `Yes! ${s.right}`] : ['bad', `${N(v)} makes ${N(learn.run.out)}, not 17. ${s.wrong(v)}`]; }); return; }
    if (v !== s.want) { learn.fb = ['bad', `Not ${N(v)}. ${s.wrong(v)}`]; return; }
    pour(learn, s.ops, s.x, () => { learn.done = true; learn.fb = ['good', `Yes! ${s.right}`]; });
  }

  // ---- Orders ----
  function open(m, l, i = 0) { clearTimeout(timer); const list = R.orders(m, l, set); S = { mode: m, level: l, list, i, got: Array(list.length).fill(null), streak: 0, top: 0, over: false, plays: [] }; load(i); }
  function load(i) { clearTimeout(timer); S.i = i; S.over = false; const o = S.list[i]; P = S.plays[i] || (S.plays[i] = { o, tries: 0, hints: 0, shown: false, done: false, run: null, last: null, fb: null, seq: [], x: o.starts ? (o.starts.length === 1 ? o.starts[0] : null) : null, found: [], text: '', tests: {}, order: [], used: 0, guess: [['+', ''], ['+', '']], fresh: null }); if (P.run && P.run.busy) P.run = null; }
  const ops = () => (P.o.kind === 'brew' ? P.seq.map(i => P.o.shelf[i]) : P.o.ops);
  function finish(n, text) {
    P.done = true; P.stars = n; P.fb = ['good', text]; const first = S.got[S.i] === null; S.got[S.i] = Math.max(n, S.got[S.i] || 0);
    if (first) { S.streak = n === 3 ? S.streak + 1 : 0; S.top = Math.max(S.top, S.streak); }
    if (S.got.every(g => g !== null)) keep(`${S.mode}${S.level}`, total());
  }
  const total = () => S.got.reduce((a, b) => a + (b || 0), 0);
  const strength = (v, t) => (Math.abs(v - t) <= 3 ? 'So close!' : v > t ? 'Too strong.' : 'Too weak.');
  const jamText = r => `The ${R.label(ops()[r.jam])} machine jammed: ${R.sum(ops()[r.jam], r.vals[r.jam])}, and this shop only uses whole drops.`;

  function brewPour() {
    P.fb = null; P.tries++; const seq = [...P.seq], o = P.o, list = ops();
    pour(P, list, P.x, r => {
      P.last = r.jam < 0 ? chain(r.vals, list) : `${chain(r.vals, list.slice(0, r.vals.length - 1))} <i>${R.label(list[r.jam])}</i>jam`;
      if (r.jam >= 0) { P.fb = ['bad', jamText(r)]; return; }
      if (r.out === o.target) {
        const extra = seq.length - o.best;
        P.short = extra > 0; finish(P.shown ? 0 : R.stars({ tries: P.tries, extra, hints: P.hints }), extra ? `That works! It can also be done with only ${o.best} machines.` : `Perfect! Strength ${N(o.target)}, with the fewest machines.`); return;
      }
      const sorted = [...seq].sort().join(), otherWay = R.ways(o.starts, o.shelf).some(w => w.out === o.target && [...w.seq].sort().join() === sorted);
      P.fb = ['bad', `That’s ${N(r.out)}. I asked for ${N(o.target)}. ${strength(r.out, o.target)}${otherWay && P.tries > 1 ? ' You have the right machines. Try them in a different order.' : ''}`];
    });
  }
  function backPour() {
    const v = read(P.text), o = P.o; if (v === null) { P.fb = ['bad', 'Type a whole number for the drop first.']; return; }
    if (P.found.includes(v)) { P.fb = ['bad', `You already have ${N(v)}. A different drop works too.`]; return; }
    P.fb = null; P.tries++;
    pour(P, o.ops, v, r => {
      P.last = r.jam < 0 ? chain(r.vals, o.ops) : `${chain(r.vals, o.ops.slice(0, r.vals.length - 1))} <i>${R.label(o.ops[r.jam])}</i>jam`;
      if (r.jam >= 0) { P.fb = ['bad', jamText(r)]; return; }
      if (r.out !== o.target) { P.fb = ['bad', `${N(v)} makes ${N(r.out)}. I asked for ${N(o.target)}. ${P.tries === 1 ? 'Start at the potion and undo the last machine first.' : strength(r.out, o.target)}`]; return; }
      P.found.push(v);
      if (P.found.length < o.answers.length) { P.tries--; P.text = ''; P.fb = ['good', `${N(v)} works! But a different drop makes the same potion. Can you find it?`]; return; }
      finish(P.shown ? 0 : R.stars({ tries: P.tries, hints: P.hints }), o.answers.length > 1 ? `Both found: ${o.answers.map(N).join(' and ')}. Squaring hides the sign, so two drops can make one potion.` : `Yes, ${N(v)} was the drop. Potion made!`);
    });
  }
  // Mystery machine
  function test() {
    const v = read(P.text); if (v === null) { P.fb = ['bad', 'Type a whole number to test first.']; return; }
    if (Math.abs(v) > R.LIMIT) { P.fb = ['bad', `This machine takes drops from −${R.LIMIT} to ${R.LIMIT}.`]; return; }
    if (v in P.tests) { P.fb = ['bad', `You have already tested ${N(v)}. Try a different drop.`]; return; }
    P.fb = null; clearTimeout(timer); P.run = { busy: true }; render(); blob(0, 1, calm() ? 60 : 700);
    timer = setTimeout(() => { P.run = null; P.used++; P.tests[v] = R.trace(P.o.ops, v).out; P.fresh = v; P.text = ''; render(); }, calm() ? 60 : 700);
  }
  function guess() {
    const n = P.o.ops.length, g = [];
    for (const [k, t] of P.guess.slice(0, n)) { const v = read(t); if (k === 'sq') g.push(['sq']); else if (v === null) { P.fb = ['bad', 'Choose a number for each machine first.']; return; } else g.push([k, v]); }
    if (!Object.keys(P.tests).length) { P.fb = ['bad', 'Test at least one drop before you guess.']; return; }
    const miss = Object.keys(P.tests).map(Number).find(x => R.trace(g, x).out !== P.tests[x]);
    if (miss !== undefined) { P.used++; P.fb = ['bad', `Check your table. Your rule turns ${N(miss)} into ${N(R.trace(g, miss).out)}, but the machine gave ${N(P.tests[miss])}. That guess counts as a test.`]; return; }
    const d = R.differs(g, P.o.ops);
    if (d !== null) { P.used++; P.tests[d] = R.trace(P.o.ops, d).out; P.fresh = d; P.fb = ['bad', `Your rule fits everything you had tested. But it turns ${N(d)} into ${N(R.trace(g, d).out)}, and the machine gives ${N(P.tests[d])}. I’ve added that to your table.`]; return; }
    const exact = g.every((m, i) => R.same(m, P.o.ops[i]));
    finish(P.shown ? 0 : R.testStars(P.used, P.o.par, P.hints), exact ? `You cracked it in ${s1(P.used, 'test')}!` : `You cracked it in ${s1(P.used, 'test')}! Inside, it’s really ${P.o.ops.map(R.label).join(' then ')}. Yours is built differently but always gives the same answer.`);
  }
  // Hints, one at a time. The last one is always the answer.
  function hintList() {
    const o = P.o;
    if (o.kind === 'brew') { const a = o.answer.seq.map(i => o.shelf[i]), v = R.trace(a, o.answer.x).vals, m = a[a.length - 1]; return [`The shortest way uses ${o.best} machines.${o.starts.length > 1 ? ` Start with the ${N(o.answer.x)} drop.` : ''}`, `Work backwards from ${N(o.target)}. The last machine is ${R.label(m)}, so you need ${N(v[v.length - 2])} just before it.`]; }
    if (o.kind === 'back') { const sets = R.backwards(o.ops, o.target); return o.ops.slice(1).map((_, j) => { const i = o.ops.length - 1 - j; return `Undo ${R.label(o.ops[i])}${o.ops[i][0] === 'sq' ? `: which numbers square to ${or(sets[i + 1])}?` : ` with ${R.undoLabel(o.ops[i])}.`} Just before that machine, the drop was ${or(sets[i])}.`; }); }
    const kinds = o.ops.map(m => ({ '+': '+ or −', '-': '+ or −', '*': '×', sq: 'x²' }[m[0]]));
    return [o.level === 1 ? 'Try 0. Adding changes 0, but multiplying doesn’t.' : o.level < 4 ? 'Test 0, then 1, then 2. How much does the answer change each time? That tells you the × number.' : 'Test 0, then a number and its opposite, such as 3 and −3. Do they match?', o.level === 1 ? `It’s a ${kinds[0]} machine.` : `First comes ${kinds[0] === 'x²' ? 'an' : 'a'} ${kinds[0]} machine, then ${kinds[1] === 'x²' ? 'an' : 'a'} ${kinds[1]} machine.`];
  }
  function hint() {
    const h = hintList(); if (P.hints < h.length) { P.hints++; P.fb = ['info', h[P.hints - 1]]; return; }
    P.shown = true; P.last = null; const o = P.o;
    if (o.kind === 'brew') { P.x = o.answer.x; P.seq = [...o.answer.seq]; const l = ops(); pour(P, l, P.x, () => finish(0, `Here’s one way: ${l.map(R.label).join(', then ')}.`)); }
    else if (o.kind === 'back') { P.found = [...o.answers]; P.text = N(o.answers[0]); pour(P, o.ops, o.answers[0], () => finish(0, o.answers.length > 1 ? `The two drops are ${o.answers.map(N).join(' and ')}.` : `The drop was ${N(o.answers[0])}.`)); }
    else { P.guess = o.ops.map(m => [m[0], m[0] === 'sq' ? '' : N(m[1])]); finish(0, `Inside is ${o.ops.map(R.label).join(', then ')}.`); }
  }

  function drawOrder() {
    const o = P.o, busy = !!(P.run && P.run.busy), idx = S.i + (S.level - 1) * 3 + set, potion = POTIONS[(idx * 5) % POTIONS.length], who = FACES[idx % FACES.length][0];
    const ask = o.kind === 'brew' ? `One bottle of ${potion}, please. Strength <strong>${N(o.target)}</strong> exactly.${o.starts.length > 1 ? ' Choose any one drop to start.' : ''}`
      : o.kind === 'back' ? `This recipe makes ${potion} at strength <strong>${N(o.target)}</strong>. Which drop goes in?${o.answers.length > 1 ? ' There are <strong>two</strong> that work.' : ''}`
        : `This old machine has lost its label. ${o.ops.length > 1 ? 'There are <strong>two machines</strong> hidden inside. What are they?' : 'What does it do to a number?'}`;
    let mid;
    if (o.kind === 'brew') {
      const list = ops(), over = P.run && !busy, out = over && P.run.jam < 0 ? P.run.out : null;
      mid = `<p class="last chain">${P.last && !(over && P.done) ? `Last try: ${P.last}` : ''}</p>`
        + rig({ ops: list, run: P.run, tap: !busy && !P.done, first: P.x === null ? '<div class="node start" data-node="0"><div class="slot" style="width:74px">Choose a drop</div></div>' : startNode(P.x, 'Drop'), slot: !P.done && !busy && !P.run && list.length < o.shelf.length ? (list.length ? 'Next machine' : 'Tap a machine') : '', bottle: bottleNode(list.length, out, `Needs ${N(o.target)}`, out === null ? '' : out === o.target ? 'good' : 'bad') })
        + (showAlg && list.length ? `<p class="alg">f(x) = ${R.algebra(list).pop()}</p>` : '')
        + (P.done ? '' : `${o.starts.length > 1 ? `<div class="drops" role="group" aria-label="Drops">${o.starts.map(v => `<button type="button" data-act="drop" data-v="${v}" aria-pressed="${P.x === v}" aria-label="Drop ${N(v)}">${N(v)}</button>`).join('')}</div>` : ''}<div class="shelf">${o.shelf.map((m, i) => mach(m, { act: 'add', v: i, say: `Add ${R.label(m)}`, off: busy || P.seq.includes(i) })).join('')}</div>`);
    } else if (o.kind === 'back') {
      const sets = R.backwards(o.ops, o.target), clues = o.ops.map((_, i) => (i > 0 && i >= o.ops.length - P.hints ? or(sets[i]) : '')), over = P.run && !busy;
      mid = `<p class="last chain">${P.last && !P.done ? `Last try: ${P.last}` : ''}</p>`
        + rig({ ops: o.ops, run: P.run, clues, first: P.done ? startNode(P.found.length > 1 ? P.found.map(N).join(', ') : P.found[0], 'Drop') : inputNode(P.text, busy, 'Drop'), bottle: bottleNode(o.ops.length, over && P.run.jam < 0 ? P.run.out : null, `Needs ${N(o.target)}`, over && P.run.jam < 0 ? (P.run.out === o.target ? 'good' : 'bad') : '') })
        + (showAlg ? `<p class="alg">${R.algebra(o.ops).pop()} = ${N(o.target)}</p>` : '');
    } else {
      const xs = Object.keys(P.tests).map(Number).sort((a, b) => a - b), sel = (i, k) => `<select data-key="k${i}" data-g="${i}" aria-label="Machine ${i + 1} type">${[['+', '+'], ['-', '−'], ['*', '×'], ...(o.level === 4 ? [['sq', 'x²']] : [])].map(([v, l]) => `<option value="${v}" ${k === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
      mid = `<div class="rig" style="min-height:140px">${inputNode(P.text, busy || P.done, 'Test drop')}${pipe}<div class="box ${busy ? 'mach-busy' : ''}">${boxPic}<b>${P.done ? '' : '?'}</b></div>${pipe}${bottleNode(1, !busy && P.fresh !== null ? P.tests[P.fresh] : null, P.fresh !== null && !busy ? `${N(P.fresh)} went in` : 'Potion')}</div>`
        + `<div class="tests"><table><tr><th scope="row">In</th>${xs.map(x => `<td class="${x === P.fresh ? 'new' : ''}">${N(x)}</td>`).join('') || '<td>?</td>'}</tr><tr><th scope="row">Out</th>${xs.map(x => `<td class="${x === P.fresh ? 'new' : ''}">${N(P.tests[x])}</td>`).join('') || '<td>?</td>'}</tr></table></div>`
        + (P.done ? '' : `<div class="guess"><b>My rule:</b>${o.ops.map((_, i) => `<span>${i ? 'then ' : ''}${sel(i, P.guess[i][0])}${P.guess[i][0] === 'sq' ? '' : `<input data-key="g${i}" data-g="${i}" autocomplete="off" maxlength="4" aria-label="Machine ${i + 1} number" value="${P.guess[i][1]}">`}</span>`).join('')}${btn('guess', 'Check my rule', false, busy)}</div>`);
      if (P.done) mid += `<div class="rig" style="min-height:120px;gap:10px">${o.ops.map(m => mach(m)).join(pipe)}</div>` + (showAlg ? `<p class="alg">f(x) = ${R.algebra(o.ops).pop()}</p>` : '');
    }
    const more = P.hints >= hintList().length, end = S.i === S.list.length - 1;
    const acts = P.done ? `${P.shown ? '' : starRow(P.stars)}${btn('next', S.got.every(g => g !== null) ? 'See results' : end ? 'Go to the next unfilled order' : 'Next customer')}${P.short ? btn('again', 'Try for fewer machines', true) : ''}`
      : (o.kind === 'mystery' ? btn('test', 'Test it', false, busy) : o.kind === 'brew' ? btn('pour', 'Pour', false, busy || !P.seq.length || P.x === null) + btn('clear', 'Clear', true, busy || !P.seq.length) : btn('pour', 'Pour', false, busy)) + btn('hint', more ? 'Show me' : P.hints ? 'Another hint' : 'Hint', true, busy);
    const actRow = `<div class="acts">${acts}</div>`, mood = P.fb ? P.fb[0] : '';
    // In the mystery room, Test belongs under the machine and the rule comes after the table
    const body = o.kind === 'mystery' && !P.done ? mid.replace('<div class="tests">', `${actRow}<div class="tests" style="margin-top:10px">`) : mid + actRow;
    $('shop').innerHTML = topBar() + `<div class="order">${face(idx, mood)}<div class="bubble ${mood}" role="status">${P.fb && P.done ? '' : `<span>${ask}</span>`}${P.fb ? `${P.done ? '' : '<br>'}<b>${P.fb[1]}</b>` : ''}</div></div>${body}`;
    $('side').innerHTML = side(o, who);
  }
  function topBar() {
    const max = (S.mode === 'shop' ? 8 : 6) * 3;
    return `<div class="bar"><div class="chips" role="group" aria-label="Level">${[1, 2, 3, 4].map(l => chip('level', l, l === S.level, `${l}. ${LEVEL[S.mode][l]}${best[S.mode + l] ? ` <small>★${best[S.mode + l]}/${max}</small>` : ''}`)).join('')}</div><div class="dots" role="group" aria-label="Orders">${S.list.map((_, i) => `<button type="button" data-act="goto" data-v="${i}" aria-current="${i === S.i && !S.over}" aria-label="Order ${i + 1}${S.got[i] === null ? '' : `, ${S.got[i]} stars`}">${i + 1}<small>${S.got[i] === null ? '' : S.got[i] ? '★'.repeat(S.got[i]) : '–'}</small></button>`).join('')}</div></div>`;
  }
  const HOW = {
    brew: '<ul><li>Tap machines on the shelf to add them to the line. Tap one in the line to take it out.</li><li>Each machine can be used once. You won’t need them all.</li><li>Press Pour to see what your line makes.</li><li>Three stars: the fewest machines, in one or two pours, with no hints.</li></ul>',
    back: '<ul><li>The machines are fixed. Find the drop that makes the potion.</li><li>Type your drop and press Pour to test it.</li><li>Three stars: right in one or two pours, with no hints.</li></ul>',
    mystery: '<ul><li>Type a drop, press Test it, and see what comes out.</li><li>When you think you know the rule, build it and check it.</li></ul>' };
  const TIPS = {
    brew: ['Which machine could make the final number? Work backwards from it to see what you’d need just before.', '× makes numbers grow fast. Adding before × has a bigger effect than adding after it.', 'If a ÷ machine jams, what could you add or take away first so it divides evenly?'],
    back: ['Start at the potion, not at the drop. Undo the last machine first.', 'Write the number between each pair of machines as you go.', 'Check by running your answer forwards in your head.'],
    mystery: ['Some numbers tell you more than others. What does ×5 do to 0? What does +5 do to 0?', 'Test numbers in a row, such as 1, 2, 3. How much does the answer go up each time?', 'One test is never enough. +6 and ×3 both turn 3 into 9.'] };
  function side(o) {
    let done = '';
    if (P.done) {
      const l = o.kind === 'brew' ? ops() : o.ops, x = o.kind === 'mystery' ? 2 : o.kind === 'brew' ? P.x : null;
      if (o.kind === 'back') { const sets = R.backwards(o.ops, o.target).reverse(); done = `<h3>Going backwards</h3><p class="chain">${sets.map((s, i) => (i ? `<i>${o.ops[o.ops.length - i][0] === 'sq' ? '√' : R.undoLabel(o.ops[o.ops.length - i])}</i>${or(s)}` : or(s))).join(' ')}</p><h3>Check it forwards</h3>${o.answers.map(v => `<p class="chain">${chain(R.trace(l, v).vals, l)}</p>`).join('')}<h3>As an equation</h3><p>If ${R.algebra(l).pop()} = ${N(o.target)}, then x = ${or(o.answers)}.</p>`; }
      else done = `<h3>${o.kind === 'mystery' ? 'An example' : 'What happened'}</h3><p class="chain">${chain(R.trace(l, x).vals, l)}</p><h3>In algebra</h3><p>${R.algebra(l).join(' &nbsp;→&nbsp; ')}<br><b>f(x) = ${R.algebra(l).pop()}</b></p>`;
      done = `<div class="done">${done}</div>`;
    }
    return `<h2>${S.mode === 'shop' ? `Busy day: ${TITLE[o.kind].toLowerCase()}` : TITLE[o.kind]}</h2>${done}<p class="small muted">Order ${S.i + 1} of ${S.list.length} · ★ ${total()}${S.streak > 1 ? ` · ${S.streak} perfect in a row` : ''}</p>`
      + `${P.done ? '' : HOW[o.kind]}${o.kind === 'mystery' && !P.done ? `<p class="small">Tests used: <b>${P.used}</b>. Solve it in ${o.par} or fewer, with no hints, for three stars.</p>` : ''}`
      + `<div class="chips">${chip('alg', 1, showAlg, 'Show the algebra')}</div><details><summary>Stuck for a strategy? One idea at a time</summary><ol>${TIPS[o.kind].map(t => `<li>${t}</li>`).join('')}</ol></details>`
      + `<p class="small muted">Set ${set}. Everyone on the same set gets the same orders.</p>${btn('newset', 'New set of orders', true)}`;
  }
  function drawOver() {
    const max = S.list.length * 3, t = total(), full = S.got.filter(g => g === 3).length;
    $('shop').innerHTML = topBar() + `<div class="sum">${face(set, 'good')}<h2>${t === max ? 'A perfect day!' : 'All orders filled'}</h2><p class="stars" style="font-size:2rem">★ ${t} <span style="font-size:1.1rem;letter-spacing:0">out of ${max}</span></p><p>${s1(full, 'order')} with three stars.${S.top > 1 ? ` Longest run of perfect orders: ${S.top}.` : ''}</p><p>${t === max ? '' : 'Tap an order number to look back at it, or play a new set.'}</p><div class="acts">${S.level < 4 ? btn('uplevel', `Next level: ${LEVEL[S.mode][S.level + 1]}`) : S.mode !== 'shop' ? btn('goshop', 'Try a busy day') : ''}${btn('replay', 'Play this set again', true)}${btn('newset', 'New set of orders', true)}</div></div>`;
    $('side').innerHTML = `<h2>${TITLE[S.mode]}</h2><p>Level ${S.level}: ${LEVEL[S.mode][S.level]}.</p><p class="small muted">Set ${set}. Everyone on the same set gets the same orders.</p>`;
  }

  // ---- Drawing and clicks ----
  function render() {
    const f = document.activeElement, key = f && f.dataset && (f.dataset.key ? `[data-key="${f.dataset.key}"]` : f.dataset.act ? `[data-act="${f.dataset.act}"]${f.dataset.v !== undefined ? `[data-v="${f.dataset.v}"]` : ''}` : '');
    document.querySelectorAll('nav.tabs button').forEach(b => { if (b.dataset.mode === mode) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (mode === 'start') drawLearn(); else if (S.over) drawOver(); else drawOrder();
    if (key) { const e = document.querySelector(key) || document.querySelector('#shop .acts .btn:not(:disabled)'); if (e && !e.disabled) { e.focus({ preventScroll: true }); if (e.tagName === 'INPUT') e.setSelectionRange(9, 9); } }
    try { const q = new URLSearchParams(); q.set('mode', mode); if (mode !== 'start') { q.set('level', S.level); q.set('set', set); if (showAlg) q.set('show', 'algebra'); } history.replaceState(null, '', `?${q}`); } catch (e) { /* previews can't change the address */ }
  }
  function goMode(m) { clearTimeout(timer); mode = m; if (m === 'start') step(0); else open(m, level[m]); render(); }
  const ACT = {
    step: v => step(+v), lnext: () => step(learn.i + 1), lback: () => step(learn.i - 1), gobrew: () => goMode('brew'), goshop: () => goMode('shop'), lcheck: learnCheck,
    lpour: () => { const s = STEPS[learn.i]; pour(learn, s.ops, s.x, () => { learn.done = true; learn.fb = ['good', s.after]; }); },
    level: v => { level[mode] = +v; open(mode, +v); }, uplevel: () => { level[mode]++; open(mode, level[mode]); }, goto: v => load(+v), replay: () => open(mode, S.level),
    newset: () => { set = 1 + Math.floor(Math.random() * 999); open(mode, S.level); }, alg: () => { showAlg = !showAlg; },
    add: v => { P.seq.push(+v); P.run = null; }, takeout: v => { P.seq.splice(+v, 1); P.run = null; }, clear: () => { P.seq = []; P.run = null; P.fb = null; }, drop: v => { P.x = +v; P.run = null; },
    pour: () => (P.o.kind === 'brew' ? brewPour() : backPour()), test, guess, hint,
    again: () => { P.done = false; P.short = false; P.run = null; P.fb = ['info', `Can you do it with only ${P.o.best} machines?`]; P.seq = []; P.tries = 0; },
    next: () => { const i = [...S.got.keys()].map(k => (S.i + 1 + k) % S.list.length).find(k => S.got[k] === null); if (i === undefined) S.over = true; else load(i); } };
  document.addEventListener('click', e => {
    const m = e.target.closest('[data-mode]'), a = e.target.closest('[data-act]');
    if (m) goMode(m.dataset.mode); else if (a && !a.disabled) { if (P && P.run && P.run.busy && ['level', 'goto', 'newset'].includes(a.dataset.act)) clearTimeout(timer); ACT[a.dataset.act](a.dataset.v); render(); }
  });
  document.addEventListener('input', e => {
    const k = e.target.dataset.key; if (!k) return;
    if (k === 'in') { if (mode === 'start') learn.text = e.target.value; else P.text = e.target.value; } else if (k[0] === 'g') P.guess[+e.target.dataset.g][1] = e.target.value;
    else { P.guess[+e.target.dataset.g][0] = e.target.value; render(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || !e.target.dataset || !e.target.dataset.key || e.target.tagName === 'SELECT') return;
    const run = mode === 'start' ? learn.run : P.run; if (run && run.busy) return;
    if (mode === 'start') learnCheck(); else if (e.target.dataset.key === 'in') ACT[P.o.kind === 'mystery' ? 'test' : 'pour'](); else guess(); render();
  });
  if (mode === 'start') step(0); else open(mode, level[mode]);
  render();
})();
