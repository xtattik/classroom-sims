// Trust Your Gut?: the chances, the question generator and the simulations. No page code here.
// An event has: p (its exact chance), gut (what a common wrong rule gives), sim (play it once), why, trap and a picture.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.GutRules = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // ---- numbers ----
  const pct = p => (p <= 0 ? '0%' : p >= 1 ? '100%' : p < 0.01 ? 'less than 1%' : p > 0.99 ? 'more than 99%' : `${Math.round(p * 100)}%`);
  const choose = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
  const heads = (n, k) => choose(n, k) / 2 ** n, times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  function random(text) {
    let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const int = (r, n) => Math.floor(r() * n), pick = (r, l) => l[int(r, l.length)];
  const mix = (r, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // ---- things to throw: each shown as { t: 'H' | 1..6 | 'K♥', on: part of the win } ----
  const coin = r => (r() < 0.5 ? 'H' : 'T'), die = r => 1 + int(r, 6), RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], SUITS = '♠♥♦♣';
  const card = i => ({ t: RANKS[i % 13] + SUITS[Math.floor(i / 13)], rank: i % 13, suit: Math.floor(i / 13) });
  const deal = (r, n) => { const d = times(52, i => i); for (let i = 0; i < n; i++) { const j = i + int(r, 52 - i); [d[i], d[j]] = [d[j], d[i]]; } return d.slice(0, n).map(card); };
  const some = (l, on) => ({ hit: l.some(on), items: l.map(x => ({ t: x.t === undefined ? x : x.t, on: on(x) })) });
  function matching(l, of) { const c = {}; l.forEach(x => { c[of(x)] = (c[of(x)] || 0) + 1; }); return some(l, x => c[of(x)] > 1); }
  const bars = (title, list) => ({ kind: 'bars', title, list }); // list: [label, value from 0 to 1, highlighted]
  const grid = (title, on) => ({ kind: 'grid', title, on: times(36, i => on(1 + Math.floor(i / 6), 1 + i % 6)) });
  const W = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], word = n => W[n] || String(n), some1 = n => (n === 1 ? 'once' : `${n} times`);

  // Chance of at least one run of k or more the same in n flips: count sequences by the length of the run at the end
  function run(n, k) { let s = times(k, i => (i === 1 ? 1 : 0)), hit = 0; for (let i = 1; i < n; i++) { const t = times(k, () => 0); hit += s[k - 1] / 2; for (let j = 1; j < k; j++) { t[1 % k] += s[j] / 2; if (j + 1 < k) t[j + 1] += s[j] / 2; } s = t; } return hit; }
  const missing = (n, step) => { const l = []; let q = 1; for (let i = 0; i < n; i++) { q *= step(i); l.push(q); } return l; };
  const viaMiss = (what, l, each) => `The easy way is to work out the chance of <b>${what}</b>: ${each} That leaves ${pct(l[l.length - 1])}. Everything else is a win, so the chance is 100% − ${pct(l[l.length - 1])} = <b>${pct(1 - l[l.length - 1])}</b>.`;
  const missBars = (title, l, unit) => bars(title, l.map((q, i) => [`${i + 1}${!unit || l.length > 8 ? '' : unit === 'dice' ? (i ? ' dice' : ' die') : ` ${unit}${i ? 's' : ''}`}`, 1 - q, i === l.length - 1]));

  // ---- The families of events. args: the numbers each one can use, for the Chance lab ----
  const FACE = { six: ['a 6', x => x === 6, 5], high: ['a 5 or a 6', x => x > 4, 4] };
  const PULL = { ace: ['an ace', c => c.rank === 0, 4], heart: ['a heart', c => c.suit === 1, 13], picture: ['a picture card (J, Q or K)', c => c.rank > 9, 12] };
  const FAM = {
    half: { name: 'Coins: exactly half heads', things: 'coin', args: { n: [2, 4, 6, 8, 10, 12, 16, 20] }, ask: { n: 'Coins' }, make: ({ n }) => ({
      act: `Flip ${n} coins`, win: n === 2 ? 'One head and one tail' : `Exactly ${n / 2} heads`, p: heads(n, n / 2), gut: n === 2 ? 1 / 3 : 1 / 2, tier: n < 5 ? 1 : 2,
      sim: r => { const l = times(n, () => coin(r)); const h = l.filter(x => x === 'H').length; return { hit: h === n / 2, items: l.map(t => ({ t, on: t === 'H' })), note: `${h} heads` }; },
      why: n === 2 ? 'The four equally likely results are HH, HT, TH and TT. Two of the four have one of each, so the chance is <b>50%</b>.' : `Half heads is the most likely single result, but it’s only one of ${n + 1} possible results, from 0 to ${n} heads. The others add up to more. The chance is <b>${pct(heads(n, n / 2))}</b>.`,
      trap: n === 2 ? 'It looks like three results: two heads, two tails, or one of each. But “one of each” can happen in two ways.' : 'We expect about half heads. “About half” is likely, but “exactly half” is much harder.',
      pic: bars('Chance of each number of heads', times(n + 1, k => [String(k), heads(n, k), k === n / 2])) }) },
    all: { name: 'Coins: all the same', things: 'coin', args: { n: [2, 3, 4, 5, 6] }, ask: { n: 'Coins' }, make: ({ n }) => ({
      act: `Flip ${n} coins`, win: 'They all land the same way', p: 2 / 2 ** n, gut: 1 / n, tier: n < 4 ? 1 : 2,
      sim: r => { const l = times(n, () => coin(r)), hit = l.every(x => x === l[0]); return { hit, items: l.map(t => ({ t, on: hit })) }; },
      why: `The first coin can be anything. Each of the other ${n - 1} must match it, and each has a 1 in 2 chance: ${times(n - 1, () => '½').join(' × ')} = <b>${pct(2 / 2 ** n)}</b>.`, trap: 'Each extra coin halves the chance, which shrinks it faster than most people expect.',
      pic: bars('Chance that every coin matches', times(n - 1, i => [`${i + 2} coins`, 2 / 2 ** (i + 2), i === n - 2])) }) },
    mostly: { name: 'Coins: 60% or more heads', things: 'coin', args: { n: [10, 20, 50, 100] }, ask: { n: 'Coins' }, make: ({ n }) => { const k = n * 0.6, p = times(n - k + 1, i => heads(n, k + i)).reduce((a, b) => a + b); return {
      act: `Flip ${n} coins`, win: `${k} or more heads`, p, gut: 0.35, tier: 3, sim: r => { const l = times(n, () => coin(r)), h = l.filter(x => x === 'H').length; return { hit: h >= k, items: n > 20 ? [] : l.map(t => ({ t, on: t === 'H' })), note: `${h} heads` }; },
      why: `Adding up the chances of ${k}, ${k + 1}, ${k + 2} heads and so on gives <b>${pct(p)}</b>. With more flips, the share of heads settles closer to 50%, so 60% gets harder to reach.`, trap: '60% sounds the same however many coins you flip. Small samples swing around much more than big ones.',
      pic: bars('Chance of 60% or more heads', [10, 20, 50, 100].map(m => [`${m} flips`, times(m * 0.4 + 1, i => heads(m, m * 0.6 + i)).reduce((a, b) => a + b), m === n])) }; } },
    streak: { name: 'Coins: a run of the same side', things: 'coin', args: { n: [5, 6, 8, 10, 15, 20], k: [3, 4, 5] }, ask: { n: 'Flips', k: 'Run length' }, make: ({ n, k }) => ({
      act: `Flip a coin ${n} times`, win: `A run of ${k} or more the same`, p: run(n, k), gut: 2 / 2 ** k, tier: n > 12 ? 3 : 2,
      sim: r => { const l = times(n, () => coin(r)), on = l.map(() => false); let hit = false; for (let i = 0; i < n;) { let j = i; while (l[j] === l[i]) j++; if (j - i >= k) { hit = true; for (let m = i; m < j; m++) on[m] = true; } i = j; } return { hit, items: l.map((t, i) => ({ t, on: on[i] })) }; },
      why: `Any ${k} flips you point to have only a ${pct(2 / 2 ** k)} chance of all matching. But in ${n} flips a run could start in ${n - k + 1} different places. All those chances give <b>${pct(run(n, k))}</b>.`, trap: 'We expect random flips to swap back and forth. Real coins make long runs more often than people think.',
      pic: bars(`Chance of a run of ${k} or more`, [k, ...[5, 6, 8, 10, 15, 20].filter(m => m > k)].map(m => [`${m} flips`, run(m, k), m === n])) }) },
    least: { name: 'Dice: at least one', things: 'dice', args: { n: [1, 2, 3, 4, 5, 6, 8, 10], face: ['six', 'high'] }, ask: { n: 'Dice', face: 'Looking for' }, make: ({ n, face }) => { const [name, on, miss] = FACE[face], l = missing(n, () => miss / 6), q = face === 'six' ? '5/6' : '4/6'; return {
      act: `Roll ${n === 1 ? 'one die' : `${n} dice`}`, win: n === 1 ? `It shows ${name}` : `At least one shows ${name}`, p: 1 - l[n - 1], gut: Math.min(1, n * (6 - miss) / 6), tier: n < 4 ? 1 : 2, sim: r => some(times(n, () => die(r)), on),
      why: n === 1 ? `${face === 'six' ? 'One' : 'Two'} of the six faces ${face === 'six' ? 'wins' : 'win'}: ${6 - miss}/6 = <b>${pct(1 - l[0])}</b>.` : viaMiss('no wins at all', l, `each die misses with a chance of ${q}, so multiply ${n < 5 ? times(n, () => q).join(' × ') : `${q} by itself ${n} times`}.`),
      trap: n === 1 ? 'Nothing tricky here: count the faces that win.' : `It’s tempting to add ${6 - miss}/6 for each die. That counts rolls with two wins twice, and with ${face === 'six' ? 'six' : 'three'} dice it would promise a win every time.`, pic: missBars(`Chance of at least one, as you add dice`, l, n < 7 ? 'dice' : '') }; } },
    snake: { name: 'Two dice: a double 6 in many rolls', things: 'dice', args: { n: [6, 12, 18, 24, 30, 36] }, ask: { n: 'Rolls' }, make: ({ n }) => { const q = 35 / 36; return {
      act: `Roll two dice, ${n} times`, win: 'At least one double 6', p: 1 - q ** n, gut: Math.min(1, n / 36), tier: 3, sim: r => { const l = times(n, () => [die(r), die(r)]), c = l.filter(([a, b]) => a + b === 12).length; return { hit: c > 0, items: (c ? [6, 6] : l[0]).map(t => ({ t, on: c > 0 })), note: c ? `${c} double 6${c > 1 ? 's' : ''} in ${n} rolls` : `no double 6 in ${n} rolls (first roll shown)` }; },
      why: `Each roll misses with a chance of 35/36. Miss ${n} times in a row and you’re left with ${pct(q ** n)}. So the chance of a win is <b>${pct(1 - q ** n)}</b>.`, trap: `A double 6 comes up 1 time in 36 on average, so it’s tempting to say ${n}/36. Averages don’t promise a win.`, pic: bars('Chance of at least one double 6', [6, 12, 18, 24, 30, 36].map(m => [`${m} rolls`, 1 - q ** m, m === n])) }; } },
    match: { name: 'Dice: two that match', things: 'dice', args: { n: [2, 3, 4, 5, 6] }, ask: { n: 'Dice' }, make: ({ n }) => { const l = missing(n, i => (6 - i) / 6); return {
      act: `Roll ${n} dice`, win: n === 2 ? 'They match' : 'At least two match', p: 1 - l[n - 1], gut: Math.min(0.9, n / 6 - (n === 2 ? 1 / 6 : 0)), tier: n < 4 ? 1 : 2, sim: r => matching(times(n, () => die(r)), x => x),
      why: n === 2 ? 'Whatever the first die shows, the second has 1 chance in 6 of matching it: <b>17%</b>.' : viaMiss('all different', l, `the dice must land on new numbers each time: ${times(n, i => `${6 - i}/6`).join(' × ')}.`),
      trap: n === 2 ? 'There are six doubles out of 36 results, so it’s 1 in 6, not 1 in 36.' : `People compare each die with one other. But ${n} dice make ${choose(n, 2)} pairs, and any pair will do.`, pic: missBars('Chance of a match, as you add dice', l, 'dice') }; } },
    total: { name: 'Two dice: the total', things: 'dice', args: { t: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }, ask: { t: 'Total' }, make: ({ t }) => { const w = 6 - Math.abs(7 - t); return {
      act: 'Roll two dice', win: `They add to exactly ${t}`, p: w / 36, gut: 1 / 11, tier: 1, sim: r => { const l = [die(r), die(r)], hit = l[0] + l[1] === t; return { hit, items: l.map(x => ({ t: x, on: hit })), note: `total ${l[0] + l[1]}` }; },
      why: `${w === 1 ? 'Only one' : word(w)[0].toUpperCase() + word(w).slice(1)} of the 36 squares ${w === 1 ? 'adds' : 'add'} to ${t}: ${w}/36 = <b>${pct(w / 36)}</b>.`, trap: 'There are 11 possible totals, but they aren’t equally likely. There’s only one way to make 12, and six ways to make 7.', pic: grid(`Ways to make ${t}`, (a, b) => a + b === t) }; } },
    top: { name: 'Dice: the highest one', things: 'dice', args: { n: [2, 3], t: [5, 6] }, ask: { n: 'Dice', t: 'Highest is at least' }, make: ({ n, t }) => { const s = (t - 1) / 6, p = 1 - s ** n; return {
      act: `Roll ${n} dice`, win: t === 6 ? 'The highest is a 6' : 'The highest is a 5 or a 6', p, gut: 1 - s, tier: n === 2 ? 1 : 2, sim: r => some(times(n, () => die(r)), x => x >= t),
      why: n === 2 ? `Count the squares where either die is ${t === 6 ? 'a 6' : '5 or 6'}: ${36 - (t - 1) ** 2} out of 36, or <b>${pct(p)}</b>.` : viaMiss(`every die being ${t - 1} or less`, missing(n, () => s), `${times(n, () => `${t - 1}/6`).join(' × ')}.`), trap: `One die has a ${pct(1 - s)} chance. With ${n} dice, any of them can do it, so the chance goes up.`, pic: n === 2 ? grid('Squares that win', (a, b) => Math.max(a, b) >= t) : missBars('Chance, as you add dice', missing(n, () => s), 'dice') }; } },
    pull: { name: 'Cards: at least one', things: 'card', args: { n: [1, 2, 3, 4, 5, 6, 8], what: ['ace', 'heart', 'picture'] }, ask: { n: 'Cards', what: 'Looking for' }, make: ({ n, what }) => { const [name, on, c] = PULL[what], l = missing(n, i => (52 - c - i) / (52 - i)); return {
      act: `Deal ${n === 1 ? 'one card' : `${n} cards`}`, win: n === 1 ? `It’s ${name}` : `At least one is ${name}`, p: 1 - l[n - 1], gut: Math.min(1, n * c / 52), tier: n < 3 ? 1 : 2, sim: r => some(deal(r, n), on),
      why: n === 1 ? `${c} of the 52 cards win: ${c}/52 = <b>${pct(c / 52)}</b>.` : viaMiss('missing every time', l, `${times(Math.min(n, 3), i => `${52 - c - i}/${52 - i}`).join(' × ')}${n > 3 ? ' and so on' : ''}. The numbers drop because each card leaves the deck.`),
      trap: n === 1 ? 'Nothing tricky here: count the cards that win.' : 'It’s tempting to add the chance for each card. That counts hands with two winners twice.', pic: missBars('Chance of at least one, as you deal cards', l, n < 6 ? 'card' : '') }; } },
    pair: { name: 'Cards: two with the same value', things: 'card', args: { n: [2, 3, 4, 5, 6, 7, 8] }, ask: { n: 'Cards' }, make: ({ n }) => { const l = missing(n, i => (52 - 4 * i) / (52 - i)); return {
      act: `Deal ${n} cards`, win: n === 2 ? 'They have the same value (a pair)' : 'At least two have the same value', p: 1 - l[n - 1], gut: Math.min(0.9, (n - 1) / 13), tier: n < 4 ? 1 : 2, sim: r => matching(deal(r, n), c => c.rank),
      why: viaMiss('all different values', l, `each new card must avoid the values already dealt: ${times(Math.min(n - 1, 3), i => `${48 - 4 * i}/${51 - i}`).join(' × ')}${n > 4 ? ' and so on' : ''}.`), trap: n === 2 ? 'After the first card, only 3 of the other 51 match it.' : `With ${n} cards there are ${choose(n, 2)} different pairs that could match, and that number grows fast.`, pic: missBars('Chance of a pair, as you deal cards', l, n < 6 ? 'card' : '') }; } },
    suits: { name: 'Cards: one of each suit', things: 'card', args: { n: [4] }, ask: { n: 'Cards' }, make: () => { const l = missing(4, i => (52 - 13 * i) / (52 - i)); return {
      act: 'Deal 4 cards', win: 'One of each suit', p: l[3], gut: 0.5, tier: 3, sim: r => { const d = deal(r, 4), hit = new Set(d.map(c => c.suit)).size === 4; return { hit, items: d.map(c => ({ t: c.t, on: hit })) }; },
      why: `The first card can be anything. Then each card must be a new suit: 39/51 × 26/50 × 13/49 = <b>${pct(l[3])}</b>.`, trap: 'Four cards and four suits sounds like a neat fit, but suits repeat most of the time.', pic: bars('Chance that every suit is still different', l.map((q, i) => [`${i + 1} card${i ? 's' : ''}`, q, i === 3])) }; } } };
  const event = (fam, args) => { const e = FAM[fam].make(args); e.fam = fam; e.args = args; e.things = FAM[fam].things; e.key = fam + JSON.stringify(args); return e; };
  function every() {
    const out = []; for (const f in FAM) { let l = [{}]; for (const a in FAM[f].args) l = l.flatMap(o => FAM[f].args[a].map(v => ({ ...o, [a]: v }))); l.forEach(a => { if (f !== 'streak' || a.n > a.k) out.push(event(f, a)); }); }
    return out;
  }
  const EVENTS = every();
  const track = (e, label) => ({ label: label || e.win, act: e.act, p: e.p, sim: e.sim, things: e.things });

  // ---- The question generator ----
  const pool = level => EVENTS.filter(e => (level === 1 ? e.tier === 1 : level === 2 ? e.tier <= 2 : e.tier >= 2) && e.p > 0.02 && e.p < 0.985);
  function pairs(level) { // trap: the wrong rule picks the wrong door
    const l = pool(level), trap = [], fair = [];
    l.forEach((a, i) => l.slice(i + 1).forEach(b => {
      if (a.fam === b.fam || (a.fam === 'top' && b.fam === 'least') || (a.fam === 'least' && b.fam === 'top')) return;
      const real = a.p - b.p, gut = a.gut - b.gut; if (Math.abs(real) < 0.05) return;
      if (real * gut < 0 && Math.abs(gut) >= 0.03) trap.push([a, b]); else if (real * gut > 0 && Math.abs(gut) >= 0.08 && Math.abs(real) < 0.45) fair.push([a, b]);
    })); return { trap, fair };
  }
  const CACHE = {}, pairsOf = level => CACHE[level] || (CACHE[level] = pairs(level));
  // Choose from a list, keeping families already seen as rare as possible
  function fresh(r, list, fams, seen) {
    let best = null, score = 1e9; for (let i = 0; i < 40; i++) { const x = pick(r, list), k = fams(x).reduce((s, f) => s + (seen[f] || 0), 0); if (k < score) { best = x; score = k; } } fams(best).forEach(f => { seen[f] = (seen[f] || 0) + 1; }); return best;
  }
  function doors(level, r, seen, trap) {
    const both = x => x.map(e => e.key).join(), [a, b] = fresh(r, pairsOf(level)[trap ? 'trap' : 'fair'].filter(x => !seen[both(x)]), x => [both(x), ...x.map(e => e.key), ...x.map(e => e.fam)], seen), l = r() < 0.5 ? [a, b] : [b, a], win = l[0].p > l[1].p ? 0 : 1;
    return { type: 'doors', trap, events: l, answer: win, tracks: l.map(e => track(e)), gut: l[0].gut > l[1].gut ? 0 : 1 };
  }
  function odds(level, r, seen, trap) { const left = pool(level).filter(x => x.p < 0.97 && !seen[x.key]), like = left.filter(x => (Math.abs(x.p - x.gut) >= 0.1) === trap), e = fresh(r, like.length ? like : left, x => [x.key, x.fam, x.fam], seen); return { type: 'odds', trap: Math.abs(e.p - e.gut) >= 0.1, events: [e], tracks: [track(e)] }; }
  const closeness = (guess, p) => Math.max(0, 100 - 4 * Math.round(Math.abs(guess - Math.round(p * 100))));
  function risk(level, r, seen, trap, good) { // good: taking the risk is the better choice
    for (;;) {
      const e = fresh(r, pool(level).filter(x => x.p > 0.12 && x.p < 0.9), x => [x.key, x.fam, x.fam], seen), win = 60 + 20 * int(r, 4), lose = pick(r, [0, 0, 10, 20]), ev = q => q * win + (1 - q) * lose;
      const l = times(18, i => 10 + 5 * i).filter(b => { const d = ev(e.p) - b; return b > lose + 5 && b < win - 15 && (good ? d >= 6 : d <= -6) && Math.abs(d) <= 22 && ((ev(e.gut) - b) * d < 0) === trap; });
      if (l.length) return { type: 'risk', trap, events: [e], tracks: [track(e)], bank: pick(r, l), win, lose, average: ev(e.p), answer: good ? 1 : 0, luck: random(`luck${r()}`) };
      if (r() < 0.02) trap = false; // no such question in this pool: use a fair one
    }
  }

  // ---- Classics: famous questions that fool nearly everyone ----
  const snap = () => { let s = 0, f = 1; for (let k = 0; k < 53; k++) { if (k) f *= -k; s += 1 / f; } return 1 - s; };
  function beside() { // four kings, four 7s and 44 others: count orders with no king next to a 7
    const memo = {}, go = (k, q, o, last) => { if (!k && !q && !o) return 1; const id = [k, q, o, last].join(); if (id in memo) return memo[id]; return (memo[id] = (k && last !== 2 ? go(k - 1, q, o, 1) : 0) + (q && last !== 1 ? go(k, q - 1, o, 2) : 0) + (o ? go(k, q, o - 1, 0) : 0)); };
    return 1 - go(4, 4, 44, 0) / (choose(52, 4) * choose(48, 4));
  }
  const birthday = missing(23, i => (365 - i) / 365), A = [3, 3, 3, 3, 3, 6], C = [1, 4, 4, 4, 4, 4];
  const item = l => l.map(t => ({ t, on: false }));
  const ahead = times(9, i => heads(20, 12 + i)).reduce((a, b) => a + b), E = (f, a) => event(f, a);
  const CLASSICS = [
    { id: 'doors', name: 'Three doors', ask: 'A prize is behind one of three doors. You pick one. The host, who knows where the prize is, opens a <strong>different</strong> door that is empty. You may swap to the last door. Should you?', options: ['Yes, swap', 'No, stay', 'It makes no difference'], answer: 0, gut: 2,
      tracks: [{ label: 'Swapping wins', p: 2 / 3, sim: r => { const prize = int(r, 3), mine = int(r, 3); return { hit: prize !== mine, items: [], note: prize === mine ? 'your first pick had the prize, so swapping loses' : 'your first pick was empty, so swapping wins' }; } }],
      why: 'Your first pick is right only 1 time in 3. The other 2 times, the prize is behind one of the other doors, and the host has just shown you which one it isn’t. So swapping wins <b>2 times in 3</b>.', trap: 'Two doors are left, so it feels like 50–50. But the host didn’t open a door at random. They always avoid the prize.', pic: bars('Where the prize is', [['Your first pick', 1 / 3, false], ['The other two', 2 / 3, true]]) },
    { id: 'due', name: 'Due for a tail?', ask: 'A fair coin has landed on heads <strong>five times in a row</strong>. What about the next flip?', options: ['Tails is more likely', 'Heads is more likely', 'They are equally likely'], answer: 2, gut: 0,
      tracks: [{ label: 'Tails after five heads', p: 0.5, sim: r => { const t = coin(r); return { hit: t === 'T', items: [...item(['H', 'H', 'H', 'H', 'H']), { t, on: t === 'T' }] }; } }],
      why: 'The coin has no memory. Every flip is <b>50–50</b>, whatever came before.', trap: 'It feels as if the coin must “even out”. Over many flips the share of heads does settle near 50%, but only because new flips swamp the old ones.', pic: bars('The next flip', [['Heads', 0.5, true], ['Tails', 0.5, true]]) },
    { id: 'split', name: 'Four coins', ask: 'You flip four coins. Which is more likely?', options: ['A 2–2 split', 'A 3–1 split (either way)', 'They are equally likely'], answer: 1, gut: 0,
      tracks: [{ label: '2–2 split', p: 3 / 8 }, { label: '3–1 split', p: 1 / 2 }].map((t, i) => ({ ...t, sim: r => { const l = times(4, () => coin(r)), h = l.filter(x => x === 'H').length, hit = i ? h === 1 || h === 3 : h === 2; return { hit, items: l.map(x => ({ t: x, on: hit })) }; } })),
      why: 'There are 16 equally likely results. Six have 2 heads. Eight have a 3–1 split: four with 3 heads and four with 3 tails. That’s <b>50% against 38%</b>.', trap: 'Two of each is the most likely number of heads. But a 3–1 split can happen both ways round.', pic: bars('Chance of each number of heads', times(5, k => [String(k), heads(4, k), k === 1 || k === 3])) },
    { id: 'race', name: 'Pattern race', ask: 'Keep flipping one coin. Which pattern will turn up first?', options: ['Heads, heads, heads', 'Tails, heads, heads', 'They are equally likely'], answer: 1, gut: 2,
      tracks: [{ label: 'THH comes first', p: 7 / 8, sim: r => { let s = ''; while (!/HHH$|THH$/.test(s)) s += coin(r); const l = [...s].slice(-20); return { hit: s.endsWith('THH'), items: l.map((t, i) => ({ t, on: i >= l.length - 3 })) }; } }],
      why: 'HHH can only win if the first three flips are all heads, which is 1 in 8. If a tail ever turns up, then THH will always finish before HHH can. So THH wins <b>7 times in 8</b>.', trap: 'In any three flips, both patterns have the same 1 in 8 chance. A race is different, because one pattern gets in the other’s way.', pic: bars('Who wins the race', [['HHH', 1 / 8, false], ['THH', 7 / 8, true]]) },
    { id: 'both', name: 'At least one head', ask: 'Two coins are flipped. Your friend looks and says, truthfully, “At least one is heads.” What is the chance that <strong>both</strong> are heads?', options: ['1 in 2', '1 in 3', '1 in 4'], answer: 1, gut: 0,
      tracks: [{ label: 'Both heads, when at least one is', p: 1 / 3, sim: r => { let l; do l = [coin(r), coin(r)]; while (!l.includes('H')); const hit = l[0] === l[1]; return { hit, items: l.map(t => ({ t, on: hit })) }; } }],
      why: 'The results with at least one head are HH, HT and TH. They’re equally likely, and only one has two heads: <b>1 in 3</b>.', trap: 'It feels like one coin is settled and the other is 50–50. But your friend didn’t say which coin was heads.', pic: bars('Results with at least one head', [['HH', 1 / 3, true], ['HT', 1 / 3, false], ['TH', 1 / 3, false]]) },
    { id: 'run', name: 'Runs of luck', ask: 'You flip a coin 20 times. How likely is a run of <strong>four or more</strong> the same in a row?', options: ['Unlikely (under 30%)', 'About even (40% to 60%)', 'Likely (over 70%)'], answer: 2, gut: 0, tracks: [track(E('streak', { n: 20, k: 4 }))], from: E('streak', { n: 20, k: 4 }) },
    { id: 'beside', name: 'Card neighbours', ask: 'Shuffle a deck. How likely is it that <strong>a king and a 7</strong> are side by side somewhere?', options: ['Very unlikely (under 10%)', 'About 1 in 4', 'About 1 in 2'], answer: 2, gut: 0,
      tracks: [{ label: 'A king next to a 7', p: beside(), sim: r => { const d = deal(r, 52), i = d.findIndex((c, j) => j && ((c.rank === 12 && d[j - 1].rank === 6) || (c.rank === 6 && d[j - 1].rank === 12))); return i < 0 ? { hit: false, items: [], note: 'no king touched a 7' } : { hit: true, items: [d[i - 1], d[i]].map(c => ({ t: c.t, on: true })), note: 'found side by side' }; } }],
      why: 'There are four kings, and most have two neighbours. That’s about eight places where one of the four 7s could land. All those chances add up to nearly <b>1 in 2</b>.', trap: 'We picture one king and one 7. There are four of each, so there are many ways to be neighbours.', pic: bars('Shuffled decks', [['Side by side', beside(), true], ['Never touching', 1 - beside(), false]]) },
    { id: 'snap', name: 'Two decks', ask: 'Shuffle two decks. Turn over the top card of each, again and again, to the end. Will the <strong>exact same card</strong> ever come up on both at once?', options: ['Probably not', 'It’s about 50–50', 'Probably yes'], answer: 2, gut: 0,
      tracks: [{ label: 'At least one exact match', p: snap(), sim: r => { const a = deal(r, 52), b = deal(r, 52), i = a.findIndex((c, j) => c.t === b[j].t); return i < 0 ? { hit: false, items: [], note: 'no match in 52 turns' } : { hit: true, items: [a[i], b[i]].map(c => ({ t: c.t, on: true })), note: `match on turn ${i + 1}` }; } }],
      why: 'Each turn has only a 1 in 52 chance of a match, but you get 52 turns. The chance of at least one match is about <b>63%</b>.', trap: 'One match is very unlikely on any single turn. We forget how many turns there are.', pic: bars('Two shuffled decks', [['A match', snap(), true], ['No match', 1 - snap(), false]]) },
    { id: 'sixty', name: 'Ten flips or a hundred', ask: 'You win if <strong>60% or more</strong> of your flips are heads. How many flips would you like?', options: ['10 flips', '100 flips', 'It makes no difference'], answer: 0, gut: 2, tracks: [10, 100].map(n => track(E('mostly', { n }), `60% heads in ${n} flips`)), from: E('mostly', { n: 100 }), why: 'With 10 flips you win <b>38%</b> of the time. With 100 flips, only about <b>3%</b>. The more you flip, the closer the share of heads settles to 50%.' },
    { id: 'french', name: 'An old bet', ask: 'Which would you bet on? This question puzzled gamblers in France in the 1600s.', options: ['At least one 6 in 4 rolls of a die', 'At least one double 6 in 24 rolls of two dice', 'They are equally likely'], answer: 0, gut: 2, tracks: [{ ...track(E('least', { n: 4, face: 'six' })), label: 'A 6 in 4 rolls' }, { ...track(E('snake', { n: 24 })), label: 'A double 6 in 24 rolls' }],
      why: '4 rolls: 100% − (5/6 four times) = <b>51.8%</b>. 24 rolls: 100% − (35/36 twenty-four times) = <b>49.1%</b>. It’s close, but one wins more than half the time and the other doesn’t.', trap: '4 is to 6 as 24 is to 36, so they look the same. Chances don’t scale up like that.', pic: bars('Chance of winning', [['A 6 in 4 rolls', 1 - (5 / 6) ** 4, true], ['Double 6 in 24', 1 - (35 / 36) ** 24, false]]) },
    { id: 'test', name: 'The positive test', ask: '1 person in 100 has a certain illness. The test finds 99% of the people who have it, but also gives a false alarm to 5% of healthy people. You test <strong>positive</strong>. How likely is it that you have it?', options: ['About 99%', 'About 50%', 'About 17%'], answer: 2, gut: 0,
      tracks: [{ label: 'A person who tests positive has it', p: 0.0099 / (0.0099 + 0.0495), sim: r => { for (;;) { const ill = r() < 0.01; if (r() < (ill ? 0.99 : 0.05)) return { hit: ill, items: [], note: ill ? 'this positive test was real' : 'this positive test was a false alarm' }; } } }],
      why: 'Picture 1,000 people. About 10 have it, and nearly all of them test positive. Of the 990 healthy people, about 50 get a false alarm. So only about 10 of the 60 positive tests are real: <b>17%</b>.', trap: '99% is the chance of testing positive if you’re ill. The question asks the reverse, and healthy people far outnumber ill ones. It’s why doctors often test again.', pic: bars('Out of 60 positive tests', [['Really ill', 10 / 60, true], ['False alarms', 50 / 60, false]]) },
    { id: 'dice', name: 'Strange dice', ask: 'Die A has faces 3, 3, 3, 3, 3, 6. Die B has 2, 2, 2, 5, 5, 5. Die C has 1, 4, 4, 4, 4, 4. A usually beats B, and B usually beats C. What about <strong>A against C</strong>?', options: ['A usually wins', 'C usually wins', 'It’s even'], answer: 1, gut: 0,
      tracks: [{ label: 'C beats A', p: 25 / 36, sim: r => { const a = pick(r, A), c = pick(r, C); return { hit: c > a, items: [{ t: a, on: a > c }, { t: c, on: c > a }], note: `A rolled ${a}, C rolled ${c}` }; } }],
      why: 'C beats A when C rolls a 4 (5 in 6) and A rolls a 3 (5 in 6): 5/6 × 5/6 = <b>69%</b>. The dice go round in a circle, like rock, paper, scissors.', trap: 'If A is taller than B, and B is taller than C, then A is taller than C. “Usually beats” doesn’t work that way.', pic: bars('Chance of winning', [['A beats B', 21 / 36, false], ['B beats C', 21 / 36, false], ['C beats A', 25 / 36, true]]) },
    { id: 'grow', name: 'The growing bet', ask: 'You start with 100 points. Each round, a coin is flipped. Heads: your points <strong>grow by 50%</strong>. Tails: you <strong>lose 40%</strong>. After 20 rounds, will you probably have more than 100?', options: ['Yes, probably', 'No, probably not', 'It’s about 50–50'], answer: 1, gut: 0,
      tracks: [{ label: 'Finish with more than 100', p: ahead, sim: r => { const l = times(20, () => coin(r)), h = l.filter(x => x === 'H').length, end = 100 * 1.5 ** h * 0.6 ** (20 - h); return { hit: end > 100, items: l.map(t => ({ t, on: t === 'H' })), note: `finished with ${end < 1 ? 'less than 1' : Math.round(end).toLocaleString('en-AU')}` }; } }],
      why: 'One head and one tail turns 100 into 150, then 90. So even with equal heads and tails, you go backwards. You need 12 or more heads out of 20, which happens only <b>25%</b> of the time.', trap: '+50% sounds bigger than −40%. But the 40% is taken from a bigger number. A few lucky players win huge amounts, and most lose.', pic: bars('After 20 rounds', [['More than 100', ahead, true], ['Less than 100', 1 - ahead, false]]) },
    { id: 'birthday', name: 'Shared birthdays', ask: 'There are 23 students in a class. How likely is it that <strong>two share a birthday</strong>?', options: ['About 6%', 'About 25%', 'About 50%'], answer: 2, gut: 0,
      tracks: [{ label: 'At least two share a birthday', p: 1 - birthday[22], sim: r => { const s = new Set(times(23, () => int(r, 365))); return { hit: s.size < 23, items: [], note: s.size < 23 ? 'two students matched' : '23 different birthdays' }; } }],
      why: 'Any two students could match, and 23 students make 253 pairs. The chance that every birthday is different shrinks with each student. At 23 it has just dropped below half, so the chance of a match is <b>51%</b>.', trap: '23 out of 365 is 6%. That’s roughly the chance that someone shares <i>your</i> birthday, not that any two people match.', pic: bars('Chance of a shared birthday', [5, 10, 15, 20, 23].map(n => [`${n} people`, 1 - birthday[n - 1], n === 23])) }];
  CLASSICS.forEach(c => { c.type = 'pick'; if (c.from) { const f = c.from; c.why = c.why || f.why; c.trap = c.trap || f.trap; c.pic = c.pic || f.pic; } });

  // ---- A set of questions. The same set number always gives the same ones ----
  const TURNS = { doors: 6, odds: 6, risk: 6, show: 11 };
  function questions(mode, level, set) {
    const r = random(`${mode}-${level}-${set}`), seen = {};
    if (mode === 'classics') return CLASSICS;
    if (mode === 'show') { const t = mix(r, [true, true, true, false]); return [...t.map(x => doors(level, r, seen, x)), ...mix(r, [true, true, false]).map(x => odds(level, r, seen, x)), ...mix(r, [[true, true], [true, false], [false, r() < 0.5]]).map(x => risk(level, r, seen, ...x)), pick(r, CLASSICS)]; }
    if (mode === 'doors') return mix(r, [true, true, true, true, false, false]).map(x => doors(level, r, seen, x));
    if (mode === 'odds') return mix(r, [true, true, true, true, false, false]).map(x => odds(level, r, seen, x));
    return mix(r, [[true, true], [true, false], [true, true], [true, false], [false, true], [false, false]]).map(x => risk(level, r, seen, ...x));
  }
  return { pct, random, mix, FAM, FACE, PULL, EVENTS, event, track, pairs, questions, closeness, CLASSICS, TURNS, run, bars };
});
