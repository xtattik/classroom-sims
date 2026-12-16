// Small helpers shared by every lab: lab codes, safe storage, spreadsheet export, tiny DOM builder.
(function () {
  function normaliseCode(code) {
    if (code === null || code === undefined) return '';
    return String(code).trim().toLowerCase().replace(/\s+/g, ' ');
  }

  // FNV-1a over the UTF-16 units, then mixed, so any text (accents, emoji, 500 characters) gives a seed.
  function hash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h ^= h >>> 15; h = Math.imul(h, 2246822507);
    h ^= h >>> 13; h = Math.imul(h, 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  }

  // mulberry32: the same code always gives the same sequence, uniform in [0, 1).
  function seededRandom(code) {
    let a = hash(normaliseCode(code));
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Browser storage that never throws: if it is blocked (private windows, school settings) the page keeps
  // working and simply forgets when it is closed.
  const memory = {};
  function storage() {
    try {
      return globalThis.localStorage || null;
    } catch (error) {
      return null;
    }
  }
  function safeStore(namespace) {
    const prefix = 'virtuallab:' + namespace + ':';
    return {
      get(key) {
        const k = prefix + key;
        try {
          const s = storage();
          const raw = s ? s.getItem(k) : null;
          if (raw !== null && raw !== undefined) return JSON.parse(raw);
        } catch (error) { /* fall through to memory */ }
        return Object.prototype.hasOwnProperty.call(memory, k) ? memory[k] : undefined;
      },
      set(key, value) {
        const k = prefix + key;
        memory[k] = value;
        try {
          const s = storage();
          if (s) s.setItem(k, JSON.stringify(value));
        } catch (error) { /* memory copy is enough */ }
      },
      remove(key) {
        const k = prefix + key;
        delete memory[k];
        try {
          const s = storage();
          if (s) s.removeItem(k);
        } catch (error) { /* nothing to do */ }
      },
    };
  }

  function csvCell(value) {
    const text = value === null || value === undefined ? '' : String(value);
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }
  function toCSV(rows) {
    return rows.map(row => row.map(csvCell).join(',')).join('\r\n');
  }

  // Saves text as a file on the student's device. A byte-order mark makes Excel read accents correctly.
  function download(filename, text, mime) {
    const bom = /csv/.test(mime) ? '﻿' : '';
    const blob = new Blob([bom + text], { type: mime + ';charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  // el('button', {class: 'x', onclick: fn}, 'text', childElement)
  function el(tag, attributes, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (name.startsWith('on') && typeof value === 'function') node.addEventListener(name.slice(2), value);
      else if (name === 'text') node.textContent = value;
      else node.setAttribute(name, value === true ? '' : value);
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  // svg('rect', {x: 1, width: 10, fill: 'red'}, children...) builds an SVG element.
  function svg(tag, attributes, ...children) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);   // xml-namespace: a name, not a request
    for (const [name, value] of Object.entries(attributes || {})) {
      if (value !== null && value !== undefined && value !== false) node.setAttribute(name, value === true ? '' : value);
    }
    for (const child of children.flat()) {
      if (child === null || child === undefined || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  }

  // Served from the web, a lab offers a copy of itself that works offline. A browser ignores a download link that points
  // to another site, so the Stage 6 site links to "<lab>/?download", which puts the button at the top as well.
  function offlineName(path) {
    const parts = String(path || '').split('/').filter(Boolean);
    let name = parts.length ? parts[parts.length - 1] : 'virtual';
    if (name === 'index.html' && parts.length > 1) name = parts[parts.length - 2];
    name = name.replace(/\.html?$/i, '');
    return (/lab$|curves$/.test(name) ? name : name + '-lab') + '.html';
  }
  function offerOfflineCopy() {
    const where = globalThis.location;
    if (!where || !/^https?:$/.test(where.protocol) || typeof fetch !== 'function') return;
    const filename = offlineName(where.pathname);
    function button() {
      const status = el('span', { class: 'aside', role: 'status' });
      const b = el('button', {
        type: 'button',
        class: 'offline-copy',
        onclick: () => {
          status.textContent = 'Preparing the file…';
          fetch(where.pathname, { cache: 'no-cache' })
            .then(response => { if (!response.ok) throw new Error(response.status); return response.text(); })
            .then(text => { download(filename, text, 'text/html'); status.textContent = 'Saved as ' + filename + '. Open it in any browser, even without the internet.'; })
            .catch(() => { status.textContent = 'That did not work. Use your browser\'s Save page (Ctrl+S) instead.'; });
        },
      }, 'Download this lab (works offline)');
      return [b, ' ', status];
    }
    document.body.append(el('footer', { class: 'offline-footer' }, button()));
    if (/(^|[?&])download\b/.test(where.search)) {
      document.body.prepend(el('div', { class: 'notice offline-banner', role: 'region', 'aria-label': 'Download' },
        el('strong', {}, 'Keep a copy of this lab. '), 'It is one file that works without the internet. ', button()));
    }
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', offerOfflineCopy);
    else offerOfflineCopy();
  }

  globalThis.LabKit = { offlineName, normaliseCode, seededRandom, safeStore, toCSV, download, el, svg };
})();
