// Static Electricity Lab model: counting charges, the push and pull rule, paper bits, sparks and the fuel truck. No drawing here.
(function (root) {
  'use strict';
  const PROTONS = 10, PER_RUB = 2, MAX_RUBS = 3;
  // The first object gains electrons when gain is 1, and loses them when gain is -1.
  const PAIRS = {
    balloon: { a: 'Balloon', b: 'Hair', gain: 1 },
    pipe: { a: 'Plastic pipe', b: 'Woolly jumper', gain: 1 },
    glass: { a: 'Glass rod', b: 'Silk scarf', gain: -1 },
  };
  function counts(pair, rubs) { const d = PAIRS[pair].gain * PER_RUB * rubs; return { a: PROTONS + d, b: PROTONS - d }; }
  const charge = electrons => PROTONS - electrons, sign = q => (q > 0 ? 'pos' : q < 0 ? 'neg' : 'none');

  // What two objects do to each other. A charged object also pulls on a neutral one, more weakly.
  function effect(p, q) { if (p === 'none' && q === 'none') return 'nothing'; if (p === 'none' || q === 'none') return 'weak pull'; return p === q ? 'push' : 'pull'; }
  const PAIRINGS = [['neg', 'neg'], ['pos', 'pos'], ['neg', 'pos'], ['neg', 'none']];

  // How close a balloon must be before bits of paper jump, in cm. The pull on something neutral drops off very fast with distance.
  const jump = rubs => 2.2 * Math.pow(rubs, 0.4), RUBS = [2, 4, 6, 8, 10];
  const measured = (rubs, random) => Math.round((jump(rubs) + (random - 0.5) * 0.3) * 10) / 10;

  // Charges in a wall near a balloon. gap runs from 0 (touching) to 1 (far). Returns the shift and the two forces.
  function wall(q, gap) {
    const shift = q ? -Math.sign(q) * Math.min(1, 0.09 / Math.pow(0.18 + gap, 1.6)) : 0, d = 0.5 + gap * 3, s = Math.abs(shift) * 0.16;
    const pull = q ? Math.abs(shift) * 2.4 / Math.pow(d - s, 2) : 0, push = q ? Math.abs(shift) * 2.4 / Math.pow(d + s, 2) : 0;
    return { shift, pull, push, net: pull - push };
  }

  // Volts built up by walking, and how far the spark can jump. Dry air breaks down at about 3000 volts for each millimetre.
  const PER_STEP = { carpet: { dry: 1000, humid: 80 }, wood: { dry: 150, humid: 20 } }, FEEL = 3000;
  const volts = (floor, air, steps) => PER_STEP[floor][air] * Math.min(12, steps), sparkMm = v => (v < FEEL ? 0 : v / 3000);

  // Filling from a fuel truck: the wire has to be on for the whole time that fuel is moving.
  const TRUCK = { wire: 'Connect the earth wire', pump: 'Start pumping the fuel', stop: 'Stop pumping', off: 'Take off the earth wire' };
  function truck(order) {
    const at = k => order.indexOf(k);
    if (at('stop') < at('pump')) return 'stop'; if (at('wire') > at('pump')) return 'late'; if (at('off') < at('wire')) return 'before'; if (at('off') < at('stop')) return 'early'; return 'safe';
  }

  const api = { PROTONS, PER_RUB, MAX_RUBS, PAIRS, counts, charge, sign, effect, PAIRINGS, jump, RUBS, measured, wall, PER_STEP, FEEL, volts, sparkMm, TRUCK, truck };
  if (typeof module !== 'undefined') module.exports = api; else root.StaticModel = api;
})(typeof window === 'undefined' ? globalThis : window);
