// Power Grid Lab: the page. Walkthrough, run the grid, predict and test, plan a grid, choose a source, calculations.
(function () {
  'use strict';
  const M = window.GridModel, G = window.Stage, S = window.GridScene, P = window.Poe, { chips, fb, btn, row } = P, { withHelp, tab } = window.Lesson, { text, line, box, dot } = G;
  const { GREEN, PALE, GOLD, CARD, RED } = S.C, COL = S.COL, q = new URLSearchParams(location.search), money = v => `$${M.num(Math.round(v))}`, r0 = v => M.num(Math.round(v));
  const key = k => `<span class="key" style="background:${COL[k]}"></span>`;

  // A planned day, ready to draw. show(t) draws the region at that moment with the graph so far underneath.
  const cache = {};
  function planned(fleet, day) {
    const id = day + JSON.stringify(fleet); if (cache[id]) return cache[id];
    const r = M.runDay(fleet, day), rows = S.rowsOf(r), f = Object.assign({ hydro: M.HYDRO.mw }, fleet), keys = S.ORDER.filter(k => f[k] > 0);
    const most = Math.max(...rows.map(o => Math.max(o.demand, S.ORDER.reduce((a, k) => a + o[k], 0)))), max = Math.ceil(most / 250 + 0.2) * 250;
    return cache[id] = { r, rows, keys, max, show(t, o) {
      o = o || {}; S.world({ y: 46, h: 270, t: Math.min(23.99, t), fleet: f, now: S.nowOf(rows, t), sun: M.DAYS[day].sun, meter: o.meter });
      S.dayGraph({ x: 16, y: 326, w: 968, h: 276, rows, demand: x => M.demand(day, x), from: 0, to: 24, max, until: t, title: o.title || 'Power through the day', mark: t < 24 ? t : undefined }); S.legend(keys, 40, 621, 118, [['demand', '#fff']]);
    } };
  }

  // ---- Start here --------------------------------------------------------------------------
  const base = planned({ coal: 700, gas: 450, hydro: 0 }, 'ordinary'), sunny = planned({ gas: 900, solar: 900, wind: 300, hydro: 0 }, 'ordinary'), stored = planned({ gas: 700, solar: 1700, wind: 300, battery: 300, hydro: 0 }, 'ordinary');
  const loopDay = t => Math.min(24, (t % 15) * 2);
  const card = (x, y, w, h, title, rows, colour) => { box(x, y, w, h, 14, CARD); text(title, x + w / 2, y + 30, 22, colour || GOLD, 'center', 800); rows.forEach((v, i) => text(v, x + w / 2, y + 66 + i * 30, 18, '#fff', 'center', 600)); };
  const intro = [
    { t: 'Power is made the moment it is used', p: '<p>All the power stations and towns are joined by wires. This is called the <b>grid</b>.</p><p>The wires don’t store any energy. So at every moment, the power being <b>made</b> (supply) must match the power being <b>used</b> (demand).</p><p>Watch the meter at the top as the power station is turned up and down.</p>',
      fig(g, t) { const D = 800, v = 800 + 220 * Math.sin(t * 0.7), raw = v - D, tol = D * M.RESERVE; S.world({ y: 46, h: 330, t: 20.5, fleet: { gas: 1100 }, sun: 0.8, now: { gas: v, demand: D, raw, short: Math.max(0, -raw - tol), over: Math.max(0, raw - tol) } }); card(60, 410, 400, 150, 'Too little power', ['Some suburbs are switched off', 'so that the rest keep working.'], '#ff9c92'); card(540, 410, 400, 150, 'Too much power', ['Machines can be damaged, so', 'power stations shut themselves off.'], GOLD); },
      ask: ['What must be equal at every moment?', ['The power made and the power used', 'The number of power stations and towns', 'The coal burned and the solar power made'], 0, 'Supply must match demand. Grid operators check it every few seconds, day and night.'] },
    { t: 'Demand changes through the day', p: '<p>The <b>white line</b> shows how much power the region uses. It is low at night. It rises when people get up, and it is highest in the evening, when they cook, turn on lights and heat or cool their homes.</p><p>The highest point is called the <b>peak</b>.</p>',
      fig(g, t) { base.show(loopDay(t), { title: 'Demand (white line) and the power stations that meet it' }); },
      ask: ['When is demand highest on this day?', ['About 3 am', 'About midday', 'About 7 pm'], 2, 'The evening peak is the hardest part of the day to supply.'] },
    { t: 'Every source behaves differently', p: `<ul><li>${key('coal')}<b>Coal</b> is steady but slow. It takes hours to turn up or down, and it can’t go below a lowest level without shutting off.</li><li>${key('gas')}<b>Gas</b> starts in minutes. The fuel costs a lot.</li><li>${key('hydro')}<b>Hydro</b> is fast and has no emissions, but the dam holds only so much water.</li><li>${key('solar')}<b>Solar</b> and ${key('wind')}<b>wind</b> have free fuel and no emissions while running, but the weather decides when they work.</li></ul>`,
      fig(g, t) { const c = G.clock, list = [['coal', 'slow, steady', 'cheap to run'], ['gas', 'very fast', 'dear to run'], ['hydro', 'very fast', 'limited water'], ['wind', 'when it’s windy', 'free fuel'], ['solar', 'in the daytime', 'free fuel']]; text('Your power stations', 500, 70, 27, GOLD, 'center', 800); list.forEach(([k, a, b], i) => { const x = 28 + i * 191; box(x, 120, 180, 380, 14, CARD); box(x + 8, 170, 164, 160, 10, '#5f93b8'); box(x + 8, 300, 164, 30, 8, '#43713f'); S.PIC[k](x + 90, 310, 0.7, c, 0.6); text(S.NAME(k), x + 90, 146, 22, COL[k], 'center', 800); text(a, x + 90, 372, 18, '#fff', 'center', 700); text(b, x + 90, 408, 18, PALE, 'center', 600); }); },
      ask: ['It is 6 pm and demand jumps. Which one can you turn up in minutes?', ['Coal', 'Gas', 'Solar'], 1, 'Gas and hydro are fast. Coal takes hours, and the Sun is setting.'] },
    { t: 'Solar is strong at the wrong time', p: '<p>Solar makes the most power around midday. By the evening peak, it has almost stopped.</p><p>So something else has to fill the gap. Here, gas does it.</p>',
      fig(g, t) { sunny.show(loopDay(t), { title: 'A grid with solar, wind and gas' }); },
      ask: ['When does this grid need the most gas?', ['In the middle of the day', 'In the evening', 'The same all day'], 1, 'Demand is at its peak and the Sun has set.'] },
    { t: 'A battery moves energy to the evening', p: `<p>Now there is more solar and a ${key('battery')}<b>big battery</b>. When there is spare power, the battery <b>charges</b>. In the evening it gives the energy back.</p><p>A battery doesn’t make energy. It only moves it to a different time, and loses about 15% on the way.</p>`,
      fig(g, t) { stored.show(loopDay(t), { title: 'Colour above the white line is power going into the battery' }); },
      ask: ['Where does the battery’s energy come from?', ['The battery makes it', 'Spare power made earlier', 'The town'], 1, 'A battery has to be charged first. No spare power means nothing to store.'] },
    { t: 'Reliable, affordable, clean', p: '<p>A good grid does three things: it keeps the lights on (<b>reliable</b>), people can pay for it (<b>affordable</b>), and it gives off little carbon dioxide (<b>clean</b>).</p><p>No single source is the best at all three. That is why real grids use a mix.</p><p>Now it’s your turn to run one.</p>',
      fig() { text('For each megawatt-hour (MWh) made', 500, 60, 27, GOLD, 'center', 800); text('1 MWh is about what 50 homes use in a day', 500, 94, 18, PALE); const list = ['coal', 'gas', 'hydro', 'wind', 'solar']; text('Fuel and running cost', 40, 150, 20, '#fff', 'left', 800); S.bars(20, 185, 940, list.map(k => ({ name: S.NAME(k), v: M.SOURCES[k].run, label: `$${M.SOURCES[k].run}`, colour: COL[k] })), 160, { left: 120, gap: 34 }); text('Carbon dioxide given off while running', 40, 390, 20, '#fff', 'left', 800); S.bars(20, 425, 940, list.map(k => ({ name: S.NAME(k), v: M.SOURCES[k].co2, label: `${M.SOURCES[k].co2} kg`, colour: COL[k] })), 900, { left: 120, gap: 34 }); text('These costs leave out building the power station. You will meet those in “Plan a grid”.', 500, 610, 17, PALE); },
      ask: ['Which is cheaper to run but gives off more carbon dioxide?', ['Coal', 'Gas'], 0, 'Coal costs less to run than gas, but gives off about one and a half times as much carbon dioxide.'] },
  ];

  // ---- 1. Run the grid ---------------------------------------------------------------------
  const STORY = [
    'Your region has only coal and gas. Coal is cheap to run but slow, so move it <b>before</b> you need it. Use gas for quick changes.',
    'The same day, but now there is a solar farm and a wind farm. You can’t control them. Watch the pale shape on the graph: it shows how much power they are expected to make.',
    'Now you have a battery and a hydro dam, and a smaller coal station. Charge the battery when there is spare sun, and save the water for the evening.',
    'It is over 40 °C and every air conditioner is on. Your coal station is old, too. Be ready for a surprise.',
  ];
  const TIPS = [
    [[4.05, 'People will wake up soon. Turn coal up now, because it is slow. Then use gas to keep the marker in the green.'], [9, 'The morning rush is over. Turn gas down before you turn coal down. Gas costs more to run.'], [15.5, 'The evening peak is coming. Get coal to full power now, and keep gas ready.'], [20.2, 'People are going to bed. Bring gas down first.']],
    [[4.05, 'The pale shape is solar and wind. You only have to fill the space between it and the white line.'], [7.5, 'The Sun is climbing. Start turning coal down now. It is slow.'], [14.5, 'The Sun will be gone by the evening. Start turning coal back up.'], [17, 'Solar is fading fast and demand is rising. Gas can fill the gap quickly.']],
    [[4.05, 'Turn coal down as the Sun comes up. If you turn gas right off, spare solar can charge the battery.'], [9, 'Is there spare power? Move the battery slider to the left to charge it.'], [15.5, 'Is the battery full? Save it, and the water, for the evening.'], [17.5, 'Peak time. Use the battery, hydro and gas together. Watch how much is left.']],
    [[4.05, 'Demand will reach 1200 MW tonight. Charge the battery early, and save the water.'], [16.02, 'Half of the coal station has broken down in the heat! It can’t be fixed today. Turn up something fast.'], [18.2, 'The Sun is setting and demand is still climbing. Use everything you saved.']],
  ];
  const lv0 = Math.max(1, Math.min(4, +q.get('level') || 1)) - 1;
  const st = { lv: lv0, run: null, c: {}, on: false, auto: false, slow: false, tip: '', tipN: 0, best: {} };
  function reset(auto) { const L = M.LEVELS[st.lv]; st.run = M.startRun(L); st.c = { coal: Math.round(L.coal0 / 10) * 10, gas: Math.round(st.run.gas / 10) * 10, hydro: 0, battery: 0 }; st.auto = !!auto; st.on = false; st.tip = TIPS[st.lv][0][1]; st.tipN = 1; M.step(st.run, st.c, 1e-4); }
  const CTRL = { coal: ['Coal', 'slow'], gas: ['Gas', 'fast'], hydro: ['Hydro', 'fast, uses water'], battery: ['Battery', ''] };
  const batText = v => (v < 0 ? `charging at ${-v} MW` : v > 0 ? `giving ${v} MW` : 'resting');
  reset();
  const slider = (k, v, a, b, s, name, val, ends, off) => `<label class="slide">${key(k)}${name}: <b>${val}</b><input type="range" id="s_${k}" min="${a}" max="${b}" step="${s}" value="${v}" ${off ? 'disabled' : ''}>${ends ? `<span class="ends"><span>${ends[0]}</span><span>${ends[1]}</span></span>` : ''}</label>`;
  function advice(s) {
    const T = M.troubles(s.log), out = [];
    T.forEach(b => {
      const mid = s.log.reduce((a, r) => (Math.abs(r.t - (b.from + b.to) / 2) < Math.abs(a.t - (b.from + b.to) / 2) ? r : a)), when = `${M.clock(b.from)} to ${M.clock(b.to)}`; let why;
      if (b.kind === 'short') why = mid.gas < s.f.gas * 0.9 ? 'You still had spare gas. It is the fastest thing to turn up.' : s.f.hydro && mid.hydro < 50 && s.water > 20 ? 'You still had water in the dam.' : s.f.battery && mid.soc < 20 ? 'The battery was flat. Charge it earlier, or start using it later.' : 'Your fast stations were already at full power, so coal had to be up before this. Start raising it hours earlier.';
      else why = mid.gas > 20 ? 'Gas was still running. Turn it down first.' : 'Coal was too high. It is slow, so start turning it down earlier.';
      if (out.length < 4) out.push(`<li><b>${when}: ${b.kind === 'short' ? 'lights out' : 'too much power'}.</b> ${why}</li>`);
    });
    const noon = s.log.filter(r => r.t > 11 && r.t < 13), low = noon.length ? noon.reduce((a, r) => a + r.coal, 0) / noon.length < s.f.coal * M.SOURCES.coal.min + 40 : true;
    if (s.waste > 150) out.push(`<li><b>${r0(s.waste)} MWh of solar and wind was wasted.</b> ${s.f.battery ? 'Charge the battery when there is spare power, and turn coal down before midday.' : low ? 'Coal can’t go low enough at midday to make room for all of it. A battery would help.' : 'Start turning coal down earlier, so there is room for solar at midday.'}</li>`);
    if (s.f.hydro && s.water > s.f.water * 0.6) out.push('<li>You hardly used the hydro dam. It is fast, cheap to run and has no emissions, so use it at the evening peak.</li>');
    if (s.f.battery && s.made.battery < 50) out.push('<li>You didn’t use the battery. Charge it at midday and use it in the evening.</li>'); else if (s.f.battery && s.soc > s.f.battery * M.HOURS * 0.5) out.push('<li>The battery finished the day with a lot of energy left. You could have used less gas.</li>');
    return out;
  }
  const f0 = s => s.f.coal / 2;                       // what is left of the coal station after the breakdown
  const pct = s => Math.floor(s.ok / s.time * 1000) / 10;
  const compare = {}; const expert = i => compare[i] || (compare[i] = (() => { const s = M.startRun(M.LEVELS[i]); while (!s.done) M.step(s, M.pilot(s), 0.02); return s; })());
  const runMode = {
    draw(dt) {
      const s = st.run, L = s.level, day = L.day, tips = TIPS[st.lv];
      if (st.on && !s.done) {
        const before = s.tripped; let left = dt * (st.slow ? 0.12 : 0.24); while (left > 0 && !s.done) { const h = Math.min(0.02, left); if (st.auto) st.c = M.pilot(s); M.step(s, st.c, h); left -= h; }
        if (s.tripped !== before) { st.c.coal = Math.min(st.c.coal, f0(s)); G.render(); }
        if (st.tipN < tips.length && s.t >= tips[st.tipN][0]) { st.tip = tips[st.tipN++][1]; if (!st.auto && G.on('tips')) { st.on = false; G.render(); } }
        if (s.done) { st.on = false; if (!st.auto && (!st.best[st.lv] || pct(s) > pct(st.best[st.lv]))) st.best[st.lv] = s; G.render(); }
      }
      const n = s.now; S.world({ y: 10, h: 320, t: Math.min(23.99, s.t), fleet: s.f, now: n, sun: M.DAYS[day].sun });
      const extra = G.on('cost') || G.on('co2'), w = extra ? 760 : 968;
      const f = s.f, ghost = t => (f.solar || 0) * M.sunShare(day, t) + (f.wind || 0) * M.windShare(day, t);
      S.dayGraph({ x: 16, y: 340, w, h: 266, rows: s.log.concat(n), demand: t => M.demand(day, t), ghost: f.solar ? ghost : null, from: M.FROM, to: M.TO, max: day === 'heat' ? 1500 : 1250, title: `${L.name}: white line = demand${f.solar ? ', pale shape = expected solar and wind' : ''}`, mark: s.t });
      S.legend(S.ORDER.filter(k => f[k] > 0), 40, 622, 118, [['lights out', RED]]);
      if (extra) { box(786, 340, 198, 266, 12, CARD); let y = 368; const item = (a, b, d) => { text(a, 885, y, 16, GOLD, 'center', 800); text(b, 885, y + 32, 24, '#fff', 'center', 800); text(d, 885, y + 60, 14, PALE); y += 122; }; if (G.on('cost')) item('Running cost so far', money(s.cost), `${money(s.cost / Math.max(1, s.need - s.short))} per MWh`); if (G.on('co2')) item('CO₂ so far', `${r0(s.co2)} t`, `${r0(s.co2 * 1000 / Math.max(1, s.need - s.short))} kg per MWh`); }
      if (f.battery || f.hydro) { const parts = []; if (f.battery) parts.push(`battery ${Math.round(s.soc / f.battery / M.HOURS * 100)}% full`); if (f.hydro) parts.push(`water ${Math.round(s.water / f.water * 100)}% left`); if (G.on('numbers')) S.pill(parts.join('   '), 830, 34, 15, '#e9dcff'); }
      if (!st.on && !s.done && s.time < 0.01) S.pill('Press “Start the day” when you are ready', 500, 110, 19, GOLD); else if (!st.on && !s.done) S.pill('Paused', 500, 110, 19, GOLD); else if (s.tripped && s.t < s.level.trip + 2) S.pill('Half of the coal station has broken down!', 500, 110, 19, '#fff', 'rgba(190,40,32,.95)'); else if (st.auto) S.pill('The computer is running the grid', 500, 110, 17, PALE);
    },
    side() {
      const s = st.run, f = s.f, fresh = s.time < 0.01;
      let h = `<h2>Run the grid</h2>${chips('lv', st.lv, M.LEVELS.map((l, i) => [i, `${l.id}. ${l.name}${st.best[i] && pct(st.best[i]) >= l.goal ? ' ✓' : ''}`]), { off: st.on })}`;
      if (s.done) return h + report(s);
      if (fresh || !G.on('tips')) h += `<p>${STORY[st.lv]}</p>`; if (G.on('tips')) h += fb('info', `<b>${M.clock(s.t)}.</b> ${st.tip}`);
      if (fresh) h += `<p class="small muted">Goal: keep the marker in the green for at least ${s.level.goal}% of the day, from 4 am to midnight. You can pause at any time and still move the sliders.</p>`;
      h += row(btn('data-play="1"', st.on ? 'Pause' : fresh ? 'Start the day' : 'Keep going')) + chips('speed', st.slow ? 1 : 0, [[0, 'Normal speed'], [1, 'Slow']]);
      if (st.auto) return h + '<p>Watch when the computer moves coal, and what it uses for the evening peak.</p>' + row(btn('data-retry="1"', 'Stop and run it myself', true));
      const cap = s.tripped ? f.coal / 2 : f.coal, low = Math.round(M.SOURCES.coal.min * cap);
      h += slider('coal', Math.min(cap, st.c.coal), low, cap, 10, `Coal (${CTRL.coal[1]})`, `${Math.min(cap, st.c.coal)} MW`, [`lowest ${low}`, `full ${cap}`]) + slider('gas', st.c.gas, 0, f.gas, 10, `Gas (${CTRL.gas[1]})`, `${st.c.gas} MW`, ['off', `full ${f.gas}`]);
      if (f.hydro) h += slider('hydro', st.c.hydro, 0, f.hydro, 10, `Hydro (${CTRL.hydro[1]})`, `${st.c.hydro} MW`, ['off', `full ${f.hydro}`]);
      if (f.battery) h += slider('battery', st.c.battery, -f.battery, f.battery, 20, 'Battery', batText(st.c.battery), ['charge', 'use']);
      return h + '<p class="small muted">The sliders set what you want. Coal takes a while to get there, so check the MW number in the picture.</p>' + (fresh ? '' : row(btn('data-retry="1"', 'Start the day again', true)));
    },
    input(el) { const k = el.id.slice(2); if (!(k in st.c)) return; st.c[k] = +el.value; el.parentNode.querySelector('b').textContent = k === 'battery' ? batText(st.c[k]) : `${st.c[k]} MW`; },
    click(d) {
      if (d.lv !== undefined && !st.on) { st.lv = +d.lv; reset(); }
      if (d.play) { st.on = !st.on; }
      if (d.speed !== undefined) st.slow = d.speed === '1';
      if (d.retry) reset(); if (d.watch) { reset(true); st.on = true; }
      if (d.nextlv) { st.lv++; reset(); }
    },
  };
  function report(s) {
    const p = pct(s), win = p >= s.level.goal, e = expert(st.lv), per = (r, v) => v / Math.max(1, r.need - r.short), line3 = (n, r) => `<tr><td>${n}</td><td>${pct(r)}%</td><td>${money(per(r, r.cost))}</td><td>${r0(per(r, r.co2 * 1000))} kg</td></tr>`;
    let h = st.auto ? '<h3>That was the computer</h3><p>It knew the whole day in advance, so it could plan ahead. Can you get close?</p>' : win ? `<div class="done"><h3>Well done: you kept the grid balanced for ${p}% of the day.</h3><p>${['Coal carried most of the load, and gas covered the quick changes. That is how most Australian grids worked for many years.', 'You worked around the Sun. Old coal stations find this hard, and it is one reason that they are closing.', 'You moved midday sunshine to the evening. Big batteries now do this every day in Australia.', 'You got through a heatwave and a breakdown. This is why grids need spare fast power.'][st.lv]}</p></div>` : `<h3>The grid was balanced for ${p}% of the day</h3><p>The goal is ${s.level.goal}%. Look at what happened, then try again. Most people need a few tries.</p>`;
    h += `<table class="t"><tr><th></th><th>Balanced</th><th>Running cost per MWh</th><th>CO₂ per MWh</th></tr>${st.auto ? '' : line3('You', s)}${line3('Computer', e)}</table>`;
    const a = st.auto ? [] : advice(s); if (a.length) h += `<h3>${win ? 'To do even better' : 'What to change'}</h3><ul class="small">${a.join('')}</ul>`;
    if (!st.auto && win) h += '<p class="small"><b>Think about it:</b> can you do it again with less carbon dioxide? What happens to the cost?</p>';
    return h + row(btn('data-retry="1"', st.auto ? 'Run it myself' : 'Try again', win && !st.auto), st.auto ? '' : btn('data-watch="1"', 'Watch the computer do it', true), win && !st.auto ? (st.lv < 3 ? btn('data-nextlv="1"', 'Next day') : btn('data-mode="predict"', 'Next: predict and test')) : '');
  }

  // ---- 2. Predict and test -----------------------------------------------------------------
  const pA = planned({ solar: 1000, gas: 1000 }, 'ordinary'), pB = planned({ solar: 2000, gas: 1000 }, 'ordinary'), pC = planned({ solar: 2000, gas: 1000, battery: 600 }, 'ordinary'), pD = planned({ solar: 2000, gas: 1000, battery: 600 }, 'still'), pE = planned({ coal: 700, gas: 300 }, 'ordinary'), pF = planned({ solar: 700, gas: 300 }, 'ordinary');
  const g7 = p => Math.round(p.r.gas[76] / 10) * 10, gasDay = p => Math.round(p.r.total.made.gas / 100) * 100;
  const dayRound = (p, title, before) => ({ secs: 13, draw(g, s) { (s.p === 0 && before ? before : p).show(s.p === 0 ? (before ? 24 : 12) : s.p * 24, { title: s.p === 0 && before ? 'Before the change' : title }); } });
  const GRIDS = [['Solar farms, with gas at night', { solar: 1600, gas: 1100 }, COL.solar], ['Solar, wind and batteries, with gas for backup', { solar: 1200, wind: 1200, battery: 300, gas: 600 }, COL.wind], ['Only new coal stations', { coal: 1200 }, COL.coal]].map(([name, f, colour]) => ({ name, colour, r: M.testPlan(f) }));
  const cheap = GRIDS.map(g => Math.round(g.r.cost));
  const rounds = [
    { title: 'Double the solar', intro: `This region has 1000 MW of solar, 1000 MW of gas and a small hydro dam. At 7 pm, gas is making <b>${g7(pA)} MW</b>. The region builds another 1000 MW of solar.`, ask: 'how much gas will it need at 7 pm now?', go: 'Build it and run the day',
      options: [['half', 'About half as much'], ['same', 'About the same'], ['none', 'None']], right: 'same', ...dayRound(pB, 'With twice as much solar', pA),
      saw: `At 7 pm, gas still made ${g7(pB)} MW. Solar fell to zero before then. At midday there was far more solar than anyone could use, and it was wasted.`,
      why: [['dark', 'The Sun has set by 7 pm, so extra panels make nothing then'], ['weak', 'Solar panels don’t make much power', 'Look at midday. Solar made more than the whole region needed.'], ['grow', 'People used twice as much power', 'The white line is the same in both graphs.']], whyRight: 'dark',
      because: `Twice as many panels at night still make zero. Over the whole day, gas use only fell from ${r0(gasDay(pA))} to ${r0(gasDay(pB))} MWh. More solar helps in the day, but not at the evening peak.` },
    { title: 'Add a big battery', intro: 'Same region, with 2000 MW of solar. Now it adds a 600 MW battery that can run for 4 hours.', ask: 'what will happen to the gas used in the evening?', go: 'Add the battery and run the day',
      options: [['more', 'It will go up, because the battery uses power'], ['same', 'It won’t change'], ['less', 'It will go down']], right: 'less', ...dayRound(pC, 'With a 600 MW battery', pB),
      saw: `At 7 pm, gas made ${g7(pC)} MW, down from ${g7(pB)} MW. The purple part is the battery.`, whyAsk: 'where did the evening power come from?',
      why: [['made', 'The battery made new energy', 'A battery can’t make energy. Look at what it was doing at midday.'], ['store', 'From solar power that was spare at midday'], ['coal', 'From coal at night', 'This region has no coal.']], whyRight: 'store',
      because: 'The battery stored spare midday solar as chemical energy and gave it back in the evening. It returned about 85% of what went in. The rest was wasted as heat.' },
    { title: 'A still, cloudy week', intro: 'The same grid: 2000 MW of solar, the 600 MW battery, hydro and gas. But now it is winter, and it has been cloudy for days.', ask: 'how will the evening be supplied?', go: 'Run the cloudy day',
      options: [['bat', 'Mostly by the battery'], ['gas', 'Mostly by gas'], ['sun', 'Mostly by solar']], right: 'gas', ...dayRound(pD, 'Cloudy winter day'),
      saw: `Gas made ${g7(pD)} MW at 7 pm, and it ran all day and all night.`, whyAsk: 'why didn’t the battery help much?',
      why: [['cold', 'Batteries don’t work in winter', 'Cold makes them slightly worse, but that isn’t the main reason. Was there any spare solar?'], ['small', 'There was hardly any spare solar to charge it'], ['old', 'The battery was worn out', 'It is the same battery as before.']], whyRight: 'small',
      because: 'A battery covers hours, not cloudy weeks. For long gaps, a grid needs something else: wind farms spread over a big area, power from other states, large hydro storage, or some gas for backup.' },
    { title: 'Swap coal for solar', intro: 'This region has 700 MW of coal, 300 MW of gas and a small hydro dam. The lights stay on all day. It closes the coal station and builds a solar farm of the same size: <b>700 MW</b>.', ask: 'will the lights stay on?', go: 'Swap them and run the day',
      options: [['yes', 'Yes, because 700 MW is 700 MW'], ['peak', 'Only the evening peak will be a problem'], ['long', 'No, there won’t be enough for most of the day and night']], right: 'long', ...dayRound(pF, 'With 700 MW of solar in place of coal', pE),
      saw: `The red part is power that people needed but didn’t get. They were short for about ${Math.round(pF.r.total.hours)} hours out of 24.`,
      why: [['full', 'Solar only reaches full power around midday, and makes nothing at night'], ['break', 'The solar farm broke down', 'It worked perfectly. Look at its shape on the graph.'], ['wires', 'Solar power can’t travel along wires', 'It uses the same wires as coal power.']], whyRight: 'full',
      because: `The number on a power station is the <b>most</b> it can make. In a day, the coal station made ${r0(pE.r.total.made.coal)} MWh and the solar farm made ${r0(pF.r.total.made.solar)} MWh. To replace coal you need several times as much solar, plus wind and storage.` },
    { title: 'Cheapest source, cheapest grid?', intro: 'Solar is the cheapest source of new electricity in Australia. Here are three grids. Each one keeps the lights on in our region <b>all year</b>. The cost includes building everything.', ask: 'which whole grid costs the least?', go: 'Add up the costs', secs: 3,
      options: GRIDS.map((g, i) => [String(i), g.name]), right: '1',
      draw(g, s) { box(40, 90, 920, 430, 16, CARD); text('Cost of the whole grid, for each MWh used', 500, 130, 23, '#fff', 'center', 800); GRIDS.forEach((o, i) => { const y = 200 + i * 105, w = 640 * o.r.cost / 200 * s.p; text(o.name, 80, y - 26, 20, '#fff', 'left', 700); box(80, y - 8, Math.max(4, w), 34, 6, o.colour); text(s.over ? `$${Math.round(o.r.cost)}   (${r0(o.r.co2)} kg of CO₂)` : '?', 80 + w + 14, y + 10, 21, s.over ? '#fff' : GOLD, 'left', 800); }); text('New power lines are not included. They would add most to the grids with solar and wind.', 500, 560, 18, PALE); },
      saw: `The mix was cheapest at about $${cheap[1]}. Solar with gas every night and new coal ${cheap[0] === cheap[2] ? `both cost about $${cheap[0]}` : `cost $${cheap[0]} and $${cheap[2]}`}.`, whyAsk: 'why didn’t the mostly solar grid win?',
      why: [['sun', 'Sunlight is expensive', 'Sunlight is free. Which fuel does this grid burn every night?'], ['night', 'It has to burn expensive gas every night'], ['panels', 'Solar panels cost more to build than coal stations', 'Per MW, solar costs less than a quarter as much to build.']], whyRight: 'night',
      because: 'Solar is cheapest <b>while the Sun shines</b>. A whole grid also has to pay for the other hours. Wind often blows at night, and the battery covers the peak, so the mix burns much less gas.' },
  ];

  // ---- 3. Plan a grid ----------------------------------------------------------------------
  const GOALS = [
    { name: 'Lights on', text: 'Keep the lights on through all three days.', test: r => r.ok },
    { name: 'Cleaner', text: 'Lights on, with less than <b>300 kg</b> of CO₂ per MWh. That is about half of what Australia’s main grid gives off now.', co2: 300, test: r => r.ok && r.co2 < 300 },
    { name: 'Clean and affordable', text: 'Lights on, less than <b>150 kg</b> of CO₂ per MWh, and a cost under <b>$145</b> per MWh.', co2: 150, cost: 145, test: r => r.ok && r.co2 < 150 && r.cost < 145 },
    { name: 'Nearly zero', text: 'Lights on, with less than <b>60 kg</b> of CO₂ per MWh. What does the last bit cost?', co2: 60, test: r => r.ok && r.co2 < 60 },
  ];
  const LIMITS = { coal: [1200, 100], gas: [1200, 100], solar: [3000, 100], wind: [3000, 100], battery: [1200, 100], nuclear: [1200, 100] };
  const pl = { goal: Math.max(1, Math.min(4, +q.get('goal') || 1)) - 1, f: { coal: 700, gas: 200, solar: 300, wind: 0, battery: 0, nuclear: 0 }, nuke: false, p: 0, on: false, r: null, tested: null, log: [], won: {} };
  const DN = Object.keys(M.DAYS);
  const planMode = {
    draw(dt) {
      if (pl.on) { pl.p = Math.min(1, pl.p + dt / 5); if (pl.p >= 1) { pl.on = false; const o = { f: Object.assign({}, pl.f), r: pl.r }; pl.log = pl.log.concat(o).slice(-12); GOALS.forEach((g, i) => { if (g.test(pl.r)) pl.won[i] = true; }); G.render(); } }
      text('Your grid on three different days', 500, 22, 21, GOLD, 'center', 800);
      let max = 1500; if (pl.r) DN.forEach(d => pl.r.days[d].t.forEach((_, i) => { max = Math.max(max, S.ORDER.reduce((a, k) => a + pl.r.days[d][k][i], 0)); })); max = Math.ceil(max / 500) * 500;
      DN.forEach((d, i) => { const x = 16 + i * 326; if (pl.r && !pl.r.rows) { pl.r.rows = {}; DN.forEach(e => { pl.r.rows[e] = S.rowsOf(pl.r.days[e]); }); } S.dayGraph({ x, y: 42, w: 316, h: 236, small: true, rows: pl.r ? pl.r.rows[d] : [], demand: t => M.demand(d, t), from: 0, to: 24, max, until: pl.p * 24, title: M.DAYS[d].name });
        if (pl.r && !pl.on) { const h = pl.r.days[d].total.hours; S.pill(h ? `lights out for ${h < 1 ? 'under 1 hour' : h < 1.75 ? 'about 1 hour' : Math.round(h) + ' hours'}` : 'lights on all day', x + 178, 88, 15, h ? '#fff' : GREEN, h ? 'rgba(190,40,32,.95)' : undefined); } });
      S.legend(S.ORDER.filter(k => (k === 'hydro' ? M.HYDRO.mw : pl.f[k]) > 0), 30, 294, 112, [['no power', RED]]);
      money3(); scatter();
    },
    side() {
      const g = GOALS[pl.goal], f = pl.f, off = pl.on, r = pl.r && !pl.on && pl.p >= 1 ? pl.r : null;
      let h = `<h2>Plan a grid</h2>${chips('goal', pl.goal, GOALS.map((x, i) => [i, `${i + 1}. ${x.name}${pl.won[i] ? ' ✓' : ''}`]), { off })}<p><b>Goal:</b> ${g.text}</p>`;
      if (r) {
        const bad = DN.filter(d => r.days[d].total.hours > 0);
        if (g.test(r)) h += `<div class="done"><h3>Well done: goal ${pl.goal + 1} met.</h3><p>${[`About ${Math.round(r.renewable * 100)}% of the energy came from sources that don’t burn fuel. Can you make it cleaner?`, 'You more than halved the emissions of new coal. Which source did the most work?', 'Most of the energy came from the wind and Sun, with a battery and some gas for backup. CSIRO’s GenCost report also finds that a grid based on renewables, with storage and some backup, is the lowest-cost choice for Australia.', `Compare this with your goal 3 plan. The last bit of gas is the most expensive to replace, because the extra stations are only needed on a few bad days.`][pl.goal]}</p></div>`;
        else { const tips = []; if (bad.length) tips.push(bad.includes('still') && !bad.includes('heat') ? 'The lights went out in the still, cloudy week. Solar and wind make very little then, so what else can run for days?' : bad.length === 1 && bad[0] === 'heat' ? 'The lights went out in the heatwave. Demand reaches 1200 MW, and the hardest time is just after sunset.' : 'The lights went out. Look for red on the graphs. What time is it, and which sources work then?'); if (g.co2 && r.co2 >= g.co2) tips.push(f.coal ? 'Emissions are too high. Coal gives off the most, so what could take its place?' : 'Emissions are too high. More wind helps at night, and a battery saves spare solar for the evening. Both cut the gas you burn.'); if (g.cost && r.cost >= g.cost) tips.push(r.waste > 2500 ? 'It costs too much. A lot of power is wasted, so you have paid for more than you need.' : 'It costs too much. Are you paying for stations that hardly run? You also pay for all the gas you burn.'); h += fb('bad', tips.join(' ')); }
      }
      const s = (k, note) => slider(k, f[k], 0, LIMITS[k][0], LIMITS[k][1], `${S.NAME(k)}${note || ''}`, `${f[k]} MW`, null, off);
      h += s('solar') + s('wind') + s('battery', ' (lasts 4 hours)') + s('gas') + s('coal') + (pl.nuke ? s('nuclear') + '<p class="small muted">Nuclear power stations are banned in Australia by federal law. This shows what one would do if the law changed.</p>' : '');
      h += '<p class="small muted">The region also has an old 200 MW hydro dam. It is always included.</p>';
      h += row(btn('data-test="1"', off ? 'Watch the graphs…' : 'Test my grid', false, off), pl.nuke ? '' : btn('data-nuke="1"', 'Extension: add nuclear', true, off));
      if (r && g.test(r)) h += row(pl.goal < 3 ? btn('data-nextgoal="1"', 'Next goal') : btn('data-mode="choose"', 'Next: choose a source'));
      return h;
    },
    input(el) { const k = el.id.slice(2); if (pl.on || !(k in pl.f)) return; pl.f[k] = +el.value; el.parentNode.querySelector('b').textContent = `${pl.f[k]} MW`; pl.r = null; pl.p = 0; },
    click(d) {
      if (pl.on) return;
      if (d.goal !== undefined) pl.goal = +d.goal; if (d.nextgoal) pl.goal++; if (d.nuke) pl.nuke = true;
      if (d.test) { pl.r = M.testPlan(pl.f); pl.p = 0; pl.on = true; }
    },
  };
  function money3() {
    const r = pl.r && !pl.on && pl.p >= 1 ? pl.r : null, g = GOALS[pl.goal]; box(16, 314, 470, 316, 14, CARD);
    text('Averaged over a year', 34, 338, 17, GOLD, 'left', 800); if (!r) { text(pl.on ? 'Testing…' : 'Choose your sources, then press “Test my grid”', 251, 470, 18, PALE); return; }
    const gauge = (y, name, v, max, label, limit, colour) => { text(name, 34, y, 17, '#fff', 'left', 700); text(label, 468, y, 20, '#fff', 'right', 800); box(34, y + 16, 434, 18, 5, '#2a4055'); box(34, y + 16, Math.max(3, 434 * Math.min(1, v / max)), 18, 5, colour); if (limit) { const x = 34 + 434 * limit / max; line([[x, y + 10], [x, y + 40]], '#fff', 3); text('goal', x, y + 50, 14, '#fff'); } };
    gauge(372, 'Cost per MWh (building and running)', r.cost, 300, `$${Math.round(r.cost)}`, g.cost, !g.cost || r.cost < g.cost ? '#2fae6c' : '#ffb03a'); gauge(442, 'CO₂ per MWh', r.co2, 900, `${r0(r.co2)} kg`, g.co2, !g.co2 || r.co2 < g.co2 ? '#2fae6c' : '#ffb03a');
    // where the money goes
    const f = Object.assign({ hydro: M.HYDRO.mw }, pl.f), parts = S.ORDER.map(k => [k, f[k] * M.SOURCES[k].day + DN.reduce((a, d) => a + M.WEIGHT[d] * r.days[d].total.made[k], 0) * M.SOURCES[k].run]).filter(p => p[1] > 0), sum = parts.reduce((a, p) => a + p[1], 0); text('Where the money goes', 34, 526, 17, '#fff', 'left', 700); let x = 34; parts.forEach(([k, v]) => { const w = 434 * v / sum; box(x, 542, Math.max(1, w - 2), 34, 3, COL[k]); if (w > 62) text(S.NAME(k), x + w / 2, 559, 14, '#10202c', 'center', 800); x += w; });
    text(`Power wasted: ${r0(r.waste)} MWh on an average day`, 34, 604, 15, PALE, 'left', 600);
  }
  function scatter() {
    const x = 496, y = 314, w = 488, h = 316, L = x + 62, R = x + w - 20, T = y + 44, B = y + h - 48, X = v => L + (R - L) * Math.min(1, v / 900), Y = v => B - (B - T) * Math.min(1, Math.max(0, (v - 100) / 200)), g = GOALS[pl.goal]; box(x, y, w, h, 14, CARD); text('Your plans so far', x + 16, y + 24, 17, GOLD, 'left', 800); text('● lights on', x + w - 160, y + 24, 14, GREEN, 'right', 700); text('● lights out', x + w - 20, y + 24, 14, '#ff9c92', 'right', 700);
    if (g.co2) { const c = G.ctx, top = g.cost ? Y(g.cost) : T; c.fillStyle = 'rgba(47,174,108,.28)'; c.fillRect(L, top, X(g.co2) - L, B - top); text('goal', (L + X(g.co2)) / 2, top + 14, 14, GREEN, 'center', 800); }
    [100, 150, 200, 250, 300].forEach(v => { line([[L, Y(v)], [R, Y(v)]], 'rgba(255,255,255,.1)', 1); text(`$${v}`, L - 8, Y(v), 13, PALE, 'right'); }); [0, 300, 600, 900].forEach(v => text(String(v), X(v), B + 15, 13, PALE)); line([[L, T], [L, B], [R, B]], '#a9c6d8', 1.5); text('CO₂ (kg per MWh)', (L + R) / 2, B + 35, 15, PALE, 'center', 700);
    G.ctx.save(); G.ctx.translate(x + 14, (T + B) / 2); G.ctx.rotate(-Math.PI / 2); text('Cost per MWh', 0, 0, 14, PALE, 'center', 700); G.ctx.restore();
    pl.log.forEach((o, i) => { const px = X(o.r.co2), py = Y(o.r.cost), last = i === pl.log.length - 1; if (last) dot(px, py, 12, '#fff'); dot(px, py, 9, o.r.ok ? '#2fae6c' : '#e0574b'); });
    if (!pl.log.length) text('Each grid you test will be a dot', (L + R) / 2, (T + B) / 2, 17, PALE);
  }

  // ---- 4. Choose a source ------------------------------------------------------------------
  // Each case shows its place in the picture, and what the chosen option would do to the graph or the place.
  const place = o => (g, s) => { const p = s.pick && o.pics[s.pick]; S.world({ y: 56, h: 360, t: o.t, sun: o.sun === undefined ? 0.8 : o.sun, meter: false, fleet: p ? p.fleet : o.fleet || {}, now: Object.assign({ demand: o.need, short: 0, over: 0, raw: 0 }, p ? p.now : o.now) }); box(60, 440, 880, 160, 14, CARD); if (!p) { text('Choose an answer to see what it would do', 500, 520, 21, PALE); return; } p.say.forEach((v, i) => text(v, 500, 488 + i * 40, 22, i ? PALE : s.ok ? GREEN : GOLD, 'center', i ? 600 : 800)); };
  const list = [
    { title: 'Hot evening', story: 'It is <b>6 pm</b> on a hot day. Demand has jumped, and the region needs another <b>300 MW</b> within half an hour. The battery is flat and there has been a drought, so the dam is almost empty.', ask: 'What should you turn on?',
      options: [['A coal station that has been switched off', 'A cold coal station needs about 12 hours to heat its boiler and start. The evening would be over.', false, 'coal'], ['More solar', 'You can’t turn up the Sun, and at 6 pm it is nearly gone.', false, 'solar'], ['A gas station', 'Gas can go from off to full power in under half an hour. It costs a lot to run and gives off carbon dioxide, so it is best kept for times like this.', true, 'gas']],
      draw: (g, s) => quiet(place({ t: 18, need: 1200, pics: { coal: { fleet: { coal: 700 }, now: { coal: 0, short: 300 }, say: ['Still cold at 6:30 pm', 'It would be ready at about 6 am'] }, solar: { fleet: { solar: 700 }, now: { solar: 15, short: 290 }, say: ['Almost no sunlight left', 'The panels make very little'] }, gas: { fleet: { gas: 500 }, now: { gas: 300 }, say: ['300 MW in under half an hour', 'The lights stay on'] } } }))(g, s) },
    { title: 'Too much sunshine', story: 'It is <b>midday</b> in spring. It is mild, so few people use heating or cooling. Solar is making <b>400 MW more</b> than the region needs.', ask: 'What is the best thing to do with the extra power?',
      options: [['Leave it in the wires until tonight', 'Wires can’t store energy. The extra power would push the grid out of balance right away.', false, 'wires'], ['Pump water uphill into a dam, or charge batteries', 'Both store the energy for the evening. Pumped hydro stores it as gravitational potential energy, and batteries store it as chemical energy.', true, 'store'], ['Switch off some solar farms', 'This works, and grid operators do it when they have to. But it throws away clean energy that has almost no running cost. Is there a way to keep it?', false, 'off']],
      draw: place({ t: 12, need: 600, fleet: { solar: 1200 }, now: { solar: 1000, over: 400 }, pics: { wires: { fleet: { solar: 1200 }, now: { solar: 1000, over: 400 }, say: ['The grid is out of balance', 'Power stations shut themselves off'] }, store: { fleet: { solar: 1200, battery: 500, hydro: 200 }, now: { solar: 1000, battery: -400, soc: 900 }, say: ['400 MW goes into storage', 'About 80 to 85% of it comes back tonight'] }, off: { fleet: { solar: 1200 }, now: { solar: 600 }, say: ['The grid is balanced', '400 MW of clean power is wasted'] } } }) },
    { title: 'A windy island', story: 'A small island has <b>1600 people</b> and no cable to the mainland. It burns diesel for power. Shipping the diesel in costs a lot. The island is very <b>windy</b>.', ask: 'What would you build?',
      options: [['Wind turbines only, and remove the diesel generators', 'It would be cheap and clean on most days. But with no cable, a calm night would leave the whole island in the dark.', false, 'wind'], ['Wind, some solar and a battery, and keep the diesel for backup', 'This uses the island’s best resource and burns much less diesel. King Island in Bass Strait has a system like this.', true, 'mix'], ['A coal power station', 'Even a small coal station is far too big for 1600 people, and the coal would still have to be shipped in.', false, 'coal']],
      draw: place({ t: 21, need: 2, fleet: {}, now: {}, pics: { wind: { fleet: { wind: 2.5 }, now: { wind: 0, windAll: 0, short: 2 }, say: ['A calm night', 'No wind, no sun and no backup'] }, mix: { fleet: { wind: 2.5, solar: 1, battery: 1.5 }, now: { wind: 1, windAll: 1, battery: 1, soc: 4 }, say: ['A light breeze and the battery cover tonight', 'Diesel only runs when the battery is low'] }, coal: { fleet: { coal: 200 }, now: { coal: 80, over: 78 }, say: ['The lowest it can run is far too much', 'The island only needs about 2 MW'] } } }) },
    { title: 'The old coal station closes', story: 'A 1000 MW coal station is 45 years old and breaks down often. It will close <b>in five years</b>. It supplies power day and night.', ask: 'Which plan would replace it?',
      options: [['1000 MW of solar farms', 'You tested this one. Solar makes full power only around midday, so 1000 MW of solar makes much less energy than 1000 MW of coal, and none at night.', false, 'solar'], ['A nuclear power station', 'It would run day and night with no emissions while running. But nuclear power is banned in Australia now. Even if the law changed, planning and building one would take far longer than five years.', false, 'nuclear'], ['A mix of wind, solar, storage and some gas, with new power lines', 'Each source covers another one’s weak times. It has problems too: it needs a lot of land and new power lines, and the towns nearby must have a say.', true, 'mix']],
      draw: place({ t: 19.5, need: 900, fleet: { coal: 1000 }, now: { coal: 850 }, pics: { solar: { fleet: { solar: 1000 }, now: { solar: 0, short: 850 }, say: ['7:30 pm: the panels make nothing', 'The region goes dark'] }, nuclear: { fleet: { nuclear: 1000 }, now: { nuclear: 0, short: 850 }, say: ['Not ready in five years', 'It is banned now, and slow to build'] }, mix: { fleet: { wind: 1200, solar: 1200, battery: 400, gas: 400 }, now: { wind: 420, windAll: 420, battery: 280, soc: 1100, gas: 180 }, say: ['7:30 pm: wind, the battery and a little gas', 'In the day, solar does most of the work'] } } }) },
    { title: 'A partner for the wind', story: 'Tasmania gets most of its power from <b>hydro</b> dams, and it is building more <b>wind farms</b>. In a dry year, the dams get low.', ask: 'How can wind and hydro work together?',
      options: [['Run hydro at full power all the time and ignore the wind', 'The dams would empty faster, which is the problem in a dry year.', false, 'full'], ['Hold the water back when it’s windy, and use it when the wind drops', 'The dam works like a giant battery. Every hour of wind saves water for a calm day.', true, 'pair'], ['Only use wind in dry years', 'Wind power has no fuel cost, so it is useful every year. Calm days would still need something else too.', false, 'dry']],
      draw: place({ t: 10, need: 900, pics: { full: { fleet: { hydro: 900, wind: 600 }, now: { hydro: 900, windAll: 400, over: 300 }, say: ['Water is used up while the wind is wasted', 'The dam gets lower every day'] }, pair: { fleet: { hydro: 900, wind: 600 }, now: { hydro: 450, wind: 450, windAll: 450 }, say: ['The wind does half of the work', 'That water stays in the dam for later'] }, dry: { fleet: { hydro: 900, wind: 600 }, now: { hydro: 900, windAll: 0 }, say: ['The turbines stand still in wet years', 'Free energy is missed'] } } }) },
    { title: 'Don’t build anything', story: 'The evening peak is a problem for only a few hours a day. A town wants to lower its peak <b>without building a power station</b>.', ask: 'What would help the most?',
      options: [['Heat water and charge cars at midday, not in the evening', 'The same energy is used, but at a time when there is plenty of solar. The cheapest power station is the one you don’t have to build.', true, 'shift'], ['Turn off the street lights', 'Modern LED street lights use very little of the total, and people need them to be safe.', false, 'street'], ['Ask everyone to cook dinner at 7 pm', 'If everybody uses power at the same time, the peak gets higher.', false, 'cook']],
      draw(g, s) { const D = t => M.demand('ordinary', t), bump = (t, m, w) => Math.exp(-Math.pow((t - m) / w, 2)), f = Math.min(1, s.t / 1.2), alt = { shift: t => D(t) - 170 * bump(t, 19, 2.4) + 170 * bump(t, 12.5, 2.4), street: t => D(t) - (t > 18.5 || t < 5.5 ? 8 : 0), cook: t => D(t) + 130 * bump(t, 19, 1) - 65 * bump(t, 16.6, 1) - 65 * bump(t, 21.4, 1) }[s.pick]; const gr = S.dayGraph({ x: 60, y: 60, w: 880, h: 400, rows: [], demand: t => (alt ? D(t) + (alt(t) - D(t)) * f : D(t)), from: 0, to: 24, max: 1250, title: 'Demand through the day (dashed line: before)' }); const pts = []; for (let t = 0; t <= 24; t += 0.25) pts.push([gr.X(t), gr.Y(D(t))]); line(pts, GOLD, 2.5, [7, 6]); box(60, 480, 880, 120, 14, CARD); const say = { shift: ['The peak is about 170 MW lower', 'Midday demand is higher, when solar is strongest'], street: ['The peak hardly changes', 'It is about 1% lower'], cook: ['The peak is higher', 'You would need more power stations'] }[s.pick]; if (say) say.forEach((v, i) => text(v, 500, 520 + i * 40, 22, i ? PALE : s.ok ? GREEN : GOLD, 'center', i ? 600 : 800)); else text('Choose an answer to see what it would do', 500, 540, 21, PALE); } },
  ];

  // ---- 5. Work it out ----------------------------------------------------------------------
  const cards = (items, y, open) => { const w = 260, x0 = 500 - (items.length * (w + 20) - 20) / 2; items.forEach(([a, b], i) => { const last = i === items.length - 1; box(x0 + i * (w + 20), y, w, 112, 12, CARD); text(a, x0 + i * (w + 20) + w / 2, y + 32, 19, PALE); text(last && !open ? '?' : b, x0 + i * (w + 20) + w / 2, y + 74, 27, last ? (open ? GREEN : GOLD) : '#fff', 'center', 800); }); };
  const PICQ = [{ wind: 100, now: { wind: 80, windAll: 80 }, t: 15 }, { battery: 400, now: { battery: 300, soc: 1000 }, t: 19 }, { coal: 500, wind: 400, now: { coal: 400, wind: 200, windAll: 200 }, t: 19 }, null, { coal: 700, gas: 500, now: { coal: 400, gas: 200 }, t: 21 }, { solar: 400, now: { solar: 380 }, t: 12.5 }];
  const withPicture = (make, i) => r => { const x = make(r), p = PICQ[i] || (/coal power/.test(x.story) ? { coal: 500, now: { coal: 400 }, t: 19 } : { gas: 500, now: { gas: 400 }, t: 19 }), fleet = Object.assign({}, p); delete fleet.now; delete fleet.t; x.draw = (g, s) => { S.world({ y: 56, h: 330, t: p.t, sun: 0.8, meter: false, fleet, now: Object.assign({ demand: 800, short: 0, over: 0, raw: 0 }, p.now), }); cards(x.cards, 410, s.solved); text(x.rule, 500, 572, 25, GOLD, 'center', 800); }; return x; };
  const quiet = f => (...a) => { const on = G.on; G.on = n => (n === 'numbers' ? false : on(n)); try { return f(...a); } finally { G.on = on; } }; // the pictures here shouldn't show other numbers
  const eg = (items, rule, open) => quiet(() => { S.world({ y: 56, h: 330, t: 19, sun: 0.8, meter: false, fleet: { gas: 200 }, now: { gas: 150, demand: 800, short: 0, over: 0 } }); cards(items, 410, open); text(rule, 500, 572, 25, GOLD, 'center', 800); });
  const help = [
    { t: 'The question', p: '<p>A gas station makes a steady <b>150 MW</b> for <b>4 hours</b>. It gives off <b>0.57 tonnes</b> of carbon dioxide for each MWh. How much carbon dioxide does it give off?</p><p>There are two steps: find the energy, then the carbon dioxide.</p>', fig: eg([['power', '150 MW'], ['time', '4 h'], ['CO₂', '?']], 'energy first, then CO₂') },
    { t: 'Step 1: find the energy', p: '<p><b>Power</b> (MW) tells you how fast energy is made. <b>Energy</b> (MWh) tells you how much is made altogether.</p><p>Energy = power × time = 150 × 4 = <b>600 MWh</b></p><p><i>Think of a tap: power is how fast the water runs, and energy is how much ends up in the bucket.</i></p>', fig: eg([['power', '150 MW'], ['time', '4 h'], ['energy', '600 MWh']], '150 × 4 = 600 MWh', true), ask: ['What would it make in 2 hours?', ['300 MWh', '600 MWh', '75 MWh'], 0, 'Half the time makes half the energy.'] },
    { t: 'Step 2: find the carbon dioxide', p: '<p>Each MWh gives off 0.57 tonnes.</p><p>600 × 0.57 = <b>342 tonnes</b></p><p><b>Check:</b> 0.57 is a bit more than half, and 342 is a bit more than half of 600.</p>', fig: eg([['energy', '600 MWh'], ['CO₂ per MWh', '0.57 t'], ['CO₂', '342 t']], '600 × 0.57 = 342 tonnes', true) },
  ];
  const numbers = P.numbers({ title: 'Work it out', make: M.QUESTIONS.map(withPicture), done: ['you can do the calculations grid engineers do', 'Start again for new numbers.'], next: ['Back to running the grid', 'run'] }), nd = numbers.draw; numbers.draw = quiet(nd);

  G.start({ modes: {
    start: tab(intro, ['Start: run the grid', 'data-mode="run"']),
    run: runMode,
    predict: P.predict({ title: 'Predict and test', rounds, done: ['you have tested five ideas about power grids', 'Sources work at different times, so what matters is how they fit together.'], next: ['Next: plan a grid', 'plan'] }),
    plan: planMode,
    choose: P.cases({ title: 'Choose a source', word: 'Case', list, done: ['you have matched sources to six jobs', 'The best source depends on the place, the time of day and what is already there.'], next: ['Next: work it out', 'numbers'] }),
    numbers: withHelp(numbers, help),
  } });
  // The panel is rebuilt after a slider is let go. Put the keyboard focus back on it.
  document.addEventListener('change', e => { if (e.target.type === 'range') { const el = document.getElementById(e.target.id); if (el) el.focus(); } });
})();
