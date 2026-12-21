// Graphing Lab model: the data sets, which graph suits which data, scales, and marking a student's graph.
//
// Words follow the Stage 4 site (Skills > Processing > Graphing): column graph, line graph, scatter graph
// with a line of best fit, pie chart; DRY MIX (dependent on y, manipulated/independent on x); the graph checklist.
//
// Plain JS (UMD): window.GraphModel in the browser, module.exports under node.
(function (root, factory) {
  const M = factory();
  if (typeof module === 'object' && module.exports) module.exports = M;
  else root.GraphModel = M;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TYPES = {
    column: { name: 'Column graph', icon: '📊', short: 'Column' },
    line: { name: 'Line graph', icon: '📈', short: 'Line' },
    scatter: { name: 'Scatter graph', icon: '✳️', short: 'Scatter' },
    pie: { name: 'Pie chart', icon: '🥧', short: 'Pie' }
  };
  const TYPE_IDS = Object.keys(TYPES);

  // kind: what the independent variable (x) is.
  //   cat   = categories (names or types)          -> column
  //   time  = time, readings change smoothly        -> line
  //   num   = numbers you set, to see a relationship -> scatter + line of best fit
  //   pairs = two things measured on each person or object (no order) -> scatter only
  //   parts = parts of one whole (adds to 100%)     -> pie
  // fit: the line a scientist would draw: 'line' (straight best fit), 'curve' (smooth curve) or 'none'.
  const DATA = {
    fertiliser: {
      icon: '🍅', kind: 'cat', story: 'Ari grew tomatoes with three different fertilisers and with none. He weighed the tomatoes from each group and worked out the average mass.',
      x: { name: 'Fertiliser', unit: '', values: ['None', 'Brand A', 'Brand B', 'Compost'] },
      y: { name: 'Average tomato mass', unit: 'g' },
      series: [{ name: 'Average mass', values: [45, 62, 71, 58] }],
      title: 'The effect of fertiliser type on average tomato mass', fit: 'none'
    },
    cooling: {
      icon: '☕', kind: 'time', story: 'Kai poured hot water into a cup and measured its temperature every 2 minutes.',
      x: { name: 'Time', unit: 'min', values: [0, 2, 4, 6, 8, 10, 12, 14] },
      y: { name: 'Temperature', unit: '°C' },
      series: [{ name: 'Temperature', values: [80, 68, 59, 52, 47, 43, 40, 38] }],
      title: 'How the temperature of hot water changes as it cools', fit: 'curve'
    },
    bounce: {
      icon: '🎾', kind: 'num', story: 'Zoe dropped a tennis ball from four different heights and measured how high it bounced (average of 3 trials each).',
      x: { name: 'Drop height', unit: 'cm', values: [50, 100, 150, 200] },
      y: { name: 'Bounce height', unit: 'cm' },
      series: [{ name: 'Bounce height', values: [34, 69, 101, 137] }],
      title: 'The effect of drop height on bounce height', fit: 'line'
    },
    air: {
      icon: '🌬️', kind: 'parts', story: 'A textbook lists what dry air is made of, as a percentage of the whole.',
      x: { name: 'Gas', unit: '', values: ['Nitrogen', 'Oxygen', 'Argon and other gases'] },
      y: { name: 'Percentage of air', unit: '%' },
      series: [{ name: 'Percentage', values: [78, 21, 1] }],
      title: 'The gases in dry air', fit: 'none'
    },
    trap: {
      icon: '🐜', kind: 'cat', story: 'A class set pitfall traps in the school garden overnight and counted the animals they caught in each group.',
      x: { name: 'Animal group', unit: '', values: ['Ants', 'Beetles', 'Spiders', 'Slaters'] },
      y: { name: 'Number caught', unit: '' },
      series: [{ name: 'Number caught', values: [34, 12, 8, 15] }],
      title: 'Animals caught in pitfall traps in the school garden', fit: 'none'
    },
    armspan: {
      icon: '🙆', kind: 'pairs', story: 'Ten students measured their height and their arm span (fingertip to fingertip) to see whether the two are related.',
      x: { name: 'Height', unit: 'cm', values: [148, 152, 155, 158, 160, 163, 165, 168, 171, 176] },
      y: { name: 'Arm span', unit: 'cm' },
      series: [{ name: 'Arm span', values: [146, 155, 153, 159, 158, 165, 163, 170, 169, 178] }],
      title: 'The relationship between height and arm span', fit: 'line'
    },
    seedling: {
      icon: '🌱', kind: 'time', story: 'Lily measured the height of a bean seedling every week for six weeks.',
      x: { name: 'Time', unit: 'weeks', values: [0, 1, 2, 3, 4, 5, 6] },
      y: { name: 'Height', unit: 'cm' },
      series: [{ name: 'Height', values: [2, 4, 7, 11, 14, 18, 21] }],
      title: 'How the height of a bean seedling changes over six weeks', fit: 'line'
    },
    waste: {
      icon: '🗑️', kind: 'parts', story: 'A school sorted one week of rubbish and found what fraction of the total mass each type made up.',
      x: { name: 'Type of rubbish', unit: '', values: ['Food scraps', 'Paper and cardboard', 'Plastic', 'Other'] },
      y: { name: 'Percentage of total mass', unit: '%' },
      series: [{ name: 'Percentage', values: [40, 30, 20, 10] }],
      title: 'What makes up one week of school rubbish (by mass)', fit: 'none'
    },
    rainfall: {
      icon: '🌧️', kind: 'cat', ordered: true, story: 'The total rainfall at a weather station was recorded for each month from January to June.',
      x: { name: 'Month', unit: '', values: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'] },
      y: { name: 'Total rainfall', unit: 'mm' },
      series: [{ name: 'Rainfall', values: [100, 118, 130, 126, 99, 131] }],
      title: 'Total monthly rainfall, January to June', fit: 'none',
      rate: { line: ['ok', 'The months are in order, so a line can show the pattern through the year. But each value is a separate monthly total (nothing is measured between months), so columns are the usual choice.'] }
    },
    spring: {
      icon: '🧲', kind: 'num', story: 'Noah hung masses on a spring and measured how far it stretched.',
      x: { name: 'Mass added', unit: 'g', values: [0, 100, 200, 300, 400, 500] },
      y: { name: 'Stretch', unit: 'cm' },
      series: [{ name: 'Stretch', values: [0, 2.1, 3.9, 6.2, 8.0, 9.9] }],
      title: 'The effect of mass added on the stretch of a spring', fit: 'line'
    },
    sugar: {
      icon: '🧁', kind: 'num', story: 'A data book lists how much sugar dissolves in 100 g of water at different temperatures.',
      x: { name: 'Water temperature', unit: '°C', values: [0, 20, 40, 60, 80, 100] },
      y: { name: 'Sugar dissolved', unit: 'g per 100 g water' },
      series: [{ name: 'Sugar dissolved', values: [179, 204, 238, 287, 362, 487] }],
      title: 'The effect of water temperature on how much sugar dissolves', fit: 'curve'
    },
    heart: {
      icon: '❤️', kind: 'cat', story: 'Two students measured their heart rate at rest, after walking and after jogging.',
      x: { name: 'Activity', unit: '', values: ['Resting', 'Walking', 'Jogging'] },
      y: { name: 'Heart rate', unit: 'beats per minute' },
      series: [{ name: 'Mia', values: [68, 95, 140] }, { name: 'Leo', values: [74, 102, 152] }],
      title: 'The effect of activity on heart rate', fit: 'none'
    },
    sleep: {
      icon: '😴', kind: 'pairs', story: 'Twelve students recorded how many hours they slept, then did an online reaction-time test the next morning.',
      x: { name: 'Sleep', unit: 'hours', values: [5, 5.5, 6, 6.5, 7, 7, 7.5, 8, 8, 8.5, 9, 9.5] },
      y: { name: 'Reaction time', unit: 'ms' },
      series: [{ name: 'Reaction time', values: [352, 330, 338, 312, 300, 318, 296, 282, 291, 275, 280, 268] }],
      title: 'The relationship between hours of sleep and reaction time', fit: 'line'
    },
    daytemp: {
      icon: '🌡️', kind: 'time', story: 'A weather station recorded the air temperature every 2 hours from 6 am to 6 pm.',
      x: { name: 'Time of day', unit: 'h', values: [6, 8, 10, 12, 14, 16, 18], labels: ['6 am', '8 am', '10 am', '12 pm', '2 pm', '4 pm', '6 pm'] },
      y: { name: 'Air temperature', unit: '°C' },
      series: [{ name: 'Temperature', values: [14, 17, 21, 24, 26, 25, 21] }],
      title: 'How air temperature changes during a day', fit: 'curve'
    },
    cups: {
      icon: '🥤', kind: 'time', story: 'Kai compared hot water cooling in a plain cup and in an insulated cup, reading the temperature every 2 minutes.',
      x: { name: 'Time', unit: 'min', values: [0, 2, 4, 6, 8, 10, 12, 14] },
      y: { name: 'Temperature', unit: '°C' },
      series: [{ name: 'Plain cup', values: [80, 68, 59, 52, 47, 43, 40, 38] }, { name: 'Insulated cup', values: [80, 77, 74, 72, 69, 67, 65, 63] }],
      title: 'Cooling of hot water in a plain cup and an insulated cup', fit: 'curve'
    },
    lizardtemp: {
      icon: '🦎', kind: 'time', story: 'Ranger Jess measured a bearded dragon\'s body temperature every 2 hours during a summer day.',
      x: { name: 'Time of day', unit: 'h', values: [6, 8, 10, 12, 14, 16, 18], labels: ['6 am', '8 am', '10 am', '12 pm', '2 pm', '4 pm', '6 pm'] },
      y: { name: 'Body temperature', unit: '°C' },
      series: [{ name: 'Body temperature', values: [19, 27, 34, 36, 36, 35, 30] }],
      title: 'A bearded dragon\'s body temperature during a summer day', fit: 'curve'
    },
    lizardtime: {
      icon: '🦎', kind: 'parts', story: 'Jess also recorded how the lizard spent its 12 daylight hours, as a percentage of the time.',
      x: { name: 'Activity', unit: '', values: ['Basking in the sun', 'Hiding in shade', 'Hunting', 'Moving around'] },
      y: { name: 'Percentage of daylight time', unit: '%' },
      series: [{ name: 'Percentage', values: [45, 30, 15, 10] }],
      title: 'How a bearded dragon spends its daylight hours', fit: 'none'
    },
    lizardhab: {
      icon: '🦎', kind: 'cat', story: 'Jess counted bearded dragons seen along walking tracks in four different habitats.',
      x: { name: 'Habitat', unit: '', values: ['Grassland', 'Woodland', 'Rocky outcrop', 'Farmland'] },
      y: { name: 'Number of lizards seen', unit: '' },
      series: [{ name: 'Lizards seen', values: [6, 11, 17, 3] }],
      title: 'Bearded dragons seen in four habitats', fit: 'none'
    },
    pondtemp: {
      icon: '🐟', kind: 'num', story: 'A class measured how many breaths per minute (gill movements) goldfish made in water at different temperatures.',
      x: { name: 'Water temperature', unit: '°C', values: [10, 15, 20, 25, 30] },
      y: { name: 'Gill movements', unit: 'per minute' },
      series: [{ name: 'Gill movements', values: [42, 58, 75, 93, 108] }],
      title: 'The effect of water temperature on goldfish gill movements', fit: 'line'
    },
    pondinv: {
      icon: '🐟', kind: 'cat', story: 'They also counted the small animals (invertebrates) caught in a net sweep at three places in the pond.',
      x: { name: 'Place in the pond', unit: '', values: ['Reeds at the edge', 'Open water', 'Near the inflow pipe'] },
      y: { name: 'Invertebrates caught', unit: '' },
      series: [{ name: 'Invertebrates', values: [48, 17, 9] }],
      title: 'Invertebrates caught at three places in a pond', fit: 'none'
    },
    pondcover: {
      icon: '🐟', kind: 'parts', story: 'They estimated how much of the pond\'s surface was covered by each thing, as a percentage of the whole surface.',
      x: { name: 'Surface cover', unit: '', values: ['Open water', 'Water lilies', 'Floating algae', 'Reeds'] },
      y: { name: 'Percentage of the surface', unit: '%' },
      series: [{ name: 'Percentage', values: [50, 25, 15, 10] }],
      title: 'What covers the surface of the school pond', fit: 'none'
    }
  };
  Object.keys(DATA).forEach(id => { DATA[id].id = id; });

  // What each kind of data means for each graph type: [grade, reason]. grade: best | ok | poor | wrong.
  // {X} = x variable name (lower case), {Y} = y variable name, {A}/{B} = first two categories.
  const RULES = {
    cat: {
      column: ['best', 'Each {X} is a separate category, so separate columns are perfect for comparing them.'],
      line: ['wrong', 'A line joins the points as if there were values in between, but there is nothing halfway between "{A}" and "{B}".'],
      scatter: ['wrong', 'A scatter graph needs numbers on both axes. {Xc} is a list of names, not numbers.'],
      pie: ['wrong', 'A pie chart shows the parts of one whole. These values are not parts of one total, so the slices would mean nothing.']
    },
    time: {
      line: ['best', 'The x-axis is time and the {Y} changes smoothly from one reading to the next, so a line shows the change best.'],
      scatter: ['ok', 'This works too, as long as you draw a smooth line of best fit through the points.'],
      column: ['poor', 'You can read each value, but separate columns hide the smooth change over time, and you can\'t read off values in between.'],
      pie: ['wrong', 'A pie chart shows the parts of one whole. Readings taken over time are not slices of one whole.']
    },
    num: {
      scatter: ['best', 'Both variables are measured numbers and you want to see how they are related, so plot the points and draw a line of best fit.'],
      line: ['ok', 'This works too, as long as you draw a line of best fit through the points, not a dot-to-dot.'],
      column: ['poor', 'Columns treat each {X} as a separate category, so the pattern is harder to see and you can\'t read off values in between.'],
      pie: ['wrong', 'A pie chart shows the parts of one whole. These results are not parts of a whole.']
    },
    pairs: {
      scatter: ['best', 'Each point is one pair of measurements. A scatter graph shows whether the two are related, and a line of best fit shows the trend.'],
      line: ['wrong', 'The points come from different people or things, not readings in order, so joining them makes a meaningless zigzag.'],
      column: ['wrong', 'You would get one column per measurement, which shows nothing about whether the two variables are related.'],
      pie: ['wrong', 'A pie chart shows the parts of one whole. These are pairs of measurements, not parts of a whole.']
    },
    parts: {
      pie: ['best', 'The values are parts of one whole (they add up to 100%), which is exactly what a pie chart shows.'],
      column: ['ok', 'A column graph compares the sizes well, but it doesn\'t show that they are parts of one whole.'],
      line: ['wrong', 'A line suggests a change from one part to the next, but these are separate parts with nothing in between.'],
      scatter: ['wrong', 'A scatter graph needs numbers on both axes. {Xc} is a list of names, not numbers.']
    }
  };
  function fill(text, ds) {
    const x = ds.x.name.toLowerCase(), y = ds.y.name.toLowerCase();
    return text.replace(/\{Xc\}/g, ds.x.name).replace(/\{X\}/g, x).replace(/\{Y\}/g, y)
      .replace(/\{A\}/g, String(ds.x.values[0])).replace(/\{B\}/g, String(ds.x.values[1]));
  }
  // How well does a graph type suit a data set?
  function rate(ds, type) {
    const r = (ds.rate && ds.rate[type]) || RULES[ds.kind][type];
    return { grade: r[0], why: fill(r[1], ds) };
  }
  function bestType(ds) { return TYPE_IDS.find(t => rate(ds, t).grade === 'best'); }
  function typesThatWork(ds) { return TYPE_IDS.filter(t => ['best', 'ok'].includes(rate(ds, t).grade)); }
  function isNumericX(ds) { return ['time', 'num', 'pairs'].includes(ds.kind); }

  // ── challenges ─────────────────────────────────────────────────────────────
  const LEVEL1 = ['fertiliser', 'cooling', 'bounce', 'air', 'trap', 'armspan', 'seedling', 'waste'];
  const LEVEL2 = ['rainfall', 'spring', 'heart', 'sleep', 'daytemp', 'sugar'];
  const REPORTS = [
    { id: 'lizard', icon: '🦎', title: 'Ranger Jess\'s bearded dragon study', intro: 'Jess is writing a report on bearded dragons in a national park. She has three sets of data and needs a graph for each.', parts: ['lizardtemp', 'lizardtime', 'lizardhab'] },
    { id: 'pond', icon: '🐟', title: 'The school pond survey', intro: 'A Year 8 class surveyed the school pond. Their report needs three graphs.', parts: ['pondtemp', 'pondinv', 'pondcover'] },
    { id: 'school', icon: '🏫', title: 'A greener school', intro: 'The student environment group is making a poster. They want one graph for each set of data.', parts: ['waste', 'rainfall', 'cups'] }
  ];

  // ── scales ─────────────────────────────────────────────────────────────────
  // A "nice" step and max for an axis that must show 0..max (or min..max), aiming for about 5-10 steps.
  function niceStep(span, target) {
    target = target || 8;
    const raw = span / target, p = Math.pow(10, Math.floor(Math.log10(raw)));
    const m = [1, 2, 2.5, 5, 10].find(k => k * p >= raw);
    return m * p;
  }
  function niceScale(dataMin, dataMax, fromZero) {
    const lo = fromZero ? Math.min(0, dataMin) : dataMin;
    const step = niceStep(dataMax - lo || 1);
    const min = Math.floor(lo / step) * step, max = Math.ceil(dataMax / step - 1e-9) * step;
    return { min: round(min), max: round(max === dataMax ? max : max), step };
  }
  function round(v) { return Math.round(v * 1e6) / 1e6; }
  // Check a student's scale against the data. Returns { covers, mostSpace, steps, ok }.
  function checkScale(scale, dataMin, dataMax) {
    const span = scale.max - scale.min, steps = span / scale.step;
    const covers = scale.min <= dataMin + 1e-9 && scale.max >= dataMax - 1e-9;
    // the data should fill at least half of the axis
    const mostSpace = covers && (dataMax - scale.min) / span >= 0.5;
    const stepsOk = steps >= 4 && steps <= 14 && Math.abs(steps - Math.round(steps)) < 1e-6;
    return { covers, mostSpace, steps: Math.round(steps * 100) / 100, stepsOk, ok: covers && mostSpace && stepsOk };
  }

  // ── lines of best fit ───────────────────────────────────────────────────────
  function linFit(pts) {
    const n = pts.length; let sx = 0, sy = 0, sxx = 0, sxy = 0;
    pts.forEach(([x, y]) => { sx += x; sy += y; sxx += x * x; sxy += x * y; });
    const m = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), c = (sy - m * sx) / n;
    return x => m * x + c;
  }
  // quadratic least squares (enough for a gentle curve through school data)
  function quadFit(pts) {
    if (pts.length < 3) return linFit(pts);
    let s = [0, 0, 0, 0, 0], t = [0, 0, 0];
    pts.forEach(([x, y]) => { let xp = 1; for (let k = 0; k < 5; k++) { s[k] += xp; if (k < 3) t[k] += xp * y; xp *= x; } });
    const A = [[s[0], s[1], s[2]], [s[1], s[2], s[3]], [s[2], s[3], s[4]]];
    const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det(A); if (Math.abs(D) < 1e-12) return linFit(pts);
    const col = (i) => A.map((r, j) => r.map((v, k) => k === i ? t[j] : v));
    const c0 = det(col(0)) / D, c1 = det(col(1)) / D, c2 = det(col(2)) / D;
    return x => c0 + c1 * x + c2 * x * x;
  }
  function points(ds, si) { return ds.x.values.map((x, i) => [x, ds.series[si || 0].values[i]]); }

  // ── build-a-graph tasks (advanced) ─────────────────────────────────────────
  const BUILD = [
    { id: 'b1', name: 'Tomatoes and fertiliser', ds: 'fertiliser', level: 'Start here', blurb: 'A column graph from four categories.' },
    { id: 'b2', name: 'A cooling cup', ds: 'cooling', level: 'Line graph', blurb: 'Readings over time, with scales on both axes.' },
    { id: 'b3', name: 'Bouncing balls', ds: 'bounce', level: 'Scatter graph', blurb: 'Choose what to plot from repeated trials, then add a line of best fit.', trials: [[33, 36, 33], [70, 67, 70], [99, 104, 100], [139, 135, 137]] },
    { id: 'b4', name: 'Heart rate and exercise', ds: 'heart', level: 'Two sets of data', blurb: 'Two students on one column graph: you will need a key.' },
    { id: 'b5', name: 'School rubbish', ds: 'waste', level: 'Pie chart', blurb: 'Work out the angle for each slice.' },
    { id: 'b6', name: 'Two cups cooling', ds: 'cups', level: 'Challenge', blurb: 'Two lines on one graph, your own scales, a key and best-fit curves.' }
  ];
  function label(name, unit) { return unit ? `${name} (${unit})` : name; }
  // Options for the axis label question: the right one first (the app shuffles).
  function labelOptions(ds, axis) {
    const v = ds[axis], right = label(v.name, v.unit);
    const opts = [right];
    if (v.unit) { opts.push(v.name); opts.push(v.unit); opts.push(v.unit + ' (' + v.name.toLowerCase() + ')'); }
    else { opts.push(axis === 'x' ? 'x-axis' : 'y-axis'); opts.push('Data'); }
    return Array.from(new Set(opts));
  }
  function titleOptions(ds) {
    const x = ds.x.name.toLowerCase(), y = ds.y.name.toLowerCase();
    return Array.from(new Set([ds.title, 'My graph', `${ds.x.name} and ${y}`, `Graph of the results`]));
  }
  // Angle of each pie slice, to the nearest degree.
  function pieAngles(values) { const tot = values.reduce((a, b) => a + b, 0); return values.map(v => Math.round(v / tot * 360)); }

  // Mark a student's built graph. state:
  //   { type, xVar: 'x'|'y', xLabel, yLabel, title, xScale:{min,max,step}, yScale:{min,max,step},
  //     plotted: [[ [x,y],... ] per series ] (column: [[catIndex, value]]), fit, key, angles:[...], plotWhat }
  // Returns a list of { id, ok, text, tip } in checklist order.
  function markBuild(task, st) {
    const ds = DATA[task.ds], out = [];
    const add = (id, ok, text, tip) => out.push({ id, ok: !!ok, text, tip: ok ? '' : tip });
    const g = rate(ds, st.type).grade;
    add('type', g === 'best' || g === 'ok', `Graph type: ${TYPES[st.type].name}`, rate(ds, st.type).why + ` The best choice here is a ${TYPES[bestType(ds)].name.toLowerCase()}.`);
    add('title', st.title === ds.title, 'A title that says what the graph shows', 'A good title names both variables, for example "' + ds.title + '".');
    if (st.type === 'pie') {
      const want = pieAngles(ds.series[0].values);
      const angles = (st.angles || []).map(Number);
      const okAngles = want.every((a, i) => Math.abs((angles[i] || 0) - a) <= 2);
      const total = angles.reduce((a, b) => a + (b || 0), 0);
      add('angles', okAngles, 'Each slice is the right size', `Angle = percentage × 3.6. For example ${ds.series[0].values[0]}% × 3.6 = ${want[0]}°.` + (Math.abs(total - 360) > 2 ? ` Your angles add up to ${total}°, but a full circle is 360°.` : ''));
      add('key', !!st.key, 'Each slice is labelled or has a key', 'Without labels or a key, nobody knows what the slices are.');
      return out;
    }
    add('axes', st.xVar === 'x', 'Independent variable on the x-axis, dependent on the y-axis', `DRY MIX: the ${ds.y.name.toLowerCase()} is what you measured (dependent), so it goes up the side. The ${ds.x.name.toLowerCase()} goes along the bottom.`);
    const swap = st.xVar === 'y';
    const xv = swap ? ds.y : ds.x, yv = swap ? ds.x : ds.y;
    add('labels', st.xLabel === label(xv.name, xv.unit) && st.yLabel === label(yv.name, yv.unit), 'Axis labels name the variable and give the unit', 'Each axis label needs the variable and its unit in brackets, for example "' + label(ds.y.name, ds.y.unit) + '".');
    const allY = [].concat(...ds.series.map(s => s.values));
    const yData = swap ? ds.x.values : allY, xData = swap ? allY : ds.x.values;
    const ys = checkScale(st.yScale, Math.min(...yData), Math.max(...yData));
    let scaleOk = ys.ok, tip = scaleTip(ys, yv);
    if (isNumericX(ds) && st.type !== 'column') {
      const xs = checkScale(st.xScale, Math.min(...xData), Math.max(...xData));
      if (!xs.ok) { scaleOk = false; tip = (tip ? tip + ' ' : '') + 'x-axis: ' + scaleTip(xs, xv); }
    }
    add('scale', scaleOk, 'Even scales that fit the data and use most of the space', tip);
    // points
    const tolY = st.yScale.step / 5 + 1e-9, tolX = st.xScale ? st.xScale.step / 5 + 1e-9 : 0;
    let missing = 0, wrong = 0;
    ds.series.forEach((s, si) => {
      const got = (st.plotted && st.plotted[si]) || [];
      const vals = st.plotWhat === 'trial1' && task.trials ? task.trials.map(t => t[0]) : s.values;
      ds.x.values.forEach((x, i) => {
        let ex = st.type === 'column' ? i : x, ey = vals[i];
        if (swap && st.type !== 'column') { const t = ex; ex = ey; ey = t; }
        const p = got.find(q => Math.abs(q[0] - ex) <= (st.type === 'column' ? 0 : tolX));
        if (!p) missing++; else if (Math.abs(p[1] - ey) > tolY) wrong++;
      });
      if (got.length > ds.x.values.length) wrong += got.length - ds.x.values.length;
    });
    add('points', !missing && !wrong, st.type === 'column' ? 'Every column is the right height' : 'Every point is plotted accurately',
      missing ? `${missing} ${st.type === 'column' ? 'column' : 'point'}${missing > 1 ? 's are' : ' is'} missing.` + (wrong ? ` ${wrong} ${wrong > 1 ? 'are' : 'is'} in the wrong place.` : '') : `${wrong} ${wrong > 1 ? 'are' : 'is'} in the wrong place. Read across from the y-axis carefully: each small square is ${fmt(st.yScale.step / 5)}.`);
    if (task.trials) add('repeats', st.plotWhat === 'avg', 'Plotted the averages of the repeated trials', 'With repeated trials, plot the average for each drop height. One trial on its own could be a fluke.');
    if (st.type === 'line' || st.type === 'scatter') {
      const want = ds.fit;
      const ok = st.fit === want || (want === 'curve' && st.fit === 'curve') || (ds.kind === 'time' && want === 'line' && st.fit === 'curve');
      const why = st.fit === 'join' ? 'A dot-to-dot zigzag follows every bit of random error. A smooth line of best fit shows the real pattern.'
        : st.fit === 'none' ? 'Add a line of best fit to show the trend.'
        : want === 'curve' ? 'These points follow a curve, so a straight line doesn\'t fit them well. Use a smooth curve.'
        : 'These points lie close to a straight line, so use a straight line of best fit.';
      add('fit', ok, 'A smooth line of best fit (not dot-to-dot)', why);
    }
    if (ds.series.length > 1) add('key', !!st.key, 'A key shows which data set is which', 'There are two sets of data, so the graph needs a key.');
    return out;
  }
  function scaleTip(r, v) {
    if (!r.covers) return `The scale doesn't reach all of the ${v.name.toLowerCase()} values. Make the top of the scale at least as big as the largest value.`;
    if (!r.stepsOk) return `Choose a step so the axis has about 5 to 10 even gaps (you have ${r.steps}).`;
    if (!r.mostSpace) return 'The data is squashed into a small part of the graph. Use a smaller top value so it fills most of the space.';
    return '';
  }
  function fmt(v) { return (Math.round(v * 100) / 100).toString(); }

  return { TYPES, TYPE_IDS, DATA, RULES, LEVEL1, LEVEL2, REPORTS, BUILD, rate, bestType, typesThatWork, isNumericX,
    niceStep, niceScale, checkScale, linFit, quadFit, points, label, labelOptions, titleOptions, pieAngles, markBuild, fmt };
});
