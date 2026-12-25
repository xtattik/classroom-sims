// Magnetic maze: the levels and how the puck moves. No drawing here, so every level can be solved by the tests.
//
// The puck glides on air and has a disc magnet inside, always with its north side up. Every maze magnet is a disc too:
// south side up pulls the puck, north side up pushes it. Magnets side by side really do behave this way.
// The push or pull gets weaker with distance. Below GRIP it is too weak to move the puck, so every magnet has a "reach".
(function (root) {
  'use strict';
  const CELL = 50, X0 = 50, Y0 = 66, R = 17, SOFT = 2500, GRIP = 1, POWER = 43000, PUSH = 90, DRAG = 3, TOP = 260;
  // # wall, . floor, P start, G goal, O hole, a to h places for a magnet (in the wall), X fixed magnet that pulls, Y fixed magnet that pushes
  const LEVELS = [
    { name: 'Pull', hint: 'A pull goes towards the magnet. So which end of the corridor should it be at?', kind: 'place', use: ['S'], max: 1, say: 'Get the puck to the star. You have one magnet with its <b>south side up</b>. The puck has its north side up.', learn: 'Opposite poles attract, so a south side <b>pulls</b> the puck towards it.',
      map: ['##################', '##################', '##################', '########c#########', '#####......#######', '####a.P..G.b######', '#####......#######', '########d#########', '##################', '##################', '##################'] },
    { name: 'Push', hint: 'A push goes away from the magnet. Put it on the other side of the puck from the star.', kind: 'place', use: ['N'], max: 1, say: 'Same idea, but now your magnet has its <b>north side up</b>, just like the puck.', learn: 'Like poles repel, so a north side <b>pushes</b> the puck away. You put it <b>behind</b> the puck, not in front.',
      map: ['##################', '##################', '######c###########', '#####...##########', '#####...##########', '####a.P..G.b######', '#####......#######', '########d#########', '##################', '##################', '##################'] },
    { name: 'Round the corner', hint: 'Use one magnet to get the puck moving along the corridor, and one to bring it down the shaft.', kind: 'place', use: ['S', 'N'], max: 2, say: 'You have <b>two</b> magnets now. Each one can push or pull. They both work at the same time.', learn: 'Two forces act on the puck at once. They add together, and the closer magnet wins.',
      map: ['##################', '##################', '#######c##d#######', '####.......#######', '###a.P.....e######', '####.......#######', '########...#######', '########...#######', '########..Gf######', '########...#######', '#########g########'] },
    { name: 'Mind the holes', hint: 'Pushes work well here. Try one from behind the puck, and one from below it.', kind: 'place', use: ['S', 'N'], max: 3, say: 'There are holes between the puck and the star. Bend the path around it with up to <b>three</b> magnets.', learn: 'A push from the side bends the path. A spacecraft going past a planet gets bent by gravity in a similar way.',
      map: ['##################', '#######a##b#######', '####.......G..####', '####..........####', '####....OO....####', '###c.P..OO....d###', '####....OO....####', '####..........####', '####..........####', '#######e##f#######', '##################'] },
    { name: 'Switch it', par: 3, hint: 'Pull the puck along to the first corner. Then switch to a magnet at the end of the next corridor.', kind: 'live', use: ['S'], strengths: [2], say: 'These are <b>electromagnets</b>, so you can switch them on and off <b>while the puck is moving</b>. Pull the puck from one to the next.', learn: 'Switching magnets on and off in order moves things along without touching them. Maglev trains are driven this way.',
      map: ['##################', '##################', '##################', '#a.P....b#########', '#######.##########', '#######.##########', '#######.##########', '######d.....e#####', '#######c###.######', '###########G######', '###########f######'] },
    { name: 'Snake', par: 5, hint: 'Go one corridor at a time. If there is no magnet in front of the puck, push it from behind.', kind: 'live', use: ['S', 'N'], strengths: [2], say: 'Now each electromagnet can pull <b>or</b> push. Swapping the battery around swaps its poles.', learn: 'An electromagnet can change from pulling to pushing, because swapping the direction of the current swaps its north and south poles.',
      map: ['##################', '##################', '###a.P....b#######', '####......########', '########..########', '####......c#######', '###d......########', '####..############', '####......########', '###e.....Gf#######', '####g#############'] },
    { name: 'The bully', par: 3, hint: 'Keep away from the hole and the purple magnet for as long as you can. Go along the top corridor first.', kind: 'live', use: ['S', 'N'], strengths: [1, 2, 3], say: 'The purple magnet is stuck in the wall and always <b>pulls</b>. You can’t change it. But you can change the <b>strength</b> of yours: 1, 2 or 3.', learn: 'The puck follows the <b>net force</b>. To beat the purple magnet, you had to be stronger, or closer.',
      map: ['##################', '##########a#######', '#####...........##', '####b.P.........##', '#####...........##', '#######...#####.##', '#######.O.#####.##', '#######...#####.##', '########X#c....G##', '#############d####', '##################'] },
    { name: 'The big maze', par: 8, hint: 'Too close to the hole at the top? A gentle pull or push at strength 1 gives you more control. Switch early to turn corners.', kind: 'live', use: ['S', 'N'], strengths: [1, 2, 3], say: 'Everything together: corners, holes and an orange magnet that always <b>pushes</b>. Plan first. You can stop the puck at any time.', learn: 'You used polarity, strength, distance and timing to move something without touching it.',
      map: ['########a####b####', '#...........O.####', '#.P...........c###', '#.............####', '############..####', '##............####', '#d............e###', '##..###f#O########', '##........Y#######', '##......G.g#######', '###h##############'] },
  ];
  const at = (c, r) => [X0 + (c + 0.5) * CELL, Y0 + (r + 0.5) * CELL];
  LEVELS.forEach(l => {
    l.sites = []; l.holes = []; l.fixed = []; l.solid = l.map.map(row => [...row].map(ch => !'.PGO'.includes(ch)));
    l.map.forEach((row, r) => [...row].forEach((ch, c) => { const [x, y] = at(c, r); if (ch === 'P') l.start = [x, y]; if (ch === 'G') l.goal = [x, y]; if (ch === 'O') l.holes.push([x, y]); if (ch === 'X') l.fixed.push({ x, y, pole: 'S', s: 2 }); if (ch === 'Y') l.fixed.push({ x, y, pole: 'N', s: 2 }); if (/[a-h]/.test(ch)) l.sites.push({ k: ch, x, y }); }));
    l.sites.sort((a, b) => (a.k < b.k ? -1 : 1));
  });
  const reach = s => Math.sqrt(POWER * s / GRIP - SOFT);
  const create = l => ({ l, x: l.start[0], y: l.start[1], vx: 0, vy: 0, t: 0, still: 0, end: null, fall: 0 });
  // set: { a: { pole: 'N' or 'S', s: 1 to 3 }, ... }
  function net(l, set, x, y) {
    let fx = 0, fy = 0; const add = (m, pole, s) => { const dx = m.x - x, dy = m.y - y, r2 = dx * dx + dy * dy, r = Math.sqrt(r2) || 1, f = (pole === 'S' ? 1 : -1) * POWER * s / (r2 + SOFT); fx += f * dx / r; fy += f * dy / r; };
    l.sites.forEach(m => { const q = set[m.k]; if (q) add(m, q.pole, q.s || 3); }); l.fixed.forEach(m => add(m, m.pole, m.s)); return [fx, fy];
  }
  function step(p, set, dt) {
    if (p.end) return; const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n;
    for (let i = 0; i < n && !p.end; i++) {
      const [fx, fy] = net(p.l, set, p.x, p.y), F = Math.hypot(fx, fy);
      if (F > GRIP) { p.vx += PUSH * fx * h; p.vy += PUSH * fy * h; }
      const d = Math.exp(-(F > GRIP ? DRAG : DRAG * 1.6) * h); p.vx *= d; p.vy *= d; const v = Math.hypot(p.vx, p.vy); if (v > TOP) { p.vx *= TOP / v; p.vy *= TOP / v; }
      const ox = p.x, oy = p.y; p.x += p.vx * h; p.y += p.vy * h; walls(p); p.t += h;
      p.still = Math.hypot(p.x - ox, p.y - oy) < 4 * h ? p.still + h : 0;
      if (Math.hypot(p.x - p.l.goal[0], p.y - p.l.goal[1]) < 24) p.end = 'goal'; else if (p.l.holes.some(q => Math.hypot(p.x - q[0], p.y - q[1]) < 25)) p.end = 'hole';
    }
  }
  function walls(p) {
    const c0 = Math.floor((p.x - R - X0) / CELL), c1 = Math.floor((p.x + R - X0) / CELL), r0 = Math.floor((p.y - R - Y0) / CELL), r1 = Math.floor((p.y + R - Y0) / CELL);
    for (let pass = 0; pass < 2; pass++) for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      if (p.l.solid[r] && p.l.solid[r][c] === false) continue;
      const lx = X0 + c * CELL, ly = Y0 + r * CELL, qx = Math.max(lx, Math.min(lx + CELL, p.x)), qy = Math.max(ly, Math.min(ly + CELL, p.y)), dx = p.x - qx, dy = p.y - qy, d = Math.hypot(dx, dy);
      if (d >= R || d === 0) continue; const nx = dx / d, ny = dy / d; p.x = qx + nx * R; p.y = qy + ny * R; const vn = p.vx * nx + p.vy * ny; if (vn < 0) { p.vx -= vn * nx; p.vy -= vn * ny; }
    }
  }
  const run = (l, set, secs) => { const p = create(l); while (!p.end && p.t < (secs || 12) && p.still < 0.8) step(p, set, 0.016); return p; };
  const api = { CELL, X0, Y0, R, LEVELS, reach, create, net, step, run };
  if (typeof module !== 'undefined') module.exports = api; else root.MagnetMaze = api;
})(typeof window === 'undefined' ? globalThis : window);
