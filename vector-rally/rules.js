// Vector Rally: the rules, the surfaces and a solver that finds the fastest line.
// The grid's y runs down the page, like the maps in tracks.js. The screen shows "up" as positive.
(function () {
  'use strict';
  // Map letters: # grass, o rock, w water (all three crash the car), . road, S start, F finish,
  // 1 2 3 flags to pass in order, s sand, i ice, ^ v < > wind (the way it blows).
  const WALL = '#ow', WIND = { '^': [0, -1], v: [0, 1], '<': [-1, 0], '>': [1, 0] };
  const VMAX = 14, VN = 2 * VMAX + 1; // no track is long enough to go faster than this

  function parse(track) {
    const rows = track.map, h = rows.length, w = rows[0].length, T = { ...track, rows, w, h, flags: 0, start: null };
    rows.forEach((r, y) => {
      if (r.length !== w) throw new Error(`${track.name}: row ${y} has ${r.length} letters, not ${w}`);
      [...r].forEach((c, x) => { if (c === 'S') T.start = [x, y]; if ('123'.includes(c)) T.flags = Math.max(T.flags, +c); });
    });
    return T;
  }
  const at = (T, x, y) => (x < 0 || y < 0 || x >= T.w || y >= T.h ? '#' : T.rows[y][x]);
  const surface = c => (c === 's' ? 'sand' : c === 'i' ? 'ice' : WIND[c] ? 'wind' : 'road');
  const begin = T => ({ x: T.start[0], y: T.start[1], vx: 0, vy: 0, flag: 0 });
  const half = v => Math.trunc(v / 2) + 0; // sand: half, rounded towards zero

  // The velocity you will have next turn if you don't steer.
  function coast(T, s) {
    const c = at(T, s.x, s.y);
    if (c === 's') return [half(s.vx), half(s.vy)];
    if (WIND[c]) return [s.vx + WIND[c][0], s.vy + WIND[c][1]];
    return [s.vx, s.vy];
  }
  const canSteer = (T, s) => at(T, s.x, s.y) !== 'i';

  // Every square that a straight move enters, in order. t runs from 0 (start of the move) to 1 (end).
  // A square counts only if the line goes inside it. Clipping its exact corner doesn't count,
  // unless there is something solid on both sides of that corner.
  const memo = new Map();
  function crossed(dx, dy) {
    const key = dx + ',' + dy; if (memo.has(key)) return memo.get(key);
    const cells = [], left = [], right = [], reach = Math.abs(dx) + Math.abs(dy);
    for (let x = Math.min(0, dx); x <= Math.max(0, dx); x++) for (let y = Math.min(0, dy); y <= Math.max(0, dy); y++) {
      const c = 2 * (dx * y - dy * x);
      if (Math.abs(c) < reach) {
        const tx = dx ? (x - Math.sign(dx) / 2) / dx : -1, ty = dy ? (y - Math.sign(dy) / 2) / dy : -1;
        if (x || y) cells.push({ x, y, t: Math.max(0, tx, ty) });
      } else if (Math.abs(c) === reach) (c > 0 ? left : right).push([x, y]);
    }
    const gaps = [];
    left.forEach(a => right.forEach(b => { if (Math.abs(a[0] - b[0]) === 1 && Math.abs(a[1] - b[1]) === 1) gaps.push({ a, b, t: ((a[0] + b[0]) * dx + (a[1] + b[1]) * dy) / 2 / (dx * dx + dy * dy) }); }));
    cells.sort((a, b) => a.t - b.t);
    const out = { cells, gaps }; memo.set(key, out); return out;
  }

  // One turn. a = [ax, ay] is the change in velocity, each -1, 0 or 1. Ice ignores it.
  // Gives { from, v, to, t, crash, finish, state }. t is how far through the move it ended (1 = all of it).
  function move(T, s, a) {
    const b = coast(T, s), steer = canSteer(T, s) ? a : [0, 0], vx = b[0] + steer[0], vy = b[1] + steer[1];
    const line = crossed(vx, vy); let wall = 2, what = '';
    const hit = (t, c) => { if (t < wall) { wall = t; what = c; } };
    line.cells.forEach(c => { const m = at(T, s.x + c.x, s.y + c.y); if (WALL.includes(m)) hit(c.t, m); });
    line.gaps.forEach(g => { const m = at(T, s.x + g.a[0], s.y + g.a[1]); if (WALL.includes(m) && WALL.includes(at(T, s.x + g.b[0], s.y + g.b[1]))) hit(g.t, m); });
    let flag = s.flag, finish = 0;
    for (const c of line.cells) {
      if (c.t >= wall || finish) break;
      const m = at(T, s.x + c.x, s.y + c.y);
      if (m === String(flag + 1)) flag++;
      if (m === 'F' && flag === T.flags) finish = c.t || 1e-9;
    }
    const crash = !finish && wall < 2, r = { from: s, v: [vx, vy], steer, coast: b, crash, what: crash ? what : '', finish, t: finish || (crash ? wall : 1), to: [s.x + vx, s.y + vy] };
    r.state = crash ? begin(T) : { x: s.x + vx, y: s.y + vy, vx, vy, flag, done: !!finish };
    return r;
  }

  const STEER = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) STEER.push([x, y]);
  const options = (T, s) => (canSteer(T, s) ? STEER : [[0, 0]]);

  // A careful driver never speeds up past the cap. Ice and wind can still carry it faster.
  const keepsTo = (T, s, m, cap) => !cap || !canSteer(T, s) || [[m.v[0], s.vx], [m.v[1], s.vy]].every(([now, was]) => Math.abs(now) <= Math.max(cap, Math.abs(was)));

  // Looks at every position and velocity the car can reach, then works back from the finish.
  // left(s) = fewest turns to finish from s without a crash, or Infinity if a crash can't be avoided.
  // cap keeps a careful driver at or below that many squares a turn in each direction.
  function solve(T, cap, from) {
    const F = T.flags + 1, size = T.w * T.h * VN * VN * F;
    const id = s => ((s.y * T.w + s.x) * VN + s.vx + VMAX) * VN * F + (s.vy + VMAX) * F + s.flag;
    const seen = new Int32Array(size).fill(-1), list = [from || begin(T)], back = [[]], dist = []; seen[id(list[0])] = 0;
    let edge = [];
    for (let i = 0; i < list.length; i++) {
      const s = list[i]; dist[i] = Infinity;
      for (const a of options(T, s)) {
        const m = move(T, s, a); if (m.crash) continue;
        if (!keepsTo(T, s, m, cap)) continue;
        if (m.finish) { if (dist[i] !== 1) { dist[i] = 1; edge.push(i); } continue; }
        const k = id(m.state); let j = seen[k];
        if (j < 0) { j = seen[k] = list.length; list.push(m.state); back.push([]); }
        back[j].push(i);
      }
    }
    for (let d = 2; edge.length; d++) { const next = []; edge.forEach(j => back[j].forEach(i => { if (dist[i] === Infinity) { dist[i] = d; next.push(i); } })); edge = next; }
    const left = s => { if (s.done) return 0; const i = seen[id(s)]; return i < 0 ? Infinity : dist[i]; };
    return { left, best: dist[0], states: list.length, cap };
  }

  // The best steering from s. Equal choices: finish earliest on the last turn, else steer as little as possible.
  // slip: a number from 0 to 1. Below 0.25, take the second-best safe choice instead (the easy driver's mistakes).
  function choose(T, S, s, slip) {
    const l = [];
    options(T, s).forEach(a => {
      const m = move(T, s, a); if (m.crash || !keepsTo(T, s, m, S.cap) || S.left(m.state) === Infinity) return;
      const score = S.left(m.state) + (m.finish ? m.finish / 10 : (Math.abs(a[0]) + Math.abs(a[1])) / 100);
      l.push({ score, a });
    });
    l.sort((p, q) => p.score - q.score);
    const worse = slip < 0.25 ? l.find(o => o.score >= l[0].score + 0.9) : null;
    return (worse || l[0] || { a: [0, 0] }).a;
  }
  function line(T, S) { const out = []; let s = begin(T); while (!s.done && out.length < 200) { const m = move(T, s, choose(T, S, s)); out.push(m); s = m.state; } return out; }

  const time = (turns, t) => turns - 1 + t; // turns taken, counting only part of the last one
  const stars = (turns, best) => (turns <= best + 1 ? 3 : turns <= Math.ceil(best * 1.4) ? 2 : 1);

  const api = { parse, at, surface, begin, coast, canSteer, crossed, move, options, STEER, solve, choose, line, time, stars, half, WIND, WALL };
  if (typeof module !== 'undefined') module.exports = api; else window.RallyRules = api;
})();
