// Ready-made setups. Each is built by "dropping" items one at a time, so they follow the same rules as a student's own.
(function (root) {
  const M = typeof module !== 'undefined' ? require('./model.js') : root.LabModel;
  function make(fn, title) {
    const s = M.fresh(); s.title = title || '';
    const put = (t, x, y, e) => { e = Object.assign({}, e); const v = e.v; delete e.v; return M.settle(s, M.add(s, t, v, x, y, e)); };
    const join = (t, a, ap, b, bp, e) => { const l = M.add(s, t, 0, 0, 0, e); const end = (i, p) => typeof p === 'string' ? { it: i.id, port: p } : { x: p[0], y: p[1] }; l.a = end(a, ap); l.b = end(b, bp); return l; };
    fn(put, join, s); return s;
  }
  const heater = (put, x, flame) => { put('heatmat', x, 20); const t = put('tripod', x, 30); const b = put('bunsen', x, 12, { p: { flame: flame || 'blue' } }); return [t, b]; };

  const SETUPS = {
    heating: ['Heating water', 'Stage 4', () => make((put, join) => {
      const b = heater(put, 0)[1]; put('gauze', 0, 220); put('beaker', 0, 230, { v: 4, p: { vol: 150, ln: 'Water' } }); put('stand', -190, 0); const c = put('clamp', -190, 455);
      const t = put('thermometer', 0, 232); t.x = 14; c.p = { reach: 204, jr: 3.2 }; t.on = c.id; join('tube', b, 'gas', b, [-250, 6]); }, 'Heating water in a beaker')],
    filtering: ['Filtration', 'Stage 4', () => make(put => {
      put('stand', -110, 0); put('ring', -110, 215); put('funnel', 0, 210, { p: { vol: 12, sol: 'powder', amt: 'small', sc: 'brown', ln: 'Muddy water', sn: 'Residue (sand)' } }); put('beaker', 0, 5, { v: 4, p: { vol: 90, ln: 'Filtrate (water)' } }); }, 'Filtering sand from water')],
    evaporating: ['Evaporation', 'Stage 4', () => make((put, join) => { const b = heater(put, 0)[1]; put('gauze', 0, 220); put('basin', 0, 230, { p: { vol: 35, ln: 'Salt solution' } }); join('tube', b, 'gas', b, [-230, 6]); put('tongs', 260, 0); }, 'Evaporating a salt solution')],
    crucible: ['Heating in a crucible', 'Stage 5', () => make((put, join) => { const b = heater(put, 0)[1]; put('pipeclay', 0, 220); put('crucible', 0, 225, { p: { lid: true, sol: 'lumps', sc: 'grey', amt: 'small', sn: 'Magnesium ribbon' } }); join('tube', b, 'gas', b, [-230, 6]); put('tongs', 260, 0); }, 'Burning magnesium in a crucible')],
    gas: ['Collecting a gas over water', 'Stage 5', () => make((put, join, s) => {
      put('conical', -240, 0, { v: 2, p: { vol: 60, sol: 'lumps', sc: 'white', ln: 'Hydrochloric acid', sn: 'Marble chips' } }); const b = put('bung', -240, 146, { v: 2 }); put('trough', 80, 0, { p: { vol: 2300, ln: 'Water' } });
      const d = put('delivery', 60, 8); d.flip = false; const j = put('gasjar', 71, 200, { rot: 180, p: { vol: 90 } }); j.x = 71; j.y = 172; j.on = null; join('tube', b, 'tube', d, 'tube'); }, 'Collecting carbon dioxide over water')],
    titration: ['Titration', 'Stage 6', () => make(put => {
      put('stand', -120, 0, { v: 1 }); const c = put('clamp', -120, 480); const b = put('burette', -10, 175, { p: { vol: 40, ln: 'Sodium hydroxide solution (0.10 mol/L)' } }); b.y = 172; put('conical', 0, 0, { v: 2, p: { vol: 60, lc: 'pink', ln: 'Vinegar and phenolphthalein' } }); }, 'Titration of vinegar')],
    distillation: ['Simple distillation', 'Stage 4 and 6', () => make((put, join, s) => {
      const b = heater(put, 0)[1]; put('gauze', 0, 220); put('stand', -150, 0); const c = put('clamp', -150, 342, { p: { reach: 150, jr: 17 } }); put('round', 0, 222, { v: 1, p: { vol: 130, lc: 'blue', ln: 'Copper sulfate solution' } }); const h = put('stillhead', 0, 362); const g = put('bung', 0, 445, { v: 1, lab: false }); const t = put('thermometer', 0, 402);
      const e = M.toWorld(h, 58, 39.8), k = put('condenser', e[0], e[1] - 340); k.rot = 70; k.x = e[0] + 319; k.y = e[1] - 116; M.settle(s, k); put('stand', 500, 0); const c2 = put('clamp', 500, 324, { flip: true, lab: false }); c2.p = { reach: 226, jr: 15 }; put('conical', k.x + 6, 0, { v: 1, p: { vol: 25, ln: 'Distillate (pure water)' } }); join('tube', b, 'gas', b, [-250, 6], { lab: false }); }, 'Simple distillation of copper sulfate solution')],
    electrolysis: ['Electrolysis', 'Stage 5 and 6', () => make((put, join) => {
      const b = put('beaker', 0, 0, { v: 4, p: { vol: 190, lc: 'blue', ln: 'Copper sulfate solution' } }); const l = put('electrode', -20, 18, { v: 0, name: 'Carbon cathode (−)' }), r = put('electrode', 20, 18, { v: 0, name: 'Carbon anode (+)', lab: true }); l.x = -20; r.x = 20; const p = put('powerpack', 270, 0); join('wire', p, '+', r, 'top', { c: 'red', lab: false }); join('wire', p, '-', l, 'top', { c: 'black', lab: false }); }, 'Electrolysis of copper sulfate solution')],
    galvanic: ['Galvanic cell', 'Stage 6', () => make((put, join) => {
      put('beaker', -80, 0, { v: 4, p: { vol: 170, ln: 'Zinc sulfate solution' } }); put('beaker', 80, 0, { v: 4, lab: true, p: { vol: 170, lc: 'blue', ln: 'Copper sulfate solution' } }); const z = put('electrode', -98, 18, { v: 2 }), c = put('electrode', 98, 18, { v: 1 }); z.x = -98; c.x = 98; put('saltbridge', 0, 40); const v = put('voltmeter', 240, 0); join('wire', v, '+', c, 'top', { c: 'red' }); join('wire', v, '-', z, 'top', { c: 'black', lab: false }); }, 'Zinc and copper galvanic cell')],
    calorimeter: ['Foam cup calorimeter', 'Stage 5 and 6', () => make(put => { put('beaker', 0, 0, { v: 5, name: 'Beaker (for support)' }); put('foamcup', 0, 10, { p: { vol: 100, ln: 'Reaction mixture', lid: true } }); put('thermometer', 0, 18); }, 'Measuring a temperature change')],
    burning: ['Burning a fuel', 'Stage 5 and 6', () => make(put => { put('stand', -130, 0); put('ring', -130, 175); put('gauze', -20, 185); put('beaker', -20, 190, { v: 4, p: { vol: 150, ln: 'Water' } }); put('heatmat', -20, 10); put('spirit', -20, 10, { p: { ln: 'Ethanol' } }); put('thermometer', -10, 192); }, 'Measuring the heat from a burning fuel')],
    ramp: ['Trolley on a ramp', 'Stage 4 to 6', () => make((put, join) => { const r = put('ramp', 0, 0, { v: 1, p: { angle: 15 } }); const t = put('trolley', -40, 200); const n = put('newton', 0, 0); n.lab = true; const p = M.toWorld(t, 65, 34); n.rot = -(90 - 15); const q = M.toWorld(n, 0, -3); n.x += p[0] - q[0] + 6; n.y += p[1] - q[1] + 2; n.on = t.id; const u = put('ruler', 0, 0, { v: 0 }); u.x = 250; u.z = 110; }, 'Force needed to hold a trolley on a ramp')],
    newton2: ['Newton’s second law', 'Stage 5 and 6', () => make((put, join) => { const k = put('track', 0, 0); const t = put('trolley', -150, 310); put('mass', -150, 345, { v: 3 }); const c = put('carrier', 372, 60, { p: { masses: 2 } }); c.y = 110; join('string', t, 'right', k, 'pulley top'); const l = join('string', k, 'pulley side', c, 'hook', { lab: false }); put('lightgate', 60, 310); put('stopwatch', 160, 310); }, 'A falling mass pulls a trolley')],
    spring: ['Stretching a spring', 'Stage 5 and 6', () => make(put => { put('stand', -120, 0); const c = put('clamp', -120, 520, { p: { jr: 8 } }); put('spring', -10, 380, { p: { stretch: 60 } }); put('carrier', -10, 280, { p: { masses: 3 } }); const r = put('ruler', 70, 160, { v: 0, rot: 90 }); r.x = 75; r.y = 330; }, 'How a spring stretches with force')]
  };
  if (typeof module !== 'undefined') module.exports = SETUPS; else root.LabSetups = SETUPS;
})(typeof window !== 'undefined' ? window : globalThis);
