// Lock-Breaker: the rules, and computer players that can be perfect.
//
// Raid (based on the Factor Game): take a number that still has a factor on the board and bank it. Your rival gets
//   every factor of it that is left. When no number left has a factor on the board, the higher total wins.
// Chain (based on the Factors and Multiples Game): each number must be a factor or a multiple of the one before.
//   No repeats, and the first number is even. A player who can't move loses.
//
// A board is a sorted list of the numbers still on it. Raid boards go up to 30, so they also fit in one 32-bit number (bit n - 1 is number n).
(function (root) {
  'use strict';
  const factors = n => { const l = []; for (let i = 1; i <= n; i++) if (n % i === 0) l.push(i); return l; };
  const proper = n => factors(n).slice(0, -1);
  const isPrime = n => factors(n).length === 2;
  const linked = (a, b) => a !== b && (a % b === 0 || b % a === 0);
  const sum = l => l.reduce((a, b) => a + b, 0);
  const range = n => Array.from({ length: n }, (_, i) => i + 1);

  function seeded(s) { // the same seed gives the same numbers (mulberry32)
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // A surprise board: about a sixth of the locks are already open. 1 always stays.
  function surprise(size, code) {
    const rnd = seeded(code * 100 + size), out = new Set(), gone = Math.round(size / 6);
    while (out.size < gone) out.add(2 + Math.floor(rnd() * (size - 1)));
    return range(size).filter(n => !out.has(n));
  }

  // ---- Raid ----
  const left = (board, n) => proper(n).filter(f => board.includes(f)); // the factors a rival would get
  const canTake = board => board.filter(n => left(board, n).length);
  const FAC = range(30).map(n => proper(n).reduce((m, f) => m | (1 << (f - 1)), 0)), bits = board => board.reduce((m, n) => m | (1 << (n - 1)), 0);
  const total = m => { let t = 0; while (m) { const b = 31 - Math.clz32(m); t += b + 1; m ^= 1 << b; } return t; };
  // rival = -1: the points go to a rival who then has the next turn. rival = 0: solo, where only your own total counts.
  const solver = rival => {
    const memo = new Map();
    return function value(m) {
      if (memo.has(m)) return memo.get(m);
      let best = -Infinity;
      for (let n = 30; n > 1; n--) {
        if (!(m >> (n - 1) & 1)) continue;
        const f = FAC[n - 1] & m; if (!f) continue;
        const v = after(value, rival, m, n, f); if (v > best) best = v;
      }
      if (best === -Infinity) best = 0;
      memo.set(m, best); return best;
    };
  };
  const after = (value, rival, m, n, f) => { const rest = value(m & ~f & ~(1 << (n - 1))); return rival ? n - total(f) - rest : n + rest; };
  const duel = solver(-1), alone = solver(0);
  // Every number you can take, best first. value = how far ahead you finish from here if both players are perfect (solo: the points still to come).
  function rank(board, solo) {
    const m = bits(board), s = solo ? alone : duel;
    return canTake(board).map(n => ({ n, value: after(s, solo ? 0 : -1, m, n, FAC[n - 1] & m) })).sort((a, b) => b.value - a.value || b.n - a.n);
  }
  function chooseRaid(board, level, rnd) {
    const ok = canTake(board), pick = l => l[Math.floor(rnd() * l.length)];
    if (level === 'easy') return pick(ok.slice(-3)); // grabs a big number and doesn't look at what it gives away
    if (level === 'medium') { const gain = n => n - sum(left(board, n)), top = Math.max(...ok.map(gain)); return pick(ok.filter(n => gain(n) === top)); } // looks at this turn only
    const r = rank(board); return pick(r.filter(x => x.value === r[0].value)).n;
  }

  // ---- Chain ----
  const next = (board, at) => (at ? board.filter(n => linked(n, at)) : board.filter(n => n % 2 === 0));
  // Largest matching (Edmonds' blossom method): the most pairs you can make of linked numbers, using each number at most once.
  // Why it matters: with a matching that misses the number you move to, you can answer every move with its partner, so your rival runs out first.
  function matching(board) {
    const n = board.length, adj = board.map(a => board.map((b, j) => (linked(a, b) ? j : -1)).filter(j => j >= 0));
    const mate = Array(n).fill(-1); let p, base, size = 0;
    const lca = (a, b) => { const seen = new Set(); for (;;) { a = base[a]; seen.add(a); if (mate[a] < 0) break; a = p[mate[a]]; } for (;;) { b = base[b]; if (seen.has(b)) return b; b = p[mate[b]]; } };
    const grow = start => {
      p = Array(n).fill(-1); base = board.map((_, i) => i);
      const used = Array(n).fill(false), q = [start]; used[start] = true;
      while (q.length) {
        const v = q.shift();
        for (const to of adj[v]) {
          if (base[v] === base[to] || mate[v] === to) continue;
          if (to === start || (mate[to] >= 0 && p[mate[to]] >= 0)) {
            const b = lca(v, to), blossom = new Set();
            const mark = (x, child) => { while (base[x] !== b) { blossom.add(base[x]); blossom.add(base[mate[x]]); p[x] = child; child = mate[x]; x = p[mate[x]]; } };
            mark(v, to); mark(to, v);
            for (let i = 0; i < n; i++) if (blossom.has(base[i])) { base[i] = b; if (!used[i]) { used[i] = true; q.push(i); } }
          } else if (p[to] < 0) {
            p[to] = v;
            if (mate[to] < 0) return to;
            used[mate[to]] = true; q.push(mate[to]);
          }
        }
      }
      return -1;
    };
    for (let i = 0; i < n; i++) if (mate[i] < 0) { let v = grow(i); if (v >= 0) size++; while (v >= 0) { const pv = p[v], nx = mate[pv]; mate[v] = pv; mate[pv] = v; v = nx; } }
    return size;
  }
  // The moves that win against any reply. board = numbers not used yet.
  function winning(board, at) { const m = matching(board); return next(board, at).filter(w => matching(board.filter(n => n !== w)) === m); }
  function chooseChain(board, at, level, rnd) {
    const ok = next(board, at), pick = l => l[Math.floor(rnd() * l.length)], exits = w => next(board.filter(n => n !== w), w).length;
    if (level === 'easy') return pick(ok);
    const few = l => { const least = Math.min(...l.map(exits)); return pick(l.filter(w => exits(w) === least)); };
    if (level === 'medium') return few(ok); // leaves you as few moves as it can, but doesn't look further
    const good = winning(board, at); return good.length ? pick(good) : few(ok);
  }

  // ---- Solo ---- best = the highest possible score, found by checking every way to play.
  const ALARM = [{ size: 6, best: 15 }, { size: 10, best: 40 }, { size: 12, best: 50 }, { size: 15, best: 81 }, { size: 20, best: 124 }, { size: 30, best: 301 }];
  const LONGEST = [{ size: 8, best: 7 }, { size: 10, best: 9 }, { size: 15, best: 13 }, { size: 20, best: 17 }, { size: 30, best: 26 }];
  const alarmStars = (you, alarm, best) => (you >= best ? 3 : you >= best * 0.9 && you > alarm ? 2 : you > alarm ? 1 : 0);
  const chainStars = (len, best) => (len >= best ? 3 : len >= best * 0.85 ? 2 : len >= best * 0.7 ? 1 : 0);

  // Why b does or doesn't divide a, in words.
  const divide = (a, b) => (a % b === 0 ? `${a} ÷ ${b} = ${a / b}` : `${a} ÷ ${b} = ${Math.floor(a / b)} remainder ${a % b}`);

  const R = { factors, proper, isPrime, linked, sum, range, seeded, surprise, left, canTake, rank, chooseRaid, next, matching, winning, chooseChain, ALARM, LONGEST, alarmStars, chainStars, divide };
  if (typeof module !== 'undefined' && module.exports) module.exports = R; else root.LockRules = R;
})(typeof window !== 'undefined' ? window : globalThis);
