// Conservation of Mass Lab: the walkthrough and the worked example.
(function (root) {
  'use strict';
  const D = root.MassDraw, P = root.MassParticles, F = root.Lesson.Fig;
  const ease = t => { const u = D.clamp(t); return u * u * (3 - 2 * u); };
  // 2H2 + O2 -> 2H2O, atom by atom: [element, before x, y, after x, y]
  const WATER = [['H', 330, 210, 380, 200], ['H', 366, 210, 460, 200], ['H', 330, 330, 540, 330], ['H', 366, 330, 620, 330], ['O', 610, 270, 420, 180], ['O', 652, 270, 580, 310]];
  function water(g, clock) {
    const u = ease(((clock % 9) - 2) / 3);
    F.lines(g, [[u < 0.5 ? 'Before: hydrogen and oxygen' : 'After: water', 80, 28, '#ffd166']]);
    WATER.forEach(a => P.atom(g, a[0], a[1] + (a[3] - a[1]) * u, a[2] + (a[4] - a[2]) * u - Math.sin(u * Math.PI) * (a[0] === 'O' ? 30 : -20), 2.6));
    P.atom(g, 'H', 400, 500, 2); g.text('× 4', 450, 501, 28, '#fff', 'center', 800); P.atom(g, 'O', 560, 500, 2); g.text('× 2', 612, 501, 28, '#fff', 'center', 800);
    g.text('Same atoms the whole time', 500, 570, 22, '#cfe3ef');
  }
  function rig(key, sealed, label) {
    return (g, clock) => {
      const p = D.clamp((clock - 1.5) / 7), M = root.MassModel;
      g.box(0, 566, 1000, 74, 0, '#22384b');
      D.RIG[key](g, 300, 470, sealed, p, p > 0 && p < 1, clock); D.balance(g, 300, 470, M.reading(key, sealed ? 'sealed' : 'open', p)); P.panel(g, key, sealed, p, clock, 620, 120);
      g.text(label, 500, 46, 26, '#ffd166', 'center', 800);
    };
  }
  const steps = [
    { t: 'Atoms get rearranged', p: `<p>Everything is made of atoms. In a chemical reaction, the atoms break apart from their old partners and join up with new ones.</p><p>Watch the atoms. White is hydrogen and red is oxygen. No atom appears and no atom vanishes.</p>`, fig: water,
      ask: ['There are 6 atoms before the reaction. How many are there after it?', ['Fewer than 6', '6', 'More than 6'], 1, 'Same atoms, new partners.'] },
    { t: 'So the mass stays the same', p: `<p>Each atom has its own mass, and it keeps that mass in a reaction. If you have the same atoms, you have the same total mass.</p><p>This is the <b>law of conservation of mass</b>: the total mass of the products equals the total mass of the reactants.</p><ul><li><b>Reactants</b> are what you start with.</li><li><b>Products</b> are what you make.</li></ul>`,
      fig: g => { F.lines(g, [['Total mass before = total mass after', 110, 32, '#ffd166']]); bars(g, { before: [['hydrogen', 4], ['oxygen', 32]], after: [['water', 36]] }, null, 170); } },
    { t: 'Open or sealed?', p: `<p>So why do some balance readings change? Because the balance only weighs <b>what is sitting on it</b>.</p><ul><li>In an <b>open</b> container, gas can get in or out.</li><li>In a <b>sealed</b> container, nothing can get in or out. Scientists call it a <b>closed system</b>.</li></ul><p>Before you predict a reading, ask: <b>can a gas get in or out?</b></p>`,
      fig: g => { [['Open', 260, false], ['Sealed', 740, true]].forEach(([t, x, s]) => { g.text(t, x, 90, 32, '#ffd166', 'center', 800); const m = D.flask(g, x, 480, 'rgba(120,190,230,.4)', 50, s); if (!s) { D.arrow(g, x - 8, m + 30, x - 60, m - 80, '#cfe0ea'); D.arrow(g, x + 60, m - 80, x + 8, m + 30, '#ff9b8f'); g.text('gas out', x - 96, m - 100, 20, '#cfe0ea'); g.text('gas in', x + 96, m - 100, 20, '#ff9b8f'); } g.text(s ? 'nothing in, nothing out' : 'gas can come and go', x, 530, 22); }); } },
    { t: 'When gas gets out', p: `<p>Copper carbonate breaks down when it is heated. It makes black copper oxide and carbon dioxide gas.</p><p>In the open dish, watch the gas leave and the reading fall. The counter shows how many atoms are still in the dish.</p>`, fig: rig('carbonate', false, 'Heating copper carbonate in an open dish'),
      ask: ['The carbon and oxygen atoms that left are…', ['destroyed', 'in the air', 'turned into heat'], 1, 'They still exist and still have mass. They are just not on the balance.'] },
    { t: 'When gas gets in', p: `<p>Steel wool is thin threads of iron. When it burns, oxygen from the air joins the iron and makes solid iron oxide.</p>`, fig: rig('wool', false, 'Burning steel wool in an open dish'),
      ask: ['Why does this reading go up?', ['New atoms are made', 'Oxygen atoms join the solid', 'Fire is heavy'], 1, 'The oxygen always had mass. It was in the air, and now it is on the balance.'] },
    { t: 'When it is sealed', p: `<p>Here is the same burning steel wool in a sealed flask of oxygen. The oxygen was inside from the start, so it was weighed from the start.</p><p>Watch the counter this time.</p>`, fig: rig('wool', true, 'Burning steel wool in a sealed flask'),
      ask: ['The oxygen joins the iron here too. Why doesn’t the reading change?', ['The oxygen was already being weighed', 'No reaction happens', 'Sealed things have no mass'], 0, 'Nothing crossed the glass, so the same atoms are on the balance.'] },
    { t: 'Three questions to ask', p: `<p>Use these every time:</p><ol><li><b>Is a gas used or made?</b> Look at the equation. If not, the reading stays the same.</li><li><b>Is the container open?</b> If it is sealed, the reading stays the same.</li><li><b>Which way does the gas go?</b> Out: the reading falls. In: the reading rises.</li></ol><p>Now test it on five reactions.</p>`,
      fig: g => { F.lines(g, [['Will the reading change?', 90, 30, '#ffd166']]); [['1. Is a gas used or made?', 'No: same reading'], ['2. Is the container open?', 'No: same reading'], ['3. Which way does the gas go?', 'Out: down.  In: up.']].forEach(([a, b], i) => { g.box(110, 150 + i * 135, 440, 90, 14, '#2f6f8f'); g.text(a, 330, 195 + i * 135, 25, '#fff', 'center', 700); D.arrow(g, 555, 195 + i * 135, 610, 195 + i * 135, '#ffd166'); g.text(b, 750, 195 + i * 135, 25, '#ffd166', 'center', 700); if (i) D.arrow(g, 330, 106 + i * 135, 330, 146 + i * 135, '#a9c6d8'); }); } },
  ];

  // Two stacked bars of equal height: the picture for every missing mass question. hide: [side, index] or null.
  const TINT = ['#3f8fb8', '#c9702f', '#4b9a60', '#8a6fc4', '#b0567c'];
  function bars(g, q, hide, top) {
    const y0 = top || 130, H = 380, f = v => (Number.isInteger(v) && !q.tenths ? v : (v / 10).toFixed(1)) + ' g';
    const names = [...new Set([...q.before, ...q.after].map(r => r[0]))];
    [['before', 'Before', 270], ['after', 'After', 730]].forEach(([side, name, x]) => {
      const list = q[side], sum = list.reduce((s, r) => s + r[1], 0), floor = 46, free = H - floor * list.length; let y = y0;
      g.text(name, x, y0 + H + 28, 24, '#cfe3ef', 'center', 700);
      list.forEach(([label, v], i) => { const h = floor + free * v / sum, q0 = hide && hide[0] === side && hide[1] === i; g.box(x - 170, y + 2, 340, h - 4, 10, q0 ? '#24384c' : TINT[names.indexOf(label)]); if (q0) { g.ctx.setLineDash([9, 7]); g.ctx.strokeStyle = '#ffd166'; g.ctx.lineWidth = 3; g.ctx.beginPath(); g.ctx.roundRect(x - 168, y + 4, 336, h - 8, 10); g.ctx.stroke(); g.ctx.setLineDash([]); } g.text(`${label}: ${q0 ? '?' : f(v)}`, x, y + h / 2 + 1, 22, q0 ? '#ffd166' : '#fff', 'center', 800); y += h; });
    });
    g.text('=', 500, y0 + H / 2, 60, '#ffd166', 'center', 800);
  }
  const EX = { tenths: true, before: [['calcium carbonate', 100]], after: [['calcium oxide', 56], ['carbon dioxide', 44]] };
  const example = [
    { t: 'The question', p: `<p>10.0 g of calcium carbonate is heated in an open dish. It leaves 5.6 g of calcium oxide. <b>What mass of carbon dioxide escaped?</b></p><p>calcium carbonate → calcium oxide + carbon dioxide</p><p>The two bars are the same height, because the total mass is the same before and after.</p>`, fig: g => { g.text('Draw what you know', 500, 60, 28, '#ffd166', 'center', 800); bars(g, EX, ['after', 1]); } },
    { t: 'Write the law with the numbers in it', p: `<p>Mass before = mass after</p><p><b>10.0 = 5.6 + carbon dioxide</b></p><p>The gas has left the dish, but it still goes on the right side. It is a product.</p>`, fig: g => { g.text('10.0 = 5.6 + ?', 500, 60, 32, '#ffd166', 'center', 800); bars(g, EX, ['after', 1]); }, ask: ['How do you find the missing mass?', ['10.0 + 5.6', '10.0 − 5.6', '5.6 − 10.0'], 1, 'You know the total and one part, so take the part away from the total.'] },
    { t: 'Work it out and check', p: `<p>carbon dioxide = 10.0 − 5.6 = <b>4.4 g</b></p><p><b>Check:</b> 5.6 + 4.4 = 10.0. Both sides match.</p>`, fig: g => { g.text('10.0 = 5.6 + 4.4', 500, 60, 32, '#7dffb0', 'center', 800); bars(g, EX, null); } },
  ];
  root.MassLessons = { steps, example, bars };
})(window);
