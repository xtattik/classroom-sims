// Price Wars: cards, prices, the computer shopkeeper and the question makers. No screen code here.
// Every price is a whole number of cents. A price is rounded to the nearest cent after each card.
(function (root) {
  'use strict';
  const random = seed => { let a = 0; for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pick = (l, r) => l[Math.floor(r() * l.length)];
  const shuffle = (l, r) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const money = c => { const n = Math.abs(c), s = n % 100 ? (n / 100).toFixed(2) : String(n / 100); return `${c < 0 ? '−' : ''}$${s.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`; };

  // ---- Cards: 'p-20' is 20% off, 'p25' adds 25%, 'd-10' is $10 off, 'd10' adds $10 ----
  const val = c => +c.slice(1), isPct = c => c[0] === 'p';
  const raw = (price, c) => Math.max(0, isPct(c) ? price * (100 + val(c)) / 100 : price + val(c) * 100);
  // step: what prices are rounded to, in cents (1, or 100 for whole dollars in a race). A whole-dollar price never drops below $1.
  const apply = (price, c, step = 1) => { const v = Math.round(raw(price, c) / step) * step; return step > 1 ? Math.max(step, v) : v; };
  const exact = (price, c) => !isPct(c) || price * (100 + val(c)) % 100 === 0; // no rounding needed
  const run = (price, cards, step = 1) => cards.reduce((l, c) => [...l, apply(l[l.length - 1], c, step)], [price]);
  const last = l => l[l.length - 1], end = (price, cards) => last(run(price, cards));
  const label = c => { const v = val(c), n = isPct(c) ? `${Math.abs(v)}%` : `$${Math.abs(v)}`; return v < 0 ? `${n} off` : `${n} more`; };
  const mult = c => (isPct(c) ? `× ${(100 + val(c)) / 100}` : `${val(c) < 0 ? '−' : '+'} ${Math.abs(val(c))}`);

  const FRIENDLY = ['p-50', 'p-25', 'p-20', 'p-10', 'p50', 'p25', 'p20', 'p10'];
  const DECK = { 1: FRIENDLY, 2: [...FRIENDLY, 'p-40', 'p-30', 'p-15', 'p-5', 'p40', 'p30', 'p15', 'p5'], 3: ['p-50', 'p-40', 'p-35', 'p-30', 'p-25', 'p-20', 'p-15', 'p-5', 'p5', 'p15', 'p20', 'p25', 'p30', 'p35', 'p40', 'd-10', 'd-20', 'd10', 'd20'] };

  // ---- What does the price become? Right answer, and wrong answers that each come from a real slip ----
  const work = (price, c, step = 1) => {
    if (step > 1 && raw(price, c) < step) return `${money(price)} less ${label(c).replace(' off', '')} would be under $1, but a price tag here never goes below <b>${money(step)}</b>.`;
    if (step > 1 && raw(price, c) !== apply(price, c, step) && raw(price, c) > 0) { const x = Math.round(raw(price, c)), up = val(c) > 0; return `${isPct(c) ? `${Math.abs(val(c))}% of ${money(price)} is ${money(Math.abs(x - price))}. ` : ''}${money(price)} ${up ? '+' : '−'} ${money(Math.abs(x - price))} = ${money(x)}. To the nearest dollar, that is <b>${money(apply(price, c, step))}</b>.`; }
    const v = val(c), n = Math.abs(v), to = apply(price, c), part = Math.abs(to - price);
    if (!isPct(c)) return `${money(price)} ${v < 0 ? '−' : '+'} $${n} = <b>${money(to)}</b>.`;
    return `${n}% of ${money(price)} is ${money(part)}${exact(price, c) ? '' : ' (to the nearest cent)'}. ${money(price)} ${v < 0 ? '−' : '+'} ${money(part)} = <b>${money(to)}</b>.`;
  };
  function slips(price, c, first, step = 1) {
    const v = val(c), n = Math.abs(v), s = Math.sign(v), to = apply(price, c, step), l = [];
    const add = (x, why) => { x = Math.round(x / step) * step; if (x > 0 && Math.abs(x - to) > 1 && !l.some(e => Math.abs(e.v - x) <= 1)) l.push({ v: x, why }); };
    if (isPct(c)) {
      if (first && first !== price) add(price + s * first * n / 100, `That uses ${n}% of the starting price, ${money(first)}. The card works on the price now, ${money(price)}.`);
      add(price + s * n * 100, `That changes the price by $${n}. The card says ${n}%, which means ${n} for every 100, so it depends on the price.`);
      add(price * n / 100, `That is ${n}% of the price, so it’s only the size of the change. Now ${v < 0 ? 'take it away from' : 'add it to'} ${money(price)}.`);
      add(apply(price, `p${-v}`), v < 0 ? 'That makes the price go up. “Off” means the price goes down.' : 'That makes the price go down. “More” means the price goes up.');
      add(price + s * price * n / 1000, 'That change is ten times too small. Find 10% by dividing by 10, then build up from there.');
      add(price + s * price * n / 200, 'That is only half of the change. Check your percentage again.');
    } else {
      add(apply(price, `p${v}`), `That changes the price by ${n}%. This card is in dollars, not per cent.`);
      add(price - v * 100, v < 0 ? 'That makes the price go up. “Off” means the price goes down.' : 'That makes the price go down. “More” means the price goes up.');
      add(price + v * 10, `That changes the price by $${n / 10}, not $${n}.`); add(price + v * 200, `That changes the price by $${n * 2}, not $${n}.`);
    }
    if (step > 1) for (const k of [1, -1, 2, 3, 4]) add(to + k * step * Math.max(1, Math.round(price / 2000)), 'Close, but check the last step.');
    return l;
  }
  const options = (to, wrong, r) => shuffle([{ v: to, ok: true }, ...wrong.slice(0, 3)], r);
  const priceQuestion = (price, c, first, r, step = 1) => { const to = apply(price, c, step), wrong = slips(price, c, first, step); return { to, raw: raw(price, c), options: options(to, wrong, r), slips: wrong, work: work(price, c, step) }; };
  const reply = (q, cents) => { if (Math.abs(cents - q.to) <= 1 || Math.abs(cents - q.raw) <= 1) return { ok: true }; const s = q.slips.find(x => Math.abs(x.v - cents) <= 1); return { ok: false, why: s ? s.why : `${money(cents)} isn’t it.` }; };

  // ---- Price War ----
  // Both shops sell the same item. The ten customers all go to the cheaper shop, if they can afford it.
  const ITEMS = [['headphones', 'Headphones'], ['skateboard', 'Skateboard'], ['backpack', 'Backpack'], ['sneakers', 'Sneakers'], ['football', 'Football'], ['guitar', 'Guitar'], ['lamp', 'Desk lamp'], ['scooter', 'Scooter']];
  const STARTS = { 1: [40, 60, 80, 100, 120, 200], 2: [40, 60, 80, 120, 160, 200], 3: [80, 100, 120, 140, 160, 200] };
  const BUYERS = 10, TURNS = 3, HAND = 5;
  const profit = (it, a, b) => { // [profit for shop 0, profit for shop 1]
    const lo = Math.min(a, b); if (lo > it.budget) return [0, 0];
    const n = [a < b ? BUYERS : a === b ? BUYERS / 2 : 0, b < a ? BUYERS : a === b ? BUYERS / 2 : 0];
    return [n[0] * (a - it.cost), n[1] * (b - it.cost)];
  };
  const stock = (level, rounds, seed) => { const r = random(`stock${level}-${seed}`), names = shuffle(ITEMS, r), s = [...shuffle(STARTS[level], r)]; return Array.from({ length: rounds }, (_, i) => { const start = s[i % s.length] * 100; return { id: names[i % names.length][0], name: names[i % names.length][1], start, cost: start * 0.6, budget: start * 1.25 }; }); };
  // Two suits, cheaper and dearer, so no hand is all one kind.
  const deal = (level, r, hand) => { const down = hand.filter(c => val(c) < 0).length, up = hand.length - down, side = down > up + 1 ? 1 : up > down + 1 ? -1 : r() < 0.5 ? -1 : 1, left = DECK[level].filter(c => Math.sign(val(c)) === side && !hand.includes(c)); return pick(left.length ? left : DECK[level], r); };
  const fill = (level, r, hand) => { const h = [...hand]; while (h.length < HAND) h.push(deal(level, r, h)); return h; };
  // A state: { it, price: [a, b], hand: [[...], [...]], left: [3, 3], who }
  const moves = st => { const l = [{ hold: true }]; for (const c of new Set(st.hand[st.who])) for (const on of [0, 1]) l.push({ card: c, on }); return l; };
  const play = (st, m) => {
    const w = st.who, left = [...st.left]; left[w]--;
    const price = [...st.price], hand = [...st.hand];
    if (!m.hold) { price[m.on] = apply(price[m.on], m.card, st.it.step); const h = [...hand[w]]; h.splice(h.indexOf(m.card), 1); hand[w] = h; }
    return { it: st.it, price, hand, left, who: 1 - w };
  };
  const lead = st => { const p = profit(st.it, st.price[0], st.price[1]); return p[0] - p[1]; };
  // Best result for shop 0 less shop 1, looking ahead "depth" turns.
  function search(st, depth, a = -Infinity, b = Infinity) {
    if (!depth || !st.left[st.who]) return lead(st);
    const max = st.who === 0; let best = max ? -Infinity : Infinity;
    const next = moves(st).map(m => { const s = play(st, m); return { s, k: lead(s) }; }).sort((x, y) => (max ? y.k - x.k : x.k - y.k));
    for (const { s } of next) { const v = search(s, depth - 1, a, b); if (max) { if (v > best) best = v; if (best > a) a = best; } else { if (v < best) best = v; if (best < b) b = best; } if (a >= b) break; }
    return best;
  }
  // Every move with its worth to the shop whose turn it is, best first.
  const rank = (st, depth = 9) => { const s = st.who === 0 ? 1 : -1; return moves(st).map(m => ({ ...m, v: s * search(play(st, m), depth - 1) })).sort((x, y) => y.v - x.v); };
  const LOOK = { easy: 1, medium: 2, hard: 9 };
  function choose(st, level, r) {
    const l = rank(st, LOOK[level]);
    if (level === 'easy' && r() < 0.5) return pick(l.slice(0, 6), r);
    return pick(l.filter(m => m.v === l[0].v), r);
  }

  // ---- Race to a target: one item all day, and small groups of shoppers who turn up without warning ----
  // The numbers come from simulated games between computer players. Without the new tag after a sale, or with a
  // higher cost, pushing the rival into a loss always won and nobody reached the target. With these numbers $300,
  // $500 and $800 usually take about 10, 13 and 20 rounds, and either shop can still go broke.
  const RACE = { gap: 6, group: 5, rush: [10, 15], rushRound: 10, rushAgain: 5, targets: [300, 500, 800], start: 10000, cost: 5000, budget: 12500 };
  const raceItem = seed => { const [id, name] = pick(ITEMS, random(`race${seed}`)); return { id, name, start: RACE.start, cost: RACE.cost, budget: RACE.budget, step: 100 }; };
  const raceOver = (bank, target) => bank.some(b => b >= target * 100 || b <= -target * 50);
  const rushDue = round => round >= RACE.rushRound && (round - RACE.rushRound) % RACE.rushAgain === 0;
  const between = (lo, hi, r) => lo + Math.floor(r() * (hi - lo + 1));
  // Profit from n shoppers. With equal prices they split, and an odd shopper goes to shop "odd".
  const serve = (it, a, b, n, odd) => { const lo = Math.min(a, b); if (lo > it.budget) return { sold: [0, 0], p: [0, 0] }; const h = Math.floor(n / 2), sold = a < b ? [n, 0] : b < a ? [0, n] : [h + (n % 2 && !odd ? 1 : 0), h + (n % 2 && odd ? 1 : 0)]; return { sold, p: [sold[0] * (a - it.cost), sold[1] * (b - it.cost)] }; };
  // Chance that shoppers turn up after each of the next turns, when "since" turns have gone by without any.
  function arrivals(since, depth) {
    const w = Array(depth).fill(0), left = RACE.gap - since;
    for (let k = 0; k < depth; k++) { if (k < left) w[k] += 1 / left; for (let j = Math.max(0, k - RACE.gap); j < k; j++) w[k] += w[j] / RACE.gap; }
    return w;
  }
  function raceRank(st, since, depth) { // a move is worth what it earns on each coming turn, times the chance of shoppers then
    const w = arrivals(since, depth); w[depth - 1] += 0.35; const sign = st.who ? -1 : 1;
    const go = (s, k, a, b) => {
      if (k === depth) return 0; const max = s.who === 0; let best = max ? -Infinity : Infinity;
      const next = moves(s).map(m => { const n = play(s, m); return { n, v: w[k] * lead(n) }; }).sort((x, y) => (max ? y.v - x.v : x.v - y.v));
      for (const { n, v } of next) { const t = v + go(n, k + 1, a - v, b - v); if (max) { if (t > best) best = t; if (best > a) a = best; } else { if (t < best) best = t; if (best < b) b = best; } if (a >= b) break; }
      return best;
    };
    return moves(st).map(m => { const n = play(st, m); return { ...m, v: sign * (w[0] * lead(n) + go(n, 1, -Infinity, Infinity)) }; }).sort((x, y) => y.v - x.v);
  }
  const RACELOOK = { easy: 1, medium: 2, hard: 4 };
  function raceChoose(st, since, level, r) { const l = raceRank(st, since, RACELOOK[level]); if (level === 'easy' && r() < 0.5) return pick(l.slice(0, 6), r); return pick(l.filter(m => m.v > l[0].v - 1e-6), r); }

  // ---- Hit the Price: play some of the cards to land exactly on the target ----
  const RUN = 6;
  const HIT = { 1: { deck: FRIENDLY, n: 4, k: 2, start: [40, 60, 80, 100, 120, 200] }, 2: { deck: DECK[2], n: 5, k: 2, start: [40, 60, 80, 120, 160, 200] }, 3: { deck: DECK[2], n: 6, k: 3, start: [80, 100, 120, 160, 200, 400] }, 4: { deck: DECK[3], n: 6, k: 3, start: [60, 80, 100, 120, 160, 200], usd: true } };
  function routes(start, target, cards) { // every order of cards that lands on the target
    const out = []; (function go(p, left, path) { if (path.length && p === target) out.push(path); left.forEach((c, i) => go(apply(p, c), left.filter((_, j) => j !== i), [...path, c])); })(start, cards, []); return out;
  }
  function hit(level, set) {
    const L = HIT[level], list = [];
    for (let q = 0; q < RUN; q++) {
      const r = random(`hit${level}-${set}-${q}`);
      for (;;) {
        const start = pick(L.start, r) * 100, pool = shuffle(L.deck, r), cards = pool.slice(0, L.n), way = cards.slice(0, L.k);
        if (!cards.some(c => val(c) < 0) || !cards.some(c => val(c) > 0)) continue;
        if (L.usd && (way.filter(c => !isPct(c)).length !== 1 || cards.filter(c => !isPct(c)).length > 2)) continue;
        let p = start, ok = true; for (const c of way) { ok = ok && exact(p, c); p = apply(p, c); }
        const step = level < 3 ? 50 : 10; // targets that aren't fiddly
        if (!ok || p % step || p === start || p < 500 || list.some(x => x.start === start && x.target === p)) continue;
        const all = routes(start, p, cards), best = Math.min(...all.map(x => x.length));
        if (best < L.k) continue;
        if (L.usd && all.filter(x => x.length === best).length > 2) continue; // the order has to matter
        list.push({ start, target: p, cards: shuffle(cards, r), best, way: all.find(x => x.length === best) }); break;
      }
    }
    return list;
  }

  // ---- Undo the Sale: work backwards ----
  const BACK = { 1: ['p-50', 'p-25', 'p-20', 'p-10'], 2: ['p-40', 'p-30', 'p-20', 'p-25', 'p10', 'p20', 'p25', 'p50'], 3: ['p-50', 'p-25', 'p-20', 'p-10', 'p25', 'p50', 'p20', 'p10'] };
  const UNDO = { 'p-50': 'p100', 'p-20': 'p25', 'p25': 'p-20', 'p100': 'p-50' }; // cards with an exact whole-number opposite
  function backWork(now, cards) {
    let p = now; const l = [];
    for (const c of [...cards].reverse()) { const pc = 100 + val(c), was = Math.round(p * 100 / pc); l.push(`${money(p)} is <b>${pc}%</b> of the price before “${label(c)}”. 1% is ${money(p)} ÷ ${pc}, so 100% is <b>${money(was)}</b>.`); p = was; }
    return l.join('<br>');
  }
  function undo(level, set) {
    const list = [], seen = new Set();
    for (let q = 0; q < RUN; q++) {
      const r = random(`undo${level}-${set}-${q}`);
      if (level === 3 && q % 3 === 2) { // which card puts it back?
        const c = Object.keys(UNDO)[(set + (q === 2 ? 0 : 1)) % 4], was = pick([40, 60, 80, 120, 160, 200], r) * 100, now = apply(was, c), right = UNDO[c], same = `p${-val(c)}`;
        const extra = { 'p-50': ['p150', 'p75'], 'p-20': ['p40', 'p30'], 'p25': ['p-15', 'p-30'], 'p100': ['p-75', 'p-25'] }[c];
        const why = x => `“${label(x)}” would take ${money(now)} to ${money(apply(now, x))}, not ${money(was)}.`;
        const opts = [{ v: right, ok: true }, { v: same, why: `${why(same)} It would be ${Math.abs(val(c))}% of the new price, not of the old one.` }, ...extra.map(x => ({ v: x, why: why(x) }))];
        list.push({ kind: 'card', cards: [c], was, now, to: right, options: shuffle(opts, r), work: `The price has to change by ${money(Math.abs(was - now))}. As a part of ${money(now)}, that is ${money(Math.abs(was - now))} ÷ ${money(now)} = <b>${Math.abs(val(right))}%</b>.` }); continue;
      }
      for (;;) {
        const n = level === 3 ? 2 : 1, cards = shuffle(BACK[level], r).slice(0, n), was = pick([20, 30, 40, 50, 60, 80, 90, 100, 120, 140, 150, 160, 180, 200, 240], r) * 100, steps = run(was, cards), now = last(steps);
        if (cards.some((c, i) => !exact(steps[i], c)) || now % 50 || now === was || seen.has(cards.join() + was)) continue;
        const c = cards[0], opts = [], add = (v, why) => { v = Math.round(v); if (v > 0 && Math.abs(v - was) > 1 && !opts.some(o => Math.abs(o.v - v) <= 1)) opts.push({ v, why }); };
        const net = cards.reduce((s, x) => s + val(x), 0), opp = [...cards].reverse().map(x => `p${-val(x)}`), wrong = end(now, opp), check = v => `Check it: start at ${money(Math.round(v))}, then ${cards.map(label).join(', then ')}. You get ${money(end(Math.round(v), cards))}, not ${money(now)}.`;
        add(wrong, `That works out the percentage of ${money(now)}. The card was used on the old price, not on this one. ${check(wrong)}`);
        if (n === 2 && net > -100) add(now * 100 / (100 + net), `You can’t add the two percentages together. ${check(now * 100 / (100 + net))}`);
        if (n === 2) add(now * 100 / (100 + val(cards[1])), `You’ve undone the last card only. There is still “${label(c)}” to undo.`);
        add(now - net * 100, `That changes the price by $${Math.abs(net)}, not ${Math.abs(net)}%. ${check(now - net * 100)}`);
        add(end(now, cards), 'That uses the cards a second time. You need the price before them.');
        for (const f of [1.5, 0.75, 2]) add(now * f, check(now * f));
        seen.add(cards.join() + was); list.push({ kind: 'price', cards, was, now, to: was, slips: opts, options: options(was, opts, r), work: backWork(now, cards) }); break;
      }
    }
    return list;
  }

  // ---- Best Deal: which shop is cheaper, or are they the same? ----
  function deals(level, set) {
    const want = shuffle([0, 0, 1, 1, 2, 2], random(`deal${level}-${set}`)), list = [];
    want.forEach((ans, q) => {
      const r = random(`deal${level}-${set}-${q}`), off = DECK[level === 1 ? 1 : 2].filter(c => val(c) < 0), all = DECK[level];
      for (;;) {
        const base = pick([40, 60, 80, 100, 120, 160, 200], r) * 100; let a, b, sa = base, sb = base;
        if (ans === 2) { // equal: swapped order, or equal by a different route
          const c = shuffle(level === 1 ? off : all.filter(isPct), r).slice(0, 2); a = c; b = [c[1], c[0]];
          if (r() < 0.5) { const one = `p${(100 + val(c[0])) * (100 + val(c[1])) / 100 - 100}`; if (!/\./.test(one) && val(one)) { b = [one]; if (r() < 0.5) [a, b] = [b, a]; } }
        } else if (level === 3 && r() < 0.5) { const d = pick(all.filter(c => !isPct(c)), r), p = pick(all.filter(isPct), r); a = [d, p]; b = [p, d]; } else {
          const pool = shuffle(level === 1 ? off : all.filter(isPct), r); a = pool.slice(0, 2); b = pool.slice(2, r() < 0.5 ? 3 : 4);
          const total = l => l.reduce((s, c) => s + val(c), 0); if (total(a) !== total(b) && r() < 0.75) continue; // most look equal if you just add
          if (level === 3 && r() < 0.5) { sb = apply(base, pick(['p10', 'p-10', 'p20'], r)); }
        }
        const x = end(sa, a), y = end(sb, b), res = Math.abs(x - y) <= 2 ? 2 : x < y ? 0 : 1;
        if (res !== ans || (res === 2 && x !== y) || (res < 2 && Math.abs(x - y) < 40) || Math.min(x, y) < 500 || Math.min(x, y) < base * 0.15) continue;
        const key = JSON.stringify([a, b]); if (list.some(l => l.key === key)) continue;
        list.push({ key, item: pick(ITEMS, r)[0], shops: [{ start: sa, cards: a }, { start: sb, cards: b }], answer: ans }); break;
      }
    });
    return list;
  }

  const api = { random, pick, shuffle, money, val, isPct, apply, exact, run, end, label, mult, DECK, work, slips, priceQuestion, reply, ITEMS, BUYERS, TURNS, HAND, profit, stock, fill, deal, moves, play, lead, search, rank, choose, RACE, raceItem, raceOver, rushDue, between, serve, arrivals, raceRank, raceChoose, raw, HIT, RUN, routes, hit, UNDO, undo, deals };
  if (typeof module !== 'undefined') module.exports = api; else root.PriceRules = api;
})(this);
