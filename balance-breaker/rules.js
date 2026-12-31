// Balance Breaker: the equations, the moves, the puzzles and the checks. No page code here.
// A side is { n, d, b, k, q }: n/d boxes, b loose weights (below 0 means balloons) and k bags that each hold x + q.
// An equation is { l, r }. A move is ['-', 5], ['+', 2, 'x'], ['/', 3], ['*', 4] or ['open'], done to both sides.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.BalanceRules = make(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const num = v => String(v).replace('-', '−'), gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const MAX = { boxes: 12, weights: 99 };
  const side = (n = 0, b = 0, o = {}) => ({ n, d: o.d || 1, b, k: o.k || 0, q: o.q || 0 });
  const flat = s => ({ n: s.n + s.k * s.d, d: s.d, b: s.b + s.k * s.q }); // with every bag opened
  const value = (s, x) => { const f = flat(s); return f.n * x / f.d + f.b; };
  const key = e => [e.l, e.r].map(s => [s.n, s.d, s.b, s.k, s.q].join()).join('|');
  const sameSide = (a, b) => { const f = flat(a), g = flat(b); return f.n * g.d === g.n * f.d && f.b === g.b; };
  const same = (a, b) => sameSide(a.l, b.l) && sameSide(a.r, b.r);

  // The number that makes both sides equal: null if there isn't exactly one
  function root(e) { const l = flat(e.l), r = flat(e.r), a = l.n * r.d - r.n * l.d; return a ? (r.b - l.b) * l.d * r.d / a || 0 : null; }

  function sideText(s) {
    const t = [];
    if (s.k) t.push([1, `${s.k}(x ${s.q < 0 ? '−' : '+'} ${Math.abs(s.q)})`]);
    if (s.n) t.push([Math.sign(s.n), `${Math.abs(s.n) === 1 ? '' : Math.abs(s.n)}x${s.d > 1 ? `/${s.d}` : ''}`]);
    if (s.b) t.push([Math.sign(s.b), String(Math.abs(s.b))]);
    return t.map(([g, v], i) => (i ? (g < 0 ? ' − ' : ' + ') : g < 0 ? '−' : '') + v).join('') || '0';
  }
  const text = e => `${sideText(e.l)} = ${sideText(e.r)}`;

  // Reads something like 3(x + 2) - 4 = 2x. Returns null if it can't.
  function parseSide(t) {
    let s = t.replace(/[−–]/g, '-').replace(/[×*]/g, '').replace(/÷/g, '/').replace(/\s+/g, '').toLowerCase(); if (!s) return null;
    const o = side(), re = /^([+-]?)(?:(\d*)\(x([+-]\d+)\)|(\d*)x(?:\/(\d+))?|(\d+))/; let first = true;
    while (s) {
      const m = re.exec(s); if (!m || (!first && !m[1])) return null; const g = m[1] === '-' ? -1 : 1; first = false; s = s.slice(m[0].length);
      if (m[3]) { const k = m[2] ? +m[2] : 1; if (o.k || g < 0 || k < 2) { o.n += g * k * o.d; o.b += g * k * +m[3]; } else { o.k = k; o.q = +m[3]; } }
      else if (m[6]) o.b += g * +m[6];
      else { const n = g * (m[4] ? +m[4] : 1), d = m[5] ? +m[5] : 1; if (!d) return null; o.n = o.n * d + n * o.d; o.d *= d; const c = gcd(o.n, o.d) || 1; o.n /= c; o.d /= c; }
    }
    if (!o.n) o.d = 1; return o;
  }
  function parse(t) { const p = String(t).split('='); if (p.length !== 2) return null; const l = parseSide(p[0]), r = parseSide(p[1]); return l && r ? { l, r } : null; }

  // ---- Moves ----
  const things = m => (m[2] ? `${m[1] === 1 ? '' : num(m[1])}x` : num(m[1]));
  const moveText = m => (m[0] === 'open' ? 'Open the bags' : `${{ '-': 'Take', '+': 'Add', '/': 'Divide', '*': 'Multiply' }[m[0]]} ${m[0] === '-' ? `${things(m)} from both sides` : m[0] === '+' ? `${things(m)} to both sides` : `both sides by ${num(m[1])}`}`);
  const moveShort = m => (m[0] === 'open' ? 'open bags' : `${{ '-': '−', '+': '+', '/': '÷', '*': '×' }[m[0]]} ${things(m)}`);
  // One side after a move, or { why } if the scales can't show it. cut: allow boxes to be cut into slices.
  function applySide(s, m, cut) {
    const [op, a, unit] = m, o = { ...s };
    if (op === 'open') { o.n += o.k * o.d; o.b += o.k * o.q; o.k = 0; o.q = 0; }
    else if (op === '+' || op === '-') { const v = op === '+' ? a : -a; if (unit) o.n += v * o.d; else o.b += v; }
    else {
      if (a < 0 && s.k) return { why: 'Open the bags before you use a negative number.' };
      if (op === '*') { o.n *= a; o.b = o.b * a || 0; o.k *= a; }
      else {
        if (s.k % a) return { why: `${s.k} bags can’t be shared equally into ${Math.abs(a)} groups.` };
        if (s.b % a) return { why: `${Math.abs(s.b)} loose ${s.b < 0 ? 'balloon' : 'weight'}${Math.abs(s.b) > 1 ? 's' : ''} can’t be shared equally into ${Math.abs(a)} groups.` };
        o.k /= a; o.b = o.b / a || 0; o.d *= Math.abs(a); o.n *= Math.sign(a);
      }
    }
    const c = gcd(o.n, o.d) || 1; o.n = o.n / c || 0; o.d = o.n ? o.d / c : 1;
    if (o.d > 1 && s.d % o.d && !(cut && o.d <= 6)) return { why: `${Math.abs(s.n)} box${Math.abs(s.n) === 1 ? '' : 'es'} can’t be shared equally into ${Math.abs(a)} groups.` };
    if (o.k === 1) { o.n += o.d; o.b += o.q; o.k = 0; } if (!o.k) o.q = 0;
    if (Math.abs(o.n) > MAX.boxes || o.k > MAX.boxes || Math.abs(o.b) > MAX.weights) return { why: 'The pans can’t hold that much.', full: true };
    return o;
  }
  function apply(e, m, cut) {
    if (m[0] === 'open' ? !e.l.k && !e.r.k : !Number.isInteger(m[1]) || !m[1]) return { why: m[0] === 'open' ? 'There are no bags to open.' : 'Choose a whole number that isn’t 0.' };
    const l = applySide(e.l, m, cut), r = applySide(e.r, m, cut), bad = l.why ? l : r.why ? r : null;
    return bad ? { why: bad.why, full: !!bad.full } : { eq: { l, r } };
  }
  const alone = s => s.n === 1 && s.d === 1 && !s.b && !s.k, bare = s => !s.n && !s.k;
  const solved = e => (alone(e.l) && bare(e.r)) || (alone(e.r) && bare(e.l));

  // ---- Fewest moves, by searching outwards from the equation ----
  function options(e) {
    const out = [], seen = new Set(), add = m => { const k = m.join(); if (!seen.has(k)) { seen.add(k); out.push(m); } }, S = [e.l, e.r];
    const lone = S.map(s => s.n || s.k);
    S.map((s, i) => [s, lone[i] ? 0 : 1]).sort((a, b) => a[1] - b[1]).forEach(([s]) => { if (s.b) add([s.b > 0 ? '-' : '+', Math.abs(s.b)]); });
    [...S].sort((a, b) => a.n / a.d - b.n / b.d).forEach(s => { if (s.n && s.d === 1) add([s.n > 0 ? '-' : '+', Math.abs(s.n), 'x']); });
    for (let a = 2; a <= 12; a++) if (S.every(s => s.b % a === 0 && s.k % a === 0 && s.n % a === 0)) add(['/', a]);
    if (S.some(s => s.n < 0)) for (let a = 1; a <= 12; a++) if (S.every(s => !s.k && s.b % a === 0 && s.n % a === 0)) add(['/', -a]);
    S.forEach(s => { if (s.d > 1) add(['*', s.d]); });
    if (e.l.k || e.r.k) add(['open']);
    return out;
  }
  const memo = new Map();
  function distance(e, deep = 6) { // fewest moves to free the box, or null
    const k0 = key(e); if (memo.has(k0)) return memo.get(k0);
    if (!Number.isInteger(root(e))) return null;
    let edge = [e], seen = new Set([k0]), ans = null;
    for (let n = 0; n <= deep && edge.length; n++) {
      if (edge.some(solved)) { ans = n; break; }
      const next = []; for (const s of edge) for (const m of options(s)) { const r = apply(s, m); if (r.eq) { const k = key(r.eq); if (!seen.has(k)) { seen.add(k); next.push(r.eq); } } }
      edge = next;
    }
    memo.set(k0, ans); return ans;
  }
  function bestMoves(e) { const n = distance(e); return n ? options(e).filter(m => { const r = apply(e, m); return r.eq && distance(r.eq) === n - 1; }) : []; }
  function solution(e, pick = l => l[0]) { const out = []; while (!solved(e)) { const l = bestMoves(e); if (!l.length) return null; const m = pick(l); e = apply(e, m).eq; out.push({ m, eq: e }); } return out; }

  // ---- Seeded random numbers, so a class can share a set ----
  function random(seed) { let h = 2166136261; for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = h + 0x6d2b79f5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---- Puzzles: six per level. Each level lists the kinds of equation in order. ----
  const LEVELS = ['', 'One move', 'Two moves', 'Balloons', 'Slices', 'Boxes on both sides', 'Bags'];
  function make(level, i, r) {
    const n = (a, b) => a + Math.floor(r() * (b - a + 1)), x = n(2, 9), k = n(2, 5), a = n(2, 9), s = side;
    if (level === 1) return [{ l: s(1, a), r: s(0, x + a) }, { l: s(k), r: s(0, k * x) }, { l: s(1, a), r: s(0, x + a) }, { l: s(0, k * x), r: s(k) }, { l: s(k), r: s(0, k * x) }, { l: s(0, x + a), r: s(1, a) }][i];
    if (level === 2) return i === 3 ? { l: s(0, k * x + a), r: s(k, a) } : { l: s(k, a), r: s(0, k * x + a) };
    if (level === 3) { const y = -n(1, 6);
      return [{ l: s(1, -a), r: s(0, x - a) }, { l: s(k, -a), r: s(0, k * x - a) }, { l: s(1, a), r: s(0, y + a) }, { l: s(k, -a), r: s(0, k * x - a) }, { l: s(k), r: s(0, k * y) }, { l: s(k, a), r: s(0, k * y + a) }][i]; }
    if (level === 4) { const v = n(2, 7);
      return [{ l: s(1, 0, { d: k }), r: s(0, v) }, { l: s(1, a, { d: k }), r: s(0, v + a) }, { l: s(1, -a, { d: k }), r: s(0, v - a) }, { l: s(2, 0, { d: 3 }), r: s(0, 2 * v) }, { l: s(0, v + a), r: s(1, a, { d: k }) }, { l: s(3, a, { d: 4 }), r: s(0, 3 * v + a) }][i]; }
    if (level === 5) { const m = n(1, 4), y = i === 5 ? -n(1, 5) : x, c = n(1, 9), g = n(1, 3), big = m + (i ? n(2, 4) : 1), t = i === 3 ? -a : a;
      const e = { l: s(big, t), r: s(m, (big - m) * y + t) }; return i === 2 || i === 4 ? { l: e.r, r: e.l } : e; }
    const q = n(1, 5) * (i === 2 || i === 4 ? -1 : 1), m = i === 4 ? k : n(1, k - 1);
    const bag = s(0, i === 3 ? a : 0, { k, q });
    return i < 4 ? (i === 1 ? { l: s(0, k * (x + q)), r: bag } : { l: bag, r: s(0, k * (x + q) + bag.b) }) : { l: s(0, 0, { k: k + 1, q }), r: s(m, (k + 1) * (x + q) - m * x) };
  }
  // the fewest moves each kind should need, so no puzzle is easier or harder than its place in the level
  const WANT = { 1: [1, 1, 1, 1, 1, 1], 2: [2, 2, 2, 2, 2, 2], 3: [1, 2, 1, 2, 1, 2], 4: [1, 2, 2, 2, 2, 3], 5: [2, 3, 3, 3, 3, 3], 6: [2, 2, 2, 3, 3, 4] };
  function puzzles(level, set) {
    const r = random(`free-${level}-${set}`), out = [], seen = new Set();
    for (let i = 0; i < 6; i++) for (;;) {
      const e = make(level, i, r), t = text(e), sizes = [flat(e.l).b, flat(e.r).b];
      if (seen.has(t) || sizes.some(v => Math.abs(v) > 49) || t.endsWith(' = 0') || t.startsWith('0 =') || distance(e) !== WANT[level][i]) continue;
      seen.add(t); out.push({ eq: e, par: WANT[level][i], x: root(e) }); break;
    }
    return out;
  }
  const stars = ({ extra = 0, hints = 0, shown = false }) => (shown ? 1 : Math.max(1, 3 - extra - hints));

  // ---- Find the break: somebody's working, usually with one line that doesn't follow ----
  const NAMES = ['Mia', 'Tomas', 'Priya', 'Jack', 'Leila', 'Sam', 'Ruby', 'Hamish', 'Zara', 'Kai', 'Noor', 'Ben'];
  const SPOT = ['', 'Two-move equations', 'Balloons and slices', 'Both sides and bags'];
  const where = { l: 'left', r: 'right' }, other = { l: 'r', r: 'l' }, back = { '+': '-', '-': '+', '*': '/', '/': '*' };
  // Every mistake we know how to make with this move: what was claimed to happen, and the line it gives (null if it can't be written)
  function slips(e, m) {
    const out = [], put = (kind, sd, s, say) => out.push({ kind, side: sd, say, eq: s && !s.why ? s : null });
    if (m[0] === 'open') {
      for (const z of ['l', 'r']) { const s = e[z]; if (!s.k) continue; const base = { ...s, n: s.n + s.k * s.d, k: 0, q: 0 }, w = Math.abs(s.q), what = `the ${s.q < 0 ? '−' : ''}${w}`, o = applySide(e[other[z]], m);
        const eq = b => ({ [z]: { ...base, b: s.b + b }, [other[z]]: o });
        put('bag', z, eq(s.q), `Only the x was multiplied by ${s.k}. ${what[0].toUpperCase() + what.slice(1)} in each bag was counted once.`);
        put('bagx', z, { [z]: { ...base, n: s.n + s.d, b: s.b + s.k * s.q }, [other[z]]: o }, `Only ${what} was multiplied by ${s.k}. The x in each bag was counted once.`);
        put('bagadd', z, eq(s.k + s.q), `The ${s.k} was added to ${what} instead of multiplied.`); }
      return out.map(fix);
    }
    const did = { '-': `${things(m)} was taken from`, '+': `${things(m)} was added to`, '/': `Only the`, '*': `Only the` };
    for (const z of ['l', 'r']) {
      const o = other[z], a = applySide(e[z], m), pm = m[0] === '+' || m[0] === '-';
      put('one', z, a.why ? null : { [z]: a, [o]: e[o] }, pm ? `${did[m[0]]} the ${where[z]} side only.` : `Only the ${where[z]} side was ${m[0] === '/' ? 'divided' : 'multiplied'} by ${num(m[1])}.`);
      const w = applySide(e[o], [back[m[0]], m[1], m[2]]);
      put('opp', z, a.why || w.why ? null : { [z]: a, [o]: w }, pm ? `${things(m)} was ${m[0] === '-' ? 'taken from' : 'added to'} the ${where[z]} side but ${m[0] === '-' ? 'added to' : 'taken from'} the ${where[o]} side.` : `The ${where[z]} side was ${m[0] === '/' ? 'divided' : 'multiplied'} by ${num(m[1])}, but the ${where[o]} side was ${m[0] === '/' ? 'multiplied' : 'divided'}.`);
      if (!pm && (e[z].n || e[z].k) && e[z].b) { const p = applySide({ ...e[z], b: 0 }, m), q = applySide(e[o], m);
        put('part', z, p.why || q.why ? null : { [z]: { ...p, b: p.b + e[z].b }, [o]: q }, `On the ${where[z]} side, the ${num(Math.abs(e[z].b))} wasn’t ${m[0] === '/' ? 'divided' : 'multiplied'} by ${num(m[1])}.`); }
    }
    return out.map(fix);
  }
  const fix = s => (s.eq ? { ...s, eq: { l: s.eq.l, r: s.eq.r } } : s);
  // Lines nobody would write: an empty side, or bags sitting beside a different number of boxes
  const odd = path => path.some(p => [p.eq.l, p.eq.r].some(s => (s.k && s.n) || (!s.k && !s.n && !s.b)));
  function spot(level, set) {
    const r = random(`spot-${level}-${set}`), any = l => l[Math.floor(r() * l.length)], mix = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, out = [], seen = new Set(), used = {}, clean = Math.floor(r() * 5) + 1;
    const from = { 1: [2], 2: [3, 4], 3: [5, 6] }[level]; let tries = 0;
    while (out.length < 6) {
      tries++; const i = out.length, lv = from[i % from.length], e = make(lv, Math.floor(r() * 6), r), t = text(e), d = distance(e);
      if (!d || d < 2 || d > 4 || seen.has(t) || [e.l, e.r].some(s => Math.abs(flat(s).b) > 49)) continue;
      const path = solution(e, any); if (!path || odd(path)) continue; const x = root(e), name = NAMES[(set * 5 + i) % NAMES.length];
      if (i === clean) { seen.add(t); out.push({ name, x, lines: [{ eq: e }, ...path], broken: 0 }); continue; }
      const at = Math.floor(r() * path.length), prev = at ? path[at - 1].eq : e, m = path[at].m, all = slips(prev, m);
      const right = path[at].eq, good = all.filter(s => s.eq && !same(s.eq, right) && s.eq.l.b < 100 && s.eq.r.b < 100 && root(s.eq) !== null && root(s.eq) !== x && Number.isInteger(root(s.eq)) && distance(s.eq) !== null);
      if (!good.length) continue; const s = any(good); if ((used[s.kind] || 0) >= 2 && tries < 4000) continue;
      const rest = solution(s.eq, any); if (!rest || at + rest.length > 4 || odd([{ eq: s.eq }, ...rest].slice(0, -1))) continue;
      const tell = l => l.eq && same(l.eq, s.eq), wrong = [...new Map(all.filter(l => l !== s && !tell(l)).map(l => [l.say, l])).values()]; if (wrong.length < 2) continue;
      const near = mix(wrong).slice(0, 2), choices = mix([s, ...near]);
      used[s.kind] = (used[s.kind] || 0) + 1; seen.add(t);
      out.push({ name, x, lines: [{ eq: e }, ...path.slice(0, at), { m, eq: s.eq }, ...rest], broken: at + 1, fixed: right, prev, kind: s.kind, choices: choices.map(c => c.say), answer: choices.indexOf(s) });
    }
    return out;
  }

  return { MAX, LEVELS, SPOT, num, side, flat, value, root, key, same, sameSide, sideText, text, parse, moveText, moveShort, applySide, apply, solved, options, distance, bestMoves, solution, random, puzzles, stars, slips, spot };
});
