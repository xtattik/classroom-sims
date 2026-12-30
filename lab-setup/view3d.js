// Lab Setup Builder: the 3D view. Builds a model of every item from the same parts list as the diagram.
// three-lab.min.js (a trimmed three.js) is only loaded the first time the 3D view is opened.
(function (root) {
  const K = root.LabKit, M = root.LabModel, D = root.LabDraw;
  let T, renderer, scene, camera, controls, stage, ray, mats = {}, host, lastBox = null, onPick = null;

  const LOOK = {   // colour, roughness, metalness
    iron: ['#3c4046', 0.55, 0.6], metal: ['#c9ced3', 0.28, 0.95], metalDark: ['#5b636b', 0.4, 0.75], brass: ['#d2a647', 0.3, 0.9], wood: ['#c99a63', 0.7, 0], woodLight: ['#e3c28f', 0.65, 0], rubber: ['#b5593a', 0.85, 0], fibre: ['#b9b3a6', 0.95, 0], gauze: ['#9aa0a5', 0.5, 0.7], clay: ['#e2d2b4', 0.9, 0],
    porcelain: ['#fbfaf6', 0.18, 0], plasticBlue: ['#2f6fb5', 0.4, 0], plasticGrey: ['#aab2ba', 0.45, 0], plasticYellow: ['#f2bf2c', 0.4, 0], red: ['#cf2f27', 0.4, 0], black: ['#1e2125', 0.5, 0], white: ['#f4f5f6', 0.42, 0], screen: ['#bcd0b3', 0.35, 0], foam: ['#fbfbfb', 0.95, 0], string: ['#d9cba6', 0.95, 0],
    carbon: ['#2a2b2d', 0.8, 0.1], copper: ['#c7703f', 0.3, 0.9], zinc: ['#a3adb5', 0.4, 0.85], silver: ['#e6e9eb', 0.18, 1], magnesium: ['#bfc5c9', 0.45, 0.8], platinum: ['#d8d8d0', 0.2, 1], paper: ['#fbf8ee', 0.95, 0]
  };
  function mat(name) {
    if (mats[name]) return mats[name];
    let m;
    const see = { glass: ['#e6f6fa', 0.13, 0.86], water: ['#bfe2f5', 0.2, 0.75], poly: ['#eef5f8', 0.42, 0.85], frost: ['#e9f2f6', 0.34, 0.85], gel: ['#efdca9', 0.62, 0.85] }[name];
    if (see) {
      m = new T.MeshPhysicalMaterial({ color: see[0], roughness: name === 'glass' || name === 'water' ? 0.04 : 0.35, metalness: 0, transparent: true, opacity: see[1], side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.3, clearcoat: name === 'glass' ? 1 : 0 });
      // Glass is nearly invisible face on and bright at its edges, which is how real glassware looks.
      m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `float rimV = abs(dot(normalize(vNormal), normalize(vViewPosition)));\n diffuseColor.a = mix(${see[1].toFixed(2)}, ${see[2].toFixed(2)}, pow(1.0 - rimV, 2.4));\n outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.42, 0.58, 0.64), pow(1.0 - rimV, 2.6));\n#include <opaque_fragment>`); };
    } else if (name === 'flameY' || name === 'flameB' || name === 'flameCore') {
      const c = { flameY: ['#ffd76a', '#ff8a1e', 0.9], flameB: ['#5a8dff', '', 0.75], flameCore: ['#d2f6ff', '', 0.85] }[name];
      m = new T.MeshBasicMaterial({ color: c[0], transparent: true, opacity: c[2], depthWrite: false, side: T.DoubleSide, toneMapped: false });
      m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 fN; varying vec3 fV;').replace('#include <project_vertex>', '#include <project_vertex>\nfN = normalize(normalMatrix * normal); fV = -mvPosition.xyz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 fN; varying vec3 fV;').replace('#include <opaque_fragment>', `float q = abs(dot(normalize(fN), normalize(fV))); ${name === 'flameY' ? `outgoingLight = mix(vec3(1.0,0.45,0.08), vec3(1.0,0.86,0.42), q); diffuseColor.a *= smoothstep(0.0, 0.7, q);` : `diffuseColor.a *= ${name === 'flameB' ? 'mix(1.0, 0.28, q)' : 'smoothstep(0.0, 0.6, q)'};`}\n#include <opaque_fragment>`); };
    } else if (name === 'glow') m = new T.MeshStandardMaterial({ color: '#fff3b8', emissive: '#ffdf70', emissiveIntensity: 1.6, transparent: true, opacity: 0.85 });
    else { const c = LOOK[name] || LOOK.white; m = new T.MeshStandardMaterial({ color: c[0], roughness: c[1], metalness: c[2], side: name === 'paper' || name === 'porcelain' || name === 'white' || name === 'foam' ? T.DoubleSide : T.FrontSide }); }
    m.customProgramCacheKey = () => name;   // each kind of glass and flame has its own shader
    return (mats[name] = m);
  }
  function colourMat(col, kind) {
    const key = kind + col; if (mats[key]) return mats[key];
    return (mats[key] = kind === 'liquid' ? new T.MeshPhysicalMaterial({ color: col, roughness: 0.08, transparent: true, opacity: col === D.COLOURS.clear[1] ? 0.5 : 0.8, depthWrite: true, envMapIntensity: 0.8 })
      : new T.MeshStandardMaterial({ color: col, roughness: 0.92, metalness: col === D.COLOURS.copper[1] ? 0.5 : 0, side: T.DoubleSide }));
  }
  const V = (x, y, z) => new T.Vector3(x, y, z || 0);
  function mesh(geo, m, o) { const q = new T.Mesh(geo, m); o = o || {}; const solid = !m.transparent; q.castShadow = o.shadow !== undefined ? o.shadow : solid; q.receiveShadow = solid; q.renderOrder = o.order || 0; return q; }
  function spin(pts, m, o) { return mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(0, p[0]), p[1])), 56), m, o); }
  // Sharp corners in a profile need separate normals, so solid shapes are spun in pieces.
  function solidSpin(g, pts, m, o) { let run = [pts[0]]; const flush = () => { if (run.length > 1) { const q = spin(run, m, o); g.add(q); } }; for (let i = 1; i < pts.length; i++) { run.push(pts[i]); const n = pts[i + 1]; if (n) { const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]), b = Math.atan2(n[1] - pts[i][1], n[0] - pts[i][0]); let d = Math.abs(a - b); if (d > Math.PI) d = 2 * Math.PI - d; if (d > 0.6) { flush(); run = [pts[i]]; } } } flush(); }
  function rodMesh(a, b, r, m, o) { const A = V(...a), B = V(...b), q = mesh(new T.CylinderGeometry(r, r, A.distanceTo(B), 24), m, o); q.position.copy(A).add(B).multiplyScalar(0.5); q.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); return q; }
  function tubeMesh(pts, r, m, o) { const c = new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2])), false, 'centripetal'); return mesh(new T.TubeGeometry(c, Math.min(600, Math.max(24, pts.length * 5)), r, 14, false), m, o); }
  function polyMesh(p, d, m, z) { const s = new T.Shape(p.map(q => new T.Vector2(q[0], q[1]))), b = Math.min(1.2, d * 0.1), g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b * 0.6, bevelOffset: -b * 0.6, bevelSegments: 2 }); g.translate(0, 0, (z || 0) - d / 2 + b); return mesh(g, m); }
  function label(s, size, light, bg) {
    const c = document.createElement('canvas'), px = 80; let x = c.getContext('2d'); x.font = `700 ${px}px Arial`; c.width = Math.ceil(x.measureText(s).width) + 20; c.height = px * 1.3; x = c.getContext('2d'); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); }
    x.font = `700 ${px}px Arial`; x.fillStyle = light ? '#fff' : '#14181c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, c.width / 2, c.height * 0.53);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const h = size * 1.3, w = h * c.width / c.height; return { w, h, t };
  }
  function textMesh(q) { const l = label(q.s, q.size, q.light), m = mesh(new T.PlaneGeometry(l.w, l.h), new T.MeshBasicMaterial({ map: l.t, transparent: true, depthWrite: false, toneMapped: false }), { order: 5, shadow: false }); m.position.set(q.x, q.y, q.z || 0.2); return m; }

  // The body of a liquid: the inside profile filled to the level. If the container is tilted, the top is cut level.
  function liquidMesh(it, g, vol, col, from) {
    const top = K.heightFor(g.inner, vol), prof = [];
    const y0 = from ? K.heightFor(g.inner, from) : g.inner[0][1];
    const tilt = !M.upright(it);
    const hTop = tilt ? g.inner[g.inner.length - 1][1] : top;
    if (from) prof.push([0, y0], [K.radiusAt(g.inner, y0) - 0.3, y0]);
    g.inner.forEach(p => { if (p[1] > y0 - 1e-6 && p[1] < hTop) prof.push([Math.max(0, p[0] - 0.3), p[1] + (p[0] === 0 ? 0.2 : 0)]); });
    if (tilt) { const last = prof[prof.length - 1], n = 30; for (let i = 1; i <= n; i++) { const y = last[1] + (hTop - last[1]) * i / n; prof.push([K.radiusAt(g.inner, y) - 0.3, y]); } }
    else prof.push([K.radiusAt(g.inner, top) - 0.3, top]);
    const R = prof[prof.length - 1][0]; for (let i = 1; i <= 8; i++) prof.push([R * (1 - i / 8), hTop]);
    const geo = new T.LatheGeometry(prof.map(p => new T.Vector2(p[0], p[1])), 56);
    if (tilt) { const level = M.liquidLevel(it, vol) - it.y, a = it.rot * Math.PI / 180 * 1, s = Math.sin(a), c = Math.cos(a), P = geo.attributes.position; const f = it.flip ? -1 : 1;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i) * f, y = P.getY(i), wy = x * s + y * c; if (wy > level && Math.abs(c) > 0.05) P.setY(i, (level - x * s) / c); }
      if (c < 0) { /* upside down: keep the part near the mouth */ }
      geo.computeVertexNormals(); }
    else geo.computeVertexNormals();
    return mesh(geo, colourMat(col, 'liquid'), { order: 1, shadow: true });
  }

  function build(it) {
    const g = K.geom(it), grp = new T.Group(), p = it.p || {}; grp.userData.id = it.id;
    g.parts.forEach(q => {
      if (q.only === 2) return; let m;
      const mm = q.m === 'liquid' ? colourMat(D.hex(p.lc), 'liquid') : q.m === 'solid' ? colourMat(D.hex(p.sc, 'white'), 'solid') : q.m ? mat(q.m) : null;
      if (q.k === 'lathe') {
        const sub = new T.Group(); sub.position.x = q.x || 0;
        if (q.flame) { const f = spin(q.p, mm, { shadow: false, order: 6 }); if (q.m === 'flameCore') f.renderOrder = 7; sub.add(f); }
        else if (q.m === 'glass' || q.m === 'glow') {
          // Two passes: far wall first, then the near wall, so the glass has depth. The rim is a solid bead.
          sub.add(spin(q.p, mm, { order: 2, shadow: false }));
          const e = q.p[q.p.length - 1]; if (q.open && e[0] > 2) { const t = mesh(new T.TorusGeometry(e[0], Math.min(0.9, e[0] * 0.09), 10, 64), rimMat(), { order: 3, shadow: false }); t.rotation.x = Math.PI / 2; t.position.y = e[1]; sub.add(t); }
          if (q.open && q.p[0][0] === 0 && q.p[1][0] > 8) { const t = mesh(new T.TorusGeometry(q.p[1][0] + 1, 1.1, 10, 64), rimMat(), { order: 2, shadow: false }); t.rotation.x = Math.PI / 2; t.position.y = q.p[1][1] + 1; sub.add(t); }
        } else if (q.open) {   // porcelain, foam: a wall with an inside
          if (g.inner && (q.m === 'porcelain' || q.m === 'foam' || q.m === 'white')) { solidSpin(sub, q.p, mm); sub.add(spin(g.inner, mm)); const e = q.p[q.p.length - 1], i = g.inner[g.inner.length - 1]; sub.add(spin([e, i], mm)); } else sub.add(spin(q.p, mm, { shadow: !mm.transparent, order: 2 }));
        } else { solidSpin(sub, q.p, mm, mm.transparent ? { order: 2, shadow: false } : null); }
        m = sub;
      } else if (q.k === 'box') {
        if (q.holes) { const s = new T.Shape([[-q.w / 2, -q.d / 2], [q.w / 2, -q.d / 2], [q.w / 2, q.d / 2], [-q.w / 2, q.d / 2]].map(a => new T.Vector2(...a))); q.holes.forEach(x => { const h = new T.Shape(); h.absarc(x, 0, 11.6, 0, Math.PI * 2, true); s.holes.push(h); }); m = mesh(new T.ExtrudeGeometry(s, { depth: q.h, bevelEnabled: false, curveSegments: 24 }), mm); m.rotation.x = -Math.PI / 2; m.position.set(q.x, q.y, 0); }
        else if (q.round) { m = mesh(new T.CylinderGeometry(q.w / 2, q.w / 2, q.h, 40), mm); m.position.set(q.x, q.y + q.h / 2, 0); }
        else { m = mesh(new T.BoxGeometry(q.w, q.h, q.d), mm); m.position.set(q.x, q.y + q.h / 2, q.z || 0); }
      } else if (q.k === 'rod') m = rodMesh(q.a, q.b, Math.max(q.r, 0.4), mm, mm.transparent ? { order: 2, shadow: false } : null);
      else if (q.k === 'pipe') m = tubeMesh(q.p, q.fillOnly ? q.r - 0.4 : q.r, mm, q.fillOnly ? { order: 1 } : mm.transparent ? { order: 2, shadow: false } : null);
      else if (q.k === 'poly') { m = polyMesh(q.p, q.d, mm); }
      else if (q.k === 'disc') { m = mesh(new T.CylinderGeometry(q.r, q.r, q.d, 40), mm); m.rotation.x = Math.PI / 2; m.position.set(q.x, q.y, (q.z || 0) + (q.z ? q.d / 2 - 1 : 0)); }
      else if (q.k === 'ring') { m = mesh(new T.TorusGeometry(q.r, q.t, 14, 56), mm); m.rotation.x = Math.PI / 2; m.position.set(q.x, q.y, 0); }
      else if (q.k === 'jaw') { m = new T.Group(); [1, -1].forEach(sg => { const t = mesh(new T.TorusGeometry(q.r + 3, 2.6, 10, 24, Math.PI * 0.8), mm); t.rotation.x = sg * Math.PI / 2; t.position.set(q.x, q.y, 0); t.rotation.z = 0.2 * 1; m.add(t); }); }
      else if (q.k === 'text' && !q.note) m = textMesh(q);
      if (m) grp.add(m);
    });
    // Contents
    const vol = M.volume(it);
    if (vol && g.inner) { const low = it.t === 'sepfunnel' && p.vol2 ? Math.min(p.vol2, vol) : 0; if (low) grp.add(liquidMesh(it, g, low, D.hex(p.lc2, 'blue'))); if (!low || vol > low) grp.add(liquidMesh(it, g, vol, D.hex(p.lc), low)); }
    if (p.sol && p.sol !== 'none' && g.inner && (K.KIT[it.t].ctl || []).includes('sol')) { const mm = colourMat(D.hex(p.sc, 'white'), 'solid'); if (p.sol === 'lumps') D.lumps(it).forEach(c => { const q = mesh(new T.IcosahedronGeometry(c.r, 0), mm); q.position.set(c.x, c.y, c.z); q.rotation.set(c.s * 6, c.s * 9, c.s * 4); grp.add(q); }); else { const s = D.solidShape(it).map(a => [Math.max(0, a[0] - 0.4), a[1]]); grp.add(spin(s, mm)); } }
    // Printed scale and size, on the side facing the viewer
    const ink = printMat();
    (g.marks3 || []).forEach(m => { const thermo = it.t === 'thermometer', a = m.full ? Math.PI * 2 : m.big ? 0.75 : 0.42, r = m.r + 0.25; const q = mesh(new T.CylinderGeometry(r, r, Math.max(0.5, Math.min(0.9, m.r * 0.05)), 30, 1, true, m.full ? 0 : thermo ? -a / 2 : -a - 0.05, a), ink, { order: 4, shadow: false }); q.position.y = m.y; grp.add(q); if (m.s && m.r > 5) { const size = Math.min(6.5, Math.max(4.2, m.r * 0.17)); const l = label(m.s, size); const w = Math.min(1.4, l.w / r); const t = mesh(new T.CylinderGeometry(r, r, l.h, 16, 1, true, 0.03, w), new T.MeshBasicMaterial({ map: l.t, transparent: true, depthWrite: false, toneMapped: false }), { order: 4, shadow: false }); t.position.y = m.y; grp.add(t); } });
    if (g.print && g.outer) { const y = g.print[1], r = K.radiusAt(g.outer, y) + 0.3, l = label(g.print[0], Math.min(8, r * 0.24)), w = l.w / r; const t = mesh(new T.CylinderGeometry(r, r, l.h, 20, 1, true, -w / 2, w), new T.MeshBasicMaterial({ map: l.t, transparent: true, depthWrite: false, toneMapped: false }), { order: 4, shadow: false }); t.position.y = y; grp.add(t); }
    if (g.hot && it.t !== 'hotplate') { const l = new T.PointLight(p.flame === 'safety' || it.t === 'spirit' ? '#ffb45a' : '#6fa8ff', 9000, 400, 2); l.position.set(0, g.h + 40, 45); grp.add(l); }
    grp.position.set(it.x, it.y, it.z || 0); grp.rotation.z = (it.rot || 0) * Math.PI / 180; if (it.flip) grp.rotation.y = 0;
    if (it.flip) { const inner = new T.Group(); while (grp.children.length) inner.add(grp.children[0]); mirror(inner); grp.add(inner); }
    return grp;
  }
  // Mirror by scaling, but turn printed words back the right way round.
  function mirror(g) { g.scale.x = -1; g.traverse(o => { if (o.material && o.material.map && o.geometry.type === 'PlaneGeometry') o.scale.x = -1; }); }
  function rimMat() { return mats.rim || (mats.rim = new T.MeshPhysicalMaterial({ color: '#bfdbe2', roughness: 0.06, transparent: true, opacity: 0.7, envMapIntensity: 1.6 })); }
  function printMat() { return mats.print || (mats.print = new T.MeshBasicMaterial({ color: '#2b3338', transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false })); }

  function buildLink(s, l) {
    const p = M.linkPath(s, l), g = new T.Group(); g.userData.id = l.id;
    if (l.t === 'string') g.add(rodMesh(p[0], p[1], 0.9, mat('string')));
    else if (l.t === 'tube') g.add(tubeMesh(p, 5, mat('rubber')));
    else { const c = { red: 'red', black: 'black', blue: 'plasticBlue', green: 'green' }[l.c] || 'black'; LOOK.green = ['#2e7d32', 0.45, 0]; g.add(tubeMesh(p, 1.7, mat(c)));
      ['a', 'b'].forEach((e, i) => { const it = l[e].it !== undefined && M.byId(s, l[e].it), end = i ? p[p.length - 1] : p[0]; if (!it) return; if (['electrode', 'globe', 'switch', 'cell'].includes(it.t)) { const b = mesh(new T.BoxGeometry(7, 24, 8), mat(c)); b.position.set(end[0], end[1] + 4, end[2]); g.add(b); } else { const b = mesh(new T.CylinderGeometry(4, 4, 18, 20), mat(c)); b.rotation.x = Math.PI / 2; b.position.set(...end); g.add(b); } }); }
    return g;
  }

  function init(el) {
    T = root.THREELAB; host = el;
    renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(2, root.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
    renderer.domElement.setAttribute('role', 'img'); renderer.domElement.setAttribute('aria-label', '3D view of your setup. Drag to turn it.');
    host.appendChild(renderer.domElement);
    scene = new T.Scene(); scene.background = sky();
    const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.03).texture; scene.environmentIntensity = 0.55;
    camera = new T.PerspectiveCamera(32, 1, 10, 12000);
    controls = new T.OrbitControls(camera, renderer.domElement); controls.enableDamping = false; controls.maxPolarAngle = Math.PI / 2 - 0.01; controls.addEventListener('change', render);
    const hemi = new T.HemisphereLight('#ffffff', '#8d8a84', 0.35); scene.add(hemi);
    const sun = new T.DirectionalLight('#fff4e6', 2.6); sun.position.set(-500, 1100, 800); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 1.2; sun.shadow.radius = 5; scene.add(sun, sun.target); scene.userData.sun = sun;
    const top = mesh(new T.BoxGeometry(6000, 30, 6000), new T.MeshStandardMaterial({ color: '#8fa0a8', roughness: 0.55 })); top.position.y = -15.2; top.castShadow = false; scene.add(top); scene.userData.top = top;
    ray = new T.Raycaster(); let down = null;
    renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
    renderer.domElement.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return; const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); const h = ray.intersectObjects(stage ? [stage] : [], true)[0]; let o = h && h.object; while (o && o.userData.id === undefined) o = o.parent; if (onPick) onPick(o ? o.userData.id : null); });
    if (root.ResizeObserver) new ResizeObserver(size).observe(host);
  }
  // A soft wall behind the bench, lighter at the top.
  function sky() { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#f4f7f9'); g.addColorStop(1, '#cfdae0'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function free(o) { o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map) { m.material.map.dispose(); m.material.dispose(); } }); }
  let state = null, labelMode = 'names', overlay = null, sel = null;
  function show(s, o) {
    state = s; labelMode = o.mode; overlay = o.overlay; sel = o.sel; onPick = o.onPick;
    if (stage) { scene.remove(stage); free(stage); }
    stage = new T.Group(); s.items.forEach(i => stage.add(build(i))); s.links.forEach(l => stage.add(buildLink(s, l))); scene.add(stage);
    const b = M.allBounds(s) || [-200, 0, 200, 250], sun = scene.userData.sun, w = Math.max(b[2] - b[0], b[3]) * 0.75 + 200, cx = (b[0] + b[2]) / 2;
    sun.position.set(cx - 450, 1200, 850); sun.target.position.set(cx, 80, 0); Object.assign(sun.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 10, far: 4000 }); sun.shadow.camera.updateProjectionMatrix();
    size(); if (o.reset || !lastBox) front(o.reset === 'flat'); lastBox = b; render();
  }
  function size() { if (!renderer || !host.clientWidth) return; renderer.setSize(host.clientWidth, host.clientHeight); camera.aspect = host.clientWidth / host.clientHeight; camera.updateProjectionMatrix(); render(); }
  // Stand in front of the bench, slightly to one side and above. flat = straight on, to compare with the diagram.
  function front(flat) {
    const b = M.allBounds(state) || [-200, 0, 200, 250], a = flat ? 0 : 0.42, e = flat ? 0.02 : 0.24;
    const dir = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), bb = new T.Box3().setFromObject(stage), side = labelMode === 'off' ? 0.9 : 0.62;
    if (bb.isEmpty()) bb.set(V(b[0], 0, -60), V(b[2], b[3], 60));
    const mid = bb.getCenter(V(0, 0)); let d = 6000;
    // Come as close as the whole setup allows, leaving room at the sides for labels. Two rounds: centre it, then fit it.
    for (let n = 0; n < 3; n++) {
      camera.position.copy(mid).addScaledVector(dir, d); camera.lookAt(mid); camera.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (let i = 0; i < 8; i++) { const p = V(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).project(camera); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      const t = Math.tan(camera.fov * Math.PI / 360) * d, right = V(1, 0).applyQuaternion(camera.quaternion), up = V(0, 1).applyQuaternion(camera.quaternion);
      mid.addScaledVector(right, (x0 + x1) / 2 * t * camera.aspect).addScaledVector(up, (y0 + y1) / 2 * t);
      d = Math.max(260, d * Math.max((x1 - x0) / 2 / side, (y1 - y0) / 2 / 0.9) * (n ? 1 : 1.08));
    }
    controls.target.copy(mid); camera.position.copy(mid).addScaledVector(dir, d); controls.update(); render();
  }
  function screenTags(W, H) {
    const V3 = (x, y, z) => { const v = V(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    return D.tags(state).map(t => { const l = t.it.t && K.LINKS[t.it.t]; let z = t.it.z || 0; if (l) { const p = M.linkPath(state, t.it); z = p.length === 2 ? (p[0][2] + p[1][2]) / 2 : p[Math.floor(p.length * 0.42)][2]; } else if (t.pts.length === 1) { z += K.geom(t.it).tagz || 0; } else if (/^\d+$/.test(t.key)) z += K.geom(t.it).tagz || 0; return { it: t.it, text: t.text, pts: t.pts.map(p => V3(p[0], p[1], z)) }; });
  }
  function drawLabels(x, W, H, px) {
    if (labelMode === 'off' || !state) return;
    const list = screenTags(W, H); if (!list.length) return;
    let b = [1e9, 1e9, -1e9, -1e9]; stage.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(stage);
    [bb.min.x, bb.max.x].forEach(X => [bb.min.y, bb.max.y].forEach(Y => { const v = V(X, Y, 0).project(camera), q = [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])]; }));
    x.font = `600 ${px}px Arial, Helvetica, sans-serif`; const measure = t => x.measureText(t).width;
    const widest = Math.max(...list.map(t => measure(t.text))) + px * 3.6; b[0] = Math.max(b[0], widest); b[2] = Math.min(b[2], W - widest); b[1] = Math.max(b[1], px * 2); b[3] = Math.min(b[3], H - px * 2);
    D.layout(list, b, px, measure); list.sort((p, q) => p.y - q.y);
    list.forEach((t, i) => { const r = t.side === 'r', s = labelMode === 'numbers' ? String(i + 1) : t.text; x.strokeStyle = '#1b2a33'; x.lineWidth = Math.max(1, px * 0.08); x.beginPath(); x.moveTo(t.a[0], t.a[1]); x.lineTo(t.x, t.y); if (labelMode === 'blank') x.lineTo(t.x + (r ? 1 : -1) * px * 9, t.y); x.stroke(); x.fillStyle = '#1b2a33'; x.beginPath(); x.arc(t.a[0], t.a[1], px * 0.14, 0, 7); x.fill(); if (labelMode === 'blank') return; x.textAlign = r ? 'left' : 'right'; x.textBaseline = 'middle'; x.fillText(s, t.x + (r ? 1 : -1) * px * 0.35, t.y); });
  }
  function render() {
    if (!renderer || !stage) return; renderer.render(scene, camera);
    if (overlay) { const r = Math.min(2, root.devicePixelRatio || 1), W = host.clientWidth, H = host.clientHeight; if (overlay.width !== W * r) overlay.width = W * r; if (overlay.height !== H * r) overlay.height = H * r; const x = overlay.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H); drawLabels(x, W, H, 14);
      const it = sel && M.byId(state, sel); if (it) { const b = M.bounds(it), v = V((b[0] + b[2]) / 2, b[3], it.z || 0).project(camera), X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H - 10; x.fillStyle = '#e07b00'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 7, Y - 12); x.lineTo(X + 7, Y - 12); x.fill(); } }
  }
  // The view as a picture, at a good size for a report.
  function picture(wide) {
    const W = wide || 2000, H = Math.round(W * host.clientHeight / host.clientWidth), pr = renderer.getPixelRatio();
    renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.render(scene, camera);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(renderer.domElement, 0, 0); drawLabels(x, W, H, Math.round(14 * W / host.clientWidth));
    renderer.setPixelRatio(pr); size(); return c;
  }
  root.Lab3D = { init, show, front, picture, render, ready: () => !!renderer };
})(window);
