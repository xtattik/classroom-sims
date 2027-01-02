// node idea-cards/tests/cards.test.js
const assert = require('assert'), I = require('../cards.js');
assert.equal(new Set(I.ALL.map(c => c.q)).size, I.ALL.length);
for (const c of I.ALL) {
  assert(c.q && c.next && c.eg && /^[nomw]+$/.test(c.stuck), c.id);
  assert((c.q.match(/\{/g) || []).length <= 1, c.id + ' has two slots'); assert(!/[{}|]/.test(I.text(c, 0)), c.id);
  assert(/[?.]$/.test(c.q) && !/'|—/.test(c.q + c.next + c.eg), c.id + ' punctuation');
  assert(!/\bmarks\b|\bgrades?\b/i.test(c.q + c.next + c.eg), c.id + ' talks about marks');
}
// Every choice has enough cards, and the whole pile comes up before any repeat
for (const stuck of ['', 'n', 'o', 'm', 'w']) for (const project of ['', 'make', 'other']) {
  const f = { stuck, project }, n = I.pool(f).length; assert(n >= 12, `${stuck}/${project}: ${n}`);
  const seen = []; for (let i = 0; i < n; i++) seen.push(I.next(f, seen).id);
  assert.equal(new Set(seen).size, n); const again = I.next(f, seen); assert(again && again.id !== seen[n - 1]);
}
assert(I.pool({ project: 'other' }).every(c => !c.make));
for (const k of I.KINDS) { assert(I.pool({ kind: k.id }).length); let s = []; for (let i = 0; i < 40; i++) { const c = I.next({ kind: k.id }, s); assert(c && c.id !== s[s.length - 1]); s = s.filter(x => x !== c.id).concat(c.id); } }
console.log('ok', I.ALL.length, 'cards;', ['n', 'o', 'm', 'w'].map(s => s + ' ' + I.pool({ stuck: s }).length).join(', '));
