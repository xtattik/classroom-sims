// A right hand, built as a smooth surface and turned into triangles.
// Local axes: the thumb points along +y, the fingers curl around the y axis, the forearm runs back towards +z.
(function (root) {
  'use strict';
  const lerp = (a, b, t) => a + (b - a) * t;

  // The bones: polylines with a thickness at each point. grip is the radius of the thing being held.
  function skeleton(grip) {
    const rows = [{ y: 0.47, r: 0.158, length: 1.72 }, { y: 0.15, r: 0.162, length: 1.9 }, { y: -0.17, r: 0.153, length: 1.78 }, { y: -0.47, r: 0.132, length: 1.45 }];
    const fingers = rows.map(f => {
      const R = grip + f.r, start = 0.36, sweep = Math.min(4.6, f.length / Math.max(R, 0.42));
      // knuckle, two joints and the tip, on an arc about the grip axis
      const at = (u, out) => { const a = start + sweep * u, rr = R + out; return [rr * Math.cos(a), f.y, -rr * Math.sin(a)]; };
      return [[...at(0, 0.09), f.r * 1.1], [...at(0.4, 0.035), f.r * 1.0], [...at(0.72, 0.012), f.r * 0.92], [...at(1, 0), f.r * 0.82]];
    });
    const R = grip + 0.16, wrist = [R + 0.22, -0.06, 0.66];
    const palm = fingers.map((f, i) => [[wrist[0], wrist[1] + [0.22, 0.07, -0.1, -0.24][i], wrist[2], 0.2], [f[0][0], f[0][1], f[0][2], 0.17]]);
    palm.push([[wrist[0], -0.22, wrist[2], 0.2], [wrist[0], 0.24, wrist[2], 0.2]]);
    palm.push([[fingers[0][0][0], 0.47, fingers[0][0][2], 0.13], [fingers[3][0][0], -0.47, fingers[3][0][2], 0.12]]);
    const arm = [[wrist[0] + 0.02, -0.02, wrist[2] + 0.04, 0.27], [wrist[0] + 0.22, -0.11, wrist[2] + 0.5, 0.27], [wrist[0] + 0.46, -0.22, wrist[2] + 0.98, 0.3]];
    const thumb = [[R + 0.2, 0.1, 0.56, 0.26], [R + 0.13, 0.5, 0.36, 0.2], [R + 0.01, 0.95, 0.2, 0.168], [R - 0.05, 1.38, 0.16, 0.14]];
    const web = [[R + 0.13, 0.5, 0.36, 0.11], [fingers[0][0][0] - 0.04, 0.47, fingers[0][0][2] + 0.04, 0.11]];
    return { fingers, palm, arm, thumb, web, wrist };
  }

  function capsule(x, y, z, a, b) {
    const ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
    let t = (px * ax + py * ay + pz * az) / (ax * ax + ay * ay + az * az);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = px - ax * t, dy = py - ay * t, dz = pz - az * t;
    return Math.sqrt(dx * dx + dy * dy + dz * dz) - (a[3] + (b[3] - a[3]) * t);
  }
  const chain = (x, y, z, pts, k) => { let d = 9; for (let i = 0; i < pts.length - 1; i++) d = smin(d, capsule(x, y, z, pts[i], pts[i + 1]), k); return d; };
  function smin(a, b, k) { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k / 4; }

  function parts(s, x, y, z) {
    let palm = 9, fing = 9;
    for (const c of s.palm) palm = smin(palm, capsule(x, y, z, c[0], c[1]), 0.2);
    for (const f of s.fingers) { const d = chain(x, y, z, f, 0.02); if (d < fing) fing = d; }
    const arm = chain(x, y, z, s.arm, 0.08);
    const thumb = smin(chain(x, y, z, s.thumb, 0.05), capsule(x, y, z, s.web[0], s.web[1]), 0.12);
    return { palm: smin(palm, arm, 0.22), fing, thumb };
  }
  function distance(s, x, y, z) { const p = parts(s, x, y, z); return smin(smin(p.palm, p.fing, 0.07), p.thumb, 0.1); }

  // Surface nets: one vertex in every grid cell the surface passes through, and a square across every crossing edge.
  function mesh(grip, cell) {
    const s = skeleton(grip), h = cell || 0.04;
    const all = [...s.fingers.flat(), ...s.thumb, ...s.arm, ...s.palm.flat()];
    const lo = [0, 1, 2].map(i => Math.min(...all.map(p => p[i] - p[3])) - 2 * h), hi = [0, 1, 2].map(i => Math.max(...all.map(p => p[i] + p[3])) + 2 * h);
    const [nx, ny, nz] = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1);
    const val = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[id(i, j, k)] = distance(s, lo[0] + i * h, lo[1] + j * h, lo[2] + k * h);
    const vert = new Int32Array(nx * ny * nz).fill(-1), pos = [];
    const corner = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const v = new Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let inside = 0;
      for (let c = 0; c < 8; c++) { v[c] = val[id(i + corner[c][0], j + corner[c][1], k + corner[c][2])]; if (v[c] < 0) inside++; }
      if (!inside || inside === 8) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of edges) {
        if ((v[a] < 0) === (v[b] < 0)) continue;
        const t = v[a] / (v[a] - v[b]);
        sx += lerp(corner[a][0], corner[b][0], t); sy += lerp(corner[a][1], corner[b][1], t); sz += lerp(corner[a][2], corner[b][2], t); n++;
      }
      vert[id(i, j, k)] = pos.length / 3;
      pos.push(lo[0] + (i + sx / n) * h, lo[1] + (j + sy / n) * h, lo[2] + (k + sz / n) * h);
    }
    const idx = [], dims = [nx, ny, nz];
    for (let axis = 0; axis < 3; axis++) {
      const u = (axis + 1) % 3, w = (axis + 2) % 3;
      for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const c = [i, j, k];
        if (c[u] < 1 || c[w] < 1 || c[axis] >= dims[axis] - 1) continue;
        const d = c.slice(); d[axis]++;
        if ((val[id(i, j, k)] < 0) === (val[id(...d)] < 0)) continue;
        const q = [[1, 1], [0, 1], [0, 0], [1, 0]].map(([du, dw]) => { const e = c.slice(); e[u] -= du; e[w] -= dw; return vert[id(...e)]; });
        if (q.some(x => x < 0)) continue;
        idx.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      }
    }
    // normals from the distance field, and colours: skin, thumb and finger tints, nails and a sleeve
    const nor = new Float32Array(pos.length), col = new Float32Array(pos.length), part = new Uint8Array(pos.length / 3), reach = new Float32Array(pos.length / 3);
    const SKIN = [0.89, 0.66, 0.5], NAIL = [0.98, 0.84, 0.8], SLEEVE = [0.24, 0.42, 0.62];
    const nails = s.fingers.map(f => { const t = f[3], p = f[2], l = Math.hypot(t[0], t[2]); return [lerp(p[0], t[0], 0.75) + t[0] / l * t[3] * 0.9, t[1], lerp(p[2], t[2], 0.75) + t[2] / l * t[3] * 0.9, t[3] * 0.78]; });
    const tt = s.thumb[3], tp = s.thumb[2];
    nails.push([lerp(tp[0], tt[0], 0.75) + 0.02, lerp(tp[1], tt[1], 0.75), lerp(tp[2], tt[2], 0.75) + tt[3] * 0.95, tt[3] * 0.9]);
    const cuff = s.wrist[2] + 0.42, e = h * 0.5;
    for (let n = 0; n < pos.length; n += 3) {
      const x = pos[n], y = pos[n + 1], z = pos[n + 2];
      const gx = distance(s, x + e, y, z) - distance(s, x - e, y, z), gy = distance(s, x, y + e, z) - distance(s, x, y - e, z), gz = distance(s, x, y, z + e) - distance(s, x, y, z - e);
      const l = Math.hypot(gx, gy, gz) || 1; nor[n] = gx / l; nor[n + 1] = gy / l; nor[n + 2] = gz / l;
      const p = parts(s, x, y, z), m = Math.min(p.palm, p.fing, p.thumb);
      const k = m === p.thumb ? 2 : m === p.fing ? 1 : 0; part[n / 3] = k;
      // how far along the finger or thumb this is, 0 at the base and 1 at the tip
      if (k === 1) { let a = Math.atan2(-z, x); if (a < 0) a += 2 * Math.PI; const R = grip + 0.155; reach[n / 3] = Math.max(0, Math.min(1, (a - 0.36) / Math.min(4.6, 1.75 / Math.max(R, 0.42)))); }
      if (k === 2) reach[n / 3] = Math.max(0, Math.min(1, (y - 0.3) / 1.1));
      let c = SKIN;
      if (z > cuff) { c = SLEEVE; part[n / 3] = 3; }
      else if (nails.some(q => Math.hypot(x - q[0], (y - q[1]) * 0.75, z - q[2]) < q[3])) c = NAIL;
      col[n] = c[0]; col[n + 1] = c[1]; col[n + 2] = c[2];
    }
    return { pos: new Float32Array(pos), nor, col, idx: new Uint16Array(idx), part, reach, skeleton: s };
  }

  const api = { skeleton, distance, mesh };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.GripHand = api;
})(this);
