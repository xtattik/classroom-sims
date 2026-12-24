// node erosion-lab/tests/model.test.js
const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
const lost = s => M.results(M.run(s)).hill, creek = s => M.results(M.run(s)).creek;

test('runoff matches the Mt Mort storm', () => M.MORT.plots.forEach(([cover, mm]) => assert(Math.abs(M.runoff(54, cover / 100, 1) - mm) < 2, `${cover}%`)));
test('soil is never made or lost', () => [{}, { cover: 0.5 }, { slope: 30, rain: 100 }, { banks: 2, pond: true, rain: 80, slope: 25 }, { pattern: 'across' }].forEach(s => { const r = M.results(M.run(s)); assert(Math.abs(r.hill - r.plain - r.creek) < 2, JSON.stringify([s, r])); }));
test('the same setup always gives the same result', () => assert.strictEqual(lost({ slope: 20 }), lost({ slope: 20 })));
test('every slider step: steeper, wetter and barer never lose less soil', () => {
  const up = (key, list, base) => list.reduce((last, v) => { const x = lost(Object.assign({}, base, { [key]: v })); assert(x >= last * 0.97 - 3, `${key} ${v}: ${x} after ${last}`); return x; }, 0);
  [0, 0.3, 0.6].forEach(cover => { up('slope', [5, 10, 15, 20, 25, 30], { cover }); up('rain', [10, 20, 30, 40, 50, 60, 70, 80, 90, 100], { cover, slope: 10 }); });
  [5, 15, 30].forEach(slope => up('cover', [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0], { slope }));
});
test('no holes through the tray and no broken numbers', () => [{ slope: 30, rain: 100 }, { slope: 30, rain: 100, pattern: 'down' }].forEach(s => M.run(s).h.forEach(h => assert(h > 0 && h < 60))));
test('what the page says after each prediction is true', () => {
  const r = lost({ slope: 25 }) / lost({ slope: 10 }); assert(r > 1.7 && r < 2.5, 'steep ' + r);
  const q = lost({ rain: 60 }) / lost({ rain: 60, hours: 6 }); assert(q > 1.7 && q < 2.5, 'storm ' + q);
  const p = lost({ cover: 0.5 }) / lost({ cover: 0 }); assert(p < 0.25, 'plants ' + p);
  assert(lost({ slope: 20, pattern: 'bottom' }) < lost({ slope: 20, pattern: 'top' }) * 0.25);
  const [a, b, c] = M.results(M.run({ slope: 20, rain: 80 })).mid; assert(a < M.SHORE && b > a + 8 && c > b + 8, [a, b, c].join());
});
test('a pond catches pebbles and sand better than mud', () => { const on = M.results(M.run({ slope: 12, rain: 50, pond: true })), off = M.results(M.run({ slope: 12, rain: 50 })); assert(on.creek < off.creek); const s = M.run({ slope: 12, rain: 50, pond: true }); const share = g => on.by[g].plain / (on.by[g].plain + on.by[g].lake + s.left[g] * M.GRAMS); assert(share(0) > 0.95 && share(1) > 0.7 && share(2) < 0.6 && share(1) > share(2), [0, 1, 2].map(share).join()); });
test('missions: more than one plan to try, some work within budget, doing nothing fails', () => M.MISSIONS.forEach(m => {
  const plans = []; m.patterns.forEach(pattern => { for (let banks = 0; banks <= m.banks; banks++) (m.pond ? [false, true] : [false]).forEach(pond => plans.push({ pattern, banks, pond })); });
  const ok = plans.filter(p => M.cost(p) <= m.budget), wins = ok.filter(p => creek(Object.assign({ slope: m.slope, rain: m.rain }, p)) <= m.goal); console.log('  ', m.key, wins.map(p => [p.pattern, p.banks, p.pond].join(' ')).join(' | '));
  assert(wins.length >= 1 && wins.length < ok.length / 2); assert(creek({ slope: m.slope, rain: m.rain, pattern: 'none' }) > m.goal * 3);
  if (m.key === 'farm') assert.deepStrictEqual(wins.map(p => p.pattern), ['bottom', 'across']); if (m.key !== 'farm') assert(wins.every(p => p.banks > 0));
}));
test('each river goal has a speed on the slider', () => { const src = require('fs').readFileSync(__dirname + '/../app.js', 'utf8'), speeds = JSON.parse(src.match(/SPEEDS = (\[[^\]]+\])/)[1]); M.GOALS.forEach(g => assert(speeds.some(s => M.meets(g, s)) && speeds.some(s => !M.meets(g, s)))); });
console.log(n + ' tests passed');
