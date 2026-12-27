// Trust Your Gut?: the screen. Chances, questions and simulations are in rules.js.
(function () {
  'use strict';
  const R = window.GutRules, url = new URLSearchParams(location.search), $ = id => document.getElementById(id), P100 = R.pct;
  const MODES = ['start', 'show', 'doors', 'odds', 'risk', 'classics', 'lab'], TITLE = { show: 'The show', doors: 'Two Doors', odds: 'Call the Odds', risk: 'Bank or Risk', classics: 'Classics', pick: 'Classic question', lab: 'Chance lab' }, LEVEL = ['', 'Warm-up', 'Main stage', 'Tricky'];
  const whole = (k, lo, hi, other) => { const v = Math.floor(+url.get(k)); return url.get(k) && v >= lo && v <= hi ? v : other; };
  let mode = MODES.includes(url.get('mode')) ? url.get('mode') : 'start', level = whole('level', 1, 3, 1), set = whole('set', 1, 9999, 1), teams = whole('teams', 1, 4, 1);
  let S = null, P = null, timer = 0, lab = { fam: 'match', args: { n: 5 } }; // S: the round being played, P: the question on screen
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches, COL = ['#ff9a4d', '#5cb3ff'];
  let best = {}; try { best = JSON.parse(localStorage.getItem('trust-your-gut-best')) || {}; } catch (e) { best = {}; }
  const keep = (id, n) => { if (n > (best[id] || 0)) { best[id] = n; try { localStorage.setItem('trust-your-gut-best', JSON.stringify(best)); } catch (e) { /* no storage: lasts until the page closes */ } } };

  // ---- pictures ----
  const DOTS = { 1: [[15, 15]], 2: [[9, 9], [21, 21]], 3: [[8, 8], [15, 15], [22, 22]], 4: [[9, 9], [21, 9], [9, 21], [21, 21]], 5: [[8, 8], [22, 8], [15, 15], [8, 22], [22, 22]], 6: [[9, 7], [21, 7], [9, 15], [21, 15], [9, 23], [21, 23]] };
  function token(x) {
    const t = x.t, on = x.on ? ' on' : '', edge = x.on ? '#2fae63' : '#8a7a66', w = x.on ? 2.6 : 1.3;
    if (t === 'H' || t === 'T') return `<span class="tk${on}" role="img" aria-label="${t === 'H' ? 'heads' : 'tails'}"><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="${t === 'H' ? '#ffd166' : '#c9ced8'}" stroke="${edge}" stroke-width="${w}"/><text x="15" y="20.5" text-anchor="middle" font-size="15" font-weight="800" fill="#3a2a10">${t}</text></svg></span>`;
    if (typeof t === 'number') return `<span class="tk${on}" role="img" aria-label="${t}"><svg viewBox="0 0 30 30"><rect x="2" y="2" width="26" height="26" rx="6" fill="#fffdf7" stroke="${edge}" stroke-width="${w}"/>${DOTS[t].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.7" fill="#2c0d22"/>`).join('')}</svg></span>`;
    return `<span class="tk c${on}" role="img" aria-label="${t}"><svg viewBox="0 0 27 37"><rect x="1.5" y="1.5" width="24" height="34" rx="4" fill="#fffdf7" stroke="${edge}" stroke-width="${w}"/><text x="13.5" y="16" text-anchor="middle" font-size="13" font-weight="800" fill="${/[♥♦]/.test(t) ? '#c4252f' : '#22202a'}">${t.slice(0, -1)}</text><text x="13.5" y="31" text-anchor="middle" font-size="14" fill="${/[♥♦]/.test(t) ? '#c4252f' : '#22202a'}">${t.slice(-1)}</text></svg></span>`;
  }
  const ICON = { coin: ['H', 'T'], dice: [5, 6], card: ['A♠', 'K♥'] }, icon = k => (k ? `<span class="icon">${ICON[k].map(t => token({ t })).join('')}</span>` : '');
  const host = mood => `<svg viewBox="0 0 76 82" role="img" aria-label="Flip, the host"><circle cx="38" cy="36" r="32" fill="#ffd166" stroke="#c48a1c" stroke-width="4"/><circle cx="38" cy="36" r="25" fill="none" stroke="#e5ae3c" stroke-width="2"/><circle cx="28" cy="31" r="6.5" fill="#fff"/><circle cx="48" cy="31" r="6.5" fill="#fff"/><circle cx="29" cy="32" r="3.2" fill="#221"/><circle cx="49" cy="32" r="3.2" fill="#221"/><path fill="none" d="${mood === 'bad' ? 'M21 23l11-5M55 23l-11-5' : 'M21 21q5-4 11-2M55 21q-5-4 -11-2'}" stroke="#7a5210" stroke-width="3" stroke-linecap="round"/><path d="${mood === 'good' ? 'M25 43q13 15 26 0z' : mood === 'bad' ? 'M29 49q9 -6 18 0' : 'M27 44q11 8 22 0'}" fill="${mood === 'good' ? '#8a1f4b' : 'none'}" stroke="#5a3a08" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 72L22 64v16zM38 72l16-8v16z" fill="#d4246b"/><circle cx="38" cy="72" r="4" fill="#8a1f4b"/></svg>`;

  // ---- small builders ----
  const btn = (act, label, ghost, off) => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-act="${act}" ${off ? 'disabled' : ''}>${label}</button>`;
  const chip = (act, v, on, label) => `<button type="button" class="chip" data-act="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  const team = i => (S.teams === 1 ? 'You' : `Team ${i + 1}`), sign = n => (n > 0 ? `+${n}` : String(n)), times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  function picture(p) {
    if (!p) return '';
    if (p.kind === 'grid') return `<h3>${p.title}</h3><div class="g36" role="img" aria-label="${p.on.filter(Boolean).length} of 36 squares win"><span class="h"></span>${times(6, i => `<span class="h">${i + 1}</span>`).join('')}${times(6, a => `<span class="h">${a + 1}</span>${times(6, b => `<span class="${p.on[a * 6 + b] ? 'on' : ''}">${/adds?|make/i.test(p.title) ? a + b + 2 : p.on[a * 6 + b] ? '✓' : ''}</span>`).join('')}`).join('')}</div><p class="small muted">Rows are the first die, columns are the second.</p>`;
    const top = Math.max(...p.list.map(b => b[1]));
    if (p.list.length > 8) return `<h3>${p.title}</h3><div class="vb">${p.list.map(([l, v, on]) => `<div class="${on ? 'on' : ''}" title="${l}: ${P100(v)}"><i style="height:${v / top * 86}%"></i>${l}</div>`).join('')}</div>`;
    return `<h3>${p.title}</h3><div class="hb">${p.list.map(([l, v, on]) => `<span>${l}</span><div class="${on ? 'on' : ''}"><i style="width:${v * 100}%"></i></div><b>${P100(v)}</b>`).join('')}</div>`;
  }

  // ---- Start here: a short run of questions with teaching beside them ----
  const near = { kind: 'bars', title: 'Chance of 45% to 55% heads', list: [] };
  const ten = R.event('half', { n: 10 }).p, thou = (() => { let c = 1, s = 0; const l = [1]; for (let k = 1; k <= 1000; k++) { c = c * (1001 - k) / k; l.push(c); } for (let k = 450; k <= 550; k++) s += l[k] / 2 ** 1000; return s; })();
  near.list = [['10 flips', ten, false], ['1,000 flips', thou, true]];
  const share = n => r => { let h = 0; const l = []; for (let i = 0; i < n; i++) { const c = r() < 0.5 ? 'H' : 'T'; if (c === 'H') h++; if (n < 20) l.push({ t: c, on: c === 'H' }); } return { hit: h >= 0.45 * n && h <= 0.55 * n, items: l, note: `${h} heads` }; };
  const E = R.event, two = E('all', { n: 2 }), ask = (e, o) => ({ ...e, type: 'pick', tracks: [R.track(e)], ...o });
  const STEPS = [
    { ...ask(E('least', { n: 1, face: 'six' }), { ask: 'Let’s start simply. Roll one die. What’s the chance that it shows a 6?', options: ['1 in 2', '1 in 6', '1 in 100'], answer: 1, trap: '“It happens or it doesn’t” gives two results, but they aren’t equally likely. Five faces lose and only one wins.' }), t: 'Chance is a number', say: '<p>A chance is a number from <b>0%</b> (impossible) to <b>100%</b> (certain). 50% is an even chance.</p><p>When every result is equally likely, count:</p><p><b>chance = results that win ÷ all results</b></p><p>For example, a coin has 2 sides and 1 of them is heads. So the chance of heads is 1/2, or 50%.</p>' },
    { ...ask(E('half', { n: 2 }), { ask: 'Flip two coins. What’s the chance of getting <strong>one head and one tail</strong>?', options: ['1 in 4', '1 in 3', '1 in 2'], answer: 2 }), t: 'Count every result', say: '<p>Be careful to count <b>every</b> result. Picture a gold coin and a silver coin.</p><p>Gold heads with silver tails is one result. Gold tails with silver heads is a different one.</p><p>Write out the whole list before you answer.</p>' },
    { ...ask(E('least', { n: 6, face: 'six' }), { ask: 'Roll six dice. What’s the chance that <strong>at least one</strong> shows a 6?', options: ['100%, it’s certain', 'About 67%', 'About 17%'], answer: 1 }), t: 'At least one', say: '<p>“At least one” is a favourite trick. There’s a shortcut: find the chance of <b>none</b>, then take it from 100%.</p><p>Here it is with <b>two</b> dice. Each die misses 5 times out of 6, so both miss 5/6 × 5/6 = 25/36, about 69%.</p><p>So the chance of at least one 6 is 100% − 69% = <b>31%</b>.</p><p>Now, what happens with six dice?</p>' },
    { type: 'pick', ask: 'You flip a coin many times and hope to finish with <strong>45% to 55% heads</strong>. Should you flip it 10 times or 1,000 times?', options: ['10 times', '1,000 times', 'It makes no difference'], answer: 1, tracks: [{ label: 'Close to half with 10 flips', p: ten, sim: share(10) }, { label: 'Close to half with 1,000 flips', p: thou, sim: share(1000) }], why: 'With 10 flips, only exactly 5 heads will do: <b>25%</b>. With 1,000 flips, you’re almost certain to be close to half.', trap: 'Small numbers of tries jump around. Large numbers settle down.', pic: near, t: 'Why play it 1,000 times?', say: '<p>One try tells you almost nothing about a chance. Lucky and unlucky streaks happen.</p><p>Play it many times and the results <b>settle</b> close to the true chance. After each question in this show, you’ll play it 1,000 times and watch the line settle.</p>' },
    { type: 'risk', events: [two], tracks: [R.track(two)], bank: 40, win: 100, lose: 0, average: 50, answer: 1, luck: R.random('start'), t: 'Bank it or risk it?', say: '<p>You can <b>bank</b> 40 points for certain, or take a <b>risk</b>.</p><p>To compare them, find the average. Imagine playing the risk 100 times. If you’d win about 50 of them, that’s 50 × 100 = 5,000 points, or <b>50 a go</b>.</p><p>50 is more than 40, so the risk is the better choice in the long run. You might still lose this time!</p>' },
    { type: 'end', t: 'You’re on!', say: '<p>You know how to count results, use the “none” shortcut, and work out an average.</p><p>Answer with your gut first. That’s the fun part. Then find out <b>why</b> it was right or wrong.</p>' }];

  // ---- Rounds ----
  function open(m, i = 0) {
    clearTimeout(timer); let list;
    if (m === 'start') list = STEPS.map(q => (q.type === 'risk' ? { ...q, luck: R.random('start') } : q));
    else if (m === 'lab') { const e = E(lab.fam, lab.args); list = [{ type: 'odds', events: [e], tracks: [R.track(e)] }]; } else list = R.questions(m, level, set);
    S = { mode: m, list, i: 0, teams: m === 'show' ? teams : 1, score: times(4, () => 0), done: list.map(() => null), begun: m !== 'show', over: false, plays: [] }; load(i);
  }
  function load(i) {
    clearTimeout(timer); S.i = i; S.over = false; if (P) P.busy = false; const q = S.list[i];
    P = S.plays[i] || (S.plays[i] = { q, phase: 'pick', turn: 0, picks: [], sel: null, guess: 50, counts: (q.tracks || []).map(() => ({ n: 0, h: 0, hist: [] })), last: null, busy: false, fb: null, got: null });
  }
  const final = () => S.mode === 'show' && S.i === S.list.length - 1, bot = Math.random;
  function lock() {
    const q = P.q, v = q.type === 'odds' ? P.guess : P.sel; if (v === null) { P.fb = ['bad', 'Choose an answer first.']; return; }
    P.picks.push(v); P.sel = null; P.guess = 50; P.fb = null; if (P.picks.length === S.teams) P.phase = 'reveal'; else P.turn++;
  }
  function tally(k, r) { const c = P.counts[k]; c.n++; if (r.hit) c.h++; if (c.n < 30 || c.n % 10 === 0) c.hist.push([c.n, c.h / c.n]); }
  const once = rnd => { P.last = P.q.tracks.map((t, k) => { const r = t.sim(rnd); tally(k, r); return r; }); };
  function playRisk() { once(P.q.luck); P.luck = P.last[0].hit; P.phase = 'risked'; }
  function many() { // 1,000 plays in short bursts, so the line can be seen settling
    P.busy = true; P.last = null; if (P.phase !== 'done') P.counts.forEach(c => { c.n = c.h = 0; c.hist = []; }); const me = P, end = P.counts[0].n + 1000, step = calm() ? 1000 : 25;
    const go = () => { if (P !== me) { me.busy = false; return; } for (let i = 0; i < step && P.counts[0].n < end; i++) once(bot); if (P.counts[0].n < end) { render(); timer = setTimeout(go, 45); } else { P.busy = false; P.last = null; verdict(); render(); } }; go();
  }
  function verdict() {
    if (P.phase === 'done') return; P.phase = 'done'; const q = P.q, w = final() ? 200 : 100;
    P.got = P.picks.map(v => (q.type === 'odds' ? R.closeness(v, q.tracks[0].p) : q.type === 'risk' ? (v ? (P.luck ? q.win : q.lose) : q.bank) : v === q.answer ? w : 0));
    P.right = P.picks.map((v, i) => (q.type === 'odds' ? P.got[i] >= 60 : v === q.answer)); P.got.forEach((g, i) => { S.score[i] += g; }); S.done[S.i] = P.right.some(Boolean);
    if (S.teams === 1 && S.done.every(d => d !== null) && S.mode !== 'start' && S.mode !== 'lab') keep(S.mode + (S.mode === 'classics' ? '' : level), S.score[0]);
  }
  function speech() {
    const q = P.q, who = S.teams > 1 && P.phase === 'pick' ? `<b>Team ${P.turn + 1}:</b> ` : '';
    if (P.phase === 'done') {
      const solo = S.teams === 1, ok = P.right[0];
      if (q.type === 'odds') { const d = Math.abs(P.picks[0] - Math.round(q.tracks[0].p * 100)); return [solo ? (ok ? 'good' : 'bad') : '', `The true chance is <strong>${P100(q.tracks[0].p)}</strong>. ${solo ? (d === 0 ? 'Spot on!' : `You said ${P.picks[0]}%, so you were ${d} away${d <= 5 ? '. Great call!' : d <= 10 ? '. Close!' : '.'}`) : 'Closest team scores the most.'}`]; }
      if (q.type === 'risk') { const a = Math.round(q.average), smart = q.answer ? 'risk it' : 'bank it'; return [solo ? (ok ? 'good' : 'bad') : '', `The risk is worth <strong>about ${a} points a go</strong>, against ${q.bank} in the bank. The smart choice was to <strong>${smart}</strong>.${solo ? (ok ? (P.picks[0] && !P.luck ? ' You chose well and got unlucky. That happens!' : ' Good call!') : P.picks[0] && P.luck ? ' You got lucky this time!' : '') : ''}`]; }
      const t = q.tracks, say = q.type === 'doors' ? `Door ${q.answer + 1} wins, <strong>${P100(t[q.answer].p)}</strong> to ${P100(t[1 - q.answer].p)}.` : `The answer is <strong>${q.options[q.answer]}</strong>.`;
      return [solo ? (ok ? 'good' : 'bad') : '', `${say} ${solo ? (ok ? 'Well picked!' : q.trap ? 'That one fools a lot of people.' : 'Not this time.') : ''}`];
    }
    if (P.phase === 'reveal') return ['', q.type === 'risk' ? `Locked in! Now let’s play the risk${P.picks.some(Boolean) ? '' : ' and see what would have happened'}.` : `${S.teams > 1 ? 'All locked in!' : 'Locked in!'} Play it once, or go straight to 1,000 times to see the truth.`];
    if (P.phase === 'risked') return [P.luck ? 'good' : 'bad', `The risk ${P.luck ? `<strong>came off</strong>: ${q.win} points` : `<strong>didn’t come off</strong>: ${q.lose} points`}.${P.picks[0] || S.teams > 1 ? '' : ` You banked ${q.bank}.`} But was it a smart choice? Play it 1,000 times to find the average.`];
    if (P.fb) return P.fb;
    return ['', who + (q.type === 'doors' ? 'Behind each door is a challenge. Which one is <strong>more likely</strong> to win? Trust your gut!' : q.type === 'odds' ? 'How likely is this? Slide to the chance you’d expect.' : q.type === 'risk' ? `Bank <strong>${q.bank} points</strong> for certain, or risk it?` : (final() ? 'Final question, for 200 points! ' : '') + q.ask)];
  }

  // ---- Drawing ----
  const chosen = v => (S.teams > 1 && P.phase !== 'pick' ? `<span class="who">${P.picks.map((p, i) => (p === v ? `<span>Team ${i + 1}</span>` : '')).join('')}</span>` : '');
  function choice(v, inner, o = {}) {
    const live = P.phase === 'pick', done = P.phase === 'done', q = P.q;
    return `<button type="button" class="door ${o.cls || ''} ${done ? (v === q.answer ? 'right' : 'dim') : ''}" data-act="choose" data-v="${v}" aria-pressed="${live ? P.sel === v : S.teams === 1 && P.picks[0] === v}" ${live ? '' : 'disabled'}>${inner}${chosen(v)}</button>`;
  }
  const riskWords = q => `<span class="act">${q.events[0].act}</span><span class="win">${q.events[0].win}</span><span><b>${q.win} points</b> if it happens, <b>${q.lose || 'nothing'}</b> if not</span>`;
  function board() {
    const q = P.q, live = P.phase === 'pick', done = P.phase === 'done';
    if (q.type === 'doors') return `<div class="picks">${q.events.map((e, i) => choice(i, `<span class="act">Door ${i + 1}</span>${live ? icon(e.things) : ''}<span class="act">${e.act}</span><span class="win">${e.win}</span>${done ? `<span class="val">${P100(e.p)}</span>` : ''}`)).join('')}</div>`;
    if (q.type === 'risk') return `<div class="picks">${choice(0, `<span class="act">Bank it</span><span class="val">${q.bank}</span><span>points for certain</span>`)}${choice(1, `<span class="act">Risk it</span>${riskWords(q)}`)}</div>`;
    if (q.type === 'pick') return `<div class="picks many" style="--n:${q.options.length}">${q.options.map((t, i) => choice(i, `<span class="win" style="font-size:1.03rem">${t}</span>`, { cls: 'opt' })).join('')}</div>`;
    const e = q.events[0];
    return `<div class="ticket">${live ? icon(e.things) : ''}<div class="act">${e.act}</div><div class="win">${e.win}</div></div>${live ? `<div class="slide"><output id="out">${P.guess}%</output><input type="range" min="0" max="100" value="${P.guess}" data-key="guess" aria-label="Your chance, in per cent"><div class="scale"><span>Impossible</span><span>Even chance</span><span>Certain</span></div></div>` : `<div class="tally">${P.picks.map((v, i) => `<span>${team(i)}${S.teams === 1 ? ' said' : ':'} <b>${v}%</b></span>`).join('')}${done ? `<span>True chance: <b style="color:var(--gold)">${P100(e.p)}</b></span>` : ''}</div>`}`;
  }
  function sample() {
    if (!P.last || P.busy) return ''; return P.last.map((r, k) => `<div class="items">${P.last.length > 1 ? `<span class="lab">${P.q.type === 'doors' ? `Door ${k + 1}` : P.q.tracks[k].label}:</span>` : ''}${r.items.slice(0, 24).map(token).join('')}${r.note ? `<span>${r.note[0].toUpperCase() + r.note.slice(1)}</span>` : ''}<span class="res ${r.hit ? 'y' : 'n'}">${P.q.type === 'pick' ? (r.hit ? 'Yes' : 'No') : r.hit ? 'Win' : 'No win'}</span></div>`).join('');
  }
  function plot() { // share of wins so far, or for Bank or Risk the average points so far
    const q = P.q, n = P.counts[0].n; if (n < 2 || (!P.busy && P.phase !== 'done')) return '';
    const isRisk = q.type === 'risk', top = isRisk ? q.win : 1, val = v => (isRisk ? v * q.win + (1 - v) * q.lose : v), W = innerWidth < 620 ? 400 : 760, H = 176, L = 46, X = a => L + a / Math.max(1000, n) * (W - L - 14), Y = v => H - 24 - v / top * (H - 38), done = P.phase === 'done';
    const line = (v, c, t) => `<path d="M${L} ${Y(v)}H${W - 14}" stroke="${c}" stroke-width="1.6" stroke-dasharray="6 5" opacity=".9"/>${t ? `<text x="${W - 18}" y="${Y(v) - 5}" text-anchor="end" style="fill:${c}">${t}</text>` : ''}`;
    return `<svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${isRisk ? 'Average points' : 'Share of wins'} as the number of plays grows">${[0, 0.5, 1].map(f => `<path d="M${L} ${Y(f * top)}H${W - 14}" stroke="#ffffff2b"/><text x="${L - 6}" y="${Y(f * top) + 4}" text-anchor="end">${isRisk ? f * top : `${f * 100}%`}</text>`).join('')}<text x="${W - 14}" y="${H - 7}" text-anchor="end">${Math.max(1000, n).toLocaleString('en-AU')} plays</text><text x="${L}" y="${H - 7}">${isRisk ? 'Average points so far' : 'Wins so far'}</text>`
      + (isRisk ? line(q.bank, '#ffd166', `Bank: ${q.bank}`) : done ? q.tracks.map((t, k) => line(t.p, COL[k])).join('') : '') + P.counts.map((c, k) => `<polyline fill="none" stroke="${COL[k]}" stroke-width="3" stroke-linejoin="round" points="${c.hist.map(([a, v]) => `${X(a).toFixed(1)},${Y(val(v)).toFixed(1)}`).join(' ')}"/>`).join('') + '</svg>'
      + `<div class="tally">${P.counts.map((c, k) => `<span><i style="background:${COL[k]}"></i>${isRisk ? `Average of ${c.n.toLocaleString('en-AU')} plays: <b>${val(c.h / c.n).toFixed(1)} points</b>` : `${q.type === 'doors' ? `Door ${k + 1}` : q.type === 'odds' ? 'Wins' : q.tracks[k].label}: <b>${c.h.toLocaleString('en-AU')} of ${c.n.toLocaleString('en-AU')}</b> (${P100(c.h / c.n)})`}</span>`).join('')}</div>`;
  }
  function bar() {
    if (S.mode === 'start') return ''; if (S.mode === 'lab') {
      const f = R.FAM[lab.fam], name = (a, v) => (a === 'face' ? R.FACE[v][0] : a === 'what' ? R.PULL[v][0] : v);
      return `<div class="build"><label>Test <select data-key="fam" aria-label="Kind of event">${Object.entries(R.FAM).map(([k, x]) => `<option value="${k}" ${k === lab.fam ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>${Object.keys(f.args).map(a => `<label>${f.ask[a]} <select data-key="arg-${a}">${f.args[a].filter(v => !(lab.fam === 'streak' && a === 'k' && v >= lab.args.n)).map(v => `<option value="${v}" ${v === lab.args[a] ? 'selected' : ''}>${name(a, v)}</option>`).join('')}</select></label>`).join('')}</div>`;
    }
    const lv = S.mode === 'classics' ? `<b>${P.q.name || ''}</b>` : `<div class="chips" role="group" aria-label="Level">${[1, 2, 3].map(l => chip('level', l, l === level, `${l}. ${LEVEL[l]}${best[S.mode + l] ? ` <small>★ ${best[S.mode + l]}</small>` : ''}`)).join('')}</div>`;
    return `<div class="bar">${lv}<div class="dots" role="group" aria-label="Questions">${S.begun ? S.list.map((q, i) => `<button type="button" class="${S.done[i] === null ? '' : S.done[i] ? 'y' : 'n'}" data-act="goto" data-v="${i}" aria-current="${i === S.i && !S.over}" ${S.mode === 'show' && S.done[i] === null && i !== S.done.indexOf(null) ? 'disabled' : ''} aria-label="Question ${i + 1}${S.done[i] === null ? '' : S.done[i] ? ', good call' : ', fooled'}">${i + 1}</button>`).join('') : ''}</div></div>`;
  }
  const scoreRow = () => (S.mode === 'start' || S.mode === 'lab' ? '' : `<div class="teams">${times(S.teams, i => `<span class="team ${S.teams > 1 && P.phase === 'pick' && P.turn === i ? 'on' : ''}">${S.teams === 1 ? 'Score' : team(i)}<b>${S.score[i]}</b>${P.phase === 'done' && S.teams > 1 ? ` <small>${sign(P.got[i])}</small>` : ''}</span>`).join('')}</div>`);
  function drawQuestion() {
    const q = P.q; if (q.type === 'end') { $('show').innerHTML = `<div class="host">${host('good')}<div class="bubble" role="status"><strong>Rehearsal over.</strong> The audience is waiting!</div></div><div class="acts" style="margin-top:26px">${btn('goshow', 'Start the show')}${btn('godoors', 'Practise Two Doors', true)}${btn('back', 'Back', true)}</div>`; return; }
    const [mood, text] = speech(), last = S.mode === 'start' || S.mode === 'lab' ? false : S.done.every(d => d !== null);
    const acts = P.phase === 'pick' ? btn('lock', 'Lock it in', false, q.type !== 'odds' && P.sel === null) + (S.mode === 'start' ? (S.i ? btn('back', 'Back', true) : '') + btn('next', 'Skip', true) : '')
      : P.phase === 'reveal' ? (q.type === 'risk' ? btn('risk', 'Play the risk') : btn('once', P.last ? 'Play it again' : 'Play it once', true, P.busy) + btn('many', 'Play it 1,000 times', false, P.busy))
        : P.phase === 'risked' ? btn('many', 'Play it 1,000 times', false, P.busy)
          : (S.mode === 'lab' ? btn('again', 'Guess again') : btn('next', S.mode === 'start' ? 'Next' : last ? 'See the results' : 'Next question')) + btn('many', '1,000 more', true, P.busy);
    $('show').innerHTML = `${bar()}${scoreRow()}<div class="host">${host(P.busy ? '' : mood)}<div class="bubble ${mood}" role="status">${P.busy ? 'Watch the line. It jumps around at first, then settles.' : text}</div></div>${board()}${sample()}${plot()}<div class="acts">${acts}</div>`;
  }
  const HOW = { doors: '<ul><li>Read both challenges and choose the one that’s <b>more likely</b> to happen.</li><li>Lock it in, then play both 1,000 times.</li><li>100 points for the right door.</li></ul>', odds: '<ul><li>Slide to the chance you expect, from 0% to 100%.</li><li>The closer you are, the more you score. A perfect call is 100 points, and each 1% away costs 4.</li></ul>', risk: '<ul><li>Take the certain points, or risk it for more.</li><li>You score whatever really happens, so luck counts.</li><li>Then see the <b>average</b> of 1,000 plays. That shows which choice was smarter.</li></ul>', pick: '<ul><li>Famous questions that have fooled students, teachers and even mathematicians.</li><li>Go with your gut, then see why.</li></ul>' };
  const TIPS = { doors: ['How many <b>different ways</b> can each one happen?', '“At least one” gets likelier with every extra try. “Exactly” is usually harder than it sounds.', 'Find the chance of it <b>not</b> happening, if that’s easier.'], odds: ['Is it more or less likely than flipping one head (50%)?', 'For “at least one”, multiply the chances of missing, then take that from 100%.', 'For “any two match”, count the pairs. Five things make ten pairs.'], risk: ['Imagine playing it 100 times. How many would you win?', 'Multiply the wins by the prize, add the points from losses, and divide by 100.', 'A smart choice can still lose once. What matters is the average.'], pick: ['Try listing every possible result.', 'Try a smaller version of the same question first.', 'Ask what the question is <b>really</b> counting.'] };
  function side() {
    const q = P.q; let h = '';
    if (S.mode === 'start') h = `<p class="small muted">Walkthrough: step ${S.i + 1} of ${STEPS.length}</p><div class="steps">${STEPS.map((x, i) => `<button type="button" data-act="goto" data-v="${i}" aria-label="Step ${i + 1}: ${x.t}" aria-current="${i === S.i ? 'step' : 'false'}"></button>`).join('')}</div><h2>${q.t}</h2>${P.phase === 'done' && q.type !== 'risk' ? '' : q.say}`;
    else h = `<h2>${S.mode === 'lab' ? 'Chance lab' : S.mode === 'show' ? `The show: ${TITLE[q.type]}` : TITLE[S.mode]}</h2>${P.phase === 'done' ? '' : S.mode === 'lab' ? '<p>Build your own chance. Guess it first, then play it 1,000 times.</p><p>Change one number at a time. What makes the chance go up fast? What makes it drop?</p>' : HOW[q.type]}`;
    if (P.phase === 'done') {
      const e = q.events || [q];
      if (q.type === 'risk') { const p = e[0].p, w = Math.round(p * 100); h += `<h3>The average</h3><p>In 100 plays you’d win about ${w} and lose about ${100 - w}:<br>${w} × ${q.win}${q.lose ? ` + ${100 - w} × ${q.lose}` : ''} = ${(w * q.win + (100 - w) * q.lose).toLocaleString('en-AU')} points.<br>That’s about <b>${Math.round(q.average)} a go</b>, and the bank is ${q.bank}.</p>`; }
      h += e.map((x, i) => `${e.length > 1 ? `<h3 style="color:var(--c)">Door ${i + 1}: ${P100(x.p)}</h3>` : '<h3>Why?</h3>'}<p>${x.why}</p>${e.length > 1 ? `<details><summary>Show the picture</summary>${picture(x.pic)}</details>` : ''}<div class="trap"><b>Why your gut gets fooled:</b> ${x.trap}</div>${e.length > 1 ? '' : picture(x.pic)}`).join('').replace(/<div class="trap"><b>[^<]*<\/b> (Nothing tricky here[^<]*)<\/div>/g, '');
    } else if (S.mode !== 'start' && S.mode !== 'lab') h += `<details><summary>Stuck? One idea at a time</summary><ol>${TIPS[q.type].map(t => `<li>${t}</li>`).join('')}</ol></details>`;
    return h + (['start', 'lab', 'classics'].includes(S.mode) ? '' : setNote());
  }
  const setNote = () => `<p class="small muted">Set ${set}. Everyone on the same set gets the same questions.</p>${btn('newset', 'New set of questions', true)}`;
  function drawBegin() {
    $('show').innerHTML = `<div class="bar"><div class="chips" role="group" aria-label="Level">${[1, 2, 3].map(l => chip('level', l, l === level, `${l}. ${LEVEL[l]}${best[`show${l}`] ? ` <small>★ ${best[`show${l}`]}</small>` : ''}`)).join('')}</div></div><div class="host">${host('good')}<div class="bubble" role="status">Welcome to <strong>Trust Your Gut?</strong> I’m Flip. Some chances aren’t what they seem. Who’s playing?</div></div><h3>Players</h3><div class="chips">${[1, 2, 3, 4].map(n => chip('teams', n, n === teams, n === 1 ? 'Just me' : `${n} teams`)).join('')}</div><div class="acts" style="margin-top:20px">${btn('begin', 'Start the show')}</div>`;
    $('side').innerHTML = `<h2>Eleven questions</h2><ol><li><b>Two Doors</b> (4 questions): which is more likely?</li><li><b>Call the Odds</b> (3): how likely is it?</li><li><b>Bank or Risk</b> (3): safe points, or a gamble?</li><li><b>The final</b> (1): a famous puzzle, for 200 points.</li></ol><p class="small">Playing in teams? Each team locks in an answer before anything is revealed. It works well on the class screen.</p>${setNote()}`;
  }
  function drawOver() {
    const n = S.teams, top = Math.max(...S.score.slice(0, n)), won = times(n, i => i).filter(i => S.score[i] === top), good = S.done.filter(Boolean).length, fooled = S.done.filter(d => d === false);
    $('show').innerHTML = `${bar()}<div class="over">${host('good')}<h2>${n === 1 ? (good >= S.list.length * 0.8 ? 'Sharp instincts!' : good >= S.list.length / 2 ? 'Good show!' : 'Your gut got fooled. Welcome to the club!') : won.length > 1 ? 'It’s a tie!' : `Team ${won[0] + 1} wins!`}</h2>${n === 1 ? `<p class="big">${S.score[0]} points</p><p>${good} good call${good === 1 ? '' : 's'} out of ${S.list.length}.${fooled.length ? ` ${fooled.length === 1 ? 'One question' : `${fooled.length} questions`} caught you out. Tap a red number to see why again.` : ''}</p>` : `<div class="teams" style="justify-content:center">${times(n, i => `<span class="team ${won.includes(i) ? 'on' : ''}">Team ${i + 1}<b>${S.score[i]}</b></span>`).join('')}</div>`}<div class="acts">${S.mode === 'classics' ? btn('goshow', 'Play the show') : btn('newset', 'New set of questions') + (level < 3 ? btn('uplevel', `Next level: ${LEVEL[level + 1]}`, true) : '')}${btn('replay', 'Play these again', true)}</div></div>`;
    $('side').innerHTML = `<h2>Worth remembering</h2><ul><li>“At least one” is likelier than it sounds. “Exactly” is less likely than it sounds.</li><li>Any match, anywhere, gives luck lots of ways to happen.</li><li>Small samples jump around. Big ones settle.</li><li>A smart choice can still lose once. Judge it by the average.</li></ul>${S.mode === 'classics' ? '' : setNote()}`;
  }
  function render() {
    const f = document.activeElement, key = f && f.dataset && (f.dataset.key ? `[data-key="${f.dataset.key}"]` : f.dataset.act ? `[data-act="${f.dataset.act}"]${f.dataset.v !== undefined ? `[data-v="${f.dataset.v}"]` : ''}` : ''), open1 = document.querySelector('#side details[open]') && P.phase === 'done' && P.drawn;
    document.querySelectorAll('nav.tabs button').forEach(b => { if (b.dataset.mode === mode) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (!S.begun) drawBegin(); else if (S.over) drawOver(); else { drawQuestion(); if (!P.busy || !P.drawn) $('side').innerHTML = side(); if (open1) document.querySelectorAll('#side details').forEach(d => { d.open = true; }); P.drawn = P.phase === 'done' || P.busy; }
    if (key) { const e = document.querySelector(`${key}:not(:disabled)`) || (P.busy ? null : document.querySelector('#show .acts .btn:not(:disabled)')); if (e) e.focus({ preventScroll: true }); }
    try { const q = new URLSearchParams(); q.set('mode', mode); if (['show', 'doors', 'odds', 'risk'].includes(mode)) { q.set('level', level); q.set('set', set); } if (mode === 'show' && teams > 1) q.set('teams', teams); if (mode === 'classics') q.set('q', S.i + 1); history.replaceState(null, '', `?${q}`); } catch (e) { /* previews can't change the address */ }
  }
  const go = m => { mode = m; open(m); };
  const ACT = {
    choose: v => { P.sel = +v; P.fb = null; }, lock, once: () => once(bot), many, risk: playRisk, goto: v => load(+v), back: () => load(S.i - 1), begin: () => { S.begun = true; },
    next: () => { if (mode === 'start') { load(Math.min(S.i + 1, STEPS.length - 1)); return; } const i = [...S.done.keys()].map(k => (S.i + 1 + k) % S.list.length).find(k => S.done[k] === null); if (i === undefined) S.over = true; else load(i); },
    again: () => open('lab'), level: v => { level = +v; open(mode); }, uplevel: () => { level++; open(mode); }, teams: v => { teams = +v; S.teams = teams; }, replay: () => open(mode), newset: () => { set = 1 + Math.floor(Math.random() * 999); open(mode); }, goshow: () => go('show'), godoors: () => go('doors') };
  document.addEventListener('click', e => {
    const m = e.target.closest('[data-mode]'), a = e.target.closest('[data-act]');
    if (m) { go(m.dataset.mode); render(); } else if (a && !a.disabled) { ACT[a.dataset.act](a.dataset.v); render(); }
  });
  document.addEventListener('input', e => {
    const k = e.target.dataset.key; if (!k) return;
    if (k === 'guess') { P.guess = +e.target.value; $('out').textContent = `${P.guess}%`; return; }
    if (k === 'fam') { lab.fam = e.target.value; lab.args = {}; const a = R.FAM[lab.fam].args; for (const x in a) lab.args[x] = a[x][Math.floor((a[x].length - 1) / 2)]; } else { const a = k.slice(4), v = e.target.value; lab.args[a] = isNaN(+v) ? v : +v; }
    if (lab.fam === 'streak' && lab.args.k >= lab.args.n) lab.args.k = 3; open('lab'); render();
  });
  open(mode, mode === 'classics' ? whole('q', 1, R.CLASSICS.length, 1) - 1 : 0); render();
})();
