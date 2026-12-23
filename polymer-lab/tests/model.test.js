const assert = require('assert');
const M = require('../model.js');
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok', name); };
test('only the plastic with no cross-links melts', () => assert.deepStrictEqual(Object.keys(M.LINKS).filter(k => M.heat(k, 150).melt), ['none']));
test('nothing melts at room temperature and everything chars at 350', () => Object.keys(M.LINKS).forEach(k => { assert.strictEqual(M.heat(k, 20).melt, 0); assert.strictEqual(M.heat(k, 350).char, 1); }));
test('cross-links join real beads, and many means more than a few', () => { const c = k => M.joins(k, 7, 26); assert.strictEqual(c('none').length, 0); assert(c('many').length > 2 * c('few').length && c('few').length > 6); [...c('few'), ...c('many')].forEach(([a, i]) => assert(a >= 0 && a < 6 && i >= 0 && i < 26)); });
test('polymer names are poly + the monomer', () => Object.entries(M.MONOMERS).forEach(([k, m]) => assert.strictEqual(m.polymer, 'poly' + k)));
console.log(`${n} passed`);
