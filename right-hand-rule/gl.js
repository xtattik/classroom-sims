// A very small 3D drawing kit: enough for a hand, wires, field lines and compasses. No libraries.
(function (root) {
  'use strict';
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => mul(a, 1 / (Math.hypot(...a) || 1));

  // ---- camera: orbits the origin. yaw turns around the upright, pitch lifts the eye. ---------------------
  function camera(c) {
    const back = [Math.sin(c.yaw) * Math.cos(c.pitch), Math.sin(c.pitch), Math.cos(c.yaw) * Math.cos(c.pitch)];
    const right = [Math.cos(c.yaw), 0, -Math.sin(c.yaw)];
    const up = cross(back, right);
    const target = c.target || [0, 0, 0];
    return { back, right, up, eye: add(target, mul(back, c.dist)), f: 1 / Math.tan((c.fov || 30) * Math.PI / 360), w: c.w || 1000, h: c.h || 640 };
  }
  // where a point lands on the 1000 x 640 stage, and how far away it is
  function project(cam, p) {
    const d = sub(p, cam.eye), z = -dot(d, cam.back), k = cam.f / z * cam.h / 2;
    return [cam.w / 2 + dot(d, cam.right) * k, cam.h / 2 - dot(d, cam.up) * k, z];
  }
  function viewProjection(cam) {
    const n = 0.5, far = 200, a = cam.f / (cam.w / cam.h), b = cam.f, c = -(far + n) / (far - n), d = -2 * far * n / (far - n);
    const { right: r, up: u, back: k, eye: e } = cam, tx = -dot(r, e), ty = -dot(u, e), tz = -dot(k, e);
    // column-major projection * view
    return new Float32Array([
      a * r[0], b * u[0], c * k[0], -k[0],
      a * r[1], b * u[1], c * k[1], -k[1],
      a * r[2], b * u[2], c * k[2], -k[2],
      a * tx, b * ty, c * tz + d, -tz,
    ]);
  }
  // a model matrix from where the local axes point (basis), a size and a position
  function place(o) {
    const b = o.basis || { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, s = o.scale === undefined ? 1 : o.scale, p = o.at || [0, 0, 0];
    return new Float32Array([b.x[0] * s, b.x[1] * s, b.x[2] * s, 0, b.y[0] * s, b.y[1] * s, b.y[2] * s, 0, b.z[0] * s, b.z[1] * s, b.z[2] * s, 0, p[0], p[1], p[2], 1]);
  }

  // ---- shapes: { pos, nor, col, idx } -------------------------------------------------------------------
  const pack = (pos, nor, col, idx) => ({ pos: new Float32Array(pos), nor: new Float32Array(nor), col: new Float32Array(col), idx: new Uint16Array(idx) });
  // a round tube along a path of points
  function tube(pts, radius, colour, sides) {
    sides = sides || 10;
    const pos = [], nor = [], col = [], idx = [];
    let n = null;
    pts.forEach((p, i) => {
      const t = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)]));
      if (!n) n = norm(cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      n = norm(sub(n, mul(t, dot(n, t))));
      const m = cross(t, n);
      for (let k = 0; k < sides; k++) {
        const a = 2 * Math.PI * k / sides, v = add(mul(n, Math.cos(a)), mul(m, Math.sin(a)));
        pos.push(...add(p, mul(v, radius))); nor.push(...v); col.push(...colour);
      }
      if (i) for (let k = 0; k < sides; k++) {
        const a = (i - 1) * sides + k, b = (i - 1) * sides + (k + 1) % sides;
        idx.push(a, b, a + sides, b, b + sides, a + sides);
      }
    });
    return pack(pos, nor, col, idx);
  }
  function cone(from, to, radius, colour, sides) {
    sides = sides || 14;
    const axis = sub(to, from), t = norm(axis), h = Math.hypot(...axis), n = norm(cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), m = cross(t, n);
    const pos = [], nor = [], col = [], idx = [];
    for (let k = 0; k <= sides; k++) {
      const a = 2 * Math.PI * k / sides, v = add(mul(n, Math.cos(a)), mul(m, Math.sin(a)));
      const s = norm(add(mul(v, h), mul(t, radius)));
      pos.push(...add(from, mul(v, radius)), ...to); nor.push(...s, ...s); col.push(...colour, ...colour);
      if (k) idx.push(2 * k - 2, 2 * k, 2 * k - 1);
    }
    const c0 = pos.length / 3;
    pos.push(...from); nor.push(...mul(t, -1)); col.push(...colour);
    for (let k = 0; k <= sides; k++) { const a = 2 * Math.PI * k / sides, v = add(mul(n, Math.cos(a)), mul(m, Math.sin(a))); pos.push(...add(from, mul(v, radius))); nor.push(...mul(t, -1)); col.push(...colour); if (k) idx.push(c0, c0 + k, c0 + k + 1); }
    return pack(pos, nor, col, idx);
  }
  // an arrow: a tube with a cone on the end
  function arrow(from, to, radius, colour) {
    const t = norm(sub(to, from)), head = Math.min(Math.hypot(...sub(to, from)) * 0.5, radius * 6), neck = sub(to, mul(t, head));
    return merge([tube([from, neck], radius, colour, 10), cone(neck, to, radius * 2.6, colour)]);
  }
  function sphere(c, radius, colour, n) {
    n = n || 12;
    const pos = [], nor = [], col = [], idx = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n * 2; j++) {
      const a = Math.PI * i / n, b = Math.PI * j / n, v = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
      pos.push(...add(c, mul(v, radius))); nor.push(...v); col.push(...colour);
      if (i && j) { const q = i * (n * 2 + 1) + j; idx.push(q, q - 1, q - n * 2 - 2, q - 1, q - n * 2 - 2, q - n * 2 - 1); }
    }
    return pack(pos, nor, col, idx);
  }
  function merge(list) {
    const size = k => list.reduce((s, m) => s + m[k].length, 0);
    const out = { pos: new Float32Array(size('pos')), nor: new Float32Array(size('pos')), col: new Float32Array(size('pos')), idx: new Uint16Array(size('idx')) };
    let v = 0, i = 0;
    list.forEach(m => { out.pos.set(m.pos, v); out.nor.set(m.nor, v); out.col.set(m.col, v); m.idx.forEach(x => { out.idx[i++] = x + v / 3; }); v += m.pos.length; });
    if (v / 3 > 65535) throw new Error('mesh too big');
    return out;
  }

  // ---- drawing with WebGL -------------------------------------------------------------------------------
  function create(width, height) {
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true });
    if (!gl) return null;
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, `attribute vec3 p; attribute vec3 n; attribute vec3 c; uniform mat4 vp; uniform mat4 m; varying vec3 vn; varying vec3 vc; varying vec3 vw;
      void main() { vec4 w = m * vec4(p, 1.0); vw = w.xyz; vn = mat3(m[0].xyz, m[1].xyz, m[2].xyz) * n; vc = c; gl_Position = vp * w; }`));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, `precision mediump float; varying vec3 vn; varying vec3 vc; varying vec3 vw; uniform vec3 eye; uniform vec3 light; uniform vec3 tint; uniform float alpha; uniform float glow;
      void main() { vec3 N = normalize(vn); vec3 V = normalize(eye - vw); if (dot(N, V) < 0.0) N = -N;
        float d = dot(N, light) * 0.5 + 0.5; float spec = pow(max(dot(reflect(-light, N), V), 0.0), 24.0) * 0.18; float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.22;
        vec3 base = vc * tint; vec3 col = base * (0.28 + 0.82 * d * d) + spec + rim * vec3(0.55, 0.75, 1.0);
        col = mix(col, base, glow); gl_FragColor = vec4(col * alpha, alpha); }`));
    gl.linkProgram(prog); gl.useProgram(prog);
    const at = n => gl.getAttribLocation(prog, n), un = n => gl.getUniformLocation(prog, n);
    const A = [at('p'), at('n'), at('c')], U = { vp: un('vp'), m: un('m'), eye: un('eye'), light: un('light'), tint: un('tint'), alpha: un('alpha'), glow: un('glow') };
    A.forEach(a => gl.enableVertexAttribArray(a));
    const buffer = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    let cam = null;
    return {
      canvas,
      begin(c) {
        cam = camera(c);
        gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniformMatrix4fv(U.vp, false, viewProjection(cam)); gl.uniform3fv(U.eye, cam.eye);
        gl.uniform3fv(U.light, norm(add(add(mul(cam.right, -0.45), mul(cam.up, 0.75)), mul(cam.back, 0.6))));
        return cam;
      },
      mesh(data) { return { p: buffer(gl.ARRAY_BUFFER, data.pos), n: buffer(gl.ARRAY_BUFFER, data.nor), c: buffer(gl.ARRAY_BUFFER, data.col), i: buffer(gl.ELEMENT_ARRAY_BUFFER, data.idx), count: data.idx.length }; },
      free(m) { [m.p, m.n, m.c, m.i].forEach(b => gl.deleteBuffer(b)); },
      // o: { basis, scale, at, tint, alpha, glow }. A see-through shape is drawn after the solid ones, nearest surface only.
      draw(m, o) {
        o = o || {};
        [m.p, m.n, m.c].forEach((b, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(A[i], 3, gl.FLOAT, false, 0, 0); });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i);
        gl.uniformMatrix4fv(U.m, false, place(o));
        gl.uniform3fv(U.tint, o.tint || [1, 1, 1]); gl.uniform1f(U.alpha, o.alpha === undefined ? 1 : o.alpha); gl.uniform1f(U.glow, o.glow || 0);
        if (o.alpha !== undefined && o.alpha < 1) { gl.colorMask(false, false, false, false); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0); gl.colorMask(true, true, true, true); }
        gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_SHORT, 0);
      },
    };
  }

  const api = { camera, project, viewProjection, place, tube, cone, arrow, sphere, merge, create };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GL3D = api;
})(this);
