// Power Bill Lab: the page. Walkthrough, a day at home, labels, predict and test, calculations, cutting the bill.
(function () {
  'use strict';
  const M = window.BillModel, G = window.Stage, S = window.Scene, P = window.Poe, { chips, fb, btn, row } = P, { withHelp, tab } = window.Lesson, { text, line, box } = G;
  const { AMBER, GREEN, BLUE, PALE, GOLD } = S.C, PRICE = M.PRICE, free0 = new URLSearchParams(location.search).get('free') === '1';
  const DAY = 14;                                               // seconds to show one day
  const kwh = v => (v < 0.095 ? v.toFixed(3) : v.toFixed(1));

  // ---- Start here --------------------------------------------------------------------------
  const intro = [
    { t: 'What are you paying for?', p: '<p>Every home has an electricity meter. It counts the <b>energy</b> that the appliances use.</p><p>The amount of energy depends on <b>two</b> things: how fast the appliance uses energy, and how long it is on.</p><p>It is like filling a bucket from a tap. How much water you get depends on how fast it flows <b>and</b> how long you leave it on.</p>',
      fig() { S.icon('heater', 230, 330, 2, true); S.icon('kettle', 500, 330, 2, true); S.icon('tv', 770, 330, 2, true); text('energy  =  how fast  ×  how long', 500, 450, 34, GOLD, 'center', 800); text('power  ×  time', 594, 500, 26, '#fff', 'center', 700); },
      ask: ['Two taps run at the same speed. One is on for twice as long. How much more water comes out of it?', ['The same amount', 'Twice as much'], 1, 'Energy works the same way. Twice the time uses twice the energy.'] },
    { t: 'Power: how fast', p: '<p><b>Power</b> is how fast an appliance uses energy. It is measured in <b>watts (W)</b>. Look for it on the back or underside of an appliance.</p><p>Big numbers are easier in <b>kilowatts (kW)</b>: 1000 W = 1 kW.</p>',
      fig() { [['LED globe', 10], ['Laptop', 40], ['TV', 147], ['Kettle', 2200], ['Plug-in heater', 2400]].forEach(([n, w], i) => { const y = 90 + i * 98; text(n, 230, y + 25, 24, '#fff', 'right', 700); box(250, y, Math.max(3, 520 * w / 2400), 50, 6, w > 1000 ? AMBER : BLUE); text(`${M.num(w)} W`, 262 + 520 * w / 2400, y + 26, 24, GOLD, 'left', 800); }); text('Making heat takes a lot of power', 500, 600, 25, PALE); },
      ask: ['A hair dryer is 2000 W. What is that in kilowatts?', ['0.2 kW', '2 kW', '20 kW'], 1, '2000 ÷ 1000 = 2 kW.'] },
    { t: 'Energy: kilowatt-hours', p: '<p>The meter counts energy in <b>kilowatt-hours (kWh)</b>. One kilowatt-hour is the energy a 1 kW appliance uses in 1 hour.</p><p><b>Energy (kWh) = power (kW) × time (h)</b></p><p>A 2 kW heater on for 3 hours uses 2 × 3 = <b>6 kWh</b>.</p>',
      fig(g, t) { const n = still(t); S.icon('heater', 170, 360, 1.9, true); for (let h = 0; h < 3; h++) for (let k = 0; k < 2; k++) { const on = n > h; box(400 + h * 150, 200 + k * 100, 138, 90, 8, on ? AMBER : 'rgba(255,255,255,.08)'); if (on) text('1 kWh', 469 + h * 150, 245 + k * 100, 24, '#1b1206', 'center', 800); } ['hour 1', 'hour 2', 'hour 3'].forEach((q, h) => text(q, 469 + h * 150, 425, 22, PALE)); text('2 kW', 350, 295, 26, GOLD, 'center', 800); text('2 kW × 3 h = 6 kWh', 500, 520, 34, '#fff', 'center', 800); },
      ask: ['A 2 kW heater is on for half an hour. How much energy does it use?', ['1 kWh', '2 kWh', '4 kWh'], 0, '2 × 0.5 = 1 kWh. Remember to use hours, not minutes.'] },
    { t: 'Cost', p: '<p>Electricity companies charge for each kilowatt-hour. In this lab, 1 kWh costs <b>33 cents</b>, close to the price in Sydney in 2026–27.</p><p><b>Cost = energy (kWh) × price per kWh</b></p><p>So 6 kWh costs 6 × 33c = 198c, or <b>$1.98</b>.</p>',
      fig() { S.icon('heater', 190, 250, 1.8, true); text('6 kWh', 400, 200, 36, '#fff', 'center', 800); text('×', 510, 200, 36, PALE); text('33c', 600, 200, 36, '#fff', 'center', 800); text('=', 690, 200, 36, PALE); text('$1.98', 810, 200, 40, GOLD, 'center', 800); text('for one evening', 810, 246, 20, PALE); text('Every evening for 90 days of winter', 500, 380, 26, '#fff'); text('$1.98 × 90 = $178', 500, 440, 38, GOLD, 'center', 800); },
      ask: ['An appliance uses 10 kWh. What does it cost at 33c per kWh?', ['$0.33', '$3.30', '$33'], 1, '10 × 33c = 330c = $3.30.'] },
    { t: 'The energy rating label', p: '<p>Fridges, dryers, TVs and some other appliances have a label with two useful parts:</p><ul><li><b>Stars</b> show how efficient it is, compared with others of the same type and a similar size. More stars means it does the same job with less energy.</li><li><b>The number</b> is the kWh it uses in a year of normal use.</li></ul><p>To find the yearly cost, multiply the number by the price per kWh.</p>',
      fig() { S.label(180, 130, M.PAIRS.fridge.a, 'on all the time'); S.label(616, 130, M.PAIRS.fridge.b, 'on all the time'); text('Fridge A', 282, 100, 26, '#fff', 'center', 800); text('Fridge B', 718, 100, 26, '#fff', 'center', 800); text('542 × 33c = $179 a year', 282, 420, 24, GOLD, 'center', 700); text('318 × 33c = $105 a year', 718, 420, 24, GOLD, 'center', 700); text('Fridge B saves about $74 every year', 500, 520, 28, GREEN, 'center', 800); },
      ask: ['Which part of the label do you use to work out the cost?', ['The number of stars', 'The kWh number'], 1, 'Stars are good for comparing similar appliances. The kWh number tells you the energy you pay for.'] },
  ];
  function still(t) { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches ? 3 : t % 5; }

  // ---- 1. A day at home --------------------------------------------------------------------
  const STEPS = ['big', 'two', 'away'];
  const h = { task: free0 ? 'free' : 0, home: M.home(), t: 0, on: false, ran: false, sel: 'heater', picks: [], price: PRICE, done: [], freeHome: null, before: null };
  const cost = q => M.total(q) * h.price;
  const amount = (a, n) => (a.unit === 'h' ? `${n} h` : a.unit === 'min' ? `${n} min` : `${n} ${n === 1 ? a.unit.replace(/s$/, '') : a.unit}`);
  const begin = task => { h.task = task; h.t = 0; h.on = false; h.ran = false; h.picks = []; h.before = null; h.home = STEPS[task] === 'away' ? M.away() : M.home(); h.sel = 'heater'; h.price = PRICE; if (STEPS[task] === 'two') h.before = M.home(); };
  const stop = () => { h.t = 0; h.on = false; h.ran = false; };
  function control(a, lock) {
    const v = h.home[a.id], k = M.kindOf(h.home, a), off = h.on ? 'disabled' : '', min = lock ? Math.max(a.min, a.floor) : a.min, hrs = M.hours(h.home, a), e = M.energy(h.home, a);
    let s = `<div class="tool"><h3>${a.name}</h3>`;
    if (a.kinds.length > 1) s += chips('kind2', v.kind, a.kinds.map(q => [q.id, q.name]), { off: h.on, stack: true });
    else if (a.id === 'standby') s += `<p class="small">${k.name}, in things that look switched off.</p>`;
    if (a.min < a.max) s += `<label class="slide">${a.slider || 'Use in one day'}: <b>${amount(a, v.n)}</b><input type="range" id="hUse" min="${min}" max="${a.max}" step="${a.step}" value="${v.n}" ${off}></label>`;
    else s += '<p class="small">A fridge stays on for 24 h, so you can only change the type.</p>';
    if (k.watts === 0) s += '<p class="small">Sun and wind do this job, so it uses no electricity.</p>';
    else if (a.id === 'shower') s += `<p class="small">The 3600 W water heater runs for ${(hrs * 60).toFixed(0)} min to heat this water: <b>${kwh(e)} kWh</b>.</p>`;
    else s += `<p class="small">${M.num(k.watts)} W${a.average ? ' on average' : ''} × ${hrs < 1 ? (hrs * 60).toFixed(0) + ' min' : M.num(hrs, 1) + ' h'} = <b>${kwh(e)} kWh</b></p>`;
    return s + '</div>';
  }
  const names = l => l.map(id => M.find(id).name.toLowerCase());
  const homeMode = {
    draw(dt) {
      if (h.on) { h.t += dt * 24 / DAY; if (h.t >= 24) { h.t = 24; h.on = false; h.ran = true; G.render(); } }
      const show = h.t > 0 ? h.t : 0, hide = STEPS[h.task] === 'big' && !h.t, edit = h.task === 'free' || STEPS[h.task] === 'two';
      S.house({ home: h.home, t: h.t === 0 ? 7.2 : show, sel: edit ? h.sel : null, picks: h.ran ? [] : h.picks, price: h.price });
      if (h.t === 0) { box(804, 32, 174, 306, 10, '#dfe7ec'); text('Meter', 891, 120, 26, '#16262b', 'center', 800); text('0.00 kWh', 891, 168, 28, '#2b8a3e', 'center', 800); text('Run the day', 891, 230, 19, '#40525b'); text('to start it', 891, 254, 19, '#40525b'); }
      if (hide || h.t === 0) { text(edit ? 'Click an appliance to change it, then run the day' : 'Your energy bars will appear here', 500, 500, 22, PALE); if (G.on('graph')) S.powerGraph({ x: 506, y: 408, w: 478, h: 222, home: h.home, t: 0 }); }
      else S.bars({ home: h.home, t: show, price: h.price, sel: edit ? h.sel : null, before: h.before && h.ran ? h.before : null });
    },
    side() {
      const free = h.task === 'free', step = STEPS[h.task]; let s = `<h2>A day at home</h2>${chips('kind', free ? 'free' : 'go', [['go', 'Three challenges'], ['free', 'Free play']], { off: h.on })}`;
      const run = label => row(btn('data-run="1"', h.on ? 'Watch the meter…' : label, false, h.on)), e = M.total(h.home), next = label => row(btn('data-nexttask="1"', label), btn('data-run="1"', 'Watch it again', true));
      if (h.wrap) return s + `<h3>What did you notice?</h3><ul><li>The biggest costs came from <b>making heat</b>: the heater, hot water and the dryer.</li><li>Small screens and chargers cost very little.</li><li>Low power still adds up if it never stops, like the fridge and standby.</li></ul>${G.finished('you can read a home’s power use', 'Energy = power × time. To cut a bill, look for high power, long times, or both.')}${row(btn('data-mode="shop"', 'Next: read the label'))}`;
      if (!free) s += `<p class="small muted">Challenge ${h.task + 1} of 3</p>`;
      if (step === 'big') {
        s += '<h3>Find the big three</h3><p>This is a winter day for a family of four. Which <b>three</b> appliances will cost the most today?</p>';
        s += `<div class="chips">${M.APPLIANCES.map(a => `<button type="button" class="chip" data-choose="${a.id}" aria-pressed="${h.picks.includes(a.id)}" ${h.t > 0 ? 'disabled' : ''}>${a.name}</button>`).join('')}</div>`;
        if (!h.ran) return s + `<p class="small muted">${h.picks.length} of 3 chosen. You can click them in the picture too.</p>` + row(btn('data-run="1"', h.on ? 'Watch the meter…' : 'Run the day', false, h.on || h.picks.length < 3));
        const top = M.ranked(h.home).slice(0, 3), got = h.picks.filter(id => top.some(r => r.a.id === id));
        return s + fb(got.length === 3 ? 'good' : 'info', `You found <b>${got.length} of the 3</b>. The biggest were ${top.map(r => `${r.a.name.toLowerCase()} (${M.money(r.kwh * h.price)})`).join(', ')}. The day cost <b>${M.money(cost(h.home))}</b>.`) + '<p>What do the big three have in common? They all <b>make heat</b>. Heating things takes a lot of energy, so they have a high power <b>and</b> they run for a long time.</p><p class="small">The kettle has a high power too, but it is only on for a few minutes. The phone charger has a low power and costs almost nothing.</p>' + next('Next challenge');
      }
      if (step === 'two') {
        const diff = M.changes(h.home, h.before), c = cost(h.home), over = diff.length > M.ALLOWED, a = M.find(h.sel), won = h.ran && c <= M.TARGET && !over;
        s += `<h3>Two changes only</h3><p>The day costs <b>${M.money(cost(h.before))}</b>. Get it to <b>${M.money(M.TARGET)} or less</b> with only <b>two</b> changes. Everyone must stay warm, clean and dressed, so some sliders have a minimum.</p>`;
        s += `<p class="small"><b>Changes: ${diff.length} of 2.</b> ${diff.map(q => `${q.name} ${btn(`data-undo="${q.id}"`, 'Undo', true, h.on)}`).join(' ')}</p>`;
        if (won) return s + fb('good', `<b>${M.money(c)}</b>. You saved ${M.money(cost(h.before) - c)} a day by changing the ${names(diff.map(q => q.id)).join(' and the ')}. That would be about ${M.money((cost(h.before) - c) * 90)} over a 90-day winter.`) + '<p>Every answer to this puzzle changes the <b>heater</b>. The reverse-cycle air conditioner gives about the same warmth using less than half the energy, because it <b>moves</b> heat in from outside instead of making it all.</p>' + next('Next challenge');
        s += `<div class="chips">${M.APPLIANCES.map(q => `<button type="button" class="chip" data-sel="${q.id}" aria-pressed="${h.sel === q.id}" ${h.on ? 'disabled' : ''}>${q.name}</button>`).join('')}</div>` + control(a, true);
        if (h.ran && !over) s += fb('bad', `${M.money(c)}. That is ${M.money(c - M.TARGET)} too much. Look at the longest bars. ${diff.some(q => q.id === 'heater') ? 'You have changed the heater. Which other long bar can you shrink?' : 'Which bar has the most to save?'}`);
        if (over) s += fb('bad', 'That is more than two changes. Undo one of them.');
        return s + row(btn('data-run="1"', h.on ? 'Watch the meter…' : 'Run the day', false, h.on || over || !diff.length));
      }
      if (step === 'away') {
        s += '<h3>Nobody home</h3><p>The family is away for two weeks. They turned off the heater, the lights and the water heater. Will the meter stop?</p>';
        if (!h.t) return s + chips('guess', h.guess, [['yes', 'Yes, nothing is being used'], ['bit', 'No, it will still count a little']], { stack: true }) + row(btn('data-run="1"', 'Run a day', false, !h.guess));
        if (h.on) return s + run('');
        return s + fb('info', `The meter counted <b>${e.toFixed(1)} kWh</b>, which cost ${M.money(cost(h.home))}. The <b>fridge</b> is still keeping food cold. <b>Standby</b> is the energy used by clocks, chargers and things waiting for a remote control.`) + `<p>Over two weeks, that is ${M.money(cost(h.home) * 14)} for an empty house. Most bills also have a <b>daily charge</b> for being connected, about $1.66 a day, no matter how little you use.</p><p class="small">Standby is only 35 W, less than a laptop. But it runs for all 24 hours of all 365 days.</p>` + next('See what you found');
      }
      const a = M.find(h.sel);
      s += `<p>Click an appliance and change how it is used. Then run the day.</p><div class="chips">${M.APPLIANCES.map(q => `<button type="button" class="chip" data-sel="${q.id}" aria-pressed="${h.sel === q.id}" ${h.on ? 'disabled' : ''}>${q.name}</button>`).join('')}</div>${control(a)}<label class="slide">Price: <b>${(h.price * 100).toFixed(0)}c per kWh</b><input type="range" id="hPrice" min="20" max="60" step="1" value="${(h.price * 100).toFixed(0)}" ${h.on ? 'disabled' : ''}></label>${run('Run the day')}`;
      if (h.ran) s += fb('info', `This day used <b>${e.toFixed(1)} kWh</b> and cost <b>${M.money(cost(h.home))}</b>. A 90-day season like this would cost ${M.money(cost(h.home) * 90)}, plus the daily charge.`);
      return s + `${row(btn('data-reset="1"', 'Reset the home', true, h.on))}<h3>Things to try</h3><ul class="small"><li>Set up your own home. Which three cost the most?</li><li>How many hours of TV cost the same as one load in the 2-star dryer?</li><li>Turn on <b>Power graph</b>. Which appliances are tall and thin? Which are low and long?</li></ul>`;
    },
    input(el) {
      if (h.on) return; const a = M.find(h.sel); stop();
      if (el.id === 'hUse') { h.home[a.id].n = +el.value; el.parentNode.querySelector('b').textContent = amount(a, +el.value); }
      if (el.id === 'hPrice') { h.price = +el.value / 100; el.parentNode.querySelector('b').textContent = `${el.value}c per kWh`; }
    },
    press(x, y) { const id = S.hit(x, y); if (!id || h.on || h.wrap) return; if (STEPS[h.task] === 'big') this.click({ choose: id }); else if (h.task === 'free' || STEPS[h.task] === 'two') h.sel = id; },
    click(d) {
      if (h.on) return;
      if (d.kind) { const free = d.kind === 'free'; if (free && h.task !== 'free') { h.last = h.task; h.wasWrap = h.wrap; h.wrap = false; begin('free'); if (h.freeHome) h.home = h.freeHome; } else if (!free && h.task === 'free') { h.freeHome = h.home; begin(h.last || 0); h.wrap = !!h.wasWrap; } }
      if (d.choose && !h.t) h.picks = h.picks.includes(d.choose) ? h.picks.filter(q => q !== d.choose) : h.picks.length < 3 ? [...h.picks, d.choose] : h.picks;
      if (d.sel) h.sel = d.sel; if (d.guess) h.guess = d.guess;
      if (d.kind2) { h.home[h.sel].kind = d.kind2; stop(); }
      if (d.undo) { h.home[d.undo] = Object.assign({}, h.before[d.undo]); h.sel = d.undo; stop(); }
      if (d.reset) { h.home = M.home(); h.price = PRICE; stop(); }
      if (d.run) { h.t = 0.001; h.on = true; h.ran = false; }
      if (d.nexttask) { if (h.task < STEPS.length - 1) begin(h.task + 1); else h.wrap = true; }
      if (d.again) { h.wrap = false; h.guess = null; begin(0); }
    },
  };

  // ---- 2. Read the label -------------------------------------------------------------------
  const s2 = { task: free0 ? 'free' : 0, guess: null, y: 0, on: false, over: false, pair: 'dryer', use: 4, price: PRICE, extra: 400, wrap: false, log: [] };
  const deal = () => { if (s2.task !== 'free') { const q = M.SHOPS[s2.task]; return { pair: M.PAIRS[q.pair], use: q.use, price: PRICE }; } const p = M.PAIRS[s2.pair]; return { pair: Object.assign({}, p, { b: Object.assign({}, p.b, { price: p.a.price + s2.extra }) }), use: s2.use, price: s2.price }; };
  const useText = (p, u) => (p.unit === 'loads a week' ? (u === 0.25 ? '1 load every 4 weeks' : `${u} load${u === 1 ? '' : 's'} a week`) : u === 24 ? 'always on' : `${u} hours a day`);
  const the = i => (/dryer/.test(i.name) ? 'the ' + i.name[0].toLowerCase() + i.name.slice(1) : i.name), dollars = v => '$' + v.toLocaleString('en-AU');
  const clear2 = () => Object.assign(s2, { guess: null, y: 0, on: false, over: false });
  const shop = {
    draw(dt) {
      if (s2.on) { s2.y += dt * 2.6; if (s2.y >= 15) { s2.y = 15; s2.on = false; s2.over = true; G.render(); } }
      const d = deal(), p = d.pair, free = s2.task === 'free';
      [p.a, p.b].forEach((it, i) => { const x = 24 + i * 226; text(it.name, x + 102, 40, 21, i ? GREEN : BLUE, 'center', 800); S.label(x, 62, it, p.label, s2.guess === 'ab'[i]); text(`${dollars(it.price)} to buy`, x + 102, 326, 22, '#fff', 'center', 700); });
      [126, 352].forEach(x => S.icon(p.name.toLowerCase(), x, 500, 1.4, true));
      const known = free || s2.over; [p.a, p.b].forEach((it, i) => text(known ? `${M.money(M.yearly(it, p, d.use, d.price))} a year to run` : '? a year to run', 126 + i * 226, 545, 19, GOLD, 'center', 700)); text(`This home: ${useText(p, d.use)}`, 239, 600, 20, PALE);
      S.costGraph({ x: 486, y: 20, w: 494, h: 600, pair: p, use: d.use, price: d.price, upto: free ? 15 : s2.y });
    },
    side() {
      const free = s2.task === 'free', d = deal(), p = d.pair, pay = M.payback(p, d.use, d.price), at = i => M.owned(i, p, d.use, d.price, 10); let s = `<h2>Read the label</h2>${chips('kind', free ? 'free' : 'go', [['go', 'Three shoppers'], ['free', 'Free play']], { off: s2.on })}`;
      if (s2.wrap && !free) return s + `<table class="t"><tr><th>Shopper</th><th>Cheaper over 10 years</th></tr>${M.SHOPS.map((q, i) => `<tr><td>${q.title}</td><td>${s2.log[i] === q.right ? '✓ ' : ''}${M.PAIRS[q.pair][q.right].name}</td></tr>`).join('')}</table><h3>The two dryer shoppers saw the same labels. Why was the best choice different?</h3>${chips('why', s2.why, [['stars', 'The stars changed'], ['use', 'One uses the dryer much more'], ['price', 'Their electricity costs different amounts']], { stack: true })}${s2.why ? fb(s2.why === 'use' ? 'good' : 'bad', s2.why === 'use' ? 'Yes. Energy = power × time. If the time is short, there isn’t much energy to save.' : 'Both shoppers saw the same labels and paid 33c per kWh. What was different about how they live?') : ''}${s2.why === 'use' ? G.finished('you can choose from a label', 'Look at the price, the kWh number, and how much you will really use it.') + row(btn('data-mode="predict"', 'Next: predict and test')) : ''}`;
      if (free) {
        s += `<h3>Appliance</h3>${chips('pair', s2.pair, Object.keys(M.PAIRS).map(k => [k, M.PAIRS[k].name]))}`;
        if (p.uses.length > 1) s += `<h3>How much is it used?</h3>${chips('use', s2.use, p.uses.map(u => [u, useText(p, u)]))}`;
        s += `<label class="slide">Extra price for more stars: <b>$${s2.extra}</b><input type="range" id="sExtra" min="50" max="1500" step="50" value="${s2.extra}"></label><label class="slide">Electricity price: <b>${(s2.price * 100).toFixed(0)}c per kWh</b><input type="range" id="sPrice" min="20" max="60" step="1" value="${(s2.price * 100).toFixed(0)}"></label>`;
        s += fb('info', `${p.b.name} saves <b>${M.money(M.yearly(p.a, p, d.use, d.price) - M.yearly(p.b, p, d.use, d.price))} a year</b>. It makes up for the extra $${s2.extra} after about <b>${pay < 100 ? M.num(pay, 1) + ' years' : 'more than 100 years'}</b>.`);
        return s + '<h3>Things to try</h3><ul class="small"><li>How much is the dryer used when the better one pays for itself in under 5 years?</li><li>What does a higher electricity price do to the steepness of both lines?</li><li>Most appliances last about 10 years. When is it not worth paying more? Are there other reasons to choose the efficient one?</li></ul>';
      }
      const q = M.SHOPS[s2.task]; s += `<p class="small muted">Shopper ${s2.task + 1} of 3</p><h3>${q.title}</h3><p>${q.story}</p><h3>Which one costs less in total over 10 years?</h3>${chips('guess', s2.guess, [['a', `${p.a.name}: ${dollars(p.a.price)}, ${p.a.stars} stars`], ['b', `${p.b.name}: ${dollars(p.b.price)}, ${p.b.stars} stars`]], { stack: true, off: s2.on || s2.over })}`;
      if (!s2.over) return s + row(btn('data-go="1"', s2.on ? 'Watch the graph…' : 'Run 15 years', false, !s2.guess || s2.on)) + '<p class="small muted">Total cost = the price in the shop + all the electricity.</p>';
      const w = q.right === 'a' ? [p.a, p.b] : [p.b, p.a];
      return s + fb(s2.guess === q.right ? 'good' : 'info', `${s2.guess === q.right ? 'You chose it. ' : 'Not this time. '}After 10 years, ${the(w[0])} has cost ${M.money(at(w[0]))} and ${the(w[1])} has cost ${M.money(at(w[1]))}. ${q.why}`) + `<p class="small"><b>Reading the graph:</b> each line starts at the shop price. A steeper line costs more to run. ${pay <= 15 ? `The lines cross after ${M.num(pay, 1)} years. From then on, ${the(p.b)} is cheaper.` : 'The lines don’t cross in 15 years, so the extra price is never made up.'}</p>` + row(btn('data-nexttask="1"', s2.task < 2 ? 'Next shopper' : 'Compare the shoppers'));
    },
    input(el) { if (el.id === 'sExtra') s2.extra = +el.value; if (el.id === 'sPrice') s2.price = +el.value / 100; el.parentNode.querySelector('b').textContent = el.id === 'sExtra' ? `$${el.value}` : `${el.value}c per kWh`; },
    click(d) {
      if (s2.on) return;
      if (d.kind) { if (d.kind === 'free' && s2.task !== 'free') { s2.last = [s2.task, s2.guess, s2.y, s2.over]; s2.task = 'free'; } else if (d.kind === 'go' && s2.task === 'free') [s2.task, s2.guess, s2.y, s2.over] = s2.last || [0, null, 0, false]; }
      if (d.pair) { s2.pair = d.pair; s2.use = { fridge: 24, dryer: 4, tv: 4 }[d.pair]; s2.extra = M.PAIRS[d.pair].b.price - M.PAIRS[d.pair].a.price; }
      if (d.use) s2.use = +d.use; if (d.guess && !s2.over) s2.guess = d.guess; if (d.why) s2.why = d.why;
      if (d.go && s2.guess) s2.on = true;
      if (d.nexttask) { s2.log[s2.task] = s2.guess; if (s2.task < 2) { s2.task++; clear2(); } else s2.wrap = true; }
      if (d.again) { Object.assign(s2, { task: 0, wrap: false, log: [], why: null }); clear2(); }
    },
  };

  // ---- 3. Predict and test -----------------------------------------------------------------
  // Both rows share one clock, so an appliance with a short job stops early.
  const race = (a, b, T, max, when, secs) => ({ secs: secs || 7, draw(g, s) {
    const u = s.p * T; [a, b].forEach((o, i) => S.row(Object.assign({}, o, { y: 92 + i * 262, h: 244, on: s.on && u < o.hours, kwh: o.watts * Math.min(u, o.hours) / 1000, max, price: PRICE, note: s.over ? o.after : '' }))); text(s.p ? when(u) : 'Choose a prediction, then run the test', 500, 66, 20, PALE);
  } });
  const mins = u => (u < 1 ? `${Math.round(u * 60)} min` : `${Math.floor(u)} h ${String(Math.round((u % 1) * 60) % 60).padStart(2, '0')} min`), Kc = S.COLOURS;
  const rounds = [
    { title: 'Kettle or TV?', intro: 'A 2200 W kettle boils once, which takes 3 minutes. A 147 W TV is on for 3 hours.', ask: 'which uses more energy?', go: 'Switch both on',
      options: [['kettle', 'The kettle, because its power is 15 times bigger'], ['same', 'About the same'], ['tv', 'The TV, because it is on for much longer']], right: 'tv',
      ...race({ name: 'Kettle, boiled once', icon: 'kettle', sub: '2200 W for 3 minutes', watts: 2200, hours: 0.05, colour: Kc.kettle }, { name: 'TV, one evening', icon: 'tv', sub: '147 W for 3 hours', watts: 147, hours: 3, colour: Kc.tv }, 3, 0.5, u => `Time: ${mins(u)}`),
      saw: 'The kettle’s bar shot up, then stopped at 0.11 kWh. The TV’s bar crept up to 0.44 kWh, which is 4 times as much.',
      why: [['time', 'The TV’s power is lower, but it is on for 60 times as long'], ['power', 'The TV has more power than the kettle', 'Check the labels. The kettle is 2200 W and the TV is 147 W.'], ['old', 'The kettle is wasting energy', 'Wasted energy would make the kettle’s bar longer, not shorter.']], whyRight: 'time',
      because: 'Energy = power × time. Kettle: 2.2 kW × 0.05 h = 0.11 kWh. TV: 0.147 kW × 3 h = 0.44 kWh. You need <b>both</b> numbers to know which costs more.' },
    { title: 'A year of phone charging', intro: 'A phone charges at about 5 W for 3 hours, every night for a <b>whole year</b>. A 10-minute hot shower uses about 2.1 kWh.', ask: 'how many showers use the same energy as a year of charging?', go: 'Run the year',
      options: [['3', 'About 3'], ['30', 'About 30'], ['300', 'About 300']], right: '3', secs: 7,
      draw(g, s) { const d = Math.round(s.p * 365), e = 0.015 * s.p * 365, n = Math.min(3, Math.floor(s.p * 4)); text(s.p ? `Day ${d} of 365` : 'Choose a prediction, then run the test', 500, 66, 20, PALE);
        S.row({ y: 92, h: 244, name: 'Phone charger, for a year', icon: 'phone', sub: '5 W for 3 hours, 365 times', on: s.on, kwh: e, max: 7, price: PRICE, colour: Kc.phone }); S.row({ y: 354, h: 244, name: n ? `${n} hot shower${n > 1 ? 's' : ''}` : 'Hot showers', icon: 'shower', sub: '10 minutes each', on: s.on && n > 0, kwh: 2.1 * n, max: 7, price: PRICE, colour: Kc.shower }); },
      saw: 'A year of charging used about 5.5 kWh and cost under $2. Three showers used 6.3 kWh.',
      why: [['water', 'Heating water takes a lot of energy, and a phone battery is tiny'], ['off', 'The phone was only charged a few times', 'It charged every night, 365 times.'], ['light', 'The shower uses a very bright light', 'The light is tiny next to the water heater.']], whyRight: 'water',
      because: 'The shower warms about 90 litres of water by 20 °C. A phone holds only about 0.015 kWh. Unplugging the charger is a fine habit, but <b>shorter showers</b> save far more.' },
    { title: 'Old globe, new globe', intro: 'These two globes give the <b>same amount of light</b>. The old one is 60 W. The LED is 10 W. Both are on for 5 hours.', ask: 'how will their energy use compare?', go: 'Switch both on',
      options: [['same', 'The same, because the light is the same'], ['half', 'The LED uses about half'], ['sixth', 'The LED uses about one-sixth']], right: 'sixth',
      ...race({ name: 'Old-style globe', icon: 'lights', kind: 'old', sub: '60 W for 5 hours', watts: 60, hours: 5, colour: '#ffc868' }, { name: 'LED globe', icon: 'lights', kind: 'led', sub: '10 W for 5 hours, same brightness', watts: 10, hours: 5, colour: '#fff6cf' }, 5, 0.34, u => `Time: ${mins(u)}`),
      saw: 'The old globe used 0.30 kWh and the LED used 0.05 kWh, for the same light.',
      why: [['bright', 'The LED was dimmer', 'They were chosen to give the same amount of light.'], ['heat', 'Most of the old globe’s energy became heat instead of light'], ['time', 'The LED was on for less time', 'Both were on for 5 hours.']], whyRight: 'heat',
      because: 'Energy isn’t lost. The old globe transforms most of it into <b>heat</b>, which isn’t the job we want. The LED is more <b>efficient</b>: more of its energy becomes light. That is what star ratings measure too.' },
    { title: 'Two ways to stay warm', intro: 'Both of these give a room about the <b>same warmth</b> for 4 hours. One is a 2400 W plug-in heater. The other is a reverse-cycle air conditioner that uses 1000 W.', ask: 'which will cost less?', go: 'Switch both on',
      options: [['plug', 'The plug-in heater, because it is smaller and cheaper to buy'], ['same', 'The same, because they give the same heat'], ['split', 'The reverse-cycle air conditioner']], right: 'split',
      ...race({ name: 'Plug-in heater', icon: 'heater', kind: 'plug', sub: '2400 W for 4 hours', watts: 2400, hours: 4, colour: Kc.heater }, { name: 'Reverse-cycle air conditioner', icon: 'heater', kind: 'split', sub: '1000 W for 4 hours, same warmth', watts: 1000, hours: 4, colour: '#ffb48a' }, 4, 10.5, u => `Time: ${mins(u)}`),
      saw: 'The plug-in heater used 9.6 kWh and cost $3.17. The air conditioner used 4.0 kWh and cost $1.32.',
      why: [['make', 'The air conditioner creates extra energy', 'Energy can’t be created. That is the law of conservation of energy. The extra heat must come from somewhere.'], ['move', 'The air conditioner moves heat in from outside'], ['blow', 'Its fan makes the air feel warmer', 'Moving air usually feels cooler. Both rooms got the same heat.']], whyRight: 'move',
      because: 'A plug-in heater turns 1 kWh of electricity into 1 kWh of heat. It can’t do better than that. A reverse-cycle air conditioner uses electricity to <b>pump heat</b> in from the outside air, a bit like a fridge working backwards. Even cold air has some heat in it.' },
    { title: 'Same stars, bigger screen', intro: 'Two TVs both have <b>5.5 stars</b>. One is 55 inches and the other is 65 inches. Both are watched for the same time, for a year.', ask: 'which one will use more energy?', go: 'Run the year',
      options: [['same', 'The same, because they have the same stars'], ['big', 'The 65-inch TV'], ['small', 'The 55-inch TV']], right: 'big', secs: 7,
      draw(g, s) { [[55, 312], [65, 424]].forEach(([n, k], i) => S.row({ y: 92 + i * 262, h: 244, name: `${n}-inch TV, 5.5 stars`, icon: 'tv', sub: s.over ? `label: ${k} kWh per year` : 'label: ? kWh per year', on: s.on, kwh: k * s.p, max: 440, price: PRICE, colour: i ? '#c69bff' : BLUE })); text(s.p ? `Day ${Math.round(s.p * 365)} of 365` : 'Choose a prediction, then run the test', 500, 66, 20, PALE); },
      saw: 'The 55-inch TV used 312 kWh and the 65-inch TV used 424 kWh, even though the stars match.',
      why: [['wrong', 'One of the labels must be wrong', 'Both labels are right. Think about what the stars compare.'], ['size', 'Stars allow for size, and a bigger screen has more to light up'], ['watch', 'The big TV was watched for longer', 'They were watched for the same time.']], whyRight: 'size',
      because: 'Stars show how efficient a TV is <b>for its size</b>. They don’t tell you the total energy. When two appliances are different sizes, compare the <b>kWh number</b>. (These labels assume 10 hours a day, so most homes would use less.)' },
  ];

  // ---- 4. Work it out ----------------------------------------------------------------------
  const withPicture = make => r => { const q = make(r); q.draw = (g, s) => { S.glow(500, 230, 230, 'rgba(90,150,190,.16)'); S.icon(q.icon, 500, 300, 2.2, true); S.facts(q.facts, 370, s.solved); if (s.solved) text(q.unit === 'dollars' ? `$${q.answer.toFixed(2)}` : `${M.num(q.answer)} ${q.unit}`, 500, 590, 36, GREEN, 'center', 800); }; return q; };
  const steps4 = (icon, lines, y) => () => { S.icon(icon, 500, 250, 2, true); S.facts(lines, y || 320); };
  const help = [
    { t: 'The question', p: '<p>A <b>1500 W</b> heater is on for <b>40 minutes</b> a day. Electricity costs <b>33c per kWh</b>. What does it cost for <b>30 days</b>?</p><p>Take it one step at a time.</p>', fig: steps4('heater', ['power: 1500 W', 'time: 40 min a day for 30 days', 'price: 33c per kWh']) },
    { t: 'Step 1: change the units', p: '<p>The meter counts <b>kilowatt</b>-<b>hours</b>, so change both numbers first.</p><p>Power: 1500 ÷ 1000 = <b>1.5 kW</b></p><p>Time: 40 × 30 = 1200 min. Then 1200 ÷ 60 = <b>20 h</b></p>', fig: steps4('heater', ['1500 ÷ 1000 = 1.5 kW', '40 × 30 = 1200 min', '1200 ÷ 60 = 20 h']), ask: ['What is 15 minutes in hours?', ['0.15 h', '0.25 h', '1.5 h'], 1, '15 ÷ 60 = 0.25 h, a quarter of an hour.'] },
    { t: 'Step 2: find the energy', p: '<p>Energy = power (kW) × time (h)</p><p>1.5 × 20 = <b>30 kWh</b></p>', fig: steps4('heater', ['1.5 kW × 20 h', 'energy = 30 kWh']) },
    { t: 'Step 3: find the cost', p: '<p>33 cents is $0.33.</p><p>Cost = energy × price = 30 × $0.33 = <b>$9.90</b></p><p><b>Check:</b> 1 kWh costs about a third of a dollar, so 30 kWh should cost about $10. It fits.</p>', fig: steps4('heater', ['30 kWh × $0.33', 'cost = $9.90']) },
  ];

  // ---- 5. Cut the bill ---------------------------------------------------------------------
  // costs: dollars a year now, and after each choice.
  const fixIt = (icon, kind, now, after) => (g, s) => {
    S.glow(500, 190, 200, 'rgba(90,150,190,.16)'); S.icon(icon, 500, 290, 2.2, true, kind); const v = s.pick ? after[s.pick] : null, grow = Math.min(1, s.t / 1.2);
    text('Cost for one year', 500, 340, 21, GOLD, 'center', 800); S.yearBars({ y: 372, before: now, after: v, grow });
    if (v === null) text('Choose a change to see its bar', 532, 460, 20, PALE);
    else if (grow >= 1) { const saved = now - v; text(saved < 0.5 ? 'No saving' : `Saves about ${saved < 5 ? M.money(saved) : '$' + Math.round(saved)} a year`, 500, 550, 28, saved > now * 0.4 ? GREEN : GOLD, 'center', 800); }
  };
  const Y = k => k * PRICE;
  const fixes = [
    { title: 'The garage fridge', story: 'A family keeps an old fridge in the garage. It runs all year with a few drinks in it, and uses <b>580 kWh</b> a year.', ask: 'What saves the most?',
      options: [['Turn it on only for parties, about 2 weeks a year', 'The power is the same, but the time drops from 52 weeks to 2. A second fridge is one of the easiest things to switch off. Clean it and prop the door ajar while it is off, so it doesn’t go mouldy.', true, 'party'], ['Take half the drinks out', 'Cold drinks don’t need much energy to stay cold. Most of the energy removes heat that leaks in through the walls.', false, 'half'], ['Switch off the 10 W garage light', 'Always worth doing, but look how small the change is.', false, 'light']],
      draw: fixIt('fridge', '', Y(580), { party: Y(580 * 2 / 52), half: Y(580), light: Y(580) - 2 }) },
    { title: 'A cold bedroom', story: 'Mia leaves a 2000 W fan heater on for all 8 hours of the night, for 90 nights of winter.', ask: 'Which change is best?',
      options: [['Buy a 2000 W “eco” plug-in heater', 'Every plug-in heater turns all of its electricity into heat. 2000 W is 2000 W, whatever the box says.', false, 'eco'], ['Use a timer so it runs for 1 hour, and add a thick doona', 'One-eighth of the time means one-eighth of the energy. The doona slows heat loss from her body, so she stays warm for free.', true, 'timer'], ['Run it at 1500 W all night', 'This helps, because the power is lower. But it is still on for 8 hours while she sleeps.', false, 'low']],
      draw: fixIt('heater', 'plug', Y(2 * 8 * 90), { eco: Y(2 * 8 * 90), timer: Y(2 * 90), low: Y(1.5 * 8 * 90) }) },
    { title: 'Hot showers', story: 'Four people each have a 10-minute shower every day. The water is heated by electricity.', ask: 'What makes the biggest difference?',
      options: [['Switch off the bathroom light sooner', 'An LED globe is about 10 W. The water heater is 3600 W.', false, 'light'], ['Unplug the phone chargers', 'You tested this one. A whole year of charging uses less than three showers.', false, 'phone'], ['Cut showers to 4 minutes', 'Less hot water means the water heater runs for less time. It saves water too.', true, 'short']],
      draw: fixIt('shower', '', Y(4 * 10 * 365 * M.SHOWER), { light: Y(4 * 10 * 365 * M.SHOWER) - 1, phone: Y(4 * 10 * 365 * M.SHOWER) - 2, short: Y(4 * 4 * 365 * M.SHOWER) }) },
    { title: 'Always ready to play', story: 'A game console is left in “instant on” mode. It uses about 45 W, 24 hours a day, even when nobody is playing.', ask: 'What would you change?',
      options: [['Turn down the TV’s brightness', 'This saves a little while the TV is on, but the console still uses 45 W all day and night.', false, 'tv'], ['Set it to energy-saving mode', 'It drops to about 5 W while it waits. The time is still 24 hours, but the power is about one-eighth.', true, 'save'], ['Play for one hour less each day', 'The console isn’t being switched off, so it goes on using 45 W in that hour.', false, 'less']],
      draw: fixIt('console', '', Y(0.045 * 8760), { tv: Y(0.045 * 8760), save: Y(0.0054 * 8760), less: Y(0.045 * 8760) }) },
    { title: 'Solar on the roof', story: 'A family has solar panels. They wash and dry 4 loads a week <b>at night</b>, using 905 kWh a year from the grid at 33c. In the middle of the day, their panels make more than they need, and they sell the extra for only about <b>5c</b> per kWh.', ask: 'What should they do?',
      options: [['Wash and dry in the middle of the day', 'The energy used is the same, but now it comes from their own panels. All they give up is the 5c they would have been paid for each kWh.', true, 'noon'], ['Wash and dry at 2 am, when it is quiet', 'There is no sunlight at 2 am, so they still buy from the grid. (Some homes have a plan with cheaper power overnight. This one doesn’t.)', false, 'two'], ['Fill the washing machine half full each time', 'That means more loads for the same clothes, so it would use more energy.', false, 'halfload']],
      draw: fixIt('washer', '', Y(905), { noon: 905 * 0.05, two: Y(905), halfload: Y(905) * 1.6 }) },
  ];

  const style = document.createElement('style');
  style.textContent = '.slide { display: block; margin: 12px 0 6px; font-size: .95rem; } .slide input { display: block; width: 100%; margin-top: 6px; accent-color: var(--c); } #side ul { padding-left: 20px; line-height: 1.45; } .tool { border: 1px solid var(--line); border-radius: 10px; padding: 2px 12px 8px; margin: 8px 0; } .tool h3 { margin-top: 8px; } #side .small .btn { padding: 2px 8px; font-size: .85rem; }';
  document.head.appendChild(style);
  // Keep numbers with their units on one line.
  const joined = mode => { const side = mode.side; mode.side = () => side().replace(/(\d) (?=(?:kWh|kW|W|h|min|°C)(?![a-z]))/g, '$1\u00a0'); return mode; };
  const modes = {
    start: tab(intro, ['Run a day at home', 'data-mode="home"']),
    home: homeMode,
    shop,
    predict: P.predict({ title: 'What the tests showed', rounds, done: ['you have tested what makes energy use big', 'Energy = power × time. Heating things takes the most power. Efficient appliances do the same job with less.'], next: ['Next: work it out', 'numbers'] }),
    numbers: withHelp(P.numbers({ title: 'Work it out', make: M.QUESTIONS.map(withPicture), done: ['all six are done', 'Start again for new numbers.'], next: ['Next: cut the bill', 'fix'] }), help),
    fix: P.cases({ title: 'Cut the bill', word: 'Problem', list: fixes, done: ['five bills cut', 'Each time, you made the power smaller, the time shorter, or found cheaper energy. Now try it at home: which appliance would you look at first?'] }),
  };
  Object.keys(modes).forEach(k => joined(modes[k])); G.start({ modes });
})();
