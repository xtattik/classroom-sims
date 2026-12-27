// Lock-Breaker: the screen. The rules and the computer players are in rules.js.
(function () {
  'use strict';
  const R = window.LockRules, url = new URLSearchParams(location.search), $ = id => document.getElementById(id);
  const LEVELS = { easy: 'Rookie', medium: 'Hacker', hard: 'Mastermind', two: 'A friend' };
  const SIZES = { raid: [12, 20, 30], chain: [20, 30, 50] }, MARK = ['●', '▲'];
  const set = (k, list, other) => { const v = isNaN(+url.get(k)) || url.get(k) === null || url.get(k) === '' ? url.get(k) : +url.get(k); return list.includes(v) ? v : other; };
  const code = Math.min(9999, Math.max(0, Math.floor(+url.get('board')) || 0));
  let mode = set('mode', ['start', 'raid', 'chain', 'solo'], 'start');
  const opt = { vs: set('vs', Object.keys(LEVELS), 'easy'), first: 0, code, surprise: code > 0, size: { raid: set('size', SIZES.raid, 20), chain: set('size', SIZES.chain, 30) }, game: set('game', ['alarm', 'longest'], 'alarm'), solo: { alarm: 0, longest: 0 } };
  let G = null, timer = 0; // G is the game being played, or null on a set-up screen
  let learn = { i: 0, sel: new Set(), fb: null, done: {} };

  let stars = {}; try { stars = JSON.parse(localStorage.getItem('lock-breaker-stars')) || {}; } catch (e) { stars = {}; }
  const keep = (id, n) => { if (n > (stars[id] || 0)) { stars[id] = n; try { localStorage.setItem('lock-breaker-stars', JSON.stringify(stars)); } catch (e) { /* no storage: stars last until the page closes */ } } };

  // ---- small builders ----
  const btn = (act, label, ghost, off) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-act="${act}" ${off ? 'disabled' : ''}>${label}</button>`;
  const chips = (key, value, list) => `<div class="chips">${list.map(([v, l]) => `<button type="button" class="chip" data-set="${key}" data-value="${v}" aria-pressed="${String(v) === String(value)}">${l}</button>`).join('')}</div>`;
  const starRow = n => `<div class="stars" role="img" aria-label="${n} out of 3 stars">${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i></div>`;
  const list = l => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
  const either = l => list(l).replace(' and ', ' or ');
  const plus = l => (l.length > 1 ? `${l.join(' + ')} = ${R.sum(l)}` : `${l[0]}`);
  const raidlike = () => G.kind === 'raid' || G.kind === 'alarm', solo = () => G.kind === 'alarm' || G.kind === 'longest';
  const name = i => (solo() ? ['You', 'The alarm'][i] : G.vs === 'two' ? `Player ${i + 1}` : i ? LEVELS[G.vs] : 'You'), you = i => name(i) === 'You';
  const tag = i => `<b class="${'ab'[i]}">${MARK[i]} ${name(i)}</b>`, bot = i => !solo() && G.vs !== 'two' && i === 1;
  const link = (a, b) => (a > b ? `${b} is a factor of ${a}` : `${b} is a multiple of ${a}`);
  const notLink = (a, b) => { const [big, small] = a > b ? [a, b] : [b, a]; return `${R.divide(big, small)}, so ${b} isn’t a ${b < a ? 'factor' : 'multiple'} of ${a}`; };

  // o: { size, cls(n), dead(n), badge(n), beams: [[from, to, colour]] }
  function board(o) {
    const s = o.size, cols = s <= 12 ? 4 : s <= 20 ? 5 : s <= 30 ? 6 : 8, wide = s <= 12 ? 420 : s <= 20 ? 500 : s <= 30 ? 600 : 680;
    return `<div class="board" data-beams='${JSON.stringify(o.beams || [])}' style="--cols:${cols};--rows:${Math.ceil(s / cols)};--wide:${wide}px;--num:${s > 30 ? 3.2 : 4.4}vw"><svg aria-hidden="true"></svg>${R.range(s).map(n => {
      const c = o.cls(n), dead = o.dead(n), say = o.label ? o.label(n) : '';
      return `<button type="button" class="lock ${c}" data-n="${n}" aria-label="${n}${say ? ', ' + say : ''}" ${dead ? 'aria-disabled="true" tabindex="-1"' : ''} ${/\bsel\b/.test(c) ? 'aria-pressed="true"' : ''}><i></i><span>${n}</span>${o.badge && o.badge(n) ? `<small>${o.badge(n)}</small>` : ''}</button>`;
    }).join('')}</div>`;
  }
  function beams() {
    const b = document.querySelector('.board'); if (!b) return;
    const box = b.getBoundingClientRect(), at = n => { const r = b.querySelector(`[data-n="${n}"]`).getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + r.height * 0.66]; };
    b.querySelector('svg').innerHTML = JSON.parse(b.dataset.beams).map(([f, t, c]) => { const [x, y] = at(f), [u, v] = at(t); return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity=".5"/>`; }).join('');
  }

  // ---- Start here ----
  const only = (...l) => new Set(l);
  const STEPS = [
    { t: 'Factors: a worked example', size: 12, show: [1, 2, 4, 8], from: 8, p: '<p>A <b>factor</b> of a number divides into it with nothing left over.</p><p>Factors come in pairs. For 8, the pairs are 1 × 8 and 2 × 4. So the factors of 8 are 1, 2, 4 and 8.</p><p>3 isn’t a factor, because 8 ÷ 3 = 2 remainder 2.</p>', say: 'The green locks are the <strong>factors of 8</strong>.' },
    { t: 'Your turn: factors', size: 12, p: '<p>Work in pairs so you don’t miss any. Start with 1 × 12, then 2 × ?, then 3 × ?</p><p>Stop when the pairs start to repeat.</p>', say: 'Tap every <strong>factor of 12</strong>, then press Check.', want: only(1, 2, 3, 4, 6, 12), why: n => R.divide(12, n), miss: n => `There is another pair to find. Try 12 ÷ ${n}.`, right: '1 × 12, 2 × 6 and 3 × 4. That’s all of them.' },
    { t: 'Multiples', size: 20, p: '<p>A <b>multiple</b> is what you get when you count up in steps. Counting in 4s gives 4, 8, 12, 16, 20, so those are multiples of 4.</p><p>Factors and multiples are two ways of saying the same thing. 4 is a factor of 12, and 12 is a multiple of 4.</p>', say: 'Tap every <strong>multiple of 6</strong> on this board, then press Check.', want: only(6, 12, 18), why: n => (n < 6 ? `${n} is smaller than 6, so it can’t be a multiple of 6.` : R.divide(n, 6)), miss: () => 'Keep counting in 6s until you run off the board.', right: '6, 12 and 18. The next one, 24, is off the board.' },
    { t: 'Primes', size: 12, p: '<p>A <b>prime number</b> has exactly two factors: 1 and itself. 13 is prime, because only 1 × 13 makes 13.</p><p>1 isn’t prime. It has only one factor.</p>', say: 'Tap every <strong>prime</strong> from 1 to 12, then press Check.', want: only(2, 3, 5, 7, 11), why: n => (n === 1 ? '1 has only one factor, so it isn’t prime.' : `${n} has the factors ${list(R.factors(n))}, so it isn’t prime.`), miss: () => 'There is at least one more. For each number left, ask if anything except 1 and itself divides into it.', right: '2, 3, 5, 7 and 11. The only even prime is 2.' },
    { t: 'Raid: how a turn works', size: 12, show: [1, 2, 5], from: 10, p: '<p>In <b>Raid</b>, you crack a lock and bank its number as points. But your rival gets every factor of it that is still locked.</p><p>Crack 10 and you get 10 points. Your rival gets 1 + 2 + 5 = 8 points. You are only 2 points ahead.</p><p>You can only crack a lock that still has a factor on the board. If 1 is gone, 7 is <b>jammed</b>.</p>', say: 'You crack <strong>10</strong>. Your rival gets the green locks.' },
    { t: 'Raid: choose a good lock', size: 12, one: true, p: '<p>Think about what you get <b>and</b> what you give away.</p>', say: 'This is the first turn. Tap a lock that puts you <strong>at least 8 points ahead</strong>, then press Check.', want: only(11, 9), any: true, why: n => (n === 1 ? '1 has no smaller factors, so it can’t be cracked.' : `You get ${n} and your rival gets ${plus(R.proper(n))}. That puts you ${n - R.sum(R.proper(n)) < 0 ? `${R.sum(R.proper(n)) - n} behind` : `${n - R.sum(R.proper(n))} ahead`}.`), miss: () => 'Choose a lock first.', right: '' },
    { t: 'Chain: how a turn works', size: 20, one: true, path: [12, 4, 20], p: '<p>In <b>Chain</b>, each lock must be a <b>factor or a multiple</b> of the one before it. You can’t use a lock twice. If you can’t move, you lose.</p><p>This chain goes 12, then 4 (a factor of 12), then 20 (a multiple of 4).</p>', say: 'The chain is at <strong>20</strong>. Tap a lock you could go to next, then press Check.', want: only(1, 2, 5, 10), any: true, why: n => notLink(20, n) + '.', miss: () => 'Choose a lock first.', right: '' },
    { t: 'You’re ready', size: 12, p: '<p>You know factors, multiples and primes, and how both games work.</p><p>Start with Raid against the Rookie. It likes big numbers and doesn’t think about what it gives away.</p>', say: '<strong>Training complete.</strong> Choose a game.', end: true },
  ];
  function drawLearn() {
    const s = STEPS[learn.i], done = learn.done[learn.i], path = s.path || [];
    const cls = n => (path.includes(n) ? (n === path[path.length - 1] ? 'open at' : 'open o0') : (s.show && s.show.includes(n)) || (done && learn.sel.has(n)) ? 'scan' : learn.sel.has(n) || s.from === n ? 'sel' : '');
    $('vault').innerHTML = `<div class="say ${learn.fb ? learn.fb[0] : ''}" role="status">${s.say}${learn.fb ? `<br>${learn.fb[1]}` : ''}</div>`
      + board({ size: s.size, cls, dead: n => !s.want || done || path.includes(n), beams: s.from ? s.show.filter(n => n !== s.from).map(n => [s.from, n, '#7be09a']) : path.slice(1).map((n, i) => [path[i], n, '#ff9a4d']) })
      + `<div class="acts">${learn.i ? btn('back', 'Back', true) : ''}${s.want && !done ? btn('check', 'Check') : s.end ? btn('toraid', 'Play Raid') + btn('tochain', 'Play Chain') : btn('next', 'Next')}${s.want && !done ? btn('next', 'Skip', true) : ''}</div>`;
    $('side').innerHTML = `<p class="small muted">Walkthrough: step ${learn.i + 1} of ${STEPS.length}</p><div class="steps">${STEPS.map((x, i) => `<button type="button" data-step="${i}" aria-label="Step ${i + 1}: ${x.t}" aria-current="${i === learn.i ? 'step' : 'false'}"></button>`).join('')}</div><h2>${s.t}</h2>${s.p}`;
  }
  const step = i => { learn.i = Math.max(0, Math.min(STEPS.length - 1, i)); learn.sel = new Set(); learn.fb = null; learn.done[learn.i] = false; };
  function check() {
    const s = STEPS[learn.i], sel = [...learn.sel], wrong = sel.filter(n => !s.want.has(n)), missed = [...s.want].filter(n => !learn.sel.has(n));
    if (!sel.length) learn.fb = ['bad', s.any ? s.miss() : 'Tap some locks first.'];
    else if (wrong.length) { learn.fb = ['bad', `${wrong[0]} doesn’t work. ${s.why(wrong[0])}${/\.$/.test(s.why(wrong[0])) ? '' : '.'}`]; wrong.forEach(n => learn.sel.delete(n)); }
    else if (!s.any && missed.length) learn.fb = ['bad', `Those are right, but some are missing. ${s.miss(missed[0])}`];
    else { learn.done[learn.i] = true; learn.fb = ['good', s.path ? `Yes. ${link(20, sel[0])}.` : s.any ? `Good choice. ${s.why(sel[0])}` : `Yes. ${s.right}`]; }
  }

  // ---- Setting up ----
  const boardOf = (size, c) => (c ? R.surprise(size, c) : R.range(size));
  function begin(kind) {
    clearTimeout(timer);
    const L = kind === 'alarm' ? R.ALARM[opt.solo.alarm] : kind === 'longest' ? R.LONGEST[opt.solo.longest] : null;
    if (!L && opt.surprise && !opt.code) opt.code = 1 + Math.floor(Math.random() * 999);
    const size = L ? L.size : opt.size[kind], c = !L && opt.surprise ? opt.code : 0, b = boardOf(size, c);
    G = { kind, size, code: c, best: L && L.best, id: L && `${kind}${L.size}`, vs: opt.vs, board: b, gone: R.range(size).filter(n => !b.includes(n)), owner: {}, fresh: [], who: L ? 0 : opt.first, phase: 'pick', sel: null, claim: null, picks: new Set(), score: [0, 0], log: [], hints: [3, 3], scan: null, at: 0, path: [], fb: null, turns: [] };
    if (bot(G.who)) think();
  }
  const rulesRaid = '<ul><li>Crack a lock and bank its number.</li><li>Your rival gets every factor of it that is still locked.</li><li>A lock with no factors left on the board is <b>jammed</b>. Nobody can crack it.</li><li>When every lock left is jammed, the higher total wins.</li></ul>';
  const rulesChain = '<ul><li>The first lock must be an even number.</li><li>After that, each lock must be a <b>factor or a multiple</b> of the one before.</li><li>Each lock opens only once.</li><li>If you can’t move, you lose.</li></ul>';
  const RULES = { raid: rulesRaid, chain: rulesChain,
    alarm: '<ul><li>Crack a lock to bank its number. The alarm takes every factor of it that is still locked.</li><li>You can’t crack a jammed lock (one with no factors left on the board).</li><li>At the end, the alarm takes <b>every lock you couldn’t crack</b>.</li><li>Finish with more than the alarm to win a star. The best possible score wins three.</li></ul>',
    longest: '<ul><li>Start on any lock.</li><li>Each lock must be a factor or a multiple of the one before.</li><li>Open as many locks as you can in one chain. You can undo as often as you like.</li></ul>' };
  const HELP = {
    raid: '<details><summary>Stuck for a strategy? One idea at a time</summary><ol><li>Before you crack a lock, list its factors and add them up. Is your rival getting more than you?</li><li>Which kind of number gives away only 1 point? How many times can you use that trick?</li><li>Once some factors are gone, a number that was a bad choice can become a good one.</li></ol></details>',
    chain: '<details><summary>Stuck for a strategy? One idea at a time</summary><ol><li>Which locks have only one or two ways out? What happens to a player who is sent there?</li><li>Lock 1 links to everything. Who gains when it is used up?</li><li>Before you move, check every reply your rival could make.</li></ol></details>',
    alarm: '<details><summary>Stuck for a strategy? One idea at a time</summary><ol><li>The alarm takes at least one lock every turn. How can you give it only one?</li><li>Your first turn can use 1. After that, primes are jammed. Which prime should you take?</li><li>A number whose factors are nearly all gone is a bargain. Can you use up small factors in a clever order?</li></ol></details>',
    longest: '<details><summary>Stuck for a strategy? One idea at a time</summary><ol><li>Some locks have very few neighbours. Where in a chain could they go?</li><li>Lock 1 links to everything, so save it to join two parts of your chain.</li><li>Try building outwards from the middle: plan the hard locks first.</li></ol></details>' };

  function drawSetup() {
    let v, k = mode;
    if (mode === 'solo') {
      k = opt.game; const L = k === 'alarm' ? R.ALARM : R.LONGEST;
      v = `<h2>${k === 'alarm' ? 'Beat the alarm' : 'Longest chain'}</h2><h3>Challenge</h3>${chips('game', opt.game, [['alarm', 'Beat the alarm'], ['longest', 'Longest chain']])}<h3>Vault</h3>${chips('level', opt.solo[k], L.map((l, i) => { const s = stars[k + l.size] || 0; return [i, `1 to ${l.size}${s ? ` <span class="st" aria-label="${s} stars">${'★'.repeat(s)}</span>` : ''}`]; }))}`;
    } else {
      v = `<h2>${k === 'raid' ? 'Raid' : 'Chain'}</h2><h3>Who are you playing?</h3>${chips('vs', opt.vs, Object.entries(LEVELS))}<h3>Vault</h3>${chips('size', opt.size[k], SIZES[k].map(s => [s, `1 to ${s}`]))}${chips('surprise', opt.surprise, [[false, 'Every lock'], [true, 'Surprise: some locks already open']])}<h3>Who goes first?</h3>${chips('first', opt.first, [[0, opt.vs === 'two' ? 'Player 1' : 'You'], [1, opt.vs === 'two' ? 'Player 2' : LEVELS[opt.vs]]])}`;
    }
    $('vault').innerHTML = v + `<div class="acts">${btn('begin', mode === 'solo' ? 'Start' : 'Start the game')}</div>`;
    $('side').innerHTML = `<h2>How to play</h2>${RULES[k]}<p class="small muted">New to factors and multiples? Try the <b>Start here</b> tab first.</p>`;
  }

  // ---- Playing ----
  const without = (b, l) => b.filter(n => !l.includes(n));
  function think() { G.phase = 'think'; timer = setTimeout(() => { botMove(); render(); }, 1000); }
  function botMove() {
    if (G.kind === 'raid') return crack(R.chooseRaid(G.board, G.vs, Math.random));
    if (!R.next(G.board, G.at).length) return finish(0);
    go(R.chooseChain(G.board, G.at, G.vs, Math.random));
  }
  // Raid and Beat the alarm
  function crack(n) {
    const f = R.left(G.board, n), w = G.who;
    if (!bot(w)) G.turns.push({ who: w, board: G.board, n });
    G.board = without(G.board, [n]); G.owner[n] = w; G.score[w] += n; G.fresh = [n]; G.sel = null; G.scan = null;
    G.log.push({ who: w, n, got: [], missed: [] });
    if (solo() || bot(1 - w)) { give(f, []); G.fb = null; after(); return; }
    G.phase = 'claim'; G.claim = n; G.picks = new Set(); G.fb = null;
  }
  function give(l, missed) {
    const e = G.log[G.log.length - 1], r = 1 - e.who; l.forEach(x => { G.owner[x] = r; }); G.score[r] += R.sum(l); G.board = without(G.board, l); G.fresh = [e.n, ...l]; e.got = l; e.missed = missed;
  }
  function after() { // the turn passes, unless there is nothing left to crack
    G.claim = null; if (!solo()) G.who = 1 - G.who;
    if (!R.canTake(G.board).length) {
      if (solo()) { G.board.forEach(n => { G.owner[n] = 1; }); G.rest = G.board; G.score[1] += R.sum(G.board); G.board = []; keep(G.id, R.alarmStars(G.score[0], G.score[1], G.best)); }
      G.phase = 'over'; G.winner = G.score[0] === G.score[1] ? -1 : G.score[0] > G.score[1] ? 0 : 1; return;
    }
    if (bot(G.who)) think(); else G.phase = 'pick';
  }
  function grab() {
    const n = G.claim, f = R.left(G.board, n), sel = [...G.picks], wrong = sel.filter(x => !f.includes(x)), ok = sel.filter(x => f.includes(x)).sort((a, b) => a - b), missed = f.filter(x => !sel.includes(x));
    if (wrong.length) { G.fb = ['bad', `${wrong[0]} isn’t a factor of ${n}, because ${R.divide(n, wrong[0])}. Check the others, then grab again.`]; wrong.forEach(x => G.picks.delete(x)); return; }
    if (!sel.length) { G.fb = ['bad', `Tap the factors of ${n} first. There is at least one left.`]; return; }
    give(ok, missed);
    const m = missed[missed.length - 1];
    G.fb = missed.length ? ['bad', `You got ${plus(ok)}, but you missed ${list(missed)}. ${m} × ${n / m} = ${n}. ${missed.length > 1 ? 'They stay' : 'It stays'} on the board.`] : ['good', `You found every factor left: ${plus(ok)} points.`];
    after();
  }
  // Chain and Longest chain
  function go(n) {
    const w = G.who; if (!bot(w) && !solo()) G.turns.push({ who: w, board: G.board, at: G.at, n });
    G.board = without(G.board, [n]); G.owner[n] = w; G.path.push(n); G.fresh = [n]; G.fb = null; G.sel = null; G.scan = null;
    G.log.push({ who: w, n, from: G.at }); G.at = n;
    if (solo()) { keep(G.id, R.chainStars(G.path.length, G.best)); if (G.path.length === G.best) G.phase = 'over'; return; }
    G.who = 1 - w; if (bot(G.who)) think(); else G.phase = 'pick';
  }
  function finish(winner) { G.phase = 'over'; G.winner = winner; G.sel = null; G.scan = null; }
  function undo() { const n = G.path.pop(); G.log.pop(); delete G.owner[n]; G.board = [...G.board, n].sort((a, b) => a - b); G.at = G.path[G.path.length - 1] || 0; G.fresh = []; G.sel = null; G.fb = null; G.scan = null; }

  const jam = n => (n === 1 ? '1 has no smaller factors, so nobody can crack it.' : `${n} is jammed. Its smaller factors (${list(R.proper(n))}) are all gone.`);
  function confirm() {
    const n = G.sel; if (!n) return;
    if (raidlike()) { if (R.left(G.board, n).length) crack(n); else { G.fb = ['bad', jam(n)]; G.sel = null; G.scan = null; } return; }
    if (R.next(G.board, G.at).includes(n) || (solo() && !G.at)) go(n);
    else { G.fb = ['bad', G.at ? `You can’t go to ${n}. ${notLink(G.at, n)}.` : `The first lock must be even, and ${n} is odd.`]; G.sel = null; }
  }
  function stuck() {
    if (R.next(G.board, G.at).length) G.fb = ['bad', `There is still a way out of ${G.at}. Check its factors, then its multiples.`];
    else if (solo()) G.phase = 'over'; else finish(1 - G.who);
  }
  function scan() {
    const h = G.hints; if (!h[G.who]) return;
    if (raidlike()) { if (!G.sel) return; const f = R.left(G.board, G.sel); h[G.who]--; if (!f.length) { G.fb = ['bad', jam(G.sel)]; G.sel = null; return; } G.scan = f; G.fb = ['good', `Crack ${G.sel} and ${solo() ? 'the alarm' : 'your rival'} gets ${plus(f)}.`]; } else { const l = G.at ? R.next(G.board, G.at) : G.board; if (!l.length) { G.fb = ['bad', `The scanner finds no way out of ${G.at}.`]; return; } h[G.who]--; G.scan = l; G.fb = ['good', `From ${G.at} you can go to ${list(l)}.`]; }
  }

  // Looks back for the moment that mattered most.
  function review() {
    if (G.kind === 'raid') {
      let worst = null;
      G.turns.forEach((t, i) => { const r = R.rank(t.board), v = r.find(x => x.n === t.n).value, d = r[0].value - v; if (d > 0 && (!worst || d > worst.d)) worst = { d, t, best: r[0].n, turn: G.turns.slice(0, i + 1).filter(x => x.who === t.who).length }; });
      if (!worst) return 'Every lock you chose was the best one on the board. You can’t play better than that.';
      return `<b>The turn that mattered most:</b> on turn ${worst.turn}, ${you(worst.t.who) ? 'you' : name(worst.t.who)} cracked ${worst.t.n}. Cracking <b>${worst.best}</b> would have been worth ${worst.d} more points by the end, if both sides then played perfectly. Can you see why?`;
    }
    let lost = null, had = false;
    G.turns.forEach(t => { const w = R.winning(t.board, t.at); if (w.length) had = true; if (w.length && !w.includes(t.n) && t.who === 1 - G.winner) lost = { t, w }; });
    if (lost) return `<b>The turn that mattered most:</b> ${lost.t.at ? `at ${lost.t.at}` : 'on the first turn'}, ${you(lost.t.who) ? 'you' : name(lost.t.who)} went to ${lost.t.n}. From there, <b>${either(lost.w)}</b> wins whatever the rival does, if you keep playing well. Can you see why?`;
    if (G.winner === 0 && G.vs !== 'two') return had ? 'You took your chances. Now try a harder rival or a bigger vault.' : '';
    return G.vs === 'two' ? 'The losing player never had a sure way to win. On some vaults, the player who goes first (or second) can always win. Swap who starts and play the same vault again.' : 'You never had a sure way to win this one. On some vaults, the player who goes first (or second) can always win. Swap who starts and try the same vault again.';
  }

  function status() {
    const w = G.who, yours = you(w);
    if (G.phase === 'over') {
      if (G.kind === 'alarm') { const s = R.alarmStars(G.score[0], G.score[1], G.best); return `${starRow(s)}You banked <strong>${G.score[0]}</strong> and the alarm took ${G.score[1]}${G.rest.length ? `, including ${list(G.rest)} left at the end` : ''}. ${s === 3 ? 'That’s the best possible score!' : `The best possible score is ${G.best}.`}`; }
      if (G.kind === 'longest') { const s = R.chainStars(G.path.length, G.best); return `${starRow(s)}Your chain has <strong>${G.path.length} locks</strong>. ${s === 3 ? 'No chain in this vault can be longer!' : `The longest possible is ${G.best}.`}`; }
      const how = G.kind === 'chain' ? ` ${you(1 - G.winner) ? 'You have' : `${name(1 - G.winner)} has`} no way out of ${G.at}.` : ' Every lock left is jammed.';
      return `<strong>${G.winner < 0 ? 'It’s a draw!' : you(G.winner) ? 'You win!' : `${name(G.winner)} wins${you(1 - G.winner) ? ' this time' : ''}!`}</strong>${how}`;
    }
    if (G.phase === 'think') return `${tag(w)} is thinking…`;
    if (G.phase === 'claim') { const r = 1 - w; return `${tag(w)} cracked <strong>${G.claim}</strong>. ${tag(r)}, tap every factor of ${G.claim} that is still locked, then grab them.`; }
    const turn = solo() ? '' : yours ? 'Your turn. ' : `${tag(w)}, it’s your turn. `;
    if (raidlike()) return `${turn}Choose a lock to crack.`;
    if (!G.at) return `${turn}Choose ${solo() ? 'any lock' : 'an even number'} to start the chain.`;
    return `${turn}The chain is at <strong>${G.at}</strong>. Go to one of its factors or multiples.`;
  }
  function lastMove() { const e = G.log[G.log.length - 1]; if (!e || G.fb || G.phase === 'think' || G.phase === 'claim' || G.phase === 'over') return ''; return raidlike() ? `Last turn: ${you(e.who) ? 'you' : name(e.who)} cracked ${e.n}, ${you(1 - e.who) ? 'you' : name(1 - e.who).toLowerCase() === 'the alarm' ? 'the alarm' : name(1 - e.who)} got ${plus(e.got)}.` : bot(e.who) && e.from ? `${name(e.who)} went from ${e.from} to ${e.n}. ${link(e.from, e.n)}.` : ''; }

  function drawGame() {
    const claim = G.phase === 'claim', human = G.phase === 'pick' || claim, act = claim ? 1 - G.who : G.who, over = G.phase === 'over';
    const cls = n => {
      if (G.gone.includes(n)) return 'open gone';
      if (n in G.owner) return `open o${G.owner[n]}${!raidlike() && n === G.at ? ' at' : G.fresh.includes(n) && raidlike() ? ' new' : ''}`;
      return (claim ? G.picks.has(n) : G.sel === n) ? 'sel' : G.scan && G.scan.includes(n) ? 'scan' : '';
    };
    const label = n => (G.gone.includes(n) ? 'already open' : n in G.owner ? `opened by ${name(G.owner[n])}` : '');
    const e = G.log[G.log.length - 1], COL = ['#ff9a4d', '#5cb3ff'];
    const lines = !raidlike() ? G.path.slice(1).map((n, i) => [G.path[i], n, COL[solo() ? 0 : G.owner[n]]]) : G.scan && G.sel ? G.scan.map(f => [G.sel, f, '#7be09a']) : e && !over ? e.got.map(f => [e.n, f, COL[1 - e.who]]) : [];
    const score = i => `<div class="score ${'ab'[i]} ${!over && act === i ? 'on' : ''}"><span>${MARK[i]} ${name(i)}</span>${raidlike() ? `<b>${G.score[i]}</b>` : ''}</div>`;
    const top = G.kind === 'longest' ? `<div class="scores"><div class="score a"><span>Your chain</span><b>${G.path.length}</b></div><div class="score"><span>Longest possible</span><b>${G.best}</b></div></div>` : `<div class="scores">${score(0)}${score(1)}</div>`;
    let a = '';
    if (over) a = btn('begin', solo() ? 'Try again' : 'Play this vault again') + (solo() ? '' : btn('swap', 'Swap who starts', true)) + btn('setup', solo() ? 'Choose another vault' : 'Change the game', true);
    else if (claim) a = btn('grab', `Grab ${G.picks.size || ''} ${G.picks.size === 1 ? 'factor' : 'factors'}`.replace('  ', ' '), false);
    else if (human) {
      a = btn('confirm', raidlike() ? (G.sel ? `Crack ${G.sel}` : 'Crack') : G.sel ? (G.at ? `Go to ${G.sel}` : `Start at ${G.sel}`) : 'Go', false, !G.sel);
      if (raidlike() || G.at) a += btn('scan', `Scanner (${G.hints[act]} left)`, true, !G.hints[act] || (raidlike() && !G.sel) || !!G.scan);
      if (!raidlike() && G.at) a += btn('stuck', solo() ? 'Finish my chain' : 'I’m stuck', true);
      if (G.kind === 'longest' && G.path.length) a += btn('undo', 'Undo', true);
    }
    const lm = lastMove(), rev = over && !solo() ? review() : '';
    $('vault').innerHTML = top + `<div class="say ${G.fb ? G.fb[0] : ''}" role="status">${G.fb ? `${G.fb[1]}<br>` : lm ? `${lm}<br>` : ''}${status()}</div>`
      + board({ size: G.size, cls, label, dead: n => !human || !G.board.includes(n), beams: lines, badge: n => (n in G.owner ? (raidlike() ? MARK[G.owner[n]] : G.path.indexOf(n) + 1) : '') }) + `<div class="acts">${a}</div>`;
    const log = G.log.map(x => (raidlike() ? `<li>${tag(x.who)} cracked <b>${x.n}</b>. ${tag(1 - x.who)} got ${x.got.length ? plus(x.got) : '…'}${x.missed.length ? ` <span class="muted">(missed ${list(x.missed)})</span>` : ''}</li>` : `<li>${solo() ? '' : tag(x.who) + ': '}${x.from ? `${x.from} to <b>${x.n}</b> <span class="muted">(${x.n < x.from ? `${x.n} × ${x.from / x.n} = ${x.from}` : `${x.from} × ${x.n / x.from} = ${x.n}`})</span>` : `started at <b>${x.n}</b>`}</li>`)).reverse().join('');
    const talk = over && !solo() ? `<h3>Talk about it</h3><p>${G.kind === 'raid' ? 'What makes a number a trap? What makes one a bargain?' : 'Which locks were dangerous to land on? What do they have in common?'}</p>` : '';
    $('side').innerHTML = `${rev ? `<h2>Looking back</h2><p>${rev}</p>${talk}` : ''}<h2>${log ? 'What has happened' : 'How to play'}${G.code ? ` <span class="small muted">Surprise board ${G.code}</span>` : ''}</h2>${log ? `<ul class="log">${log}</ul><details><summary>The rules</summary>${RULES[G.kind]}</details>` : RULES[G.kind]}${HELP[G.kind]}`;
  }

  function render() {
    const f = document.activeElement, back = f && f.dataset ? (f.dataset.n ? `[data-n="${f.dataset.n}"]` : f.dataset.act ? `[data-act="${f.dataset.act}"]` : f.dataset.set ? `[data-set="${f.dataset.set}"][data-value="${f.dataset.value}"]` : f.dataset.step ? `[data-step="${f.dataset.step}"]` : null) : null;
    document.querySelectorAll('nav [data-mode]').forEach(b => { if (b.dataset.mode === mode) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (mode === 'start') drawLearn(); else if (G) drawGame(); else drawSetup();
    if (back) { const el = document.querySelector(back) || document.querySelector('.acts .btn:not(:disabled)'); if (el && !el.disabled) el.focus({ preventScroll: true }); }
    beams();
  }
  function address() { try { const p = new URLSearchParams(); p.set('mode', mode); if (mode === 'raid' || mode === 'chain') { p.set('size', opt.size[mode]); p.set('vs', opt.vs); if (opt.surprise && opt.code) p.set('board', opt.code); } if (mode === 'solo') p.set('game', opt.game); history.replaceState(null, '', '?' + p); } catch (e) { /* a preview without an address */ } }
  const tab = m => { mode = m; G = null; clearTimeout(timer); };

  const ACT = {
    next: () => step(learn.i + 1), back: () => step(learn.i - 1), check, toraid: () => tab('raid'), tochain: () => tab('chain'),
    begin: () => begin(mode === 'solo' ? opt.game : mode), swap: () => { opt.first = 1 - opt.first; begin(mode); }, setup: () => { G = null; if (!url.get('board')) opt.code = 0; },
    confirm, grab, scan, stuck, undo,
  };
  const SET = { vs: v => { opt.vs = v; }, size: v => { opt.size[mode] = +v; }, surprise: v => { opt.surprise = v === 'true'; }, first: v => { opt.first = +v; }, game: v => { opt.game = v; }, level: v => { opt.solo[opt.game] = +v; } };
  function tap(n) {
    if (mode === 'start') { const s = STEPS[learn.i]; learn.fb = null; if (learn.sel.has(n)) learn.sel.delete(n); else { if (s.one) learn.sel.clear(); learn.sel.add(n); } return; }
    if (G.phase === 'claim') { if (G.picks.has(n)) G.picks.delete(n); else G.picks.add(n); G.fb = null; return; }
    if (G.sel === n) return confirm();
    G.sel = n; G.fb = null; if (raidlike()) G.scan = null;
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled || b.getAttribute('aria-disabled') === 'true') return;
    const d = b.dataset;
    if (d.mode) tab(d.mode); else if (d.act) ACT[d.act](); else if (d.set) SET[d.set](d.value); else if (d.step) step(+d.step); else if (d.n) tap(+d.n); else return;
    render(); if (!d.n) address();
  });
  document.addEventListener('keydown', ev => { // arrow keys move around the board
    const at = ev.target.closest && ev.target.closest('.lock'); if (!at) return;
    const cols = +getComputedStyle(at.parentNode).getPropertyValue('--cols'), by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[ev.key]; if (!by) return;
    ev.preventDefault(); for (let n = +at.dataset.n + by; ; n += by) { const el = at.parentNode.querySelector(`[data-n="${n}"]`); if (!el) return; if (el.getAttribute('aria-disabled') !== 'true') return el.focus(); }
  });
  window.addEventListener('resize', beams);
  render();
})();
