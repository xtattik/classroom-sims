// node flash-cards/tests/deck.test.js
const fs = require('fs'), path = require('path'), assert = require('assert'), dir = path.join(__dirname, '..');
const L = require('../cards/engine.js'), D = require('../deck.js'), html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
for (const f of fs.readdirSync(path.join(dir, 'cards'))) { assert(html.includes(`cards/${f}"`), `index.html does not load ${f}`); if (f !== 'engine.js') require('../cards/' + f); }
const kinds = Object.keys(L.KINDS), u = id => L.units.find(x => x.id === id), cells = u('s4-cells'), dna = u('s5-dna'), ids = s => s.cards.map(c => c.id);

// Sets: right size, no repeats, shared between topics, only the chosen kinds
for (const n of D.SIZES) { const s = D.make({ units: L.units, n, kinds }); assert.equal(s.cards.length, n); assert.equal(new Set(ids(s)).size, n); }
let s = D.make({ units: [cells, dna], n: 10, kinds }); assert.equal(s.cards.filter(c => c.unit === 's4-cells').length, 5);
s = D.make({ units: [cells], n: 50, kinds }); assert.equal(s.cards.length, cells.cards.length);
s = D.make({ units: [cells, dna], n: 50, kinds: ['calc'] }); assert(ids(s).every(i => D.byId(i).kind === 'calc')); assert.equal(s.cards.length, D.pool([cells, dna], ['calc']).length);

// Marking, going back, skipping, and going over the missed ones until none are left
s = D.make({ units: [cells], n: 10, kinds }); D.mark(s, true); D.mark(s, false); D.back(s); assert.equal(s.i, 1); assert.deepEqual(s.marks, [true]);
D.skip(s); assert.equal(s.cards.length, 9); while (!D.done(s)) D.mark(s, s.i % 3 !== 0);
const miss = D.missed(s); assert.equal(miss.length, 2);
const t = D.again(s); assert.deepEqual(ids(t).sort(), miss.map(c => c.id).sort()); assert.equal(t.round, 2);
while (!D.done(t)) D.mark(t, true); assert.equal(D.missed(t).length, 0);
assert.deepEqual(D.fromIds(['s4-cells:0', 'gone:1']).cards.length, 1);
assert.deepEqual(JSON.parse(JSON.stringify(s)), s); // a set can be saved

// The copied questions match teacher-tools, when that folder is next to this one
const src = path.join(dir, '..', '..', 'teacher-tools', 'lesson-starter');
if (fs.existsSync(src)) for (const f of fs.readdirSync(path.join(dir, 'cards'))) assert.equal(fs.readFileSync(path.join(dir, 'cards', f), 'utf8').split('\n').slice(1).join('\n'), fs.readFileSync(path.join(src, f === 'engine.js' ? f : 'banks/' + f), 'utf8').replace("require('../engine.js')", "require('./engine.js')"), `${f} is out of date: run flash-cards/sync-cards.js`);
console.log(`OK: ${L.units.length} topics, ${D.pool(L.units, kinds).length} cards`);
