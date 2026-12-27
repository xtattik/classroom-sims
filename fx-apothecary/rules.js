// F(x) Apothecary: the machines, the orders and the checks. No page code here.
// A machine is [kind, number]: ['+', 5], ['-', 4], ['*', 3], ['/', 2] or ['sq'].
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.FxRules = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const num = n => String(n).replace('-', '−'), wrap = n => (n < 0 ? `(${num(n)})` : num(n));
  const label = ([k, n]) => (k === 'sq' ? 'x²' : { '+': '+', '-': '−', '*': '×', '/': '÷' }[k] + num(n));
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const raw = ([k, n], v) => (k === '+' ? v + n : k === '-' ? v - n : k === '*' ? v * n || 0 : k === '/' ? v / n || 0 : v * v);
  // The shop uses whole drops only, so a division with something left over jams the machine.
  const apply = (m, v) => { const r = raw(m, v); return Number.isInteger(r) ? r : null; };
  function trace(ops, x) { // vals[0] is the start; jam is the number of the machine that stopped, or -1
    const vals = [x];
    for (let i = 0; i < ops.length; i++) { const v = apply(ops[i], vals[i]); if (v === null) return { vals, jam: i, out: null }; vals.push(v); }
    return { vals, jam: -1, out: vals[ops.length] };
  }
  const sum = (m, v) => (m[0] === 'sq' ? `${wrap(v)}² = ${num(v * v)}` : `${num(v)} ${label([m[0], 0])[0]} ${wrap(m[1])} = ${num(Math.round(raw(m, v) * 100) / 100)}`);

  // Every number that could have gone into machine m to give v
  function undo(m, v) {
    if (m[0] === 'sq') { const r = Math.round(Math.sqrt(v)); return v < 0 || r * r !== v ? [] : r ? [r, -r] : [0]; }
    if (m[0] === '*') { const r = v / m[1]; return Number.isInteger(r) ? [r || 0] : []; }
    return [m[0] === '+' ? v - m[1] : m[0] === '-' ? v + m[1] : v * m[1]];
  }
  const undoLabel = ([k, n]) => (k === 'sq' ? 'the square root' : label([{ '+': '-', '-': '+', '*': '/', '/': '*' }[k], n]));
  function backwards(ops, out) { // sets[i] = every number possible just before machine i; sets[ops.length] = [out]
    const sets = []; sets[ops.length] = [out];
    for (let i = ops.length - 1; i >= 0; i--) sets[i] = [...new Set(sets[i + 1].flatMap(v => undo(ops[i], v)))];
    return sets;
  }

  // The rule in algebra, such as 3(x + 5)
  function algebra(ops) {
    let s = 'x', t = 'x'; const steps = [s];
    for (const [k, n] of ops) {
      if (k === '+' || k === '-') { s = `${s} ${k === '+' ? '+' : '−'} ${num(n)}`; t = 'sum'; }
      else if (k === '*') { s = t === 'sum' ? `${num(n)}(${s})` : t === 'x' || t === 'sq' ? num(n) + s : t === 'quot' ? `${num(n)} × (${s})` : `${num(n)} × ${s[0] === '−' ? `(${s})` : s}`; t = 'prod'; }
      else if (k === '/') { s = `${t === 'sum' || t === 'quot' ? `(${s})` : s} ÷ ${num(n)}`; t = 'quot'; }
      else { s = t === 'x' ? 'x²' : `(${s})²`; t = 'sq'; }
      steps.push(s);
    }
    return steps;
  }

  // Repeatable random numbers, so a set number gives a whole class the same orders
  function random(text) {
    let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pick = (r, l) => l[int(r, 0, l.length - 1)];
  const family = m => (m[0] === '+' || m[0] === '-' ? 'add' : m[0] === 'sq' ? 'sq' : 'times');

  // ---- Brew: every way to use the machines on the shelf, each at most once ----
  function ways(starts, shelf) {
    const all = [];
    const go = (x, v, used, seq) => { if (seq.length) all.push({ x, seq, out: v }); shelf.forEach((m, i) => { if (!used.includes(i)) { const w = apply(m, v); if (w !== null) go(x, w, [...used, i], [...seq, i]); } }); };
    starts.forEach(x => go(x, x, [], [])); return all;
  }
  const BREW = [null,
    { shelf: ['+', '*', '-'], len: 2, starts: 1, lo: 2, hi: 9, big: 60, low: 1 },
    { shelf: ['+', '*', '/', '-'], len: 3, starts: 1, lo: 2, hi: 12, big: 100, low: 1 },
    { shelf: ['+', '*n', '-', '-', '*'], len: 3, starts: 1, lo: -9, hi: 9, big: 100, low: -100 },
    { shelf: ['+', 'sq', '-', '*', '/'], len: 3, starts: 3, lo: -6, hi: 8, big: 150, low: -100 }];
  function machine(r, k) { return k === 'sq' ? ['sq'] : k === '*n' ? ['*', -int(r, 2, 4)] : k === '*' ? ['*', int(r, 2, 5)] : k === '/' ? ['/', int(r, 2, 4)] : [k, int(r, 2, 12)]; }
  function brew(level, r) {
    const L = BREW[level];
    for (;;) {
      const shelf = L.shelf.map(k => machine(r, k)); if (shelf.some((m, i) => shelf.some((o, j) => j > i && same(m, o)))) continue;
      const starts = []; while (starts.length < L.starts) { const v = int(r, L.lo, L.hi); if (v && !starts.includes(v)) starts.push(v); }
      const all = ways(starts, shelf), best = {}; all.forEach(w => { if (!best[w.out] || w.seq.length < best[w.out][0].seq.length) best[w.out] = [w]; else if (w.seq.length === best[w.out][0].seq.length) best[w.out].push(w); });
      const good = Object.values(best).filter(l => {
        const { x, seq, out } = l[0], ops = seq.map(i => shelf[i]), t = trace(ops, x).vals;
        return seq.length === L.len && l.length === 1 && !starts.includes(out) && out !== 0 && out >= L.low && out <= L.big && t.every(v => Math.abs(v) <= 150) && t.slice(1).every((v, i) => v !== t[i])
          && ops.slice(1).some((m, i) => family(m) !== family(ops[i])) && (level > 2 || t.every(v => v >= 0)) && (level !== 2 || ops.some(m => m[0] === '/')) && (level !== 3 || t.some(v => v < 0)) && (level !== 4 || (ops.some(m => m[0] === 'sq') && t.some((v, i) => Math.abs(v) > 1 && ops[i] && ops[i][0] === 'sq')));
      });
      if (!good.length) continue;
      const w = pick(r, good)[0]; for (let i = shelf.length - 1; i > 0; i--) { const j = int(r, 0, i), o = shelf[i]; shelf[i] = shelf[j]; shelf[j] = o; w.seq = w.seq.map(q => (q === i ? j : q === j ? i : q)); }
      return { kind: 'brew', level, starts: starts.sort((a, b) => a - b), shelf, target: w.out, best: L.len, answer: { x: w.x, seq: w.seq } };
    }
  }

  // ---- Work backwards: the machines and the potion are known, the start is not ----
  const BACK = [null, [['*', '+'], ['*', '-'], ['+', '*'], ['-', '*']], [['*', '+', '/'], ['/', '+', '*'], ['+', '/', '-'], ['*', '-', '/'], ['-', '*', '+']], [['*n', '+'], ['+', '*n', '-'], ['*', '-', '*n'], ['-', '/', '+'], ['*n', '-', '/']], [['sq', '+'], ['+', 'sq'], ['-', 'sq', '+'], ['sq', '*', '-'], ['sq', '-', '*']]];
  // i is the order's place in the set, so one set covers different patterns
  function back(level, r, i = 0) {
    for (;;) {
      const ops = BACK[level][i % BACK[level].length].map(k => machine(r, k)), x = level < 3 ? int(r, 2, 12) : int(r, -9, 9), t = trace(ops, x);
      if (t.jam >= 0 || !x || t.vals.some(v => Math.abs(v) > 150) || (level < 3 && t.vals.some(v => v <= 0)) || (level === 3 && t.vals.every(v => v >= 0))) continue;
      const answers = backwards(ops, t.out)[0].filter(v => trace(ops, v).out === t.out).sort((a, b) => b - a); // the larger one first
      if (answers.length !== (level === 4 ? 2 : 1) || answers.includes(t.out)) continue;
      return { kind: 'back', level, ops, target: t.out, answers };
    }
  }

  // ---- Mystery machine: the rule is hidden, test it to find out ----
  const PAR = [0, 2, 3, 3, 4], LIMIT = 20;
  function mystery(level, r, i = 0) {
    const turn = l => l[i % l.length]();
    const add = () => [pick(r, ['+', '-']), int(r, 1, 9)], times = () => ['*', int(r, 2, 6)];
    const ops = level === 1 ? [turn([add, times, times])] : level === 2 ? [times(), add()] : level === 3 ? turn([() => [['*', -int(r, 1, 5)], add()], () => [add(), times()], () => [add(), ['*', -int(r, 2, 4)]]]) : turn([() => [['sq'], add()], () => [add(), ['sq']], () => [['*', int(r, 2, 3)], ['sq']]]);
    return { kind: 'mystery', level, ops, par: PAR[level] };
  }
  const TRY = [0, 1, 2, -1, 3, -2, 5, 10, -5, 4, -3, 7];
  // An input where two rules give different answers, or null if they always agree
  const differs = (a, b) => { const x = TRY.find(v => trace(a, v).out !== trace(b, v).out); return x === undefined ? null : x; };

  // ---- Sets of orders ----
  const MAKE = { brew, back, mystery }, SHOP = ['brew', 'back', 'mystery', 'brew', 'back', 'brew', 'mystery', 'back'];
  function orders(mode, level, set) {
    const r = random(`${mode}-${level}-${set}`), kinds = mode === 'shop' ? SHOP : Array(6).fill(mode), out = [], seen = new Set();
    while (out.length < kinds.length) { const o = MAKE[kinds[out.length]](level, r, out.length), key = JSON.stringify([o.kind, o.ops || o.shelf, o.target]); if (!seen.has(key)) { seen.add(key); out.push(o); } }
    return out;
  }
  // tries = potions poured, extra = machines more than needed, hints = hints opened
  const stars = ({ tries, extra = 0, hints = 0 }) => Math.max(1, 3 - (tries > 2 ? 1 : 0) - (extra ? 1 : 0) - (hints ? 1 : 0));
  const testStars = (used, par, hints) => Math.max(1, 3 - (used > par ? 1 : 0) - (used > par + 3 ? 1 : 0) - (hints ? 1 : 0));

  return { num, wrap, label, same, raw, apply, trace, sum, undo, undoLabel, backwards, algebra, random, ways, brew, back, mystery, differs, orders, stars, testStars, LIMIT };
});
