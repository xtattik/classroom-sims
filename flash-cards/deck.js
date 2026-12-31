// Flash card sets: choosing cards, marking them and going over the missed ones. No page code, so tests can run it in Node.
(function (root) {
  'use strict';
  const L = typeof module !== 'undefined' ? require('./cards/engine.js') : root.STARTER;
  const SIZES = [10, 20, 30, 40, 50];
  const byId = id => { const u = L.units.find(x => id.startsWith(x.id + ':')); return u && u.cards.find(c => c.id === id); };
  const pool = (units, kinds) => units.flatMap(u => u.cards).filter(c => kinds.includes(c.kind));

  // A card as saved on the device: only text, so a set can be carried on later. "Work it out" cards get new numbers each time.
  const deal = (id, r) => { const d = L.deal(byId(id), r); return { id, unit: d.unit.id, q: d.q, a: d.a }; };
  const start = (ids, r) => ({ cards: r.shuffle(ids).map(id => deal(id, r)), i: 0, marks: [], round: 1 });

  // n cards shared evenly between the units, starting with ones not seen lately.
  function make({ units, n, kinds, seen = [], rand }) {
    const list = units.filter(u => u.cards.some(c => kinds.includes(c.kind))), size = Math.min(n, pool(list, kinds).length);
    return start(L.starter({ n: size, focus: list, review: [], reviewCards: 0, kinds, seen, rand }).map(c => c.id), L.dice(rand));
  }
  const fromIds = (ids, rand) => start(ids.filter(byId), L.dice(rand));

  const done = s => s.i >= s.cards.length;
  function mark(s, got) { if (!done(s)) { s.marks[s.i] = got; s.i++; } return s; }
  function back(s) { if (s.i) { s.i--; s.marks.length = s.i; } return s; }
  // Takes out a card the student hasn't been taught yet.
  function skip(s) { if (!done(s)) s.cards.splice(s.i, 1); return s; }
  const missed = s => s.cards.filter((c, i) => s.marks[i] === false);
  function again(s, rand) { return { ...start(missed(s).map(c => c.id), L.dice(rand)), round: s.round + 1 }; }

  const api = { SIZES, byId, pool, make, fromIds, done, mark, back, skip, missed, again };
  root.DECK = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
