// Plays one pure tone. Whoever wants sound asks for it a little at a time with hold(); when nobody asks, it fades out.
// That way a sound can never be left running when a student changes activity.
(function (root) {
  'use strict';
  const PEAK = 0.35; // loudest output, well under full volume
  let ac = null, osc = null, gain = null, until = 0, on = new URLSearchParams(location.search).get('sound') !== 'off';
  const now = () => performance.now();
  function wake() {
    if (!on) return;
    if (!ac) {
      const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
      ac = new AC(); osc = ac.createOscillator(); gain = ac.createGain(); gain.gain.value = 0; osc.connect(gain); gain.connect(ac.destination); osc.start();
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function hush() { until = 0; if (ac) gain.gain.setTargetAtTime(0, ac.currentTime, 0.02); }
  function hold(f, a, ms) {
    if (!on || !ac || document.hidden) return;
    const quiet = until < now(); until = now() + (ms || 250);
    if (quiet) osc.frequency.setValueAtTime(f, ac.currentTime); else osc.frequency.setTargetAtTime(f, ac.currentTime, 0.015);
    gain.gain.setTargetAtTime(PEAK * root.SoundModel.loudness(f, a), ac.currentTime, 0.03);
  }
  setInterval(() => { if (until && until < now()) hush(); }, 60);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
  // Browsers only allow sound after a click. Capture phase, so that the sound is ready before the button's own action.
  document.addEventListener('click', wake, true);
  root.Tone = { hold, hush, isOn: () => on, set(v) { on = v; if (v) wake(); else hush(); }, state: () => ({ f: osc ? osc.frequency.value : 0, level: gain ? gain.gain.value : 0 }) };
})(window);
