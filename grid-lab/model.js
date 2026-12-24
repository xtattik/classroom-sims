// Power Grid Lab: the numbers only (no drawing). Stage 5 Physics, energy sources (EGY-04, 05, 06, 14, 15, 16).
//
// A made-up region of about 800 000 people. Power is in MW, energy in MWh, time in hours after midnight.
//
// Costs, 2026 Australian dollars. day = dollars per MW per day for owning it (building cost paid off, plus upkeep),
// run = dollars per MWh made (fuel and wear). The building costs are the ones on the Stage 5 power sources pages
// (CSIRO GenCost 2026-27 draft), paid off at 7% interest. With normal use each source lands inside the GenCost
// cost range on those pages. tests/model.test.js checks this.
// Battery: about $480 per kWh to build (Modo Energy, 2026), 4 hours of storage, 20 years.
// Hydro is an old dam that is already paid off. Its cost is an estimate.
//
// Emissions while running, in kg of CO2 per MWh. Coal: NSW black coal stations, 860 to 880. Gas: open cycle turbine,
// 11.1 GJ/MWh x 51.5 kg/GJ. Coal limits: lowest steady output about 42%, 12 hours to start cold; gas starts in under half an
// hour (ElectraNet and Aurecon, 2020). How fast coal changes is a teaching value, slower than the best stations.
(function (root) {
  'use strict';
  const SOURCES = {
    coal: { name: 'Coal', day: 1700, run: 45, co2: 870, min: 0.4, ramp: 0.2 },
    nuclear: { name: 'Nuclear', day: 3900, run: 12, co2: 0, min: 0.5, ramp: 0.2 },
    solar: { name: 'Solar', day: 390, run: 0, co2: 0 },
    wind: { name: 'Wind', day: 880, run: 0, co2: 0 },
    hydro: { name: 'Hydro', day: 200, run: 5, co2: 0 },
    battery: { name: 'Battery', day: 500, run: 0, co2: 0 },
    gas: { name: 'Gas', day: 540, run: 155, co2: 570 },
  };
  const EFF = 0.85, HOURS = 4, RESERVE = 0.05;           // battery round trip, hours of storage, automatic balancing
  const HYDRO = { mw: 200, mwh: 1000 };                  // the region's one dam: power, and water for a day

  // Each day: demand every 2 hours from midnight, share of full wind power every 4 hours, how sunny it is.
  const DAYS = {
    ordinary: { name: 'Ordinary day', demand: [600, 560, 560, 720, 800, 750, 720, 740, 830, 950, 850, 700], wind: [0.5, 0.45, 0.38, 0.35, 0.42, 0.5], sun: 0.8, rise: 6, set: 18.5 },
    still: { name: 'Still, cloudy winter week', demand: [680, 640, 650, 860, 900, 830, 790, 800, 930, 1040, 950, 790], wind: [0.08, 0.06, 0.06, 0.08, 0.1, 0.1], sun: 0.3, rise: 7, set: 17 },
    heat: { name: 'Heatwave', demand: [740, 680, 670, 750, 860, 960, 1050, 1130, 1190, 1200, 1080, 880], wind: [0.4, 0.35, 0.28, 0.22, 0.2, 0.32], sun: 0.88, rise: 5.5, set: 19.5 },
  };
  const WEIGHT = { ordinary: 0.65, still: 0.15, heat: 0.2 }; // share of the year, for the average cost and emissions

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // A smooth curve through points spread evenly over a day that repeats.
  function curve(pts, t) {
    const n = pts.length, x = (((t % 24) + 24) % 24) / 24 * n, i = Math.floor(x), f = x - i, p = k => pts[(i + k + n) % n];
    return p(0) + 0.5 * f * (p(1) - p(-1) + f * (2 * p(-1) - 5 * p(0) + 4 * p(1) - p(2) + f * (3 * (p(0) - p(1)) + p(2) - p(-1))));
  }
  const demand = (d, t) => curve(DAYS[d].demand, t);
  const windShare = (d, t) => clamp(curve(DAYS[d].wind, t), 0, 1);
  const sunShare = (d, t) => { const o = DAYS[d], h = ((t % 24) + 24) % 24; return h <= o.rise || h >= o.set ? 0 : o.sun * Math.pow(Math.sin(Math.PI * (h - o.rise) / (o.set - o.rise)), 1.25); };

  // ---- Planning: a computer runs a fleet for a whole day as well as it can ------------------
  // fleet: { coal, nuclear, solar, wind, hydro, water, battery, gas } in MW (water in MWh; battery holds 4 hours).
  const N = 96, DT = 0.25;
  const wrap = i => (i % N + N) % N;
  // Slow stations: follow what is needed, but start moving early enough to get there.
  function slow(need, cap, s) {
    if (!cap) return need.map(() => 0);
    const want = need.map(v => clamp(v, s.min * cap, cap)), step = s.ramp * cap * DT;
    return want.map((_, i) => { let best = 0; for (let k = -N / 2; k < N / 2; k++) best = Math.max(best, want[wrap(i + k)] - step * Math.abs(k)); return best; });
  }
  // Use limited energy to cut the highest parts of "gap" down to one level. Returns the output at each step.
  function shave(gap, power, energy) {
    let lo = 0, hi = Math.max(0, ...gap); const out = L => gap.map(g => clamp(g - L, 0, power)), used = L => out(L).reduce((a, b) => a + b, 0) * DT;
    if (used(0) <= energy) return out(0);
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (used(m) > energy) lo = m; else hi = m; }
    return out(hi);
  }
  // Battery over the same day repeated until it settles. spare = power it may charge from. Returns null if it runs flat.
  function store(gap, spare, power, L) {
    const cap = power * HOURS; let soc = cap / 2, before = -1, flat = false; const out = new Array(N), level = new Array(N);
    for (let day = 0; day < 12 && Math.abs(soc - before) > 0.5; day++) {
      before = soc; flat = false;
      for (let i = 0; i < N; i++) {
        const want = clamp(gap[i] - L, 0, power);
        if (want > 0) { const give = Math.min(want, soc / DT); if (give < want - 0.01) flat = true; out[i] = give; soc -= give * DT; }
        else { const take = Math.min(spare[i], power, (cap - soc) / (EFF * DT)); out[i] = -take; soc += take * EFF * DT; }
        level[i] = soc;
      }
    }
    return { out, level, flat: flat || soc < before - 0.5 };       // slowly running down counts as running flat
  }
  function battery(gap, spare, power) {
    if (!power) return { out: gap.map(() => 0), level: gap.map(() => 0) };
    let lo = 0, hi = Math.max(1, ...gap), best = store(gap, spare, power, hi);
    const zero = store(gap, spare, power, 0); if (!zero.flat) return zero;
    for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2, r = store(gap, spare, power, m); if (r.flat) lo = m; else { hi = m; best = r; } }
    return best;
  }
  function runDay(fleet, d) {
    const f = Object.assign({ coal: 0, nuclear: 0, solar: 0, wind: 0, hydro: HYDRO.mw, water: HYDRO.mwh, battery: 0, gas: 0 }, fleet);
    const T = Array.from({ length: N }, (_, i) => i * DT), D = T.map(t => demand(d, t)), S0 = T.map(t => f.solar * sunShare(d, t)), W0 = T.map(t => f.wind * windShare(d, t));
    let best = null;
    // First try charging only from power that would be wasted. If that leaves people short, charge from spare coal, nuclear and gas too.
    for (const help of [0, 1, 2]) {
      const net = T.map((_, i) => D[i] - S0[i] - W0[i]), nuke = slow(net, f.nuclear, SOURCES.nuclear), net2 = net.map((v, i) => v - nuke[i]), coal = slow(net2, f.coal, SOURCES.coal);
      const net3 = net2.map((v, i) => v - coal[i]), gap = net3.map(v => Math.max(0, v)), spill = net3.map(v => Math.max(0, -v));
      const roomC = coal.map(v => (help ? f.coal - v : 0)), roomN = nuke.map(v => (help ? f.nuclear - v : 0)), roomG = gap.map(v => (help > 1 ? Math.max(0, f.gas - v) : 0));
      const wat = shave(gap, f.hydro, f.water), gap2 = gap.map((v, i) => v - wat[i]);
      const bat = battery(gap2, spill.map((v, i) => v + roomN[i] + roomC[i] + roomG[i]), f.battery);
      const r = { t: T, demand: D, solar: S0.slice(), wind: W0.slice(), nuclear: nuke, coal, hydro: wat, battery: [], charge: [], gas: [], short: [], waste: [], level: bat.level };
      for (let i = 0; i < N; i++) {
        const give = Math.max(0, bat.out[i]); let take = Math.max(0, -bat.out[i]), left = take - Math.min(take, spill[i]);
        const n = Math.min(left, roomN[i]); r.nuclear[i] += n; left -= n; const c = Math.min(left, roomC[i]); r.coal[i] += c; left -= c;
        const g = Math.min(f.gas, Math.max(0, gap2[i] - give) + left); r.gas[i] = g; r.battery[i] = give; r.charge[i] = take;
        const made = r.solar[i] + r.wind[i] + r.nuclear[i] + r.coal[i] + r.hydro[i] + give + g, bal = made - D[i] - take;
        r.short[i] = Math.max(0, -bal); r.waste[i] = Math.max(0, bal);
      }
      r.total = total(r, f); if (!best || r.total.short < best.total.short - 1) best = r; if (best.total.short < 1) break;
    }
    return best;
  }
  const sum = a => a.reduce((x, y) => x + y, 0) * DT;
  function total(r, f) {
    const made = {}; let cost = 0, co2 = 0;
    for (const k in SOURCES) { made[k] = sum(r[k]); cost += (f[k] || 0) * SOURCES[k].day + made[k] * SOURCES[k].run; co2 += made[k] * SOURCES[k].co2 / 1000; }
    const need = sum(r.demand), short = sum(r.short); let hours = 0; r.short.forEach((s, i) => { if (s > 0.01 * r.demand[i]) hours += DT; });
    return { made, need, short, hours, waste: sum(r.waste), cost, co2, served: need - short };
  }
  // A plan tested on all three days. cost in $ per MWh used, co2 in kg per MWh used.
  function testPlan(fleet) {
    const days = {}; let cost = 0, co2 = 0, used = 0, need = 0, short = 0, waste = 0, clean = 0;
    for (const d in DAYS) { const r = days[d] = runDay(fleet, d), w = WEIGHT[d], t = r.total; cost += w * t.cost; co2 += w * t.co2; used += w * t.served; need += w * t.need; short += w * t.short; waste += w * t.waste; clean += w * (t.made.coal + t.made.gas); }
    return { days, ok: Object.values(days).every(r => r.total.hours === 0), cost: cost / used, co2: co2 * 1000 / used, short, waste, renewable: 1 - clean / need };
  }

  // ---- Running a day by hand ---------------------------------------------------------------
  const LEVELS = [
    { id: 1, goal: 95, name: 'Coal and gas', day: 'ordinary', fleet: { coal: 700, gas: 450, hydro: 0, water: 0 }, coal0: 520 },
    { id: 2, goal: 95, name: 'Solar and wind join in', day: 'ordinary', fleet: { coal: 700, gas: 550, solar: 600, wind: 300, hydro: 0, water: 0 }, coal0: 420 },
    { id: 3, goal: 95, name: 'Store it for later', day: 'ordinary', fleet: { coal: 350, gas: 450, solar: 1000, wind: 400, hydro: 200, water: 500, battery: 300 }, coal0: 300 },
    { id: 4, goal: 90, name: 'Heatwave', day: 'heat', fleet: { coal: 700, gas: 450, solar: 1100, wind: 400, hydro: 200, water: 1000, battery: 300 }, coal0: 420, trip: 16 },
  ];
  const FROM = 4, TO = 24;
  function startRun(level) {
    const f = level.fleet;
    return { level, f, t: FROM, coal: level.coal0, gas: clamp(demand(level.day, FROM) - level.coal0 - (f.wind || 0) * windShare(level.day, FROM), 0, f.gas), hydro: 0, water: f.water || 0, soc: (f.battery || 0) * HOURS * 0.3, battery: 0,
      cost: 0, co2: 0, need: 0, short: 0, over: 0, waste: 0, ok: 0, time: 0, log: [], tripped: false, done: false, made: { coal: 0, gas: 0, hydro: 0, battery: 0, solar: 0, wind: 0 } };
  }
  // c: the student's settings { coal, gas, hydro, battery } in MW. battery < 0 charges it. dt in hours.
  function step(s, c, dt) {
    if (s.done) return s;
    dt = Math.min(dt, TO - s.t); const f = s.f, d = s.level.day; s.t += dt;
    if (s.level.trip && s.t >= s.level.trip) s.tripped = true;
    const cap = s.tripped ? f.coal / 2 : f.coal, low = SOURCES.coal.min * cap, go = SOURCES.coal.ramp * f.coal * dt;
    s.coal = s.coal > cap ? cap : clamp(clamp(c.coal, low, cap), s.coal - go, s.coal + go);
    const fast = 3 * dt; s.gas = clamp(clamp(c.gas, 0, f.gas), s.gas - fast * f.gas, s.gas + fast * f.gas);
    s.hydro = Math.min(clamp(c.hydro || 0, 0, f.hydro || 0), s.water / dt); s.water -= s.hydro * dt;
    const P = f.battery || 0, full = P * HOURS, want = clamp(c.battery || 0, -P, P);
    s.battery = want > 0 ? Math.min(want, s.soc / dt) : Math.max(want, -(full - s.soc) / (EFF * dt)); s.soc = clamp(s.soc - (s.battery > 0 ? s.battery : s.battery * EFF) * dt, 0, full);
    const D = demand(d, s.t), sun = (f.solar || 0) * sunShare(d, s.t), wind = (f.wind || 0) * windShare(d, s.t);
    const raw = s.coal + s.gas + s.hydro + s.battery + sun + wind - D, tol = RESERVE * D;
    // Too much: solar and wind are turned down first. What is left over is power nobody can use.
    const extra = Math.max(0, raw - tol), cut = Math.min(extra, sun + wind), share = sun + wind ? cut / (sun + wind) : 0;
    const now = { t: s.t, demand: D, coal: s.coal, gas: s.gas, hydro: s.hydro, battery: s.battery, solar: sun * (1 - share), wind: wind * (1 - share), sunAll: sun, windAll: wind, raw, waste: cut, over: extra - cut, short: Math.max(0, -raw - tol), soc: s.soc };
    now.state = now.short > 0 ? 'short' : now.over > 0 ? 'over' : now.waste > 1 ? 'waste' : 'ok';
    s.now = now; s.time += dt; s.need += D * dt; s.short += now.short * dt; s.over += now.over * dt; s.waste += cut * dt; if (now.state === 'ok' || now.state === 'waste') s.ok += dt;
    ['coal', 'gas', 'hydro', 'solar', 'wind'].forEach(k => { s.made[k] += now[k] * dt; s.cost += now[k] * dt * SOURCES[k].run; s.co2 += now[k] * dt * SOURCES[k].co2 / 1000; }); s.made.battery += Math.max(0, s.battery) * dt;
    const last = s.log[s.log.length - 1]; if (!last || s.t - last.t >= 0.1 || s.t >= TO) s.log.push(now);
    if (s.t >= TO - 1e-9) s.done = true;
    return s;
  }
  // The computer's settings for this moment, from its plan for the day.
  const plans = {};
  function pilot(s) {
    const L = s.level, f = s.f, id = L.id + (s.tripped ? 'b' : ''), p = plans[id] || (plans[id] = runDay(s.tripped ? Object.assign({}, f, { coal: f.coal / 2 }) : f, L.day)), i = wrap(Math.floor(s.t / DT)), ahead = wrap(i + 1), t = s.t + 0.02;
    const D = demand(L.day, t), free = (f.solar || 0) * sunShare(L.day, t) + (f.wind || 0) * windShare(L.day, t), cap = s.tripped ? f.coal / 2 : f.coal, coal = s.tripped ? cap : p.coal[ahead];
    let left = D - free - s.coal; const c = { coal, gas: 0, hydro: 0, battery: 0 };
    if (left < 0) { c.battery = Math.max(left, -(f.battery || 0)); return c; }
    c.battery = Math.min(left, f.battery || 0, p.battery[i]); left -= c.battery; c.hydro = Math.min(left, p.hydro[i]); left -= c.hydro;
    c.gas = Math.min(left, f.gas); left -= c.gas; if (left > 0) { const h = Math.min(left, (f.hydro || 0) - c.hydro); c.hydro += h; left -= h; c.battery = Math.min(f.battery || 0, c.battery + left); }
    return c;
  }
  // Times when something was wrong, joined into blocks: [{ kind, from, to }]. Very short slips are left out.
  function troubles(log) {
    const out = []; log.forEach(r => { if (r.state !== 'short' && r.state !== 'over') return; const b = out[out.length - 1]; if (b && b.kind === r.state && r.t - b.to < 0.35) b.to = r.t; else out.push({ kind: r.state, from: r.t, to: r.t }); });
    return out.filter(b => b.to - b.from >= 0.2);
  }
  const clock = t => { const h = Math.floor(t + 1e-6) % 24, m = Math.floor((t + 1e-6 - Math.floor(t + 1e-6)) * 60); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
  const num = v => { const s = String(Math.abs(v)).split('.'), n = s[0].length > 4 ? s[0].replace(/\B(?=(\d{3})+$)/g, '\u00a0') : s[0]; return (v < 0 ? '−' : '') + n + (s[1] ? '.' + s[1] : ''); };

  // ---- Calculations ------------------------------------------------------------------------
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const QUESTIONS = [
    r => { const p = pick(r, [20, 50, 80, 100]), t = pick(r, [3, 4, 6]), a = p * t; return { title: 'Energy from a power station', story: `A wind farm makes a steady <b>${p} MW</b> for <b>${t} hours</b>.`, ask: 'How much energy does it make?', answer: a, unit: 'MWh', tip: 'Energy = power × time.', work: `${p} MW × ${t} h = <b>${num(a)} MWh</b>.`, cards: [['power', `${p} MW`], ['time', `${t} h`], ['energy', `${num(a)} MWh`]], rule: 'energy = power × time' }; },
    r => { const e = pick(r, [800, 1200, 1600]), p = pick(r, [100, 200, 400]), a = e / p; return { title: 'How long will the battery last?', story: `A big battery is full. It holds <b>${num(e)} MWh</b> and sends out <b>${p} MW</b>.`, ask: 'How long can it run?', answer: a, unit: 'h', tip: 'Time = energy ÷ power. Divide the energy stored by the power going out.', work: `${num(e)} MWh ÷ ${p} MW = <b>${a} hours</b>. That is ${a <= 4 ? 'enough for an evening peak' : 'a long evening'}, but not a week of cloudy weather.`, cards: [['energy stored', `${num(e)} MWh`], ['power out', `${p} MW`], ['time', `${a} h`]], rule: 'time = energy ÷ power' }; },
    r => { const d = pick(r, [900, 950, 1100]), w = pick(r, [150, 200, 250]), c = pick(r, [300, 400]), a = d - w - c; return { title: 'Fill the gap', story: `It is 7 pm. People need <b>${num(d)} MW</b>. Coal is making <b>${c} MW</b>, wind is making <b>${w} MW</b> and solar is making nothing.`, ask: 'How much must gas, hydro and batteries make?', answer: a, unit: 'MW', tip: 'Supply must equal demand. Take coal and wind away from the demand.', work: `${num(d)} − ${c} − ${w} = <b>${num(a)} MW</b>.`, cards: [['demand', `${num(d)} MW`], ['coal + wind', `${c} + ${w} MW`], ['gap', `${num(a)} MW`]], rule: 'supply must equal demand' }; },
    r => { const e = pick(r, [100, 200, 300, 500]), k = pick(r, ['coal', 'gas']), i = k === 'coal' ? 0.87 : 0.57, a = +(e * i).toFixed(1); return { title: 'Carbon dioxide from an evening', story: `A ${k} power station makes <b>${e} MWh</b> one evening. It gives off <b>${i} tonnes</b> of carbon dioxide for each MWh.`, ask: 'How much carbon dioxide does it give off?', answer: a, unit: 't', tol: 0.51, tip: `Multiply the energy by ${i}.`, work: `${e} × ${i} = <b>${a} tonnes</b>.${k === 'gas' ? ' Coal would give off about one and a half times as much.' : ' Gas would give off about two-thirds as much.'}`, cards: [['energy', `${e} MWh`], ['CO₂ per MWh', `${i} t`], ['CO₂', `${a} t`]], rule: 'CO₂ = energy × CO₂ per MWh' }; },
    r => { const e = pick(r, [200, 300, 400]), a = e * 155 - e * 45; return { title: 'Coal or gas tonight?', story: `The region needs <b>${e} MWh</b> more tonight. Running gas costs <b>$155</b> for each MWh. Running coal costs <b>$45</b> for each MWh.`, ask: 'How much more does it cost to use gas?', answer: a, unit: 'dollars', tip: 'Find the cost of each one, then subtract.', work: `Gas: ${e} × 155 = $${num(e * 155)}. Coal: ${e} × 45 = $${num(e * 45)}. The difference is <b>$${num(a)}</b>. Gas gives off less carbon dioxide, so cheaper isn’t the only thing to think about.`, cards: [['gas', `$155 × ${e}`], ['coal', `$45 × ${e}`], ['difference', `$${num(a)}`]], rule: 'cost = energy × cost per MWh' }; },
    r => { const c = pick(r, [100, 200, 400]), h = pick(r, [6, 6.5]), a = c * h; return { title: 'A solar farm’s day', story: `A <b>${c} MW</b> solar farm only reaches full power near midday. Over a whole day it makes as much energy as <b>${h} hours</b> at full power. A coal station of the same size could run all <b>24 hours</b>.`, ask: 'How much energy does the solar farm make in a day?', answer: a, unit: 'MWh', tip: `Use energy = power × time, with ${h} hours.`, work: `${c} × ${h} = <b>${num(a)} MWh</b>. The coal station could make ${c} × 24 = ${num(c * 24)} MWh. So 1 MW of solar can’t replace 1 MW of coal by itself.`, cards: [['full power', `${c} MW`], ['equal to', `${h} h`], ['energy', `${num(a)} MWh`]], rule: 'energy = power × time' }; },
  ];
  const api = { SOURCES, DAYS, WEIGHT, LEVELS, HYDRO, EFF, HOURS, RESERVE, FROM, TO, DT, demand, windShare, sunShare, runDay, testPlan, startRun, step, pilot, troubles, clock, num, clamp, QUESTIONS };
  if (typeof module !== 'undefined') module.exports = api; else root.GridModel = api;
})(typeof window === 'undefined' ? globalThis : window);
