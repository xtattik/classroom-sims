// Reaction time and reflex arc model. Pure logic, no page code, so it can be tested.
(function (root) {
  'use strict';
  const g = 9.8;
  const timeFromDrop = cm => Math.sqrt(2 * (cm / 100) / g);      // seconds
  const dropAfter = s => 0.5 * g * s * s * 100;                  // centimetres
  const RULER = 200; // a long ruler: it has only got away once its top has passed the hand (about 0.64 s)
  const ANSWER_SECONDS = 3; // time allowed to answer the sum after the catch
  const mean = a => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);

  const PATH = ['stimulus', 'receptor', 'sensory', 'inter', 'motor', 'effector', 'response'];
  const SCENARIOS = {
    hot: { label: 'Hot saucepan', story: 'Your hand touches a hot saucepan.', part: 'hand',
      steps: { stimulus: 'Heat from the pan', receptor: 'Heat receptors in the skin', sensory: 'Sensory neuron', inter: 'Interneuron in the spinal cord', motor: 'Motor neuron', effector: 'Biceps muscle', response: 'Arm pulls the hand away' } },
    pin: { label: 'Drawing pin', story: 'You tread on a drawing pin.', part: 'foot',
      steps: { stimulus: 'Sharp point of the pin', receptor: 'Pain receptors in the foot', sensory: 'Sensory neuron', inter: 'Interneuron in the spinal cord', motor: 'Motor neuron', effector: 'Muscles at the back of the thigh', response: 'Leg lifts the foot up' } },
    knee: { label: 'Knee tap', story: 'A doctor taps just below your kneecap.', part: 'leg', direct: true,
      steps: { stimulus: 'Tap stretches the tendon', receptor: 'Stretch receptors in the thigh muscle', sensory: 'Sensory neuron', motor: 'Motor neuron', effector: 'Thigh muscle', response: 'Lower leg kicks' } },
  };
  // The knee-jerk has no interneuron: the sensory neuron connects straight to the motor neuron.
  const pathOf = key => PATH.filter(p => !(SCENARIOS[key].direct && p === 'inter'));

  const DAMAGE = {
    none: 'Nothing damaged',
    sensory: 'Sensory neuron cut',
    motor: 'Motor neuron cut',
    cord: 'Spinal cord damaged higher up',
  };
  // reflex: does the part move by itself? feels: does the brain find out? choose: can they move it on purpose?
  function outcome(damage) {
    return {
      reflex: damage === 'none' || damage === 'cord',
      feels: damage === 'none' || damage === 'motor',
      choose: damage === 'none' || damage === 'sensory',
    };
  }
  const WHY = {
    none: 'The reflex goes through the spinal cord and straight back out. A copy of the message also travels up to the brain, which arrives a moment later, so you feel it after you have already moved.',
    sensory: 'The message never leaves the receptor, so there is no reflex and nothing to feel. The motor neuron still works, so the muscle can be moved on purpose.',
    motor: 'The message gets in and reaches the brain, so it is felt. But nothing can carry a message out to the muscle: no reflex, and no moving it on purpose.',
    cord: 'The reflex arc is below the damage, so the reflex still happens. The message can’t get up to the brain or down from it: nothing is felt and it can’t be moved on purpose.',
  };

  const api = { timeFromDrop, dropAfter, RULER, mean, ANSWER_SECONDS, SCENARIOS, pathOf, DAMAGE, outcome, WHY };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NerveModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
