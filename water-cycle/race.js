// Drop Race: 1 to 5 players take turns rolling a die and moving their drop around the water cycle map.
// Idea based on the classic "journey of a water drop" dice activity; the board, odds and wording are ours.
(function (root) {
  'use strict';
  const M = root.WaterModel, D = root.WaterDraw, G = root.Stage, P = root.Poe;
  const { text, line, box, dot } = G;
  const AT = { cloud: [430, 100], snow: [135, 215], river: [310, 340], lake: [500, 290], ocean: [875, 455], soil: [300, 470], ground: [520, 575], plant: [650, 385], animal: [760, 245] };
  const COLOURS = ['#8fdcff', '#2f86d6', '#35c9b0', '#86d672', '#5b6fe0'];
  const KEYS = Object.keys(M.NAMES), MOVE = 2; // seconds: the die tumbles, then the drop travels
  const st = { count: 2, limit: 10, names: ['', '', '', '', ''], players: null, turn: 0, t: MOVE, last: null, over: null };
  const moving = () => st.t < MOVE;
  const nameOf = i => st.names[i].trim() || `Player ${i + 1}`;
  const safe = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

  // ---- the board ----------------------------------------------------------------------------
  function board() {
    box(0, 0, 1000, 640, 0, '#12314b');
    D.poly([[0, 640], [0, 300], [135, 130], [265, 320], [420, 250], [620, 330], [760, 180], [900, 330], [800, 420], [770, 520], [800, 640]], '#557a45');
    D.poly([[800, 640], [770, 520], [800, 420], [900, 330], [1000, 320], [1000, 640]], '#2a6f9e');
    D.poly([[62, 215], [135, 130], [205, 232], [170, 218], [140, 250], [110, 222]], '#f4f8fb');
    D.poly([[210, 640], [240, 530], [760, 520], [790, 640]], '#5b5560');
    for (let i = 0; i < 45; i++) dot(250 + D.rnd(i) * 510, 540 + D.rnd(i + 3) * 90, 3, 'rgba(120,190,235,.55)');
    D.poly([[200, 500], [240, 435], [400, 440], [390, 505]], '#8a6a48');
    line([[150, 250], [235, 300], [310, 345], [400, 310], [470, 295]], '#69b7e8', 11);
    line([[310, 345], [450, 400], [600, 440], [800, 455]], '#69b7e8', 11);
    G.ctx.beginPath(); G.ctx.ellipse(500, 292, 78, 38, 0, 0, 7); G.ctx.fillStyle = '#3f8fd2'; G.ctx.fill();
    D.cloud(430, 92, 1.25);
    [[620, 400], [655, 412], [690, 395]].forEach(([x, y]) => D.tree(x, y, 1));
    // a kangaroo-ish animal
    const c = G.ctx; c.fillStyle = '#b9845a'; c.beginPath(); c.ellipse(760, 252, 22, 15, -0.5, 0, 7); c.fill(); dot(779, 229, 10, '#b9845a'); line([[782, 221], [786, 206]], '#b9845a', 5); line([[744, 260], [716, 272]], '#b9845a', 7); line([[762, 262], [772, 276], [788, 276]], '#b9845a', 6);
  }
  function placeName(k) {
    const [x, y] = AT[k], w = M.NAMES[k].length * 9.5 + 20;
    box(x - w / 2, y + 22, w, 26, 8, 'rgba(8,18,30,.82)'); text(M.NAMES[k], x, y + 35, 16, '#fff', 'center', 750);
  }
  function token(i, x, y, big) {
    const r = big ? 15 : 12;
    D.drop(x, y, r + 2.5, '#fff'); D.drop(x, y, r, COLOURS[i]);
    text(String(i + 1), x, y + 1, r + 2, '#08121e', 'center', 800);
  }
  const PIPS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  function die(x, y, face, tilt) {
    const c = G.ctx; c.save(); c.translate(x, y); c.rotate(tilt);
    box(-34, -34, 68, 68, 13, '#fff'); PIPS[face - 1].forEach(([a, b]) => dot(a * 17, b * 17, 6.5, '#10283c'));
    c.restore();
  }
  function draw(dt) {
    if (moving()) { st.t = Math.min(MOVE, st.t + dt); if (!moving()) { if (st.over) st.showOver = true; G.render(); } }
    board();
    const l = st.last, rolling = moving() && st.t < 0.8;
    if (st.players && !st.over && !moving()) {
      const p = st.players[st.turn], from = l && l.mine ? l.from : p.at;
      if (G.on('labels')) [...new Set(M.ROLLS[from].map(r => r[0]))].forEach(to => { if (to !== from) line([AT[from], AT[to]], 'rgba(255,224,130,.75)', 3, [8, 7]); });
    }
    KEYS.forEach(placeName);
    if (st.players) {
      const here = {};
      st.players.forEach((p, i) => {
        if (l && l.who === i && moving()) return;
        (here[p.at] = here[p.at] || []).push(i);
      });
      Object.entries(here).forEach(([k, who]) => who.forEach((i, n) => token(i, AT[k][0] + (n - (who.length - 1) / 2) * 30, AT[k][1], i === st.turn && !st.over)));
      if (l && moving()) {
        const u = Math.max(0, (st.t - 0.8) / (MOVE - 0.8)), e = u * u * (3 - 2 * u), a = AT[l.from], b = AT[l.to];
        token(l.who, a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * (l.from === l.to ? 50 : 30), true);
      }
      if (l) die(930, 80, rolling ? 1 + Math.floor(st.t * 11) % 6 : l.face, rolling ? Math.sin(st.t * 22) * 0.35 : 0);
    }
  }

  // ---- the side board -----------------------------------------------------------------------
  const who = i => `<span class="token" style="background:${COLOURS[i]}">${i + 1}</span>`;
  function table(at, face) {
    return `<table class="t rolls"><tr><th>Roll</th><th>You go to</th></tr>${M.ROLLS[at].map(([to, why], n) => `<tr class="${face === n + 1 ? 'hit' : ''}"><td><b>${n + 1}</b></td><td><b>${to === at ? 'Stay here' : M.NAMES[to]}</b><br><span class="small">${why}</span></td></tr>`).join('')}</table>`;
  }
  function scores() {
    return `<h3>Places visited</h3>${st.players.map((p, i) => `<div class="score">${who(i)} <b>${safe(p.name)}</b> ${p.seen.length} of ${KEYS.length}<div>${KEYS.map(k => `<span class="pl${p.seen.includes(k) ? ' got' : ''}">${p.seen.includes(k) ? '✓ ' : ''}${M.NAMES[k]}</span>`).join('')}</div></div>`).join('')}`;
  }
  function setup() {
    return `<h2>Drop Race</h2><p class="small">Each player is one drop of water. Take turns to roll the die. The table shows where each number sends you.</p>
      <h3>How many players?</h3>${P.chips('count', st.count, [1, 2, 3, 4, 5].map(n => [n, n]))}
      ${Array.from({ length: st.count }, (_, i) => `<div class="field">${who(i)} <input id="pn${i}" maxlength="14" aria-label="Name of player ${i + 1}" placeholder="Player ${i + 1}" value="${safe(st.names[i])}"></div>`).join('')}
      <h3>How do you win?</h3>${P.chips('limit', st.limit, [[0, 'First to all 9 places'], [10, 'Most after 10 turns'], [15, 'Most after 15 turns'], [20, 'Most after 20 turns']])}
      ${P.row(P.btn('data-begin="1"', 'Start the race'))}`;
  }
  function side() {
    if (!st.players) return setup();
    if (st.over && st.showOver) {
      const names = st.over.map(i => safe(st.players[i].name)), title = names.length > 1 ? `${names.join(' and ')} tie` : `${names[0]} wins`;
      return `<h2>Race over</h2>` + G.finished(title, 'No two journeys are the same: water can take many paths through the cycle, and it can stay in one place for a long time. Which place was hardest to get to? Why?') + scores()
        + `<h3>Journeys</h3>${st.players.map((p, i) => `<details><summary>${who(i)} ${safe(p.name)}</summary><ol class="small">${p.log.map(e => `<li>${M.NAMES[e.from]}: ${e.why}</li>`).join('')}</ol></details>`).join('')}`;
    }
    const l = st.last, shown = l && l.mine && !moving(), i = st.turn, p = st.players[i];
    const turn = Math.min(st.limit || Infinity, p.log.length + (l && l.mine ? 0 : 1));
    let h = `<p class="small muted">Turn ${turn}${st.limit ? ' of ' + st.limit : ''}</p><h2>${who(i)} ${safe(p.name)}</h2>`;
    const at = l && l.mine ? l.from : p.at;
    h += `<p>You are in: <b>${M.NAMES[at]}</b></p>`;
    if (moving()) h += '<p><b>Rolling…</b></p>';
    else if (shown) {
      h += P.fb(p.seen.length > l.before ? 'good' : 'info', `You rolled <b>${l.face}</b>. ${l.why}${p.seen.length > l.before ? ' <b>New place!</b>' : ''}`);
      const next = (i + 1) % st.players.length;
      h += P.row(st.over ? '' : P.btn('data-pass="1"', st.players.length > 1 ? `Pass to ${safe(st.players[next].name)}` : 'Next turn'));
    } else h += P.row(P.btn('data-rolldie="1"', 'Roll the die'));
    h += table(at, shown ? l.face : 0) + scores() + P.row(P.btn('data-quit="1"', 'New race', true));
    return h;
  }
  const mode = {
    draw, side,
    click(d) {
      if (d.count && !st.players) st.count = +d.count;
      else if (d.limit !== undefined && !st.players) st.limit = +d.limit;
      else if (d.begin && !st.players) Object.assign(st, { players: Array.from({ length: st.count }, (_, i) => M.player(nameOf(i))), turn: 0, last: null, over: null, showOver: false, t: MOVE });
      else if (d.rolldie && !moving() && !st.over && !(st.last && st.last.mine)) {
        const i = st.turn, p = st.players[i], face = 1 + Math.floor(Math.random() * 6), np = M.roll(p, face), e = np.log[np.log.length - 1];
        st.players[i] = np; st.last = { who: i, mine: true, face, from: e.from, to: e.to, why: e.why, before: p.seen.length }; st.t = 0;
        st.over = M.winners(st.players, st.limit);
      }
      else if (d.pass && st.last && st.last.mine && !moving() && !st.over) { st.turn = (st.turn + 1) % st.players.length; st.last.mine = false; }
      else if (d.quit || d.again) Object.assign(st, { players: null, last: null, over: null, showOver: false, t: MOVE });
    },
    input(el) { const m = /^pn(\d)$/.exec(el.id); if (m) st.names[+m[1]] = el.value; },
  };
  root.WaterRace = mode;
})(window);
