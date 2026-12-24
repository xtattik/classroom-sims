// Layers: show/hide chips for the extra information in a simulation.
//
// The idea: every sim opens clean and simple, and students switch on more detail when they are ready.
//
// Markup:
//   <div class="layers" data-layers="graph:Graph,numbers:Numbers" data-on="numbers"></div>
//   <div data-layer="graph">...</div>          hidden until the "graph" chip is switched on
//
// data-on lists the layers that start switched on (most should start off).
// A teacher can link a preset with ?show=graph,numbers (or ?show=all, or ?show=none) in the address.
// When a chip changes, the address is updated so the link can be shared, and a "layerchange"
// event is sent on window with detail { name, on } so a sim can redraw or resize a chart.
//
// Plain JavaScript, no build, works from a downloaded copy of the page.
(function () {
  const style = document.createElement('style');
  style.textContent = `
    .layers { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 6px 0 10px; }
    .layers .layers-title { font-size: .85em; font-weight: 600; margin-right: 2px; opacity: .8; }
    .layers label.layer-chip { display: inline-flex; align-items: center; gap: 5px; cursor: pointer; user-select: none;
      padding: 4px 11px; border-radius: 999px; border: 1px solid #b8bdc7; background: #fff; color: #333;
      font-size: .85em; line-height: 1.3; margin: 0; }
    .layers label.layer-chip input { margin: 0; accent-color: #2d6a4f; }
    .layers label.layer-chip.on { background: #e3f1ea; border-color: #2d6a4f; color: #1b4332; font-weight: 600; }
    .layers label.layer-chip:focus-within { outline: 2px solid #2d6a4f; outline-offset: 2px; }
    [data-layer].layer-hidden { display: none !important; }
  `;
  document.head.appendChild(style);

  const state = {};

  function fromUrl() {
    const show = new URLSearchParams(location.search).get('show');
    if (show === null) return null;
    if (show === 'all') return 'all';
    return show.split(',').map(s => s.trim()).filter(Boolean);
  }

  function writeUrl() {
    const params = new URLSearchParams(location.search);
    const on = Object.keys(state).filter(k => state[k]);
    if (on.length) params.set('show', on.join(',')); else params.set('show', 'none');
    const query = params.toString().replace(/%2C/g, ',');
    // Some viewers (such as a page preview in an app) refuse address changes. Only the shareable link is lost.
    try { history.replaceState(null, '', location.pathname + '?' + query + location.hash); } catch (e) { /* carry on */ }
  }

  function apply(name) {
    document.querySelectorAll('[data-layer]').forEach(el => {
      const names = el.dataset.layer.split(/\s+/);
      if (!names.includes(name)) return;
      // An element tied to several layers shows when any of them is on.
      el.classList.toggle('layer-hidden', !names.some(n => state[n]));
    });
    document.querySelectorAll(`label.layer-chip[data-name="${name}"]`).forEach(chip => {
      chip.classList.toggle('on', !!state[name]);
      chip.querySelector('input').checked = !!state[name];
    });
  }

  function set(name, on, fromUser) {
    state[name] = !!on;
    apply(name);
    if (fromUser) writeUrl();
    window.dispatchEvent(new CustomEvent('layerchange', { detail: { name, on: !!on } }));
  }

  let urlShow;

  // Add the chips to one .layers box. Safe to call again for boxes added later (a sim that rebuilds its page).
  function build(box) {
    if (box.dataset.built) return;
    box.dataset.built = '1';
    if (urlShow === undefined) urlShow = fromUrl();
    const defaults = (box.dataset.on || '').split(',').map(s => s.trim()).filter(Boolean);
    if (box.dataset.title !== '') {
      const title = document.createElement('span');
      title.className = 'layers-title';
      title.textContent = box.dataset.title || 'Show:';
      box.appendChild(title);
    }
    box.dataset.layers.split(',').forEach(pair => {
      const [name, label] = pair.split(':').map(s => s.trim());
      if (!name) return;
      const chip = document.createElement('label');
      chip.className = 'layer-chip';
      chip.dataset.name = name;
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.addEventListener('change', () => set(name, input.checked, true));
      chip.append(input, document.createTextNode(label || name));
      box.appendChild(chip);
      if (!(name in state)) {
        state[name] = urlShow === 'all' ? true : urlShow ? urlShow.includes(name) : defaults.includes(name);
      }
    });
    refresh();
  }

  // Re-apply every layer to the page (after a sim adds new data-layer elements).
  function refresh() { Object.keys(state).forEach(name => apply(name)); }

  function init() {
    document.querySelectorAll('.layers[data-layers]').forEach(build);
    refresh();
  }

  window.Layers = {
    isOn: name => !!state[name],
    set: (name, on) => set(name, on, true),
    build,
    refresh,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
