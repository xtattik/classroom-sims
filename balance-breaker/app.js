// Balance Breaker: the screen. Equations, moves, puzzles and checks are in rules.js.
(function () {
  'use strict';
  const R = window.BalanceRules, url = new URLSearchParams(location.search), $ = id => document.getElementById(id), N = R.num;
  const MODES = ['start', 'free', 'spot', 'tangle'], TITLE = { free: 'Free the box', spot: 'Find the break', tangle: 'Tangle a friend' };
  const whole = (k, lo, hi, other) => { const v = Math.floor(+url.get(k)); return v >= lo && v <= hi ? v : other; };
  let mode = MODES.includes(url.get('mode')) ? url.get('mode') : 'start', set = whole('set', 1, 9999, 1);
  const level = { free: whole('level', 1, 6, 1), spot: whole('level', 1, 3, 1) }, show = { write: /write/.test(url.get('show') || ''), algebra: /algebra/.test(url.get('show') || '') };
  let S = null, P = null, G = null, T = null, timer = 0; // S: a set of puzzles. P: the one being played. G: the scales on screen. T: a tangle.
  const learn = { i: 0, text: '', done: false };
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let best = {}; try { best = JSON.parse(localStorage.getItem('balance-breaker-best')) || {}; } catch (e) { best = {}; }
  const keep = (id, n) => { if (n > (best[id] || 0)) { best[id] = n; try { localStorage.setItem('balance-breaker-best', JSON.stringify(best)); } catch (e) { /* no storage: lasts until the page closes */ } } };

  // ---- small builders ----
  const btn = (act, label, ghost, off) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-act="${act}" ${off ? 'disabled' : ''}>${label}</button>`;
  const chip = (act, v, on, label) => `<button type="button" class="chip" data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  const starRow = n => `<div class="stars" role="img" aria-label="${n} out of 3 stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></div>`;
  const s1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, wrap = v => (v < 0 ? `(${N(v)})` : N(v));
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pretty = t => t.replace(/(\d*x)\/(\d+)/g, '<span class="fr" role="img" aria-label="$1 over $2"><span>$1</span><span>$2</span></span>');
  const sideH = s => pretty(R.sideText(s)), eqH = e => `${sideH(e.l)} = ${sideH(e.r)}`;
  // A side with the number put in: 3x + 5 becomes 3 × 4 + 5
  const put = (s, x) => R.sideText(s).replace(/(\d+)\(x/g, '$1 × (x').replace(/(\d+)x/g, '$1 × x').replace(/^−x/, '−1 × x').replace(/\//g, ' ÷ ').replace(/x/g, wrap(x));
  const sums = (s, x) => (s.n || s.k ? `${put(s, x)} = ${N(R.value(s, x))}` : N(s.b));
  const read = t => { const s = String(t).trim().replace(/[−–]/g, '-'); return /^[+-]?\d{1,3}$/.test(s) ? +s || 0 : null; };
  const working = lines => `<div class="work">${lines.map(({ m, eq }) => `<span>${sideH(eq.l)}</span><span>=</span><span>${sideH(eq.r)}</span><span class="n">${m ? R.moveShort(m) : ''}</span>`).join('')}</div>`;
  const checkText = (e, x) => `<h3>Check it</h3><p>Put ${N(x)} back in the first line.</p><p>Left: ${sums(e.l, x)}<br>Right: ${sums(e.r, x)}</p><p>${R.value(e.l, x) === R.value(e.r, x) ? 'Both sides match, so it’s right.' : 'The sides don’t match.'}</p>`;

  // ---- The scales ----
  const boxPic = (w, h, label, open) => `<rect width="${w}" height="${h}" rx="4" fill="#c98b4a" stroke="#6b4218" stroke-width="2"/><path d="M3 ${h * 0.24}h${w - 6}M3 ${h * 0.78}h${w - 6}" stroke="#8a5a28" stroke-width="2.5"/>${open ? `<path d="M0 0L-10 -14M${w} 0L${w + 10} -14" stroke="#6b4218" stroke-width="5" stroke-linecap="round"/>` : ''}<rect x="${w * 0.17}" y="${h * 0.29}" width="${w * 0.66}" height="${h * 0.43}" rx="3" fill="#fffaf0"/><text x="${w / 2}" y="${h * 0.65}" font-size="${h * 0.42}" fill="#7a2d10">${label}</text>`;
  const weightPic = ten => (ten ? `<path d="M9 7h14v5H9z" fill="#8a97a3"/><rect y="11" width="32" height="27" rx="4" fill="#b8c4ce" stroke="#4d5b66" stroke-width="1.5"/><text x="16" y="30" font-size="15" fill="#1b2c33">10</text>` : `<path d="M6 5h9v4H6z" fill="#a37c22"/><rect y="8" width="21" height="20" rx="4" fill="#efc24d" stroke="#8a6512" stroke-width="1.5"/><text x="10.5" y="23.5" font-size="14" fill="#3a2a00">1</text>`);
  const slicePic = d => `<rect x="1" y="1" width="42" height="42" rx="4" fill="none" stroke="#e3c29b" stroke-width="1.5" stroke-dasharray="4 3"/><rect x="1" y="1" width="${42 / d}" height="42" rx="3" fill="#c98b4a" stroke="#6b4218" stroke-width="2"/><rect x="7" y="13" width="30" height="19" rx="3" fill="#fffaf0"/><text x="22" y="27" font-size="13.5" fill="#7a2d10">x/${d}</text>`;
  const bagPic = q => `<path d="M34 8h20l5 9c17 6 25 20 25 32 0 11-6 17-14 17H18C10 66 4 60 4 49c0-12 8-26 25-32z" fill="#7fa36b" stroke="#3f5c30" stroke-width="2"/><path d="M29 17h30" stroke="#3f5c30" stroke-width="4" stroke-linecap="round"/><g transform="translate(13 29)">${boxPic(27, 27, 'x')}</g><text x="59" y="49" font-size="17" fill="#12240a">${q < 0 ? '−' : '+'}${Math.abs(q)}</text>`;
  const balloon = (w, label, col, dark) => `<ellipse cx="${w / 2}" cy="${w * 0.58}" rx="${w / 2}" ry="${w * 0.58}" fill="${col}" stroke="${dark}" stroke-width="1.5"/><path d="M${w / 2 - 3} ${w * 1.16 + 4}h6l-3 -5z" fill="${dark}"/><text x="${w / 2}" y="${w * 0.58 + 5}" font-size="${w > 27 ? 14 : 12.5}" fill="#fff">${label}</text>`;
  function pack(items, width) { // rows from the bottom up; y is the distance above the plate
    const rows = []; for (const it of items) { let r = rows[rows.length - 1]; if (!r || r.w + it.w > width) rows.push(r = { w: 0, h: 0, items: [] }); r.items.push({ ...it, x: r.w }); r.w += it.w + 4; r.h = Math.max(r.h, it.h); }
    let y = 0; const out = []; rows.forEach(r => { r.items.forEach(i => out.push({ ...i, x: i.x - (r.w - 4) / 2, y: y + i.h })); y += r.h + 4; }); return { out, h: y };
  }
  let tallest = 0; // how high the picture needs to be, so the controls stay on screen
  function panContents(s, free) {
    const many = (n, it) => Array.from({ length: n }, () => it), b = Math.abs(s.b), low = [], up = [];
    low.push(...many(s.k, { w: 88, h: 67, svg: bagPic(s.q) }));
    if (s.n > 0) low.push(...many(s.n, s.d > 1 ? { w: 44, h: 44, svg: slicePic(s.d) } : free !== null ? { w: 66, h: 66, svg: boxPic(66, 66, N(free), true) } : { w: 42, h: 42, svg: boxPic(42, 42, 'x') }));
    if (s.n < 0) up.push(...many(-s.n, { w: 33, h: 44, svg: balloon(33, s.d > 1 ? `−x/${s.d}` : '−x', '#8b5fc7', '#53318a') }));
    (s.b > 0 ? low : up).push(...many(Math.floor(b / 10), s.b > 0 ? { w: 32, h: 38, svg: weightPic(true) } : { w: 33, h: 44, svg: balloon(33, '−10', '#c43d52', '#7f1d2e') }), ...many(b % 10, s.b > 0 ? { w: 21, h: 28, svg: weightPic(false) } : { w: 25, h: 35, svg: balloon(25, '−1', '#e2586c', '#96283a') }));
    const a = pack(low, 284), z = pack(up, 268), lift = a.h + (up.length ? 22 : 0), tall = lift + z.h, k = Math.min(1, 272 / (tall || 1));
    const draw = l => l.map(i => `<g transform="translate(${i.x.toFixed(1)} ${-i.y})">${i.svg}</g>`).join('');
    tallest = Math.max(tallest, Math.min(272, tall));
    return `<g transform="scale(${k.toFixed(3)})">${z.out.map(i => `<path d="M${(i.x + i.w / 2 - 2).toFixed(1)} ${-(lift + i.y - i.h)}L0 0" stroke="#dfeef3" stroke-width="1" opacity=".55"/>`).join('')}${draw(a.out)}<g transform="translate(0 ${-lift})">${draw(z.out)}</g></g>`;
  }
  let lastTilt = 0;
  // tilt is above 0 when the left side is heavier
  function scales(e, x, free) {
    const d = R.value(e.l, x) - R.value(e.r, x), tilt = Math.abs(d) < 1e-9 ? 0 : Math.sign(d) * Math.min(36, 16 + Math.abs(d) * 2), deg = t => -Math.asin(t / 155) * 180 / Math.PI;
    const words = s => { const w = []; if (s.k) w.push(`${s1(s.k, 'bag')} of ${R.sideText({ n: 1, d: 1, b: s.q, k: 0, q: 0 })}`); if (s.n) w.push(s.d > 1 ? `${Math.abs(s.n)} slices of a box, each x/${s.d}` : `${Math.abs(s.n)} ${s.n < 0 ? 'negative ' : ''}box${Math.abs(s.n) > 1 ? 'es' : ''}`); if (s.b) w.push(s1(Math.abs(s.b), s.b < 0 ? 'balloon' : 'weight')); return w.join(' and ') || 'nothing'; };
    const pan = (cx, s, t) => `<g transform="translate(${cx} 316)"><g class="mv" data-from="translateY(${cx < 320 ? lastTilt : -lastTilt}px)" data-to="translateY(${t}px)" style="transform:translateY(${t}px)"><rect x="-4" y="6" width="8" height="24" fill="#b5852d"/><rect x="-150" y="0" width="300" height="9" rx="4.5" fill="#e0b04a" stroke="#7c5714" stroke-width="1.5"/>${panContents(s, free !== undefined && free !== null && s.n ? free : null)}</g></g>`;
    tallest = Math.max(90, (G && G.tall) || 0); const pans = pan(165, e.l, tilt) + pan(475, e.r, -tilt), top = Math.round(316 - 40 - tallest - 4); if (G) G.tall = tallest;
    const h = `<svg class="scales" viewBox="0 ${top} 640 ${400 - top}" role="img" aria-label="Scales, ${tilt ? `${tilt > 0 ? 'left' : 'right'} side heavier` : 'balanced'}. Left: ${words(e.l)}. Right: ${words(e.r)}."><path d="M300 392L320 342l20 50z" fill="#b5852d" stroke="#7c5714" stroke-width="2"/><rect x="250" y="388" width="140" height="9" rx="4" fill="#8a6420"/>`
      + `<g transform="translate(320 346)"><g class="mv" data-from="rotate(${deg(lastTilt)}deg)" data-to="rotate(${deg(tilt)}deg)" style="transform:rotate(${deg(tilt)}deg)"><rect x="-162" y="-5" width="324" height="10" rx="5" fill="#d29d38" stroke="#7c5714" stroke-width="1.5"/></g><circle r="9" fill="#ffd166" stroke="#7c5714" stroke-width="2"/></g>${pans}</svg>`;
    lastTilt = tilt; return h;
  }
  const settle = () => { if (!calm()) document.querySelectorAll('.mv').forEach(g => { if (g.dataset.from !== g.dataset.to && g.animate) g.animate([{ transform: g.dataset.from }, { transform: g.dataset.to }], { duration: 420, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }); };

  // ---- A bench: one equation on the scales, the moves made so far, and the controls ----
  const bench = (eq, o = {}) => ({ first: eq, eq, x: R.root(eq), log: [{ eq }], op: '-', n: '1', unit: '', view: null, ask: null, line: '', fb: null, hints: 0, stage: 0, shown: false, done: false, busy: false, ...o });
  function chosen() { const v = read(G.n); return v === null || !v ? null : G.op === '+' || G.op === '-' ? (v < 0 ? null : G.unit ? [G.op, v, 'x'] : [G.op, v]) : [G.op, v]; }
  function doMove(m, force) {
    if (!m) { G.fb = ['bad', G.op === '+' || G.op === '-' ? 'Choose a whole number bigger than 0.' : 'Choose a whole number that isn’t 0.']; return; }
    const r = R.apply(G.eq, m, G.cut); G.fb = null;
    if (!r.eq) { G.fb = ['bad', r.full ? r.why : m[0] === '/' ? `${r.why} In algebra you could still divide, but you’d get fractions. ${G.cut ? 'Try a different number.' : 'Try a different move first.'}` : r.why]; return; }
    if (show.write && !force && mode !== 'start' && !G.maker) { G.ask = { m, eq: r.eq }; G.line = ''; return; }
    commit(m, r.eq);
  }
  function commit(m, eq) {
    G.ask = null; G.stage = 0; const old = G.eq, me = G;
    const end = () => { me.view = null; me.busy = false; me.eq = eq; me.log.push({ m, eq }); me.after = m; if (R.solved(eq) && !me.maker) { me.done = true; if (me.win) me.win(); } else if (me.moved) me.moved(m); };
    if (m[0] === 'open' || calm() || show.algebra) { end(); return; }
    G.busy = true; G.view = { l: eq.l, r: old.r }; clearTimeout(timer); timer = setTimeout(() => { end(); render(); }, 620);
  }
  function checkLine() {
    const e = R.parse(G.line), want = G.ask.eq; if (!e) { G.fb = ['bad', 'Write an equation with an = sign, such as 2x + 3 = 11.']; return; }
    if (R.same(e, want) || R.same({ l: e.r, r: e.l }, want)) { G.fb = null; commit(G.ask.m, want); return; }
    const l = R.sameSide(e.l, want.l), r = R.sameSide(e.r, want.r); G.lineMiss = (G.lineMiss || 0) + 1;
    G.fb = ['bad', `${l ? 'The left side is right. Check the right side.' : r ? 'The right side is right. Check the left side.' : 'Check both sides.'} ${G.lineMiss > 1 ? `Start from ${R.text(G.eq)} and ${R.moveText(G.ask.m).toLowerCase().replace('open the bags', 'multiply everything in each bag')}.` : ''}`];
  }
  function undo() { if (G.log.length < 2) return; G.log.pop(); G.eq = G.log[G.log.length - 1].eq; G.fb = null; G.stage = 0; G.done = false; }
  function idea(m) {
    const [op, a, unit] = m, nx = R.flat(G.eq.l).n && R.flat(G.eq.r).n;
    if (op === 'open') return 'The bags are in the way. Open them so you can work with what’s inside.';
    if (unit) return nx ? 'There are boxes on both sides. Clear the smaller group of boxes, so x is only on one side.' : 'Clear the negative boxes first.';
    if (op === '-') return `${s1(a, 'loose weight')} ${a === 1 ? 'is' : 'are'} in the way. How can you get rid of ${a === 1 ? 'it' : 'them'}?`;
    if (op === '+') return `${s1(a, 'balloon')} ${a === 1 ? 'is' : 'are'} in the way. What cancels a balloon?`;
    if (op === '*') return a < 0 ? 'The box is negative. What can you multiply by to flip the sign?' : `Each slice is one part of a box cut into ${a}. How do you get back to whole boxes?`;
    return a < 0 ? 'The boxes are negative. Divide by a negative number to fix that.' : G.eq.l.k || G.eq.r.k ? 'Each side can be shared into equal groups. How many bags are there?' : 'Everything can be shared into equal groups. How many groups would leave fewer boxes?';
  }
  function hint() {
    const m = R.bestMoves(G.eq)[0]; G.ask = null;
    if (!m) { G.fb = ['info', 'This has become a long way round. Undo a move or two, then try again.']; return; }
    if (G.stage === 0) { G.stage = 1; G.hints++; G.fb = ['info', idea(m)]; } else if (G.stage === 1) { G.stage = 2; G.hints++; G.fb = ['info', `Try this: ${R.moveText(m).toLowerCase().replace(/^./, c => c.toUpperCase())}.`]; } else { G.shown = true; doMove(m, true); }
  }
  function composer() {
    const pm = G.op === '+' || G.op === '-', m = chosen(), both = G.units || (R.flat(G.eq.l).n && R.flat(G.eq.r).n), off = G.busy;
    if (G.ask) return `<div class="comp"><label for="line">${R.moveText(G.ask.m)}. <b>What’s the new line?</b></label><input class="line" id="line" data-key="line" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" value="${esc(G.line)}">${btn('line', 'Check')}${btn('noline', 'Different move', true)}</div>`;
    return `<div class="comp"><div class="ops" role="group" aria-label="What to do">${[['-', '−', 'Take'], ['+', '+', 'Add'], ['/', '÷', 'Divide'], ['*', '×', 'Multiply']].map(([v, c, w]) => chip('op', v, G.op === v, `<b>${c}</b> ${w}`)).join('')}</div>`
      + `<div class="step"><button type="button" data-act="less" aria-label="Smaller number">−</button><input data-key="n" inputmode="text" autocomplete="off" maxlength="3" aria-label="Number" value="${esc(G.n)}"><button type="button" data-act="more" aria-label="Bigger number">+</button></div>`
      + (pm && both ? `<div class="unit" role="group" aria-label="Of what">${chip('unit', '', !G.unit, 'weights')}${chip('unit', 'x', G.unit === 'x', 'boxes (x)')}</div>` : '')
      + `<button type="button" class="btn" data-act="go" id="go" ${off || !m ? 'disabled' : ''}>${m ? R.moveText(m) : 'Choose a number'}</button>${G.eq.l.k || G.eq.r.k ? btn('openbags', 'Open the bags', false, off) : ''}</div>`;
  }
  const picture = (o = {}) => { const e = G.view || G.eq, level0 = R.value(e.l, G.x) === R.value(e.r, G.x); return `<div class="eq ${level0 ? '' : 'off'}">${level0 ? eqH(e) : `${sideH(e.l)} ≠ ${sideH(e.r)}`}</div>${show.algebra && !o.always ? '' : scales(e, G.x, G.done ? G.x : null)}`; };
  const say = (fb, text) => `<div class="say ${fb ? fb[0] : ''}" role="status">${fb ? fb[1] : text}</div>`;

  // ---- Start here ----
  const E = t => R.parse(t);
  const STEPS = [
    { t: 'What’s in the box?', eq: 'x + 3 = 8', kind: 'type', want: 5, ask: 'The box holds', say: 'These scales are balanced. The box is worth some number, and each gold weight is worth 1. What number is in the box?', p: '<p>An equation is like a set of scales. The = sign means both sides are worth the same.</p><p>Here the box and 3 weights balance 8 weights. We write that as <b>x + 3 = 8</b>, where x is the number in the box.</p>', right: 'Yes, 5 + 3 = 8. You could see that one. Bigger equations need a method.', wrong: v => (v === 11 ? 'That’s 8 + 3. The box and the 3 weights make 8 together.' : 'What number plus 3 makes 8?') },
    { t: 'Keep the balance', eq: 'x + 3 = 8', kind: 'pick', say: 'We want the box alone, so the 3 weights have to go. Try both buttons and watch the scales.', p: '<p>If you change only one side, the two sides aren’t equal any more.</p><p><b>Whatever you do to one side, do to the other.</b> Then the scales stay level, and the box still holds the same number.</p>', picks: [['Take 3 from the left only', 'one'], ['Take 3 from both sides', ['-', 3]]], one: 'Broken! The left lost 3 and the right didn’t. Now it looks as if the box is worth 8, and it isn’t. Put them back.', right: 'Still level, and the box is alone. <b>x = 5</b>.' },
    { t: 'Sharing', eq: '3x = 12', kind: 'pick', say: '3 boxes balance 12 weights. What move leaves one box?', p: '<p><b>3x</b> means 3 lots of x, so 3 boxes that each hold the same number.</p><p>The red balloons you might meet are worth −1 each. They pull up as hard as a weight pushes down.</p>', picks: [['Take 3 from both sides', ['-', 3]], ['Divide both sides by 3', ['/', 3]]], miss: 'Still balanced, but there are 3 boxes left, and now there are 3 balloons as well. Taking 3 takes weights, not boxes. Undo it.', right: 'Share 12 weights between 3 boxes and each box gets 4. <b>x = 4</b>.' },
    { t: 'Two moves', eq: '2x + 5 = 13', kind: 'bench', say: 'Your turn. Choose what to do, choose a number, then press the gold button.', p: '<p>Look at what has been done to the box. It was doubled, then 5 was added.</p><p>To free it, undo those in reverse. Shoes come off before socks, so the 5 goes first.</p>', right: 'Take 5, then divide by 2. <b>x = 4</b>.' },
    { t: 'Popping balloons', eq: 'x − 3 = 4', kind: 'bench', say: '3 balloons are lifting the box side. How can you cancel them?', p: '<p>A balloon is worth <b>−1</b>. A balloon and a weight together are worth 0, so they cancel out.</p><p>x − 3 means the box with 3 balloons tied to it.</p>', right: 'Adding 3 weights cancels the 3 balloons. <b>x = 7</b>.' },
    { t: 'Check your answer', eq: '2x + 5 = 13', kind: 'type', want: 13, ask: '2 × 4 + 5 =', say: 'Someone says x = 4. Put 4 where the x is. What does the left side come to?', p: '<p>You can always check your own answer. Put it back in the first equation. If both sides match, it’s right.</p>', right: '2 × 4 + 5 = 13, and the right side is 13. They match, so x = 4 is right.', wrong: v => (v === 18 ? 'That’s 2 × (4 + 5). Multiply first, then add 5.' : v === 29 ? '2x means 2 × x, not the number 24.' : 'Work out 2 × 4 first, then add 5.') },
    { t: 'Ready', eq: 'x = 1', kind: 'end', say: '<b>Training complete.</b> Free some boxes on your own, or find the line where someone else broke the balance.', p: '<ol><li>Do the same thing to both sides.</li><li>Clear what’s beside the boxes, then share.</li><li>Check by putting your answer back in.</li></ol>' },
  ];
  function step(i) {
    clearTimeout(timer); learn.i = Math.max(0, Math.min(STEPS.length - 1, i)); learn.text = ''; learn.done = false; const s = STEPS[learn.i]; lastTilt = 0;
    G = bench(E(s.eq), { win: () => { learn.done = true; G.fb = ['good', `Yes! ${s.right}`]; }, moved: () => { G.fb = s.miss ? ['bad', s.miss] : ['info', 'Still balanced. Is the box alone yet? If that didn’t help, press Undo.']; } });
  }
  function learnCheck() {
    const s = STEPS[learn.i], v = read(learn.text); if (v === null) { G.fb = ['bad', 'Type a whole number first.']; return; }
    learn.done = v === s.want; G.fb = learn.done ? ['good', s.right] : ['bad', `Not ${N(v)}. ${s.wrong(v)}`]; if (learn.done && !learn.i) G.done = false;
  }
  function pick(i) {
    const [, m] = STEPS[learn.i].picks[i]; G.fb = null;
    if (m === 'one') { G.view = { l: R.applySide(G.eq.l, ['-', 3]), r: G.eq.r }; G.fb = ['bad', STEPS[learn.i].one]; } else { doMove(m, true); }
  }
  function drawLearn() {
    const s = STEPS[learn.i], moved = G.log.length > 1, ok = learn.done; let ctl = '', acts = '';
    if (s.kind === 'type' && !ok) ctl = `<div class="acts"><label for="ans">${s.ask}</label><input id="ans" data-key="ans" inputmode="text" autocomplete="off" maxlength="4" value="${esc(learn.text)}">${btn('lcheck', 'Check')}</div>`;
    if (s.kind === 'pick' && !ok) ctl = `<div class="acts">${G.view && !G.busy ? btn('putback', 'Put them back') : moved ? btn('undo', 'Undo') : s.picks.map(([l], i) => `<button type="button" class="btn" data-act="pick" data-v="${i}" ${G.busy ? 'disabled' : ''}>${l}</button>`).join('')}</div>`;
    if (s.kind === 'bench' && !ok) { ctl = composer(); acts = btn('undo', 'Undo', true, !moved || G.busy); }
    acts += (learn.i ? btn('lback', 'Back', true, G.busy) : '') + (s.kind === 'end' ? btn('gofree', 'Free the box') + btn('gospot', 'Find the break', true) : ok ? btn('lnext', 'Next') : btn('lnext', 'Skip', true, G.busy));
    $('stage').innerHTML = say(G.fb, s.say) + picture({ always: true }) + ctl + `<div class="acts">${acts}</div>`;
    $('side').innerHTML = `<p class="small muted">Walkthrough: step ${learn.i + 1} of ${STEPS.length}</p><div class="steps">${STEPS.map((x, i) => `<button type="button" data-act="step" data-v="${i}" aria-label="Step ${i + 1}: ${x.t}" aria-current="${i === learn.i ? 'step' : 'false'}"></button>`).join('')}</div><h2>${s.t}</h2>${s.p}${moved ? `<h3>In algebra</h3>${working(G.log)}` : ''}`;
  }

  // ---- Sets of puzzles ----
  function open(m, i = 0) { const l = level[m], list = m === 'free' ? R.puzzles(l, set) : R.spot(l, set); S = { mode: m, level: l, list, i, got: Array(list.length).fill(null), over: false, plays: [] }; load(i); }
  function load(i) {
    clearTimeout(timer); if (G && G.busy) { G.busy = false; G.view = null; } S.i = i; S.over = false; lastTilt = 0; const o = S.list[i];
    P = S.plays[i] || (S.plays[i] = S.mode === 'free' ? bench(o.eq, { par: o.par, units: S.level > 4, win }) : { o, miss: 0, line: null, done: false, fb: null, stars: 0, tested: false }); G = S.mode === 'free' ? P : null;
  }
  const total = () => S.got.reduce((a, b) => a + (b || 0), 0);
  function score(n) { S.got[S.i] = Math.max(n, S.got[S.i] || 0); if (S.got.every(g => g !== null)) keep(S.mode + S.level, total()); }
  const winText = g => { const n = g.log.length - 1, over = n - g.par; return `The box is free! It was holding <b>${N(g.x)}</b>. ${g.shown ? 'Have a look back at each line, then try the next one.' : over < 0 ? `You did it in ${s1(n, 'move')}, under the target of ${g.par}. You found a shortcut!` : over ? `That took ${n} moves. It can be done in ${g.par}.` : g.hints ? `${s1(n, 'move')}, right on the target.` : `${s1(n, 'move')}, the target. Nicely done.`}`; };
  function win() { const n = G.log.length - 1; G.stars = R.stars({ extra: Math.max(0, n - G.par), hints: G.hints, shown: G.shown }); G.fb = ['good', winText(G)]; if (mode === 'free') score(G.stars); else T.won = n; }
  const next = () => { const i = [...S.got.keys()].map(k => (S.i + 1 + k) % S.list.length).find(k => S.got[k] === null); if (i === undefined) S.over = true; else load(i); };
  const nextLabel = () => (S.got.every(g => g !== null) ? 'See results' : S.i === S.list.length - 1 ? 'Go to an unfinished one' : 'Next');
  const again = () => { G = bench(G.first, { par: G.par, units: G.units, win }); if (mode === 'free') P = S.plays[S.i] = G; };
  function topBar() {
    const names = S.mode === 'free' ? R.LEVELS : R.SPOT;
    return `<div class="bar"><div class="chips" role="group" aria-label="Level">${names.slice(1).map((t, i) => chip('level', i + 1, i + 1 === S.level, `${i + 1}. ${t}${best[S.mode + (i + 1)] ? ` <small>★${best[S.mode + (i + 1)]}/18</small>` : ''}`)).join('')}</div><div class="dots" role="group" aria-label="Puzzles">${S.list.map((_, i) => `<button type="button" data-act="goto" data-v="${i}" aria-current="${i === S.i && !S.over}" aria-label="Puzzle ${i + 1}${S.got[i] === null ? '' : `, ${S.got[i]} stars`}">${i + 1}<small>${S.got[i] ? '★'.repeat(S.got[i]) : ''}</small></button>`).join('')}</div></div>`;
  }
  const INTRO = ['', 'Get the box alone on one side.', 'Get the box alone. This one needs two moves.', 'Balloons are worth −1 each, and the box might hold a negative number.', 'You only have slices of a box. x/3 is one box cut into 3 equal parts.', 'There are boxes on both sides. Get x onto one side first.', 'Every bag holds the same things: a box and whatever is written beside it.'];
  function benchActs() {
    if (G.done) return `${starRow(G.stars)}${mode === 'free' ? btn('next', nextLabel()) : ''}${G.log.length - 1 > G.par ? btn('again', 'Try for fewer moves', true) : ''}`;
    return `<span class="meter">Moves: ${G.log.length - 1} · Target: ${G.par}</span>${btn('undo', 'Undo', true, G.log.length < 2 || G.busy)}${btn('hint', G.stage === 2 ? 'Do it for me' : G.stage ? 'Another hint' : 'Hint', true, G.busy)}`;
  }
  const KEY = l => { const row = (svg, t, vb = '0 0 46 44') => `<svg viewBox="${vb}" aria-hidden="true">${svg}</svg><span>${t}</span>`;
    return `<div class="key">${row(`<g transform="translate(2 1)">${boxPic(42, 42, 'x')}</g>`, 'A box. Every box holds the same number, x')}${row(`<g transform="translate(0 7)">${weightPic(false)}</g><g transform="translate(25 9) scale(.65)">${weightPic(true)}</g>`, 'Weights, worth 1 or 10')}${l > 2 ? row(`<g transform="translate(9 2)">${balloon(27, '−1', '#e2586c', '#96283a')}</g>`, 'A balloon, worth −1. It cancels one weight') : ''}${l === 4 || l > 6 ? row(`<g transform="translate(1 0)">${slicePic(3)}</g>`, 'A slice: one third of a box') : ''}${l > 4 ? row(`<g transform="translate(7 2)">${balloon(33, '−x', '#8b5fc7', '#53318a')}</g>`, 'A negative box. It cancels one box') : ''}${l > 5 ? row(bagPic(2), 'A bag. This one holds x + 2', '0 0 88 70') : ''}</div>`; };
  const toggles = () => `<div class="chips">${chip('write', 1, show.write, 'Write each line myself')}${chip('algebra', 1, show.algebra, 'Hide the scales')}</div>`;
  const setRow = () => `<p class="small muted">Set ${set}. Everyone on the same set gets the same puzzles.</p>${btn('newset', 'New set of puzzles', true)}`;
  function benchSide(l) {
    return `<h2>${G.done ? 'Your working' : 'So far'}</h2>${working(G.log)}${G.done ? `<div class="done">${checkText(G.first, G.x)}</div>` : ''}${toggles()}<details ${G.done ? '' : 'open'}><summary>What’s on the scales?</summary>${KEY(l)}</details><details><summary>Stuck for a strategy? One idea at a time</summary><ol><li>Boxes on both sides? Clear the smaller group first.</li><li>Clear the loose weights or balloons beside the box.</li><li>Then share, so there is only one box.</li><li>With bags, see if both sides can be shared equally first. If not, open them.</li></ol></details>`;
  }
  function drawFree() { $('stage').innerHTML = topBar() + say(G.fb, INTRO[S.level]) + picture() + (G.done ? '' : composer()) + `<div class="acts">${benchActs()}</div>`; $('side').innerHTML = benchSide(S.level) + setRow(); }

  // ---- Find the break ----
  function choose(i) { // i is a line number, or 0 for "it all follows"
    const o = P.o, L = o.lines, end = L[L.length - 1].eq, x2 = R.root(end);
    if (i === o.broken) {
      if (!i) { P.done = true; P.stars = R.stars({ extra: P.miss }); P.fb = ['good', `Yes, every line follows from the one above it. ${o.name} got it right: x = ${N(o.x)}.`]; score(P.stars); }
      else { P.line = i; P.fb = ['good', `Yes, line ${i + 1} doesn’t follow from line ${i}. ${o.name} meant to ${R.moveText(L[i].m).toLowerCase()}. What happened instead?`]; }
      return;
    }
    P.miss++;
    if (!i) P.fb = ['bad', `Test the answer. In line 1, x = ${N(x2)} gives ${N(R.value(L[0].eq.l, x2))} on the left and ${N(R.value(L[0].eq.r, x2))} on the right. There is a break somewhere.`];
    else P.fb = ['bad', `Line ${i + 1} does follow from line ${i}: ${L[i].m[0] === 'open' ? 'opening the bags gives exactly that' : `${R.moveText(L[i].m).toLowerCase()} and that’s what you get`}. ${o.broken && i > o.broken ? 'The break is higher up.' : 'Keep looking.'}`];
  }
  function explain(i) {
    const o = P.o; if (i !== o.answer) { P.miss++; P.not = (P.not || []).concat(i); P.fb = ['bad', `Not that. Do what it says to line ${o.broken} and see if you get line ${o.broken + 1}.`]; return; }
    P.done = true; P.stars = R.stars({ extra: P.miss }); P.fb = ['good', `Got it. ${o.choices[i]} It should have been <b>${eqH(o.fixed)}</b>.`]; score(P.stars);
  }
  function testAnswer() { const L = P.o.lines, x = R.root(L[L.length - 1].eq), e = L[0].eq, a = R.value(e.l, x), b = R.value(e.r, x); P.tested = true; P.fb = ['info', `Put x = ${N(x)} into line 1. Left: ${sums(e.l, x)}. Right: ${sums(e.r, x)}. ${a === b ? 'They match, so what does that tell you?' : 'They don’t match, so what does that tell you?'}`]; }
  function drawSpot() {
    const o = P.o, L = o.lines, finding = P.line === null && !P.done;
    const row = (s, i) => { const body = `<span class="no">${i + 1}</span><span>${sideH(s.eq.l)}</span><span>=</span><span>${sideH(s.eq.r)}</span><small>${s.m ? R.moveShort(s.m) : ''}</small>`, cls = `ln ${P.line === i && i ? 'broke' : P.done && !o.broken ? 'ok' : ''}`; return finding && i ? `<button type="button" class="${cls}" data-act="choose" data-v="${i}" aria-label="Line ${i + 1}: ${R.text(s.eq)}. ${R.moveText(s.m)}">${body}</button>` : `<div class="${cls}">${body}</div>`; };
    let below = finding ? `<div class="acts">${btn('allgood', 'Every line follows')}${btn('testans', 'Test the answer', true)}</div>` : '';
    if (P.line !== null && !P.done) below = `<div class="opts">${o.choices.map((c, i) => `<button type="button" class="chip" data-act="explain" data-v="${i}" ${(P.not || []).includes(i) ? 'disabled' : ''}>${c}</button>`).join('')}</div>`;
    if (P.done) below = (o.broken ? `<div class="eq off">${sideH(L[o.broken].eq.l)} ≠ ${sideH(L[o.broken].eq.r)}</div>${scales(L[o.broken].eq, o.x)}` : '') + `<div class="acts">${starRow(P.stars)}${btn('next', nextLabel())}</div>`;
    $('stage').innerHTML = topBar() + say(P.fb, `This is ${o.name}’s working. Tap the first line that breaks the balance. The note beside each line is what ${o.name} was trying to do to both sides.`) + `<div class="lines">${L.map(row).join('')}</div>${below}`;
    $('side').innerHTML = `<h2>${P.done ? 'What it should say' : 'How to look'}</h2>${P.done ? `<div class="done">${o.broken ? working([...L.slice(0, o.broken), { m: L[o.broken].m, eq: o.fixed }, ...(R.solution(o.fixed) || [])]) : working(L)}${checkText(L[0].eq, o.x)}</div>${o.broken ? `<p>On the scales, line ${o.broken + 1} is drawn with the true value, ${N(o.x)}, in each box. That’s why it tips.</p>` : ''}` : '<ol><li>Take one line at a time.</li><li>Do the move in the note to <b>both</b> sides of the line above.</li><li>Is that what the line says?</li></ol><p>Only look for the <b>first</b> break. Lines after it can follow correctly from a wrong line.</p><p>Some working has no break at all.</p>'}${setRow()}`;
  }
  function drawOver() {
    const t = total(), names = S.mode === 'free' ? R.LEVELS : R.SPOT, more = S.level < names.length - 1;
    $('stage').innerHTML = topBar() + `<div class="sum"><h2>${t === 18 ? 'Every one perfect!' : S.mode === 'free' ? 'All six boxes are free' : 'All six checked'}</h2><p class="stars" style="font-size:2rem">★ ${t} <span style="font-size:1.1rem;letter-spacing:0">out of 18</span></p><p>${S.mode === 'free' ? 'Tap a number to look back at your working.' : 'Finding someone else’s slip makes it easier to catch your own.'}</p><div class="acts">${more ? btn('uplevel', `Next level: ${names[S.level + 1]}`) : S.mode === 'free' ? btn('gospot', 'Find the break') : btn('gotangle', 'Tangle a friend')}${btn('replay', 'Play this set again', true)}${btn('newset', 'New set of puzzles', true)}</div></div>`;
    $('side').innerHTML = `<h2>${TITLE[S.mode]}</h2><p>Level ${S.level}: ${names[S.level]}.</p>${S.mode === 'free' ? toggles() : ''}${setRow()}`;
  }

  // ---- Tangle a friend, or play an equation somebody typed ----
  const MOST = 5;
  function tangle(eq) { clearTimeout(timer); lastTilt = 0; T = { phase: 'set', secret: 4, text: '', fb: null, made: 0, won: 0, own: false }; G = null; if (eq) own(eq); }
  const link = e => `${location.origin === 'null' ? '' : location.origin}${location.pathname}?eq=${encodeURIComponent(R.text(e).replace(/−/g, '-').replace(/\s/g, '')).replace(/%3D/g, '=').replace(/%2B/g, '+').replace(/%2F/g, '/')}`;
  function solveIt(eq, par) { T.phase = 'solve'; T.won = 0; lastTilt = 0; G = bench(eq, { par, units: true, win }); }
  function own(t) {
    const e = R.parse(t); T.text = t; const no = w => { T.fb = ['bad', w]; };
    if (!e) return no('I can’t read that. Type something like 3x + 5 = 17, x/2 − 1 = 4 or 2(x + 3) = 14.');
    const x = R.root(e), big = [e.l, e.r].some(s => Math.abs(s.n) > R.MAX.boxes || s.k > R.MAX.boxes || s.d > R.MAX.boxes || Math.abs(s.b) > R.MAX.weights || Math.abs(s.q) > 20);
    if (x === null) return no('That equation doesn’t have exactly one answer, so there’s no number to free.');
    if (big) return no('That’s too much for these scales. Use up to 12 boxes and 99 weights.');
    if (!Number.isInteger(x)) return no('The box would hold a fraction. This game only uses whole numbers.');
    if (R.solved(e)) return no('That box is already free!');
    const par = R.distance(e); if (par === null) return no('That one needs fractions along the way, or too many moves. Try another.');
    T.fb = null; T.own = true; solveIt(e, par);
  }
  function drawTangle() {
    let st = '', sd = '<h2>How it works</h2><ol><li>Player 1 hides a number in the box.</li><li>Player 1 makes 1 to 5 moves, always to both sides, to tangle it up.</li><li>Player 2 untangles it.</li></ol><p>Every line balances, so the box holds the same number the whole time. Untangling is doing the opposite moves in reverse order.</p>';
    if (T.phase === 'set') st = `<h2>Player 1: hide a number</h2>${say(T.fb, 'Don’t let your friend see. What number goes in the box?')}<div class="acts"><div class="step"><button type="button" data-act="sless" aria-label="Smaller">−</button><input data-key="secret" inputmode="text" autocomplete="off" maxlength="3" aria-label="Secret number" value="${esc(String(T.secret).replace('-', '−'))}"><button type="button" data-act="smore" aria-label="Bigger">+</button></div>${btn('lock', 'Lock it in')}</div><div class="comp" style="margin-top:26px"><label for="own">Or type an equation for someone to solve:</label><input class="line" id="own" data-key="own" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40" placeholder="3x + 5 = 17" value="${esc(T.text)}">${btn('own', 'Put it on the scales')}</div>`;
    else if (T.phase === 'make') { const n = G.log.length - 1; st = `<h2>Player 1: tangle it up</h2>${say(G.fb, n ? 'Still balanced. Add another move or hand it over.' : 'Now make it harder. Multiply, add or take away, always on both sides.')}${picture({ always: true })}${n < MOST ? composer() : '<p class="acts">That’s 5 moves, plenty of tangle.</p>'}<div class="acts"><span class="meter">Moves: ${n} of ${MOST}</span>${btn('undo', 'Undo', true, !n || G.busy)}${btn('hand', 'Hand it over', false, !n || G.busy || R.solved(G.eq))}${btn('restart', 'Start again', true)}</div>`; sd += `<h3>Your tangle</h3>${working(G.log)}`; }
    else if (T.phase === 'pass') st = `<div class="sum"><h2>Pass it to Player 2</h2><p>The box is locked and tangled in ${s1(T.made, 'move')}.</p><div class="acts">${btn('ready', 'I’m Player 2')}</div><p style="margin-top:26px">Or send it to someone:</p><div class="acts"><input class="link" readonly aria-label="Link to this equation" data-key="link" value="${esc(link(T.eq))}">${btn('copy', T.copied ? 'Copied' : 'Copy link', true)}</div></div>`;
    else {
      st = `<h2>${T.own ? 'Free the box' : 'Player 2: untangle it'}</h2>${say(G.fb, T.own ? 'Get the box alone on one side.' : 'What was the last thing done to the box? Undo that first.')}${picture()}${G.done ? '' : composer()}<div class="acts">${benchActs()}${G.done ? btn('restart', T.own ? 'Try another equation' : 'Swap over') : ''}</div>`;
      sd = benchSide(9) + (G.done && !T.own ? `<p>Tangled in ${s1(T.made, 'move')}, freed in ${T.won}.</p>` : ''); }
    $('stage').innerHTML = st; $('side').innerHTML = sd;
  }

  // ---- Drawing and clicks ----
  function render() {
    const f = document.activeElement, key = f && f.dataset && (f.dataset.key ? `[data-key="${f.dataset.key}"]` : f.dataset.act ? `[data-act="${f.dataset.act}"]${f.dataset.v !== undefined ? `[data-v="${f.dataset.v}"]` : ''}` : ''), at = f && f.tagName === 'INPUT' ? f.selectionStart : null;
    document.querySelectorAll('nav.tabs button').forEach(b => { if (b.dataset.mode === mode) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (mode === 'start') drawLearn(); else if (mode === 'tangle') drawTangle(); else if (S.over) drawOver(); else if (mode === 'free') drawFree(); else drawSpot();
    settle();
    if (key) { const e = document.querySelector('#line') && f.dataset.act === 'go' ? $('line') : document.querySelector(key) || document.querySelector('#go:not(:disabled), #stage .acts .btn:not(:disabled)'); if (e && !e.disabled) { e.focus({ preventScroll: true }); if (e.tagName === 'INPUT' && at !== null) e.setSelectionRange(at, at); } }
    try { const q = new URLSearchParams(); q.set('mode', mode); if (S && (mode === 'free' || mode === 'spot')) { q.set('level', S.level); q.set('set', set); } const w = [show.write && 'write', show.algebra && 'algebra'].filter(Boolean).join(); if (w && mode !== 'start') q.set('show', w); history.replaceState(null, '', mode === 'tangle' && T.own && T.phase === 'solve' ? link(G.first) + (w ? `&show=${w}` : '') : `?${q}`); } catch (e) { /* previews can't change the address */ }
  }
  function goMode(m) { clearTimeout(timer); lastTilt = 0; mode = m; if (m === 'start') step(0); else if (m === 'tangle') tangle(); else open(m); }
  const nudge = d => { const pm = G.op === '+' || G.op === '-'; let v = (read(G.n) || 0) + d; if (!v) v = pm ? 1 : d; G.n = String(Math.max(pm ? 1 : -12, Math.min(pm ? 99 : 12, v))).replace('-', '−'); };
  const ACT = {
    step: v => step(+v), lnext: () => step(learn.i + 1), lback: () => step(learn.i - 1), lcheck: learnCheck, pick: v => pick(+v), putback: () => { G.view = null; G.fb = null; }, gofree: () => goMode('free'), gospot: () => goMode('spot'), gotangle: () => goMode('tangle'),
    op: v => { G.op = v; if (v === '+' || v === '-') { if ((read(G.n) || 0) < 1) G.n = '1'; } else { G.unit = ''; if (Math.abs(read(G.n) || 0) < 2) G.n = '2'; } }, unit: v => { G.unit = v; }, less: () => nudge(-1), more: () => nudge(1), go: () => doMove(chosen()), openbags: () => doMove(['open']),
    line: checkLine, noline: () => { G.ask = null; G.fb = null; }, undo, hint, again, next,
    level: v => { level[mode] = +v; open(mode); }, uplevel: () => { level[mode]++; open(mode); }, goto: v => load(+v), replay: () => open(mode), newset: () => { set = 1 + Math.floor(Math.random() * 999); open(mode); },
    write: () => { show.write = !show.write; if (G) G.ask = null; }, algebra: () => { show.algebra = !show.algebra; },
    choose: v => choose(+v), allgood: () => choose(0), explain: v => explain(+v), testans: testAnswer,
    sless: () => { T.secret = Math.max(-12, (read(T.secret) || 0) - 1); }, smore: () => { T.secret = Math.min(20, (read(T.secret) || 0) + 1); }, own: () => own(T.text), restart: () => tangle(),
    lock: () => { const v = read(T.secret); if (v === null || v < -12 || v > 20) { T.fb = ['bad', 'Choose a whole number from −12 to 20.']; return; } T.phase = 'make'; T.fb = null; G = bench({ l: R.side(1), r: R.side(0, v) }, { maker: true, cut: true, units: true, op: '*', n: '3' }); },
    hand: () => { T.made = G.log.length - 1; T.eq = G.eq; T.phase = 'pass'; }, ready: () => solveIt(T.eq, R.distance(T.eq) || T.made),
    copy: () => { const e = document.querySelector('.link'); e.select(); const ok = () => { T.copied = true; render(); }; if (navigator.clipboard) navigator.clipboard.writeText(e.value).then(ok, () => {}); } };
  document.addEventListener('click', e => {
    const m = e.target.closest('[data-mode]'), a = e.target.closest('[data-act]');
    if (m) { goMode(m.dataset.mode); render(); } else if (a && !a.disabled) { if (G && G.busy && ['undo', 'go', 'hint', 'write', 'algebra'].includes(a.dataset.act)) return; ACT[a.dataset.act](a.dataset.v); render(); }
  });
  document.addEventListener('input', e => {
    const k = e.target.dataset.key, v = e.target.value; if (k === 'ans') learn.text = v; else if (k === 'line') G.line = v; else if (k === 'own') T.text = v; else if (k === 'secret') T.secret = v; else if (k === 'n') { G.n = v; render(); }
  });
  document.addEventListener('keydown', e => {
    const k = e.target.dataset && e.target.dataset.key; if (e.key !== 'Enter' || !k) return; e.preventDefault(); if (G && G.busy) return; // or Enter also presses whatever gets the focus next
    ({ ans: learnCheck, line: checkLine, own: () => own(T.text), secret: ACT.lock, n: ACT.go }[k] || (() => {}))(); render();
  });
  const typed = /[?&]eq=([^&]*)/.exec(location.search); // read by hand: URLSearchParams turns + into a space
  if (typed) { mode = 'tangle'; let t = typed[1]; try { t = decodeURIComponent(t); } catch (e) { /* use it as it is */ } tangle(t); } else goMode(mode);
  render();
})();
