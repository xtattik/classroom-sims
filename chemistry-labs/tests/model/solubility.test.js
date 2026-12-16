const test = require('node:test');
const assert = require('node:assert');
require('../../shared/kit.js');
require('../../src/solubility/model.js');
const M = globalThis.SolModel;

const sees = (c, a) => { const r = M.mix(c, a); return r.kind === 'solid' ? r.colour : r.kind; };

test("Year 11 grid matches the site's answer (Classifying reactions, Practical 2, question 1)", () => {
  const expected = {
    ag: { oh: 'brown', co3: 'pale yellow-white', cl: 'white', so4: 'faint' },
    ba: { oh: 'none', co3: 'white', cl: 'none', so4: 'white' },
    cu: { oh: 'pale blue', co3: 'blue-green', cl: 'none', so4: 'none' },
    fe3: { oh: 'red-brown', co3: 'red-brown', cl: 'none', so4: 'none' },
    ca: { oh: 'faint', co3: 'white', cl: 'none', so4: 'faint' },
  };
  const grid = M.GRIDS.predict;
  for (const [c] of grid.cations) for (const [a] of grid.anions) assert.strictEqual(sees(c, a), expected[c][a], `${c} + ${a}`);
});

test("Year 12 answers on the site: silver halides, slightly soluble sulfates, iodide oxidised, copper sulfate unknown", () => {
  assert.deepStrictEqual(['cl', 'br', 'i'].map(a => sees('ag', a)), ['white', 'cream', 'pale yellow']);
  assert.strictEqual(sees('ca', 'so4'), 'faint');
  assert.strictEqual(sees('ag', 'so4'), 'faint');
  assert.strictEqual(M.mix('fe3', 'i').kind, 'redox');
  assert.strictEqual(M.mix('cu', 'i').kind, 'redox');
  assert.strictEqual(M.mix('fe3', 'i').colour, 'brown');
  assert.strictEqual(sees('cu', 'oh'), 'pale blue');
  assert.strictEqual(sees('ba', 'so4'), 'white');
});

test('faint results are the slightly soluble salts: Q at 0.05 mol/L passes the data sheet Ksp', () => {
  const ions = { 'Ca(OH)2': [1, 2], CaSO4: [1, 1], Ag2SO4: [2, 1] };
  for (const c of Object.keys(M.TABLE)) for (const a of Object.keys(M.TABLE[c])) {
    const r = M.TABLE[c][a];
    if (r.kind !== 'faint') continue;
    const [p, q] = ions[r.formula];
    const Q = 0.05 ** p * 0.05 ** q;
    assert.ok(Q > r.ksp, `${r.formula}: Q ${Q} should pass Ksp ${r.ksp}`);
  }
});

test('the solubility rules agree with every clear result (faint and redox results are the discussed exceptions)', () => {
  for (const c of Object.keys(M.CATIONS)) for (const a of Object.keys(M.ANIONS)) {
    const r = M.mix(c, a), said = M.rulesSay(c, a);
    if (r.kind === 'faint') { assert.ok(['slightly soluble', 'insoluble'].includes(said), `${c}+${a}`); continue; }
    if (r.kind === 'redox' || r.kind === 'complex') continue;
    assert.strictEqual(r.kind === 'solid' ? 'insoluble' : 'soluble', said, `${c} + ${a}`);
  }
});

test('every unknown is a pair of ions that stays dissolved, the same code gives the same unknown, and all six cations come up', () => {
  for (const [c, a] of M.PAIRS) assert.strictEqual(M.TABLE[c][a].kind, 'none');
  const seen = new Set();
  for (let i = 0; i < 600; i++) {
    const u = M.unknownFor(`class ${i}`);
    assert.deepStrictEqual(u, M.unknownFor(`  Class ${i} `));
    assert.ok(M.PAIRS.some(([c, a]) => c === u.cation && a === u.anion));
    seen.add(u.cation);
  }
  assert.strictEqual(seen.size, 6);
});

// The site's sequence of tests, each on a fresh sample, recorded as one long string of observations.
function signature(unknown) {
  const run = steps => { const t = M.newTube(unknown); return steps.map(s => s === 'warm' ? M.warmAndSmell(t) : M.addReagent(t, s).join(' ')).join(' / '); };
  return [M.CATIONS[unknown.cation].solution, run(['hcl']), run(['h2so4']), run(['naoh']), run(['indicator']),
          run(['hno3', 'agno3']), run(['hno3', 'bano3']), run(['hno3', 'warm']), M.flameTest(unknown)].join(' | ');
}

test("the site's tests tell every possible unknown apart", () => {
  const seen = new Map();
  for (const [cation, anion] of M.PAIRS) {
    const s = signature({ cation, anion });
    assert.ok(!seen.has(s), `${cation}+${anion} looks the same as ${seen.get(s)}`);
    seen.set(s, `${cation}+${anion}`);
  }
});

test('tube: acidifying first stops hydroxide fooling the silver nitrate test; carbonate fizzes in acid; acetate smells only in acid', () => {
  const bad = M.newTube({ cation: 'ba', anion: 'oh' });
  assert.match(M.addReagent(bad, 'agno3').join(' '), /brown precipitate/);
  const good = M.newTube({ cation: 'ba', anion: 'oh' });
  M.addReagent(good, 'hno3');
  assert.strictEqual(M.addReagent(good, 'agno3').join(' '), 'No visible change.');

  const carbonate = M.newTube({ cation: 'ba', anion: 'oh' });
  carbonate.anions.push('co3');
  assert.match(M.addReagent(carbonate, 'hno3').join(' '), /Bubbles/);

  const acetate = M.newTube({ cation: 'ca', anion: 'ac' });
  assert.strictEqual(M.warmAndSmell(acetate), 'Almost no smell.');
  M.addReagent(acetate, 'hno3');
  assert.match(M.warmAndSmell(acetate), /vinegar/);
});

test('tube: a precipitate of a hydroxide dissolves when acid is added; the indicator reads the pH', () => {
  const t = M.newTube({ cation: 'cu', anion: 'cl' });
  assert.match(M.addReagent(t, 'naoh').join(' '), /pale blue precipitate/);
  assert.match(M.addReagent(t, 'hno3').join(' '), /dissolves/);
  const base = M.newTube({ cation: 'ba', anion: 'oh' });
  assert.match(M.addReagent(base, 'indicator')[0], /purple \(about pH 13\)/);
  const neutral = M.newTube({ cation: 'ba', anion: 'cl' });
  assert.match(M.addReagent(neutral, 'indicator')[0], /green \(about pH 7\)/);
});
