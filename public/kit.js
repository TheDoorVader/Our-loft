// Small geometry kit: every piece of furniture and clothing is merged into a few meshes with vertex colours.
const T = THREE;
const IRON = '#2c2a30', STEEL = '#b4bac2', GOLD = '#d3a245', BRASS = '#b98a3c', WHITE = '#f5f1ec', CREAM = '#efe3cd';
const lin = h => new T.Color(h).convertSRGBToLinear();
const sh = (h, f) => { const c = new T.Color(h); f < 0 ? c.multiplyScalar(1 + f) : c.lerp(new T.Color('#fff'), f); return '#' + c.getHexString(); };
const rng = s => () => (s = Math.imul(s ^ s >>> 15, s | 1), s ^= s + Math.imul(s ^ s >>> 7, s | 61), ((s ^ s >>> 14) >>> 0) / 4294967296);
const texCache = {};
function tex(key, w, h, draw) {
  if (texCache[key]) return texCache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4;
  return texCache[key] = t;
}
const MATS = {
  m: new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 }),
  g: new T.MeshStandardMaterial({ vertexColors: true, roughness: .28 }),
  s: new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .75 }),
  e: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  t: new T.MeshStandardMaterial({ vertexColors: true, roughness: .1, transparent: true, opacity: .34, depthWrite: false })
};
const G = {};
const geo = (k, f) => G[k] || (G[k] = f());
const roundBox = (w, h, d, r) => geo(`r${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r}`, () => {
  r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
  const g = new T.BoxGeometry(w, h, d, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, S = [w, h, d], v = [0, 0, 0], q = [0, 0, 0];
  for (let i = 0; i < p.count; i++) {
    [p.getX(i), p.getY(i), p.getZ(i)].forEach((x, a) => {
      const H = S[a] / 2, j = Math.round((x / S[a] + .5) * 5);
      const y = [-H, -H + r * .4, -H + r, H - r, H - r * .4, H][j];
      q[a] = Math.max(-H + r, Math.min(H - r, y)); v[a] = y - q[a];
    });
    const l = Math.hypot(...v) || 1;
    p.setXYZ(i, q[0] + v[0] / l * r, q[1] + v[1] / l * r, q[2] + v[2] / l * r); n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l);
  }
  return g;
});
class Kit {
  constructor() { this.b = {}; this.pics = []; this.st = [new T.Matrix4()]; }
  at(x, y, z, ry, fn, rx = 0, rz = 0, s = 1) {
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(s, s, s));
    this.st.push(this.st[this.st.length - 1].clone().multiply(m)); fn(this); this.st.pop();
  }
  add(g, col, cls, x, y, z, sx = 1, sy = 1, sz = 1, q) {
    const b = this.b[cls || 'm'] || (this.b[cls || 'm'] = { p: [], n: [], c: [], i: [], u: [] });
    const M = this.st[this.st.length - 1].clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), q || new T.Quaternion(), new T.Vector3(sx, sy, sz)));
    const N = new T.Matrix3().getNormalMatrix(M), P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv, o = b.p.length / 3, v = new T.Vector3(), c = lin(col);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M); b.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); b.n.push(v.x, v.y, v.z);
      b.c.push(c.r, c.g, c.b); b.u.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) b.i.push(o + g.index.getX(i)); else for (let i = 0; i < P.count; i++) b.i.push(o + i);
  }
  // y is always the bottom for box, soft, cyl, lathe
  box(c, x, y, z, w, h, d, cls) { this.add(geo('box', () => new T.BoxGeometry(1, 1, 1)), c, cls, x, y + h / 2, z, w, h, d); }
  soft(c, x, y, z, w, h, d, r = .06, cls) { this.add(roundBox(w, h, d, r), c, cls, x, y + h / 2, z); }
  cyl(c, x, y, z, r1, r2, h, cls, n = 18) { this.add(geo(`c${(r2 / (r1 || 1e-4)).toFixed(3)},${n}`, () => new T.CylinderGeometry(r2 / (r1 || 1e-4), 1, 1, n)), c, cls, x, y + h / 2, z, r1 || 1e-4, h, r1 || 1e-4); }
  sph(c, x, y, z, a, b = a, d = a, cls, q) { this.add(geo('s', () => new T.SphereGeometry(1, 18, 13)), c, cls, x, y, z, a, b, d, q); }
  ball(c, x, y, z, r, cls) { this.add(geo('s2', () => new T.SphereGeometry(1, 8, 6)), c, cls, x, y, z, r, r, r); }
  lathe(c, x, y, z, pts, cls, sx = 1, sz = 1, n = 20) { this.add(geo('l' + pts + n, () => new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(p[0], .0001), p[1])), n)), c, cls, x, y, z, sx, 1, sz); }
  tor(c, x, y, z, R, r, rx = 0, ry = 0, cls = 's', arc = 6.2832, rz = 0) { this.add(geo(`t${(r / R).toFixed(3)},${arc}`, () => new T.TorusGeometry(1, r / R, 8, 26, arc)), c, cls, x, y, z, R, R, R, new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ'))); }
  rod(c, x, y, z, X, Y, Z, r, cls, r2 = r) {
    const d = new T.Vector3(X - x, Y - y, Z - z), l = d.length() || .001;
    this.add(geo(`c${(r2 / r).toFixed(3)},9`, () => new T.CylinderGeometry(r2 / r, 1, 1, 9)), c, cls, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, r, l, r, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.divideScalar(l)));
  }
  tube(c, pts, r, cls, n = 14) {
    const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
    this.add(new T.TubeGeometry(cv, n, r, 7, false), c, cls, 0, 0, 0);
  }
  // flat picture facing +z (or up when flat)
  pic(key, x, y, z, w, h, draw, o = {}) {
    const g = new T.PlaneGeometry(w, h); if (o.flat) g.rotateX(-Math.PI / 2); g.translate(x, y, z); g.applyMatrix4(this.st[this.st.length - 1]);
    this.pics.push({ g, key, draw, glow: o.glow, px: o.px || 256, ar: h / w, alpha: o.alpha });
  }
  build(pMat) {
    const out = [];
    for (const k in this.b) {
      const b = this.b[k], g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i);
      out.push([g, MATS[k] || pMat, k !== 'e' && k !== 't']);
    }
    for (const p of this.pics) {
      const map = tex(p.key, p.px, Math.max(8, Math.round(p.px * p.ar)), p.draw), o = { map, transparent: !!p.alpha, alphaTest: p.alpha ? .4 : 0 };
      out.push([p.g, p.glow ? new T.MeshBasicMaterial({ ...o, toneMapped: false }) : new T.MeshStandardMaterial({ ...o, roughness: .9 }), false]);
    }
    return out;
  }
}
const meshes = proto => { const g = new T.Group(); for (const [geom, mat, s] of proto) { const m = new T.Mesh(geom, mat); m.castShadow = s; m.receiveShadow = true; g.add(m); } return g; };
