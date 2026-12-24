// Power Bill Lab: the numbers. No drawing here.
// Prices: AER Default Market Offer 2026-27 (Ausgrid 33.1c per kWh and $1.66 a day; Endeavour 33.7c, Essential 35.0c).
// Appliance powers: typical values from Ergon Energy, EnergyAustralia and SA Government running cost guides.
// Labels: energyrating.gov.au fridge example (542 and 318 kWh); 2-star vented and 8-star heat pump dryers on sale in 2026
// (315 and 135 kWh a year at one load a week); Energy Rating TV factsheet (one star = 78 kWh on a 55-inch TV at 10 h a day).
(function (root) {
  'use strict';
  const PRICE = 0.33, SUPPLY = 1.66;            // $ per kWh, $ per day
  const SHOWER = 0.21;                          // kWh to heat the water for one minute of shower: 9 L warmed by 20 °C

  // unit: what the slider counts. per: hours of running for each one. starts: when it runs, from midnight.
  // floor: the least the family can manage with in the "two changes" challenge.
  const APPLIANCES = [
    { id: 'heater', name: 'Heater', unit: 'h', per: 1, min: 0, max: 12, step: 0.5, n: 4, floor: 4, starts: [17], kinds: [
      { id: 'plug', name: 'Plug-in heater', watts: 2400 }, { id: 'split', name: 'Reverse-cycle air conditioner', watts: 1000 }] },
    { id: 'shower', name: 'Hot water', slider: 'Showers for the whole family', unit: 'min', per: SHOWER / 3.6, min: 0, max: 60, step: 4, n: 32, floor: 16, starts: [6.5, 20], kinds: [{ id: 'tank', name: 'Electric water heater', watts: 3600 }] },
    { id: 'dryer', name: 'Clothes dryer', unit: 'loads', per: 1.5, min: 0, max: 4, step: 1, n: 1, floor: 1, starts: [18], kinds: [
      { id: 'vented', name: '2-star vented dryer', watts: 2400 }, { id: 'pump', name: '8-star heat pump dryer', watts: 700, per: 2.2 }, { id: 'line', name: 'Clothesline', watts: 0 }] },
    { id: 'fridge', name: 'Fridge', unit: 'h', per: 1, min: 24, max: 24, step: 1, n: 24, floor: 24, starts: [0], average: true, kinds: [
      { id: 'two', name: '2-star fridge', watts: 62 }, { id: 'four', name: '4-star fridge', watts: 36 }] },
    { id: 'standby', name: 'Standby', unit: 'h', per: 1, min: 0, max: 24, step: 1, n: 24, floor: 0, starts: [0], kinds: [{ id: 'all', name: 'Clocks, chargers and little red lights', watts: 35 }] },
    { id: 'washer', name: 'Washing machine', unit: 'loads', per: 1, min: 0, max: 4, step: 1, n: 1, floor: 1, starts: [16], kinds: [{ id: 'cold', name: 'Washing machine', watts: 750 }] },
    { id: 'tv', name: 'TV', unit: 'h', per: 1, min: 0, max: 12, step: 0.5, n: 5, floor: 0, starts: [17.5], kinds: [{ id: 'led', name: '50-inch TV', watts: 147 }] },
    { id: 'lights', name: 'Lights', unit: 'h', per: 1, min: 0, max: 12, step: 0.5, n: 5, floor: 4, starts: [17.5], kinds: [
      { id: 'led', name: '10 LED globes', watts: 100 }, { id: 'old', name: '10 old-style globes', watts: 600 }] },
    { id: 'kettle', name: 'Kettle', unit: 'boils', per: 0.05, min: 0, max: 20, step: 1, n: 4, floor: 0, starts: [6.5, 10, 15, 19.5], kinds: [{ id: 'k', name: 'Kettle', watts: 2200 }] },
    { id: 'console', name: 'Game console', unit: 'h', per: 1, min: 0, max: 12, step: 0.5, n: 2, floor: 0, starts: [15.5], kinds: [{ id: 'c', name: 'Game console', watts: 150 }] },
    { id: 'laptop', name: 'Laptop', unit: 'h', per: 1, min: 0, max: 12, step: 0.5, n: 5, floor: 0, starts: [16], kinds: [{ id: 'l', name: 'Laptop', watts: 40 }] },
    { id: 'phone', name: 'Phone charger', unit: 'h', per: 1, min: 0, max: 12, step: 0.5, n: 3, floor: 0, starts: [21], kinds: [{ id: 'p', name: 'Phone charger', watts: 5 }] },
  ];
  const find = id => APPLIANCES.find(a => a.id === id);
  // A home: { heater: { n, kind }, ... }
  const home = () => Object.fromEntries(APPLIANCES.map(a => [a.id, { n: a.n, kind: a.kinds[0].id }]));
  const away = () => { const h = home(); APPLIANCES.forEach(a => { if (a.id !== 'fridge' && a.id !== 'standby') h[a.id].n = 0; }); return h; };
  const kindOf = (h, a) => a.kinds.find(k => k.id === h[a.id].kind);
  const hours = (h, a) => h[a.id].n * (kindOf(h, a).per || a.per);
  // Running times as [start, end] pairs in hours, moved earlier if they would pass midnight.
  function slots(h, a) {
    const each = hours(h, a) / a.starts.length;
    return each > 0 && kindOf(h, a).watts > 0 ? a.starts.map(s => { const from = Math.max(0, Math.min(s, 24 - each)); return [from, from + each]; }) : [];
  }
  const powerAt = (h, a, t) => slots(h, a).reduce((p, [s, e]) => p + (t >= s && t < e ? kindOf(h, a).watts : 0), 0);
  // Energy in kWh used by one appliance from midnight until t.
  const energy = (h, a, t) => slots(h, a).reduce((sum, [s, e]) => sum + Math.max(0, Math.min(t === undefined ? 24 : t, e) - s), 0) * kindOf(h, a).watts / 1000;
  const total = (h, t) => APPLIANCES.reduce((s, a) => s + energy(h, a, t), 0);
  const ranked = (h, t) => APPLIANCES.map(a => ({ a, kwh: energy(h, a, t) })).sort((x, y) => y.kwh - x.kwh);
  const changes = (h, from) => APPLIANCES.filter(a => h[a.id].n !== from[a.id].n || h[a.id].kind !== from[a.id].kind);
  const TARGET = 5.5, ALLOWED = 2;

  // Shopping. kwh is the number on the label; use is how much this home uses it compared with the label's test.
  const PAIRS = {
    fridge: { name: 'Fridge', a: { name: 'Fridge A', stars: 2, kwh: 542, price: 900 }, b: { name: 'Fridge B', stars: 4, kwh: 318, price: 1150 }, label: 'on all day, every day', labelUse: 24, unit: 'hours a day', uses: [24] },
    dryer: { name: 'Dryer', a: { name: 'Vented dryer', stars: 2, kwh: 315, price: 650 }, b: { name: 'Heat pump dryer', stars: 8, kwh: 135, price: 1050 }, label: '1 load a week', labelUse: 1, unit: 'loads a week', uses: [0.25, 1, 2, 4, 7] },
    tv: { name: 'TV', a: { name: 'TV A', stars: 4.5, kwh: 390, price: 900 }, b: { name: 'TV B', stars: 5.5, kwh: 312, price: 1100 }, label: '10 hours a day', labelUse: 10, unit: 'hours a day', uses: [2, 4, 6, 10] },
  };
  const yearly = (item, pair, use, price) => item.kwh * use / pair.labelUse * price;
  const owned = (item, pair, use, price, years) => item.price + yearly(item, pair, use, price) * years;
  const payback = (pair, use, price) => (pair.b.price - pair.a.price) / (yearly(pair.a, pair, use, price) - yearly(pair.b, pair, use, price));
  const SHOPS = [
    { pair: 'fridge', use: 24, title: 'A new fridge', story: 'A family needs a fridge. It will be on all day, every day.', right: 'b', why: 'A fridge never gets a rest, so the 4-star fridge saves money every day.' },
    { pair: 'dryer', use: 4, title: 'A dryer for a big family', story: 'This family dries <b>4 loads a week</b>. The label only counts 1 load a week, so their energy use will be 4 times the number on it.', right: 'b', why: 'This dryer works hard, so the savings add up quickly.' },
    { pair: 'dryer', use: 0.25, title: 'A dryer for one person', story: 'Sam lives alone and dries clothes on a line. The dryer is only for rainy weeks: about <b>1 load every 4 weeks</b>.', right: 'a', why: 'Sam hardly uses the dryer, so there is not much energy to save. More stars always means more efficient, but it doesn’t always mean cheaper overall.' },
  ];

  const pick = (list, r) => list[Math.floor(r() * list.length)];
  const num = (v, d) => String(+(+v).toFixed(d === undefined ? 2 : d)).replace(/^(\d{2,3})(\d{3})(?=\.|$)/, '$1\u00a0$2');
  const money = v => (Math.abs(v) >= 100 ? '$' + Math.round(v).toLocaleString('en-AU') : '$' + v.toFixed(2));
  const QUESTIONS = [
    r => { const w = pick([1500, 2000, 2400], r), h = pick([2, 3, 4, 5], r), e = w * h / 1000;
      return { title: 'Energy in kilowatt-hours', icon: 'heater', unit: 'kWh', answer: e, tol: 0.01, facts: [`power: ${w} W`, `time: ${h} h`, 'energy = power (kW) × time (h)'],
        story: `A ${w} W heater runs for ${h} hours.`, ask: 'How much energy does it use?', tip: `Change watts to kilowatts first: ${w} ÷ 1000. Then multiply by the hours.`, work: `${w} ÷ 1000 = ${num(w / 1000)} kW. Energy = ${num(w / 1000)} × ${h} = <b>${num(e)} kWh</b>.` }; },
    r => { const w = pick([1000, 1200, 2000], r), m = pick([6, 15, 30], r), e = w / 1000 * m / 60;
      return { title: 'Watch the minutes', icon: 'microwave', unit: 'kWh', answer: e, tol: 0.001, facts: [`power: ${w} W`, `time: ${m} min`, 'energy = power (kW) × time (h)'],
        story: `A ${w} W microwave runs for ${m} minutes.`, ask: 'How much energy does it use?', tip: `The time must be in hours: ${m} ÷ 60. The power must be in kilowatts: ${w} ÷ 1000.`, work: `${m} ÷ 60 = ${num(m / 60)} h and ${w} ÷ 1000 = ${num(w / 1000)} kW. Energy = ${num(w / 1000)} × ${num(m / 60)} = <b>${num(e)} kWh</b>.` }; },
    r => { const e = pick([4, 6, 8, 12], r), c = pick([30, 33, 35], r), d = e * c / 100;
      return { title: 'What does it cost?', icon: 'dryer', unit: 'dollars', answer: d, tol: 0.006, facts: [`energy: ${e} kWh`, `price: ${c}c per kWh`, 'cost = energy × price'],
        story: `A family’s clothes dryer uses ${e} kWh in one week. Electricity costs ${c} cents per kWh.`, ask: 'What does the drying cost, in dollars?', tip: `${c} cents is $${(c / 100).toFixed(2)}. Multiply it by the number of kWh.`, work: `${e} × $${(c / 100).toFixed(2)} = <b>$${d.toFixed(2)}</b>.` }; },
    r => { const w = pick([100, 150, 200], r), h = pick([4, 5, 6], r), c = pick([30, 35], r), e = w / 1000 * h * 30, d = e * c / 100;
      return { title: 'A whole month', icon: 'tv', unit: 'dollars', answer: d, tol: 0.006, facts: [`power: ${w} W`, `time: ${h} h a day for 30 days`, `price: ${c}c per kWh`],
        story: `A ${w} W TV is on for ${h} hours a day, for 30 days. Electricity costs ${c} cents per kWh.`, ask: 'What does it cost for the month, in dollars?', tip: `Go in steps. Total hours: ${h} × 30. Power in kW: ${w} ÷ 1000. Multiply them to get kWh, then multiply by $${(c / 100).toFixed(2)}.`, work: `Time = ${h} × 30 = ${h * 30} h. Energy = ${num(w / 1000)} × ${h * 30} = ${num(e)} kWh. Cost = ${num(e)} × $${(c / 100).toFixed(2)} = <b>$${d.toFixed(2)}</b>.` }; },
    r => { const [a, b] = pick([[540, 320], [450, 300], [400, 250]], r), c = pick([30, 35], r), d = (a - b) * c / 100;
      return { title: 'Savings from the label', icon: 'fridge', unit: 'dollars', answer: d, tol: 0.006, facts: [`2-star fridge: ${a} kWh a year`, `4-star fridge: ${b} kWh a year`, `price: ${c}c per kWh`],
        story: `The label on a 2-star fridge says ${a} kWh per year. A 4-star fridge says ${b} kWh per year. Electricity costs ${c} cents per kWh.`, ask: 'How much does the 4-star fridge save each year, in dollars?', tip: `First find how many kWh are saved: ${a} − ${b}. Then multiply by the price.`, work: `${a} − ${b} = ${a - b} kWh saved. ${a - b} × $${(c / 100).toFixed(2)} = <b>$${d.toFixed(2)} a year</b>.` }; },
    r => { const s = pick([40, 50, 60, 80], r), y = pick([3, 4, 5, 6], r), p = pick([500, 700, 900], r), extra = s * y;
      return { title: 'When does it pay for itself?', icon: 'dryer', unit: 'years', answer: y, tol: 0.05, facts: [`prices: $${p} and $${p + extra}`, `saves $${s} a year`, 'years = extra price ÷ yearly saving'],
        story: `A vented dryer costs $${p}. A heat pump dryer costs $${p + extra}, but it saves $${s} a year in electricity.`, ask: 'How many years until the savings make up for the higher price?', tip: `First find how much more it costs to buy: ${p + extra} − ${p}. How many lots of $${s} is that?`, work: `Extra price = ${p + extra} − ${p} = $${extra}. ${extra} ÷ ${s} = <b>${y} years</b>. After that, it saves money.` }; },
  ];
  root.BillModel = { PRICE, SUPPLY, SHOWER, APPLIANCES, TARGET, ALLOWED, PAIRS, SHOPS, QUESTIONS, find, home, away, kindOf, hours, slots, powerAt, energy, total, ranked, changes, yearly, owned, payback, num, money };
  if (typeof module !== 'undefined') module.exports = root.BillModel;
})(typeof window === 'undefined' ? {} : window);
