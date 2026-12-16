// The page's router: each screen registers itself by name, and the address fragment picks one.
(function () {
  const screens = {};
  const MODES = ['learn', 'perform', 'advanced', 'teacher'];

  function register(name, render) {
    screens[name] = render;
  }

  function has(name) {
    return Object.prototype.hasOwnProperty.call(screens, name);
  }

  function current() {
    const fragment = location.hash.replace('#', '').toLowerCase();
    return MODES.includes(fragment) ? fragment : 'start';
  }

  function show(name) {
    location.hash = name === 'start' ? '' : name;
    render();                           // draw now; hashchange (browser back/forward) only redraws if the mode changed
  }

  function render() {
    const app = document.getElementById('app');
    const name = current();
    document.body.dataset.mode = name;
    app.replaceChildren();
    const draw = screens[name] || screens.start;
    if (draw) draw(app);
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function start() {
    window.addEventListener('hashchange', () => { if (document.body.dataset.mode !== current()) render(); });
    render();
  }

  // Saved results are kept per lab and per mode, so another lab (or another version of this one) sharing the browser's
  // storage can never hand this one a state of the wrong shape.
  const store = mode => LabKit.safeStore('titration:' + mode);

  globalThis.LabApp = { register, has, show, render, start, current, store };
})();
