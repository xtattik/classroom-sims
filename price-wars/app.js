// Price Wars: the screen. Cards, prices, questions and the computer shopkeeper are in rules.js, pictures in art.js.
(function () {
  'use strict';
  const R = window.PriceRules, A = window.PriceArt, M = R.money, url = new URLSearchParams(location.search), $ = id => document.getElementById(id);
  const MODES = ['start', 'war', 'hit', 'deal', 'undo', 'odd'], VS = { easy: 'Easy rival', medium: 'Medium rival', hard: 'Hard rival', two: 'Two players' }, ASK = { choose: 'Choose from four', type: 'Type it in', till: 'Let the till do it' };
  const whole = (k, lo, hi, other) => { const v = Math.floor(+url.get(k)); return url.get(k) && v >= lo && v <= hi ? v : other; };
  const known = (o, v, other) => (Object.prototype.hasOwnProperty.call(o, v) ? v : other);
  let mode = MODES.includes(url.get('mode')) ? url.get('mode') : 'start', timer = 0;
  const lvl = whole('level', 1, 4, 1), opt = { game: url.get('game') === 'race' ? 'race' : 'items', target: R.RACE.targets.includes(+url.get('target')) ? +url.get('target') : 500, vs: known(VS, url.get('vs'), 'easy'), ask: known(ASK, url.get('ask'), 'choose'), rounds: 4, first: 0, level: { war: Math.min(lvl, 3), hit: lvl, deal: Math.min(lvl, 3), undo: Math.min(lvl, 3) }, set: whole('set', 1, 9999, 0) };
  const shown = (url.get('show') || '').split(','), show = { tenths: shown.includes('tenths') || shown.includes('all'), multipliers: shown.includes('multipliers') || shown.includes('all') };
  const LEVEL = { war: ['', 'Friendly numbers', 'Any percentage', 'Dollar cards too'], hit: ['', 'Two cards', 'Two cards, trickier numbers', 'Three cards', 'Dollar cards too'], deal: ['', 'Discounts', 'Up and down', 'Dollar cards too'], undo: ['', 'Discounts', 'Up or down', 'Two cards'] };
  const rnd = () => 1 + Math.floor(Math.random() * 999), any = Math.random;

  // ---- small builders ----
  const btn = (act, label, ghost, v = '') => `<button type="button" class="btn${ghost ? ' ghost' : ''}" data-act="${act}" data-v="${v}">${label}</button>`;
  const chips = (act, on, l) => `<div class="chips">${l.map(([v, t]) => `<button type="button" class="chip" data-act="${act}" data-v="${v}" aria-pressed="${v === on}">${t}</button>`).join('')}</div>`;
  const levels = m => chips('level', opt.level[m], LEVEL[m].slice(1).map((t, i) => [i + 1, t]));
  const card = (c, o = {}) => { const v = R.val(c), n = Math.abs(v), t = R.isPct(c) ? `${n}%` : `$${n}`, cl = `pc${v > 0 ? ' up' : ''}${R.isPct(c) ? '' : ' usd'}${o.mini ? ' mini' : ''}${o.used ? ' used' : ''}`, face = `<b>${t}</b><span>${v < 0 ? '▼ OFF' : '▲ MORE'}</span>`; return o.act ? `<button type="button" class="${cl}" data-act="${o.act}" data-v="${o.v}" aria-pressed="${!!o.on}" aria-label="${R.label(c)}" ${o.used ? 'disabled' : ''}>${face}</button>` : `<span class="${cl}">${face}</span>`; };
  const price = (c, note, goal) => `<div class="price${goal ? ' goal' : ''}">${c}<small>${note}</small></div>`;
  // A strip for each step, with the part taken off or added marked.
  function bars(start, cards, o = {}) {
    const l = R.run(start, cards, o.step), top = o.top || Math.max(...l), pc = v => v / top * 100;
    const ticks = v => (show.tenths ? Array.from({ length: 9 }, (_, i) => `<i class="tn" style="left:${pc(v * (i + 1) / 10)}%"></i>`).join('') : '');
    return `<div class="bars" style="--k:${o.k || '#2f8f7c'}">${o.title ? `<b style="grid-column:span 2">${o.title}</b>` : ''}<b>Start</b><div class="tr"><div class="now" style="width:${pc(start)}%">${M(start)}</div>${ticks(start)}</div>${cards.map((c, i) => {
      const a = l[i], b = l[i + 1], down = b < a;
      return `<b>${R.label(c)}</b><div class="tr"><div class="now" style="width:${pc(b)}%">${M(b)}</div><div class="ch ${down ? 'off' : 'more'}" style="left:${pc(Math.min(a, b))}%;width:${pc(Math.abs(a - b))}%">${Math.abs(pc(a - b)) > 16 && pc(b) > 24 ? `${down ? '−' : '+'}${M(Math.abs(a - b))}` : ''}</div>${ticks(b)}</div>${show.multipliers ? `<span class="mu">${M(a)} ${R.mult(c)} = ${M(b)}</span>` : ''}`;
    }).join('')}</div>`;
  }
  const tenths = p => `<div class="strip"><span class="w">${M(p)} cut into tenths. Each part is 10%, or ${M(Math.round(p / 10))}.</span>${'<span>10%</span>'.repeat(10)}</div>`;
  const helpers = () => `<h3>Show more</h3><div class="chips">${[['tenths', 'Tenths'], ['multipliers', 'Multipliers']].map(([k, t]) => `<button type="button" class="chip" data-act="show" data-v="${k}" aria-pressed="${show[k]}">${t}</button>`).join('')}</div><p class="small muted">Tenths cuts a price into ten parts of 10%. Multipliers shows each card as one multiplication, such as × 0.8 for 20% off.</p>`;

  // ---- Question runs: Start here, Best Deal, Undo the Sale, Surprises ----
  // q: { ask, pic, options: [{ t, ok, why }], once (one guess, then the reveal), after, side }
  let Q = {};
  const duel = d => `<div class="duel">${d.shops.map((s, i) => `<div class="stall b${i}"><h3 class="${i ? 'b' : 'a'}">${A.SHOP[i].name}</h3>${A.item(d.item)}<div>${price(M(s.start), 'starting price')}</div><div class="hand">${s.cards.map(c => card(c)).join('<b>then</b>')}</div></div>`).join('')}</div>`;
  const STEP = (t, side, ask, pic, options, after) => ({ t, side, ask, pic, options: options.map(([t, why], i) => ({ t, why, ok: !why })), after });
  const START = () => [
    STEP('Per cent means “out of 100”', '<p><b>25%</b> means 25 out of every 100. That is the same as 25/100, or one quarter.</p><p>To take 25% off a price:</p><ol><li>Find 25% of the price.</li><li>Take it away.</li></ol><p><b>Example:</b> 25% of $40 is $10, so 25% off $40 leaves $30.</p>', 'These sneakers cost $80. The shop takes <b>25% off</b>. What’s the new price?', () => A.street('sneakers', ['$80', '$80']),
      [['$55', 'That takes off $25. We need 25%, which is a quarter of the price. What is a quarter of $80?'], ['$60'], ['$20', 'That is 25% of $80, so it’s how much comes off. Now take it away from $80.']], () => `<p>25% of $80 is $20, and $80 − $20 = <b>$60</b>.</p>${bars(8000, ['p-25'])}`),
    STEP('The shortcut: what’s left?', '<p>If 30% comes off, <b>70% is left</b>, because 100% − 30% = 70%.</p><p>So you can do it in one step: multiply by 0.7.</p><p><b>Example:</b> 30% off $20 is $20 × 0.7 = $14.</p><p>To find 10% of a price, divide by 10. Then build up: 70% is seven lots of 10%.</p>', 'A backpack costs $50. The shop takes <b>30% off</b>. What’s the new price?', () => `<div class="slots">${price('$50', 'price now')}${card('p-30')}</div>`,
      [['$35'], ['$15', 'That is 30% of $50, the part that comes off. The customer pays the other 70%.'], ['$20', 'That takes off $30. We need 30% of $50. What is 10% of $50? You need three of those.']], () => `<p>70% is left, and 0.7 × $50 = <b>$35</b>.</p>${bars(5000, ['p-30'])}`),
    STEP('Prices can go up too', '<p>Adding 20% means you finish with <b>120%</b> of the price, because 100% + 20% = 120%.</p><p>In one step: multiply by 1.2.</p><p><b>Example:</b> 20% more than $30 is $30 × 1.2 = $36.</p>', 'A lamp costs $50. The shop puts the price up by <b>20%</b>. What’s the new price?', () => `<div class="slots">${price('$50', 'price now')}${card('p20')}</div>`,
      [['$70', 'That adds $20. What is 20% of $50?'], ['$40', 'That is 20% off. This card says 20% more.'], ['$60']], () => `<p>20% of $50 is $10, and $50 + $10 = <b>$60</b>.</p>${bars(5000, ['p20'])}`),
    STEP('Every card works on the price now', '<p>This is the big idea in the game.</p><p>A second card doesn’t look back at the starting price. It works on <b>the price that’s on the tag now</b>.</p><p>Think of a pizza. If you eat half, then eat half of what’s left, there is still a quarter in the box.</p>', 'The lamp went from $50 to $60. Now the shop takes <b>20% off</b>. What’s the price?', () => `<div class="slots">${price('$50', 'at first')}${card('p20')}${price('$60', 'price now')}${card('p-20')}</div>`,
      [['$50', 'It’s tempting to say they cancel out. But this 20% is 20% of $60, not of $50. What is 20% of $60?'], ['$48'], ['$40', 'That takes off $20. What is 20% of $60?']], () => `<p>20% of $60 is $12, and $60 − $12 = <b>$48</b>. The price went up by $10 but down by $12, so it ends below where it started.</p>${bars(5000, ['p20', 'p-20'])}`),
    STEP('How a shop makes money', '<p>A shop buys each item first. That is the <b>cost</b>.</p><p><b>Profit = price − cost</b></p><p>In a Price War, ten customers all go to the <b>cheaper shop</b>. They never pay more than their <b>budget</b>.</p><p>So the best price is just below your rival’s, and well above the cost.</p>', 'Each guitar costs the shops $48. All ten customers go to the cheaper shop. What happens?', () => A.street('guitar', ['$72', '$64']),
      [['Mango Mart makes $240', 'Mango Mart would make $24 on each guitar, but its price is higher, so nobody buys there.'], ['Blue Gum Goods makes $160'], ['Blue Gum Goods makes $640', 'It takes $640 from customers, but it paid $48 for each guitar. Take the cost away first.']], () => '<p>Blue Gum Goods is cheaper. It makes $64 − $48 = $16 on each guitar. For ten customers, that’s <b>$160</b>.</p>'),
    STEP('The sneaky part', '<p>You can play a card on <b>your own tag or your rival’s</b>.</p><ul><li>“More” on your rival’s tag sends the customers to you.</li><li>A big “off” on your rival’s tag can push their price below the cost. The customers still go there, and your rival <b>loses money on every sale</b>.</li></ul>', 'Each football costs the shops $24. Blue Gum Goods plays <b>50% off</b> on Mango Mart’s tag, so its price drops from $40 to $20. Who does that help?', () => A.street('football', ['$20', '$38'], { hot: 0 }),
      [['Mango Mart, because it’s cheaper now', 'Mango Mart gets all ten customers, but look at the cost. What does it make on each football?'], ['Blue Gum Goods, because Mango Mart loses money'], ['Nobody, because the prices are different', 'The customers will all go to the cheaper shop. What does that shop make on each football?']], () => '<p>Mango Mart sells ten footballs at $20, but each one cost $24. It loses $4 every time, so it <b>loses $40</b>.</p>')
  ];
  const two = (a, b, ta, tb) => { const top = Math.max(...R.run(...a), ...R.run(...b)); return bars(a[0], a[1], { top, title: ta, k: '#b06416' }) + bars(b[0], b[1], { top, title: tb, k: '#256fa8' }); };
  const ODD = () => [
    ['Up then down', 'A $100 jacket goes up by 20%. Then it goes down by 20%. What does it cost?', ['$100', 'More than $100', 'Less than $100'], 2, () => bars(10000, ['p20', 'p-20']), 'It costs <b>$96</b>. The price goes up by 20% of $100, which is $20. It comes down by 20% of <b>$120</b>, which is $24.'],
    ['Down then up', 'This time the $100 jacket goes down by 20% first, then up by 20%. What does it cost?', ['$96 again', '$100', '$104'], 0, () => two([10000, ['p20', 'p-20']], [10000, ['p-20', 'p20']], 'Up, then down', 'Down, then up'), 'It’s <b>$96</b> again. 100 × 1.2 × 0.8 and 100 × 0.8 × 1.2 are the same sum. You can multiply in any order.'],
    ['Half price, twice', 'A $100 game is half price. Then the shop takes another 50% off. What does it cost?', ['It’s free', '$25', '$50'], 1, () => bars(10000, ['p-50', 'p-50']), 'It costs <b>$25</b>. The second 50% off is half of $50, not half of $100. However many times you halve a price, it never gets to zero.'],
    ['Two signs or one?', 'Mango Mart has 30% off, then another 20% off. Blue Gum Goods has 50% off. Both start at $100. Which is cheaper?', ['Mango Mart', 'Blue Gum Goods', 'They’re the same'], 1, () => two([10000, ['p-30', 'p-20']], [10000, ['p-50']], 'Mango Mart', 'Blue Gum Goods'), 'Blue Gum Goods is cheaper, at <b>$50</b>. Mango Mart is $56, because its second sign is only 20% of $70. Two discounts always take off less than their total.'],
    ['Dollars and per cent', 'A $100 lamp has two vouchers: $10 off and 10% off. You can use both. Which should you use first?', ['$10 off first', '10% off first', 'It makes no difference'], 1, () => two([10000, ['d-10', 'p-10']], [10000, ['p-10', 'd-10']], '$10 off first', '10% off first'), 'Use the <b>10% off first</b>, for a price of $80. You want 10% of the bigger number. Order doesn’t matter for two percentage cards, but it does when one card is in dollars.'],
    ['GST and a sale', 'A shop has to add 10% GST to a $200 price. It also gives you 20% off. Which order is better for you, the customer?', ['Discount first', 'GST first', 'It makes no difference'], 2, () => two([20000, ['p-20', 'p10']], [20000, ['p10', 'p-20']], 'Discount first', 'GST first'), 'You pay <b>$176</b> either way. Both changes are percentages, so you can multiply in any order.'],
    ['Take the GST back off', 'A price of $110 already includes 10% GST. How much of it is GST?', ['$11', '$10', '$9'], 1, () => bars(10000, ['p10']), 'The GST is <b>$10</b>. The 10% was added to the price before GST, which was $100. So $110 is 110% of it. For a quick check, divide the full price by 11.'],
    ['Getting back', 'A price is cut by 20%. What rise puts it back exactly where it was?', ['20%', '25%', '40%'], 1, () => bars(10000, ['p-20', 'p25']), 'It takes a <b>25%</b> rise. If the price was $100, it’s $80 after the cut. You need to add $20, and $20 is a quarter of $80.'],
    ['Double trouble', 'A concert ticket goes up by 100%. Then it goes down by 50%. Where does it end up?', ['Cheaper than at the start', 'Dearer than at the start', 'Back where it started'], 2, () => bars(5000, ['p100', 'p-50']), 'It’s <b>back where it started</b>. A 100% rise doubles the price, and 50% off halves it.'],
    ['Ten sales in a row', 'A $100 toy gets 10% off every day for ten days. What does it cost after the tenth day?', ['Nothing, it’s free', 'About $10', 'About $35'], 2, () => bars(10000, Array(10).fill('p-10')), 'It costs about <b>$35</b>. Each day takes 10% of a smaller price, so each cut is smaller than the one before.']
  ].map(([t, ask, o, ok, pic, why]) => ({ t, ask, options: o.map((x, i) => ({ t: x, ok: i === ok })), once: true, after: () => `<p>${why}</p>${pic()}` }));
  const dealQ = d => { const e = d.shops.map(s => R.end(s.start, s.cards)), n = A.SHOP.map(s => s.name), w = d.answer; return { ask: `Which shop is cheaper in the end?${d.shops[0].start !== d.shops[1].start ? ' Look at the starting prices too.' : ''}`, pic: () => duel(d), once: true, options: [n[0], n[1], 'They’re the same'].map((t, i) => ({ t, ok: i === w })), after: () => `<p>${w === 2 ? `Both end at <b>${M(e[0])}</b>.` : `${n[w]} is cheaper, at <b>${M(e[w])}</b>. ${n[1 - w]} ends at ${M(e[1 - w])}.`}</p>${two([d.shops[0].start, d.shops[0].cards], [d.shops[1].start, d.shops[1].cards], n[0], n[1])}` }; };
  const undoQ = u => ({ ask: u.kind === 'card' ? `The price went from ${M(u.was)} to ${M(u.now)}. Which card puts it back to ${M(u.was)}?` : `The tag now says ${M(u.now)}. What was the price <b>before</b> ${u.cards.length > 1 ? 'the two cards were' : 'the card was'} played?`,
    pic: () => `<div class="slots">${price(u.kind === 'card' ? M(u.was) : '?', 'before')}${u.cards.map(c => card(c)).join('')}${price(M(u.now), 'now')}${u.kind === 'card' ? price('?', 'which card?') + price(M(u.was), 'back again', true) : ''}</div>`,
    options: u.options.map(o => ({ t: u.kind === 'card' ? R.label(o.v) : M(o.v), ok: o.ok, why: o.why })), after: () => `<p>${u.work}</p>${bars(u.was, u.kind === 'card' ? [u.cards[0], u.to] : u.cards)}` });
  const fresh = m => { const set = opt.set || rnd(); return { list: m === 'start' ? START() : m === 'odd' ? ODD() : m === 'deal' ? R.deals(opt.level.deal, set).map(dealQ) : R.undo(opt.level.undo, set).map(undoQ), i: m === 'odd' ? whole('q', 1, 10, 1) - 1 : 0, set, tried: {}, done: {}, end: false }; };
  const NOTE = {
    deal: '<h2>Best Deal</h2><p>Both shops play their cards from left to right. Work out where each price ends, then choose the cheaper shop.</p><p>Be careful. Adding the percentages together often gives the wrong shop.</p><details><summary>Stuck? One idea at a time</summary><ol><li>You don’t always need exact prices. Can you tell which is bigger without finishing the sum?</li><li>Is it the same set of percentages in a different order?</li><li>If the starting prices are equal, pretend they are both $100.</li></ol></details>',
    undo: '<h2>Undo the Sale</h2><p>The price has already changed. Work backwards to find what it was.</p><p><b>Example:</b> after 20% off, a hat costs $40.</p><ol><li>20% came off, so $40 is <b>80%</b> of the old price.</li><li>$40 ÷ 80 = $0.50, so that is 1%.</li><li>100% is $0.50 × 100 = <b>$50</b>.</li></ol><p>Check it: 20% of $50 is $10, and $50 − $10 = $40.</p><details><summary>Stuck? One idea at a time</summary><ol><li>What percentage of the old price is left on the tag?</li><li>Can you find 10% or 1% of the old price first?</li><li>Test your answer. Play the card on it and see if you get the price now.</li></ol></details>',
    odd: '<h2>Surprises</h2><p>Ten questions where the first idea that pops into your head is often wrong.</p><p>Lock in what you think first, then see what happens. It’s fine to be surprised. That is the point.</p>'
  };
  function drawQuiz() {
    const S = Q[mode] || (Q[mode] = fresh(mode)), n = S.list.length;
    const more = S.list.every((_, i) => S.done[i] !== undefined), top = mode === 'deal' || mode === 'undo' ? levels(mode) : '';
    if (S.end) {
      const first = Object.values(S.done).filter(Boolean).length;
      $('street').innerHTML = `${top}<h2>${mode === 'start' ? 'You’re ready to open your shop' : 'All done'}</h2><div class="say good" role="status">${mode === 'start' ? 'You can work out a new price, and you know how a shop wins a sale. Now try it against a rival.' : mode === 'odd' ? 'You’ve seen all ten. Which one surprised you most? Try it on someone at home.' : `You worked out ${first} of ${n} on your first go. ${first === n ? 'Try the next level, or a new set.' : 'Look back at any you missed (their numbers aren’t green), then try a new set.'}`}</div>${dots(S)}<div class="acts">${mode === 'start' ? btn('go', 'Play a Price War', false, 'war') + btn('go', 'Practise with Hit the Price', true, 'hit') : (mode === 'odd' ? '' : btn('again', 'New set')) + btn('go', 'Play a Price War', true, 'war')}</div>`;
    } else {
      const q = S.list[S.i], tried = S.tried[S.i] || [], done = S.done[S.i] !== undefined, lastTry = tried[tried.length - 1], o = q.options[lastTry];
      const [words, strips] = done ? q.after().split(/(?=<div class="bars)([^]*)/) : [];
      const verdict = done ? `<div class="say ${o.ok ? 'good' : 'bad'}" role="status"><b>${o.ok ? 'Yes.' : mode === 'odd' ? 'Lots of people think that.' : 'Not this time.'}</b>${words}</div>${strips || ''}` : tried.length ? `<div class="say bad" role="status">${o.why} Try again.</div>` : '';
      $('street').innerHTML = `${top}${dots(S)}<h2>${q.t || `Question ${S.i + 1} of ${n}`}</h2>${q.pic ? q.pic() : ''}<div class="say">${q.ask}</div><div class="opts">${q.options.map((x, i) => `<button type="button" class="opt${x.t.length > 9 ? ' long' : ''}${done && x.ok ? ' right' : tried.includes(i) ? ' wrong' : ''}" data-act="answer" data-v="${i}" ${done || tried.includes(i) ? 'disabled' : ''}>${x.t}</button>`).join('')}</div>${verdict}<div class="acts">${S.i ? btn('step', 'Back', true, S.i - 1) : ''}${done ? (S.i < n - 1 ? btn('step', 'Next', false, S.i + 1) : more ? btn('end', 'Finish') : btn('step', 'Go to one you skipped', false, S.list.findIndex((_, i) => S.done[i] === undefined))) : S.i < n - 1 ? btn('step', 'Skip', true, S.i + 1) : ''}</div>`;
    }
    $('side').innerHTML = (mode === 'start' ? `<p class="small muted">Walkthrough: step ${S.i + 1} of ${n}</p><h2>${S.list[S.i].t}</h2>${S.list[S.i].side}` : NOTE[mode]) + helpers() + (mode === 'deal' || mode === 'undo' ? `<p class="small muted">Set ${S.set}. Add <code>&amp;set=${S.set}</code> to the address for the same questions.</p>` : '');
  }
  const dots = S => `<div class="dots">${S.list.map((_, i) => `<button type="button" class="${S.done[i] ? 'y' : ''}" data-act="step" data-v="${i}" aria-current="${!S.end && i === S.i}" aria-label="Question ${i + 1}${S.done[i] ? ', done' : ''}">${i + 1}</button>`).join('')}</div>`;
  function answer(i) {
    const S = Q[mode], q = S.list[S.i], l = S.tried[S.i] || (S.tried[S.i] = []); if (S.done[S.i] !== undefined || l.includes(i)) return; l.push(i);
    if (q.options[i].ok) S.done[S.i] = l.length === 1; else if (q.once) S.done[S.i] = false;
  }

  // ---- Hit the Price ----
  let H = null;
  const newHit = () => { const set = opt.set || rnd(); H = { set, list: R.hit(opt.level.hit, set), i: 0, end: false, done: {}, st: {} }; };
  const at = () => H.st[H.i] || (H.st[H.i] = { path: [], tries: 0, out: null, told: false });
  function drawHit() {
    if (!H) newHit();
    const n = H.list.length; let v = levels('hit') + dots(H);
    if (H.end) { const f = Object.values(H.done).filter(Boolean).length; v += `<h2>All ${n} prices hit</h2><div class="say good" role="status">You landed ${f} of ${n} on your first check. ${f === n ? 'That takes careful working. Try the next level.' : 'Working out the price after each card, before you check, is the way to land more of them.'}</div><div class="acts">${btn('again', 'New set')}${btn('go', 'Play a Price War', true, 'war')}</div>`; } else {
      const p = H.list[H.i], s = at(), out = s.out, won = H.done[H.i] !== undefined;
      const miss = out && !won ? `<div class="say bad" role="status">That ends at <b>${M(out.end)}</b>, which is ${M(Math.abs(out.end - p.target))} too ${out.end > p.target ? 'high' : 'low'}. The strips show the price after each card. Change something and check again.</div>${bars(p.start, out.path)}` : '';
      v += `<h2>Price ${H.i + 1} of ${n}</h2><div class="slots">${price(M(p.start), 'start')}${s.path.length ? s.path.map((k, i) => card(p.cards[k], { act: won ? '' : 'pull', v: i })).join('') : '<span>Tap cards to put them here, in order.</span>'}${price(M(p.target), 'target', true)}</div>`
        + `<div class="hand"><span class="lab">Your cards. It can be done with ${p.best}.</span>${p.cards.map((c, k) => card(c, { act: 'put', v: k, used: won || s.path.includes(k) })).join('')}</div>`
        + (won ? `<div class="say good" role="status"><b>${s.told ? 'Here’s one way.' : 'Exactly right.'}</b> ${R.run(p.start, out.path).map(M).join(' → ')}.${!s.told && out.path.length > p.best ? ` It can be done with ${p.best} cards. Can you see how?` : ''}</div>${bars(p.start, out.path)}` : miss)
        + `<div class="acts">${won ? (H.i < n - 1 ? btn('step', 'Next price', false, H.i + 1) : btn('end', 'Finish')) : `${s.path.length ? btn('check', 'Check with the till') + btn('clear', 'Clear', true) : ''}${s.tries > 1 ? btn('tell', 'Show me one way', true) : ''}`}</div>`;
    }
    $('street').innerHTML = v;
    $('side').innerHTML = `<h2>Hit the Price</h2><p>Play some of your cards to turn the starting price into the target price <b>exactly</b>. Use each card once.</p><p>Work it out on paper before you check. The till shows you every step.</p>${opt.level.hit === 4 ? '<p>With a dollar card in the mix, <b>the order matters</b>.</p>' : '<p>When every card is a percentage, does the order matter? Try it and see.</p>'}<details><summary>Stuck? One idea at a time</summary><ol><li>Is the target higher or lower than the start? By about how much?</li><li>Divide the target by the start. That is the one number your cards have to multiply to.</li><li>Turn each card into a multiplier. 20% off is × 0.8. Which ones multiply to the number you need?</li></ol></details>${helpers()}<p class="small muted">Set ${H.set}. Add <code>&amp;set=${H.set}</code> to the address for the same prices.</p>`;
  }
  function checkHit() { const p = H.list[H.i], s = at(), path = s.path.map(k => p.cards[k]); if (!path.length) return; s.tries++; s.out = { path, end: R.end(p.start, path) }; if (s.out.end === p.target) H.done[H.i] = s.tries === 1; }

  // ---- Price War ----
  let G = null;
  const bot = w => opt.vs !== 'two' && w === 1, shopName = w => A.SHOP[w].name, of = w => (w ? 'Blue Gum Goods’' : 'Mango Mart’s'), tint = w => `<b class="${w ? 'b' : 'a'}">${shopName(w)}</b>`;
  const whose = (w, on) => (w === on ? 'its own price' : `${of(on)} price`);
  function begin() {
    clearTimeout(timer); const seed = opt.set || rnd(), lv = opt.level.war;
    G = { vs: opt.vs, lv, seed, r: R.random(`war${lv}-${seed}`), items: R.stock(lv, opt.rounds, seed), i: -1, hands: [[], []], bank: [0, 0], books: [], turns: [], right: 0, asked: 0 }; nextItem();
  }
  // ---- Race to a target: one item, tags that stay up, and shoppers who come when they like ----
  function beginRace() {
    clearTimeout(timer); const seed = opt.set || rnd(), lv = opt.level.war, r = R.random(`race${lv}-${seed}`), it = R.raceItem(seed);
    G = { vs: opt.vs, lv, seed, r, target: opt.target, race: { since: 0, next: R.between(1, R.RACE.gap, r), count: 0, rush: false, serving: false, n: 0 }, items: [it], i: 0, hands: [[], []], bank: [0, 0], books: [], turns: [], right: 0, asked: 0, log: [], sel: null };
    G.hands = G.hands.map(h => R.fill(lv, r, h)); G.st = { it, price: [it.start, it.start], hand: G.hands, left: [1e6, 1e6], who: opt.first };
    G.msg = ['', `Today’s item: <b>${it.name}</b>. Both shops start at ${M(it.start)}. The first shoppers could turn up after any turn.`]; turn();
  }
  const round = () => Math.floor(G.race.count / 2) + 1;
  function passed() { // one more turn has gone by: is the rush on, and has anyone turned up?
    const c = G.race; c.count++; c.since++;
    if (c.count % 2 === 0 && R.rushDue(c.count / 2)) { c.rush = true; G.log.push('<b>Holiday Rush</b> is on its way.'); }
    if (c.since >= c.next) { c.n = c.rush ? R.between(...R.RACE.rush, G.r) : R.between(1, R.RACE.group, G.r); c.serving = true; }
  }
  function raceSale() {
    const c = G.race, st = G.st, s = R.serve(st.it, ...st.price, c.n, G.r() < 0.5 ? 1 : 0); G.sale = s.p; G.sold = s.sold; G.bank = G.bank.map((b, k) => b + s.p[k]); G.hot = null; G.phase = 'sale';
    G.books.push({ name: `Round ${Math.ceil(c.count / 2)}: ${people(c.n)}`, p: s.p }); G.log.push(s.sold[0] + s.sold[1] ? s.sold.map((n, k) => (n ? `${tint(k)} sold ${n}: ${M(s.p[k])}` : '')).filter(Boolean).join('<br>') : `${people(c.n)} came, but nobody bought.`);
  }
  function raceOn() {
    if (R.raceOver(G.bank, G.target)) { G.phase = 'over'; G.review = raceReview(); return; }
    const c = G.race, st = G.st, back = G.sold.map((n, k) => (n ? k : -1)).filter(k => k >= 0); if (c.n >= R.RACE.rush[0]) c.rush = false;
    c.since = 0; c.serving = false; c.next = R.between(1, R.RACE.gap, G.r); G.hands = st.hand.map(h => R.fill(G.lv, G.r, h));
    G.st = { ...st, price: st.price.map((p, k) => (G.sold[k] ? st.it.start : p)), hand: G.hands };
    G.msg = ['', `${back.length ? `${back.map(tint).join(' and ')} restocked, so ${back.length > 1 ? 'both tags are' : 'its tag is'} back to ${M(st.it.start)}. ` : 'Nobody sold anything, so both tags stay as they are. '}Both hands are back up to ${R.HAND} cards.`]; turn();
  }
  function raceReview() {
    let worst = null; for (const t of G.turns) { const l = R.raceRank(t.st, t.since, 4), key = m => (m.hold ? 'hold' : m.card + m.on), d = l[0].v - l.find(m => key(m) === key(t.m)).v; if (d > 1 && (!worst || d > worst.d)) worst = { d, t, best: l[0] }; }
    if (!worst) return 'With the cards on the table, every card you played was the strongest one. That takes real planning.';
    const duo = G.vs === 'two', t = worst.t, b = worst.best, tag = m => (m.on === t.w ? (duo ? 'its own price' : 'your own price') : duo ? 'the rival’s price' : 'your rival’s price');
    return `<b>The turn that mattered most:</b> round ${t.round}, with prices of ${M(t.st.price[0])} and ${M(t.st.price[1])}. ${duo ? shopName(t.w) : 'You'} ${t.m.hold ? 'held' : `played ${R.label(t.m.card)} on ${tag(t.m)}`}. ${b.hold ? 'Holding' : `<b>${R.label(b.card)}</b> on ${tag(b)}`} looked stronger, in case shoppers came. Can you see why?`;
  }
  const people = n => `${n} shopper${n > 1 ? 's' : ''}`;
  function nextItem() {
    if (G.race) { raceOn(); return; }
    G.i++; if (G.i >= G.items.length) { G.phase = 'over'; G.review = review(); return; }
    G.hands = G.hands.map(h => R.fill(G.lv, G.r, h)); const it = G.items[G.i];
    G.st = { it, price: [it.start, it.start], hand: G.hands, left: [R.TURNS, R.TURNS], who: (opt.first + G.i) % 2 }; G.log = []; G.sel = null; G.msg = ['', `New item: <b>${it.name}</b>. Both shops start at ${M(it.start)}.`]; turn();
  }
  function turn() { G.sel = null; G.q = null; if (G.race && G.race.serving) { G.phase = 'ready'; return; } if (!G.st.left[G.st.who]) { G.phase = 'ready'; return; } if (bot(G.st.who)) { G.phase = 'think'; clearTimeout(timer); timer = setTimeout(botMove, 1300); } else G.phase = 'pick'; }
  function commit(m, draw) {
    const w = G.st.who, was = m.hold ? 0 : G.st.price[m.on]; if (!bot(w)) G.turns.push({ st: G.st, m, w, i: G.i, since: G.race && G.race.since, round: G.race && round() });
    G.st = R.play(G.st, m); if (m.hold ? G.race && G.st.hand[w].length < R.HAND : draw) G.st.hand[w] = [...G.st.hand[w], R.deal(G.lv, G.r, G.st.hand[w])]; G.hands = G.st.hand;
    G.hot = m.hold ? null : m.on; G.log.push(m.hold ? `${tint(w)} held.` : `${tint(w)} played <b>${R.label(m.card)}</b> on ${whose(w, m.on)}: ${M(was)} → ${M(G.st.price[m.on])}`); if (G.race) passed(); return was;
  }
  function botMove() {
    if (mode !== 'war' || !G || G.phase !== 'think') return;
    const m = R.choose(G.st, opt.vs, any), was = commit(m, true); G.msg = m.hold ? ['', `${tint(1)} holds. It doesn’t play a card.`] : ['', `${tint(1)} plays <b>${R.label(m.card)}</b> on ${whose(1, m.on)}. ${R.work(was, m.card, G.st.it.step)}`]; turn(); render();
  }
  function lay(on) {
    const c = G.st.hand[G.st.who][G.sel]; G.on = on; G.card = c; G.was = G.st.price[on];
    if (opt.ask === 'till') { commit({ card: c, on }, true); G.msg = ['good', R.work(G.was, c, G.st.it.step)]; G.phase = 'told'; return; }
    G.q = { ...R.priceQuestion(G.was, c, G.st.it.start, any, G.st.it.step), tried: [], fb: null }; G.phase = 'price';
  }
  function settle(cents) { // the player's answer for the new price
    const q = G.q, a = R.reply(q, cents), first = !q.tried.length; q.tried.push(cents);
    if (!a.ok && !(opt.ask === 'type' && q.tried.length > 2)) { q.fb = a.why; return; }
    G.asked++; if (a.ok && first) G.right++;
    commit({ card: G.card, on: G.on }, a.ok && first); G.msg = [a.ok ? 'good' : 'bad', `${a.ok ? (first ? '<b>Yes.</b> You draw a new card. ' : '<b>Yes.</b> ') : 'Here’s how it works. '}${q.work}`]; G.phase = 'told';
  }
  function sale() { if (G.race) { raceSale(); return; } const p = R.profit(G.st.it, ...G.st.price); G.sale = p; { const [a, b] = G.st.price, n = R.BUYERS; G.sold = Math.min(a, b) > G.st.it.budget ? [0, 0] : a === b ? [n / 2, n / 2] : a < b ? [n, 0] : [0, n]; } G.bank = G.bank.map((b, k) => b + p[k]); G.books.push({ it: G.st.it, price: G.st.price, p }); G.hot = null; G.phase = 'sale'; }
  function review() { // the turn where another card would have helped most
    let worst = null; for (const t of G.turns) { const l = R.rank(t.st), key = m => (m.hold ? 'hold' : m.card + m.on), v = l.find(m => key(m) === key(t.m)).v, d = l[0].v - v; if (d > 0 && (!worst || d > worst.d)) worst = { d, t, best: l[0], n: R.TURNS - t.st.left[t.w] + 1 }; }
    if (!worst) return 'With the cards on the table, every card you played was the strongest one. That takes real planning.';
    const my = G.vs === 'two' ? 'its own price' : 'your own price', their = G.vs === 'two' ? 'the rival’s price' : 'your rival’s price', say = (m, w) => (m.hold ? 'held' : `played ${R.label(m.card)} on ${m.on === w ? my : their}`), t = worst.t, b = worst.best;
    return `<b>The turn that mattered most:</b> ${t.st.it.name.toLowerCase()}, turn ${worst.n}. ${G.vs === 'two' ? shopName(t.w) : 'You'} ${say(t.m, t.w)}. ${b.hold ? 'Holding' : `Playing <b>${R.label(b.card)}</b> on ${b.on === t.w ? my : their}`} could have left ${G.vs === 'two' ? 'it' : 'you'} ${M(worst.d)} better off against ${G.vs === 'two' ? 'the' : 'your'} rival. Can you see why?`;
  }
  const RULES = '<ol><li>Both shops start with the same item at the same price.</li><li>Take turns. Play one card on <b>your price tag or your rival’s</b>, or hold.</li><li>Work out the new price. Get it on your first go and you draw a new card.</li><li>After three turns each, the doors open. All ten customers go to the <b>cheaper shop</b>. If the prices are equal, they split five and five.</li><li>Profit = price − cost, for every customer. Below the cost, you <b>lose</b> money.</li><li>Above their budget, customers buy nothing.</li></ol>';
  const RACERULES = () => `<ol><li>Both shops sell the same item all day. Take turns to play one card on <b>your price tag or your rival’s</b>, or hold. If you’re short of cards, holding draws one.</li><li>Work out the new price, to the nearest dollar. Get it on your first go and you draw a new card.</li><li>A group of <b>1 to 5 shoppers</b> turns up after 1 to 6 turns. Nobody knows when, or how many. They all go to the <b>cheaper shop</b>, if they can afford it.</li><li>A shop that sells has to restock, so its tag goes back to ${M(R.RACE.start)}. Both hands fill up again.</li><li>After round 10 comes the <b>Holiday Rush</b>. The next group is 10 to 15 shoppers. There’s another every five rounds after that.</li><li>First to the target wins. A shop that loses half the target goes broke.</li></ol>`;
  const RACEPLAN = '<details><summary>Stuck for a plan? One idea at a time</summary><ol><li>Shoppers could come after any turn. If they came right now, who would sell, and for how much?</li><li>Count the turns since the last group. After five turns with nobody, they must come on the next one.</li><li>Is it better to be a little cheaper than your rival, or to push their price below the cost?</li><li>Is the Holiday Rush close? Which cards are worth saving for it?</li></ol></details>';
  const PLAN = '<details><summary>Stuck for a plan? One idea at a time</summary><ol><li>Who has the last turn on this item? How much can they change?</li><li>You don’t need to be much cheaper than your rival. What does each extra dollar off cost you?</li><li>How far is your rival’s price above the cost? Could one card push it below?</li><li>All the cards are on show. Before you play, look for your rival’s best reply.</li></ol></details>';
  function line() {
    const { it, price: p } = G.st, top = Math.max(it.budget * 1.3, p[0] * 1.08, p[1] * 1.08), x = v => Math.min(97, Math.max(3, v / top * 100)), close = Math.abs(x(p[0]) - x(p[1])) < 13;
    return `<div class="line${close ? ' two' : ''}" role="img" aria-label="Price line. Cost ${M(it.cost)}, customers’ budget ${M(it.budget)}, Mango Mart ${M(p[0])}, Blue Gum Goods ${M(p[1])}."><div class="bar"><i class="loss" style="left:0;width:${it.cost / top * 100}%"></i><i class="gain" style="left:${it.cost / top * 100}%;width:${(it.budget - it.cost) / top * 100}%"></i></div><span class="m" style="left:${it.cost / top * 100}%">Cost ${M(it.cost)}</span><span class="m" style="left:${it.budget / top * 100}%">Budget ${M(it.budget)}</span><span class="tag t0" style="left:${x(p[0])}%">${M(p[0])}</span><span class="tag t1${close ? ' low' : ''}" style="left:${x(p[1])}%">${M(p[1])}</span></div>`;
  }
  const till = w => `<div class="till ${w ? 'b' : 'a'}${G.phase !== 'over' && G.phase !== 'sale' && G.phase !== 'ready' && G.st.who === w ? ' on' : ''}"><span>${shopName(w)}<small>${opt.vs === 'two' ? `Player ${w + 1}` : w ? VS[G.vs] : 'You'}</small></span><b>${M(G.bank[w])}</b>${G.race ? track(G.bank[w]) : ''}</div>`;
  function track(b) { const T = G.target * 100, x = Math.min(66.67, Math.abs(b) / T * 66.67), neg = Math.min(33.33, x); return `<span class="track"><i class="${b < 0 ? 'neg' : ''}" style="left:${b < 0 ? 33.33 - neg : 33.33}%;width:${b < 0 ? neg : x}%"></i></span><span class="ends"><span>Broke ${M(-T / 2)}</span><span>Target ${M(T)}</span></span>`; }
  const handOf = w => `<div class="hand"><span class="lab">${opt.vs === 'two' || w ? `${of(w)} cards` : 'Your cards'}</span>${G.st.hand[w].map(c => card(c, { mini: true })).join('') || 'None left'}</div>`;
  function book() { return `<table class="rcpt"><tr><th>${G.race ? 'Shoppers' : 'Item'}</th><th class="a">Mango Mart</th><th class="b">Blue Gum Goods</th></tr>${G.books.map(b => `<tr><td>${b.name || b.it.name}</td><td>${M(b.p[0])}</td><td>${M(b.p[1])}</td></tr>`).join('')}<tr><th>Total profit</th><th>${M(G.bank[0])}</th><th>${M(G.bank[1])}</th></tr></table>`; }
  function drawWar() {
    if (!G) {
      const duo = opt.vs === 'two', race = opt.game === 'race';
      $('street').innerHTML = `${A.street('sneakers', ['$80', '$80'])}<h2 style="margin-top:12px">Price War</h2><h3>Game</h3>${chips('game', opt.game, [['items', 'Item by item'], ['race', 'Race to a target']])}<h3>Who runs the other shop?</h3>${chips('vs', opt.vs, Object.entries(VS))}<h3>Cards</h3>${levels('war')}<h3>Working out each new price</h3>${chips('ask', opt.ask, Object.entries(ASK))}${race ? `<h3>Target</h3>${chips('target', opt.target, [[300, '$300, about 10 rounds'], [500, '$500, about 13 rounds'], [800, '$800, about 20 rounds']])}` : `<h3>Items to sell</h3>${chips('rounds', opt.rounds, [[2, '2 items'], [4, '4 items'], [6, '6 items']])}`}<h3>Who starts?</h3>${chips('first', opt.first, [[0, duo ? 'Player 1' : 'You'], [1, duo ? 'Player 2' : 'Your rival']])}<div class="acts">${btn('begin', 'Open the shops')}</div>`;
      $('side').innerHTML = `<h2>How to play</h2>${race ? RACERULES() : RULES}<p class="small muted">${race ? '' : 'The most profit at the end wins. '} New to percentages off? Try the <b>Start here</b> tab first.</p>`; return;
    }
    const g = G, st = g.st, w = st.who, me = !bot(w), duo = opt.vs === 'two', head = `<div class="tills">${till(0)}${till(1)}</div>`; let v = '';
    if (g.phase === 'over') {
      const [a, b] = g.bank, tie = a === b, win = a > b ? 0 : 1, how = !g.race || tie ? '' : g.bank[win] >= g.target * 100 ? `${duo ? shopName(win) : win ? 'Your rival' : 'You'} reached ${M(g.target * 100)} in ${Math.ceil(g.race.count / 2)} rounds.` : `${duo ? shopName(1 - win) : win ? 'You' : 'Your rival'} lost ${M(Math.abs(g.bank[1 - win]))} and went broke in round ${Math.ceil(g.race.count / 2)}.`;
      v = `${head}<h2>${tie ? 'Both shops made the same profit' : duo ? `${shopName(win)} wins the street` : win ? 'Your rival made more this time' : 'You win the street'}</h2>${how ? `<p>${how}</p>` : ''}${book()}<div class="say">${g.review}</div>${g.asked ? `<p>${duo ? 'Between you, you' : 'You'} worked out ${g.right} of ${g.asked} new prices on the first go.</p>` : ''}<div class="acts">${btn('begin', 'Play again')}${btn('quit', 'Change the settings', true)}</div>`;
    } else if (g.phase === 'sale') {
      const p = g.sale, [a, b] = st.price, none = Math.min(a, b) > st.it.budget, size = g.race ? g.race.n : R.BUYERS, go = Array.from({ length: size }, (_, i) => (none ? 0 : i < g.sold[0] ? -1 : 1)), done = g.race && R.raceOver(g.bank, g.target), mood = p.map((x, i) => (x > 0 ? 'glad' : x < 0 || p[1 - i] > 0 ? 'sad' : ''));
      const sum = k => { const n = g.sold[k], each = st.price[k] - st.it.cost; return `${tint(k)} sells ${n} at ${M(st.price[k])}. Each one cost ${M(st.it.cost)}. ${n} × (${M(st.price[k])} − ${M(st.it.cost)}) = ${n} × ${M(each)} = <b>${M(p[k])}</b>.${each < 0 ? ' It loses money on every sale.' : each === 0 ? ' It only breaks even.' : ''}`; };
      v = `${head}${A.street(st.it.id, [M(a), M(b)], { go, mood, n: size, rush: size >= R.RACE.rush[0] && !!g.race, note: none ? ['Too dear!', `We only have ${M(st.it.budget)}.`] : null })}${line()}<div class="say" role="status">${none ? `Both prices are over the customers’ budget of ${M(st.it.budget)}, so nobody buys.` : a === b ? `The prices are equal, so the customers split.${[0, 1].filter(k => g.sold[k]).map(k => `<p>${sum(k)}</p>`).join('')}` : sum(a < b ? 0 : 1)}</div><div class="acts">${btn('item', g.race ? (done ? 'See how the day went' : 'Keep trading') : g.i < g.items.length - 1 ? 'Next item' : 'See how the day went')}</div>`;
    } else {
      const c = g.sel === null ? null : st.hand[w][g.sel], name = duo ? shopName(w) : 'You'; let body = '';
      if (g.phase === 'pick') body = `<div class="hand"><span class="lab">${duo ? `${tint(w)}: choose a card` : 'Your turn. Choose a card'} ${g.race ? '' : `(${st.left[w]} ${st.left[w] > 1 ? 'turns' : 'turn'} left)`}</span>${st.hand[w].map((x, i) => card(x, { act: 'card', v: i, on: g.sel === i })).join('')}</div><div class="acts">${c ? btn('on', `Play it on ${duo ? shopName(w) : 'your price'}, ${M(st.price[w])}`, false, w) + btn('on', `Play it on ${shopName(1 - w)}, ${M(st.price[1 - w])}`, false, 1 - w) : ''}${btn('hold', g.race && st.hand[w].length < R.HAND ? 'Hold and draw a card' : 'Hold (no card)', true)}</div>`;
      else if (g.phase === 'price') { const q = g.q; body = `<div class="say${q.fb ? ' bad' : ''}" role="status">${q.fb ? `${q.fb} Try again.` : `<b>${R.label(g.card)}</b> on ${g.on === w && !duo ? 'your' : of(g.on)} price of <b>${M(g.was)}</b>. What’s the new price?${st.it.step ? (R.raw(g.was, g.card) % st.it.step ? ' Round to the nearest dollar.' : '') : R.exact(g.was, g.card) ? '' : ' Round to the nearest cent.'}`}</div>${show.tenths && R.isPct(g.card) ? tenths(g.was) : ''}${show.multipliers && R.isPct(g.card) ? `<p>${R.label(g.card)} is the same as ${R.mult(g.card)}.</p>` : ''}${opt.ask === 'type' ? `<form class="type"><label for="ans">New price $</label><input id="ans" inputmode="decimal" autocomplete="off"><button class="btn" type="submit">Check</button></form>` : `<div class="opts">${q.options.map(o => `<button type="button" class="opt${q.tried.includes(o.v) ? ' wrong' : ''}" data-act="price" data-v="${o.v}" ${q.tried.includes(o.v) ? 'disabled' : ''}>${M(o.v)}</button>`).join('')}</div>`}${q.tried.length ? '' : `<div class="acts">${btn('back', 'Choose a different card', true)}</div>`}`; }
      else if (g.phase === 'told') body = `${bars(g.was, [g.card], { step: st.it.step })}<div class="acts">${btn('turn', 'Next')}</div>`;
      else if (g.phase === 'ready') body = `<div class="acts">${btn('sale', g.race ? 'See where they go' : 'Open the doors')}</div>`;
      else body = `<div class="acts"><span>${shopName(1)} is choosing a card…</span></div>`;
      v = `${head}${A.street(st.it.id, st.price.map(M), { hot: g.phase === 'price' ? g.on : g.hot, ...(g.race ? { n: g.phase === 'ready' ? g.race.n : 0, rush: g.race.rush } : {}) })}${g.race && g.race.rush && g.phase !== 'ready' ? '<div class="rushing">Holiday Rush! The next group is 10 to 15 shoppers.</div>' : ''}${line()}${g.phase === 'price' ? '' : `<div class="say ${g.msg[0]}" role="status">${g.msg[1]}${g.phase === 'ready' ? g.race ? `<p><b>${g.race.rush ? `The Holiday Rush is here! ${people(g.race.n)} arrive.` : `${people(g.race.n)} ${g.race.n > 1 ? 'turn' : 'turns'} up!`}</b> Who will ${g.race.n > 1 ? 'they' : 'this one'} buy from?</p>` : ' <b>Both shops are out of turns.</b> Who will the customers choose?' : ''}</div>`}${body}${g.phase === 'price' ? '' : g.phase === 'pick' ? handOf(1 - w) : handOf(0) + handOf(1)}`;
    }
    $('street').innerHTML = v;
    $('side').innerHTML = `<h2>${g.phase === 'over' ? 'The day’s sales' : g.race ? `Round ${g.phase === 'pick' || g.phase === 'price' || g.phase === 'think' ? round() : Math.ceil(g.race.count / 2)}: ${st.it.name}` : `Item ${g.i + 1} of ${g.items.length}: ${st.it.name}`}</h2>${g.phase === 'over' ? '<p>Shops really do watch each other’s prices like this. A real shop also pays for rent, wages and power out of its profit.</p>' : `${g.race ? `<p>${g.race.since ? `<b>${g.race.since} ${g.race.since > 1 ? 'turns' : 'turn'}</b> since the last shoppers` : 'Shoppers could come after this turn'}. They never take more than ${R.RACE.gap}.</p>` : ''}<ul class="log">${g.log.slice(-8).map(l => `<li>${l}</li>`).join('') || '<li>No cards played yet.</li>'}</ul>`}${helpers()}${g.phase === 'over' ? '' : `<details><summary>How to play</summary>${g.race ? RACERULES() : RULES}</details>${g.race ? RACEPLAN : PLAN}${btn('quit', 'Stop this game', true)}`}`;
  }

  // ---- Drawing and clicks ----
  function render() {
    const f = document.activeElement, had = f && f.dataset && f.dataset.act, key = had && `[data-act="${f.dataset.act}"][data-v="${f.dataset.v}"]`, typing = f && f.closest && f.closest('form');
    document.querySelectorAll('nav [data-mode]').forEach(b => { if (b.dataset.mode === mode) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    if (mode === 'war') drawWar(); else if (mode === 'hit') drawHit(); else drawQuiz();
    const box = $('ans'); if (box) box.focus({ preventScroll: true });
    else if (had || typing) { const e = (key && document.querySelector(`${key}:not(:disabled)`)) || document.querySelector('#street .acts .btn:not(.ghost), #street .pc[data-act], #street .opt:not(:disabled)'); if (e) e.focus({ preventScroll: true }); }
  }
  const DO = {
    show: v => { show[v] = !show[v]; }, go: v => { mode = v; if (v === 'war') G = null; }, level: v => { opt.level[mode] = +v; if (mode === 'hit') newHit(); else if (mode !== 'war') Q[mode] = null; },
    again: () => { opt.set = 0; if (mode === 'hit') newHit(); else Q[mode] = null; },
    step: v => { const S = mode === 'hit' ? H : Q[mode]; S.i = +v; S.end = false; }, end: () => { if (mode === 'hit') { const i = H.list.findIndex((_, k) => H.done[k] === undefined); if (i >= 0) H.i = i; else H.end = true; } else Q[mode].end = true; }, answer: v => answer(+v),
    put: v => { const s = at(); s.path.push(+v); s.out = null; }, pull: v => { const s = at(); s.path.splice(+v, 1); s.out = null; }, clear: () => { const s = at(); s.path = []; s.out = null; }, check: checkHit, tell: () => { const p = H.list[H.i], s = at(); s.told = true; s.out = { path: p.way, end: p.target }; s.path = p.way.map(c => p.cards.indexOf(c)); H.done[H.i] = false; },
    vs: v => { opt.vs = v; }, ask: v => { opt.ask = v; }, rounds: v => { opt.rounds = +v; }, first: v => { opt.first = +v; }, game: v => { opt.game = v; }, target: v => { opt.target = +v; }, begin: () => (opt.game === 'race' ? beginRace() : begin()), quit: () => { clearTimeout(timer); G = null; },
    card: v => { G.sel = G.sel === +v ? null : +v; }, on: v => lay(+v), hold: () => { const w = G.st.who; commit({ hold: true }, false); G.msg = ['', `${opt.vs === 'two' ? tint(w) : 'You'} held.`]; turn(); }, back: () => { G.q = null; G.phase = 'pick'; }, price: v => settle(+v), turn, sale, item: nextItem
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.mode) { mode = b.dataset.mode; if (mode === 'war' && G && G.phase === 'think') turn(); render(); return; }
    if (DO[b.dataset.act]) { DO[b.dataset.act](b.dataset.v); render(); }
  });
  document.addEventListener('submit', e => { e.preventDefault(); const t = $('ans').value.replace(/[$,\s]/g, ''); if (!/^\d*\.?\d+$|^\d+\.$/.test(t)) { G.q.fb = 'Type a price, such as 45 or 45.50.'; render(); return; } settle(Math.round(+t * 100)); render(); });
  render();
})();
