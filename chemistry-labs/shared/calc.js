// Reading what a student types in a number box. One function decides, so every box behaves the same way.
(function () {
  const UNITS = /\s*(?:mol\s*\/\s*l|mol\s*l\s*\^?\s*[-−–]\s*1|mol\s*l⁻¹|mol\s*per\s*l|ml|g|m)\s*$/i;

  // -> {empty: true} for a blank box, {invalid: true} if it isn't a usable number, else {value}.
  function parseNumber(text, options) {
    const allowZero = Boolean(options && options.allowZero);
    let t = String(text === null || text === undefined ? '' : text).trim();
    if (t === '') return { empty: true };
    t = t.replace(UNITS, '').trim();
    if (!/^[0-9]*[.,]?[0-9]+(?:e[+-]?[0-9]+)?$|^[0-9]+[.,]$/i.test(t)) return { invalid: true };
    const value = Number(t.replace(',', '.'));
    if (!Number.isFinite(value) || value < 0 || (value === 0 && !allowZero)) return { invalid: true };
    return { value };
  }

  globalThis.Calc = { parseNumber };
})();
