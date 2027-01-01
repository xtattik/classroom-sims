// Simple computer players, used to check that strategies really do change with grid size and movement.
// Run: node bog-monster-hunt/tests/bots.js [games] [monsters] [locked|free|classic]   (one setting at a time is much quicker)
const R = require('../rules.js');
const shut = g => [...g.cells.keys()].filter(i => g.cells[i] === R.COVERED || g.cells[i] === R.MONSTER);
const pick = l => l[Math.floor(Math.random() * l.length)];
const target = g => g.found.map((f, k) => [f, k]).filter(a => !a[0]).map(a => a[1]).sort((a, b) => sum(g.could[a]) - sum(g.could[b]))[0];
const sum = a => a.reduce((x, y) => x + y, 0);
const nearest = (g, x, y, l) => l.reduce((b, i) => { const d = (i % g.n - x) ** 2 + (Math.floor(i / g.n) - y) ** 2; return d < b[0] ? [d, i] : b; }, [1e9, -1])[1];
const poss = (g, k) => shut(g).filter(i => g.could[k][i]);
const median = l => l.sort((a, b) => a - b)[Math.floor((l.length - 1) / 2)];
const aim = (g, k) => { const l = poss(g, k); return nearest(g, median(l.map(i => i % g.n)), median(l.map(i => Math.floor(i / g.n))), l); };
const BOTS = {
  'anywhere': g => pick(shut(g)),
  'row by row': g => shut(g)[0],
  'any square that fits': g => pick(poss(g, target(g))),
  'middle of what fits': g => aim(g, target(g)),
  // The square whose clues tell the most about every monster together (slow, so it tries a sample of squares).
  'split all at once': g => { const live = g.found.map((f, k) => k).filter(k => !g.found[k]); const w = live.map(k => sum(g.could[k])); const c = shut(g); const cand = c.length > 60 ? live.map(k => aim(g, k)).concat(Array.from({ length: 25 }, () => pick(c))) : c;
    let best = [1e18, 0]; cand.forEach(i => { let s = 0; live.forEach((k, j) => { const m = {}; g.could[k].forEach((v, q) => { if (v) { const d = R.direction(g.n, i, q); m[d] = (m[d] || 0) + 1; } }); s += Object.entries(m).reduce((t, [d, v]) => t + (d === 'X' ? 0 : v * Math.log2(v + 1)), 0) / w[j]; }); if (s < best[0]) best = [s, i]; }); return best[1]; },
};
function play(bot, o) { const g = R.create(o); while (g.left) if (!R.open(g, bot(g))) throw new Error('bot stuck'); return g.opened; }
module.exports = { BOTS, play };
if (require.main === module) {
  const games = +process.argv[2] || 200;
  for (const monsters of process.argv[3] ? [+process.argv[3]] : [1, 3, 9]) for (const move of process.argv[4] ? [process.argv[4]] : ['locked', 'free', 'classic']) for (const n of [9, 20, 30]) {
    console.log(`${monsters} monsters, ${move}, ${n}x${n}: ` + Object.entries(BOTS).map(([name, b]) => { let t = 0; const c = name === 'split all at once' ? Math.min(games, 25) : games; for (let i = 0; i < c; i++) t += play(b, { n, monsters, move }); return `${name} ${(t / c).toFixed(1)}`; }).join(' | '));
  }
}
