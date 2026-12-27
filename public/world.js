// Rooms, walls, floors, lighting and walking paths
const FLOORS = { oak: 'Oak boards', walnut: 'Walnut boards', herring: 'Herringbone', white: 'Whitewashed', concrete: 'Concrete', checker: 'Checker tile', marble: 'Marble', hex: 'Hexagon tile', terra: 'Terracotta', mosaic: 'Encaustic tile', carpet: 'Carpet', deck: 'Decking', grass: 'Grass' };
const WALLS = { plain: 'Painted', brick: 'Brick', damask: 'Damask', stripe: 'Stripes', floral: 'Floral', panel: 'Panelled', tile: 'Metro tile', wood: 'Timber', concrete: 'Concrete' };
const WALLC = ['#ffffff', '#f3dcc0', '#d9917a', '#b85a48', '#e8b04c', '#8fae8a', '#2f5a4c', '#b9d6d0', '#7fa6bf', '#33507a', '#a88bb0', '#6a3a5c', '#e7b3b8', '#8f8a90', '#3b3840', '#7a4a2e'];
const planks = (cols, n) => (g, w, h) => { const r = rng(n), s = h / 8; for (let j = 0; j < 8; j++) { let x = -r() * 200; while (x < w) { const l = 150 + r() * 160; g.fillStyle = cols[r() * cols.length | 0]; g.fillRect(x, j * s, l - 2, s - 2); g.globalAlpha = .1; g.fillStyle = '#000'; for (let i = 0; i < 5; i++) g.fillRect(x, j * s + r() * s, l * (.4 + r() * .5), 1.5); g.globalAlpha = 1; x += l; } } };
const FT = {
  oak: [2, planks(['#c6935f', '#bb8652', '#d09f6c', '#b67f4b'], 3), '#8a5a34'], walnut: [2, planks(['#74482f', '#694028', '#7f5236', '#5f3823'], 4), '#3f2417'], white: [2, planks(['#e6ded2', '#ddd3c5', '#efe8dd'], 5), '#b8ab9a'], deck: [2, planks(['#a98a6c', '#9c7d60', '#b49577'], 6), '#4f3d2e'],
  herring: [1.6, (g, w) => { const s = w / 8, r = rng(8), q = ['#bd8451', '#a8713f', '#cb9562', '#b27a49']; g.save(); for (let y = -4; y < 20; y++) for (let x = -4; x < 6; x++) { for (const d of [0, 1]) { g.save(); g.translate(x * s * 2 + (d ? s : 0) + s * 0, y * s); g.transform(1, d ? -1 : 1, 0, 1, 0, d ? s : 0); g.fillStyle = q[(x * 3 + y + d * 2 + 40) % 4]; g.fillRect(1, 1, s - 2, s - 2); g.restore(); } } g.restore(); }, '#6d4526'],
  concrete: [3, (g, w, h) => { const r = rng(2); for (let i = 0; i < 500; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.035)'; g.beginPath(); g.arc(r() * w, r() * h, 10 + r() * 50, 0, 7); g.fill(); } }, '#a9a5a3'],
  checker: [1, (g, w, h) => { g.fillStyle = '#2f3338'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.strokeStyle = '#b9b2aa'; g.lineWidth = 3; g.strokeRect(0, 0, w / 2, h / 2); g.strokeRect(w / 2, h / 2, w / 2, h / 2); }, '#eee7dd'],
  marble: [2.4, (g, w, h) => { const r = rng(6); for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(110,105,120,${.12 + r() * .2})`; g.lineWidth = 1 + r() * 4; let x = r() * w, y = 0; g.beginPath(); g.moveTo(x, y); while (y < h) { x += (r() - .5) * 60; y += 20 + r() * 40; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = '#d0c9c4'; g.lineWidth = 3; for (const a of [0, w / 2]) { g.strokeRect(a, 0, w / 2, h / 2); g.strokeRect(a, h / 2, w / 2, h / 2); } }, '#f2eeea'],
  hex: [1.2, (g, w, h) => { const R = w / 12, H = h / 7; for (let j = 0; j < 8; j++) for (let i = 0; i < 13; i++) { const x = i * w / 6 + (j % 2) * w / 12, y = j * H; g.fillStyle = (i * 3 + j * 2) % 7 ? '#f3efe8' : '#86a9a6'; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k * 1.047 + .5236) * R * 1.02, y + Math.sin(k * 1.047 + .5236) * R * 1.02); g.fill(); } }, '#b9b0a8'],
  terra: [1.2, (g, w, h) => { const r = rng(9), q = ['#c9714c', '#bd6643', '#d27d58']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = q[r() * 3 | 0]; g.fillRect(i * w / 4 + 3, j * h / 4 + 3, w / 4 - 6, h / 4 - 6); } }, '#dcc4ae'],
  mosaic: [.8, (g, w, h) => { const m = w / 2; for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) { g.fillStyle = '#2f4a6b'; g.beginPath(); g.arc(x, y, m * .55, 0, 7); g.fill(); g.fillStyle = '#efe3cd'; g.beginPath(); g.arc(x, y, m * .32, 0, 7); g.fill(); } g.fillStyle = '#b8553f'; for (let i = 0; i < 8; i++) { g.save(); g.translate(m, m); g.rotate(i * .785); g.beginPath(); g.ellipse(0, m * .32, m * .11, m * .28, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = '#e0a63f'; g.beginPath(); g.arc(m, m, m * .13, 0, 7); g.fill(); }, '#efe3cd'],
  carpet: [1, (g, w, h) => { const r = rng(3); for (let i = 0; i < 9000; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.09)'; g.fillRect(r() * w, r() * h, 2, 4); } }, '#a88a9a'],
  grass: [2, (g, w, h) => { const r = rng(3); for (let i = 0; i < 9000; i++) { g.fillStyle = ['#7fae5a', '#5f9447', '#8fbd66'][r() * 3 | 0]; g.fillRect(r() * w, r() * h, 2, 9); } }, '#6b9f4e']
};
const WT = {
  plain: [2, g => { }], concrete: [3, FT.concrete[1]], brick: [1.2, (g, w, h) => { g.fillStyle = '#cfc4ba'; g.fillRect(0, 0, w, h); const r = rng(5), a = w / 5, b = h / 14; for (let j = 0; j < 14; j++) for (let i = -1; i < 6; i++) { const v = 205 + r() * 50 | 0; g.fillStyle = `rgb(${v},${v - 8},${v - 14})`; g.fillRect(i * a + (j % 2) * a / 2 + 3, j * b + 3, a - 6, b - 6); } }],
  stripe: [.8, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,.13)'; for (let i = 0; i < 4; i++) g.fillRect(i * w / 4, 0, w / 8, h); }],
  damask: [1, (g, w, h) => { g.fillStyle = '#d6d3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; const m = (x, y, s) => { g.save(); g.translate(x, y); for (const k of [1, -1]) { g.save(); g.scale(k * s, s); g.beginPath(); g.moveTo(0, -95); g.bezierCurveTo(60, -40, 20, -20, 50, 10); g.bezierCurveTo(70, 40, 20, 60, 0, 95); g.bezierCurveTo(12, 40, 30, 20, 14, 0); g.bezierCurveTo(4, -20, 26, -40, 0, -95); g.fill(); g.beginPath(); g.ellipse(52, -30, 9, 24, .7, 0, 7); g.ellipse(48, 58, 8, 22, -.8, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.arc(0, 0, 9 * s, 0, 7); g.fill(); g.restore(); }; for (const [x, y] of [[128, 128], [384, 128], [0, 384], [256, 384], [512, 384]]) m(x * w / 512, y * h / 512, w / 512 * 1.05); }],
  floral: [1.2, (g, w, h) => { const r = rng(12); for (let i = 0; i < 26; i++) { const x = (i % 5 + .5 + (r() - .5) * .5) * w / 5, y = ((i / 5 | 0) + .5 + (r() - .5) * .4) * h / 5; g.fillStyle = 'rgba(70,95,60,.6)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 2 + i) * 30, y + Math.sin(k * 2 + i) * 30, 16, 6, k * 2 + i, 0, 7); g.fill(); } g.fillStyle = i % 2 ? '#c9566a' : '#fff1e2'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.05) * 12, y + Math.sin(k * 1.05) * 12, 10, 0, 7); g.fill(); } g.fillStyle = '#d99a3e'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }],
  panel: [1, (g, w, h) => { g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, h * .0, w, 6); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 6; g.strokeRect(w * .12, h * .1, w * .76, h * .8); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.strokeRect(w * .12 + 6, h * .1 + 6, w * .76 - 12, h * .8 - 12); }],
  tile: [.8, (g, w, h) => { g.strokeStyle = 'rgba(90,80,90,.35)'; g.lineWidth = 4; for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { g.strokeRect(i * w / 3 + (j % 2) * w / 6, j * h / 8, w / 3, h / 8); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i * w / 3 + (j % 2) * w / 6 + 8, j * h / 8 + 8, w / 3 - 30, 6); } }],
  wood: [1.6, (g, w, h) => { for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(0,0,0,${.04 + (i * 7 % 5) * .025})`; g.fillRect(i * w / 10, 0, w / 10, h); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(i * w / 10, 0, 4, h); } }]
};
const matC = {};
const floorMat = f => matC['f' + f] || (matC['f' + f] = (() => { const [s, d, bg] = FT[f] || FT.oak; const t = tex('f' + f, 512, 512, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); d(g, w, h); }).clone(); t.needsUpdate = true; t.repeat.set(1 / s, 1 / s); return new T.MeshStandardMaterial({ map: t, roughness: /marble|checker|hex|mosaic/.test(f) ? .35 : .75 }); })());
const wallMat = (p, c) => matC[p + c] || (matC[p + c] = (() => { const [s, d] = WT[p] || WT.plain; const t = tex('w' + p, 512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); d(g, w, h); }).clone(); t.needsUpdate = true; t.repeat.set(1 / s, 1 / s); return new T.MeshStandardMaterial({ map: t, color: lin(c), roughness: p === 'tile' ? .3 : .92 }); })());
const EDGE = new T.MeshStandardMaterial({ color: lin('#4a2440'), roughness: .9 });

const inRoom = (r, x, z) => x >= r.x && x < r.x + r.w && z >= r.z && z < r.z + r.d;
const roomAt = (rooms, x, z) => { for (const [id, r] of rooms) if (inRoom(r, x, z)) return id; return null; };
// every straight stretch of wall, with its openings
function wallRuns(rooms, busy) {
  const out = [];
  for (const [id, r] of rooms) for (const side of 'NSWE') {
    const len = side === 'N' || side === 'S' ? r.w : r.d;
    let run = null;
    for (let i = 0; i <= len; i++) {
      const [x, z] = side === 'N' ? [r.x + i + .5, r.z - .5] : side === 'S' ? [r.x + i + .5, r.z + r.d + .5] : side === 'W' ? [r.x - .5, r.z + i + .5] : [r.x + r.w + .5, r.z + i + .5];
      const nb = i < len ? roomAt(rooms, x, z) : undefined;
      if (!run || nb !== run.nb) { if (run) { run.b = i; out.push(run); } run = i < len ? { id, r, nb, side, a: i } : null; }
    }
  }
  for (const u of out) {
    const L = u.b - u.a, r = u.r, N = u.nb && rooms.get(u.nb); u.L = L; u.open = [];
    const st = side => side === 'N' || side === 'S';
    u.o = st(u.side) ? r.x + u.a : r.z + u.a; // world start along the wall
    u.line = u.side === 'N' ? r.z : u.side === 'S' ? r.z + r.d : u.side === 'W' ? r.x : r.x + r.w;
    u.n = { N: [0, 1], S: [0, -1], W: [1, 0], E: [-1, 0] }[u.side];
    if (N) {
      if (r.out && N.out) u.kind = 'none'; else if (r.out) u.kind = 'outer'; else if (!N.out && (r.open || N.open)) u.kind = 'none'; else u.kind = 'wall';
      const w = Math.min(N.out || r.out ? 1.8 : 1.3, L * .8); u.open.push({ a: L / 2 - w / 2, b: L / 2 + w / 2, y0: 0, y1: 2.25, door: 1, glass: N.out });
    } else if (r.out) u.kind = 'rail';
    else { u.kind = 'wall'; if (r.win) { const ww = r.win > 1 ? 1.7 : 1.15, n = Math.floor((L - .3) / (ww + .75)); for (let i = 0; i < n; i++) { const c = L * (i + .5) / n; u.open.push({ a: c - ww / 2, b: c + ww / 2, y0: r.win > 1 ? .55 : .95, y1: 2.45 }); } } }
  }
  if (busy) for (const u of out) { const g = busy(u); if (g.length) u.open = u.open.filter(o => o.door || !g.some(([a, b]) => { [a, b] = u.side === 'S' || u.side === 'W' ? [u.L - b, u.L - a] : [a, b]; return b > o.a + .05 && a < o.b - .05; })); }
  return out;
}
class House {
  constructor(scene) { this.g = new T.Group(); scene.add(this.g); this.walls = []; this.floors = []; }
  build(rooms, H, busy) {
    this.g.traverse(o => { if (o.geometry && o.userData.own) o.geometry.dispose(); }); this.g.clear(); this.walls = []; this.floors = []; this.runs = wallRuns(rooms, busy); this.H = H;
    for (const [id, r] of rooms) {
      const g = new T.PlaneGeometry(r.w, r.d); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r.w + r.x, uv.getY(i) * r.d - r.z); g.rotateX(-Math.PI / 2);
      const m = new T.Mesh(g, floorMat(r.f)); m.position.set(r.x + r.w / 2, 0, r.z + r.d / 2); m.receiveShadow = true; m.userData = { own: 1, room: id }; this.g.add(m); this.floors.push(m);
      const b = new T.Mesh(new T.BoxGeometry(r.w + .14, .22, r.d + .14), EDGE); b.position.set(r.x + r.w / 2, -.115, r.z + r.d / 2); b.userData.own = 1; this.g.add(b);
    }
    for (const u of this.runs) {
      if (u.kind === 'none' || u.kind === 'outer') continue;
      const G = new T.Group(), k = new Kit(), L = u.L, r = u.r;
      if (u.kind === 'rail') { k.box(IRON, L / 2, .98, .04, L, .05, .06, 's'); k.box(IRON, L / 2, .1, .04, L, .03, .03, 's'); for (let i = 0; i <= L * 7; i++) k.box(IRON, i / 7, 0, .04, .018, 1, .018, 's'); }
      else {
        const s = new T.Shape(), ds = u.open.filter(o => o.door).sort((a, b) => a.a - b.a); s.moveTo(0, 0);
        for (const o of ds) { s.lineTo(o.a, 0); s.lineTo(o.a, o.y1); s.lineTo(o.b, o.y1); s.lineTo(o.b, 0); }
        s.lineTo(L, 0); s.lineTo(L, H); s.lineTo(0, H); s.lineTo(0, 0);
        for (const o of u.open) if (!o.door) { const h = new T.Path(); h.moveTo(o.a, o.y0); h.lineTo(o.a, o.y1); h.lineTo(o.b, o.y1); h.lineTo(o.b, o.y0); h.lineTo(o.a, o.y0); s.holes.push(h); }
        const g = new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: false }); const m = new T.Mesh(g, [wallMat(r.p, r.pc), EDGE]); m.receiveShadow = true; m.userData.own = 1; G.add(m);
        const trim = r.p === 'brick' || r.p === 'concrete' ? '#4a3a3a' : '#f6efe6'; let x = 0;
        for (const o of [...ds, { a: L, b: L }]) { if (o.a - x > .02) k.box(trim, (x + o.a) / 2, 0, .078, o.a - x, .11, .02); x = o.b; }
        k.box(trim, L / 2, H - .07, .08, L, .07, .03);
        for (const o of u.open) {
          const w = o.b - o.a, c = (o.a + o.b) / 2, h = o.y1 - o.y0;
          if (o.door) { const q = o.glass ? IRON : trim; for (const x of [o.a - .03, o.b + .03]) k.box(q, x, 0, .06, .08, o.y1 + .05, .07); k.box(q, c, o.y1, .06, w + .14, .09, .07); if (o.glass) for (const [x, d] of [[o.a, 1], [o.b, -1]]) k.at(x, 0, .08, d * -1.9, () => { const W = w / 2 - .02; k.box(IRON, d * W / 2, 0, 0, W, .08, .03, 's'); k.box(IRON, d * W / 2, o.y1 - .06, 0, W, .06, .03, 's'); for (const t of [.02, W - .02]) k.box(IRON, d * t, 0, 0, .04, o.y1, .03, 's'); for (let i = 1; i < 4; i++) k.box(IRON, d * W / 2, i * .55, 0, W, .02, .02, 's'); k.box('#d8ecef', d * W / 2, .05, 0, W, o.y1 - .1, .008, 't'); }); }
          else { k.box(IRON, c, o.y0 - .02, .04, w, .05, .09, 's'); k.box(IRON, c, o.y1 - .03, .04, w, .05, .09, 's'); for (const x of [o.a, o.b]) k.box(IRON, x, o.y0, .04, .05, h, .09, 's'); const n = w > 1.4 ? 3 : 2; for (let i = 1; i < n; i++) k.box(IRON, o.a + w * i / n, o.y0, .04, .03, h, .04, 's'); for (let i = 1; i < 4; i++) k.box(IRON, c, o.y0 + h * i / 4, .04, w, .025, .04, 's'); k.soft(trim, c, o.y0 - .07, .11, w + .16, .05, .16, .01); k.pic('skyglass', c, o.y0 + h / 2, .02, w, h, (g, W, Hh) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, Hh); }, { glow: 1 }); }
        }
      }
      G.add(meshes(k.build())); G.traverse(o => { o.castShadow = false; if (o.geometry && o !== G.children[0]) o.userData.own = 1; if (o.material && o.material.isMeshBasicMaterial && o.material !== MATS.e) o.material = this.glass || (this.glass = new T.MeshBasicMaterial({ color: '#bfe0f0', toneMapped: false })); });
      const p = { N: [u.o, u.line, 0], S: [u.o + L, u.line, Math.PI], W: [u.line, u.o + L, Math.PI / 2], E: [u.line, u.o, -Math.PI / 2] }[u.side]; G.position.set(p[0], 0, p[1]); G.rotation.y = p[2];
      this.g.add(G); this.walls.push({ G, u, s: 1 });
    }
  }
  // keep walls behind the view tall and fold down the ones in the way
  cut(cam, tgt, dt, all) {
    const dx = cam.x - tgt.x, dz = cam.z - tgt.z;
    for (const w of this.walls) { const f = w.u.kind === 'rail' || all || House.up(w.u.n, w.u.side === 'N' || w.u.side === 'S' ? tgt.z - w.u.line : tgt.x - w.u.line, dx, dz), to = f ? 1 : .07; w.s += (to - w.s) * Math.min(1, dt * 9); w.G.scale.y = w.s; }
  }
  static up(n, off, dx, dz) { return n[0] * dx + n[1] * dz > .6 && (n[0] || n[1]) * off > -.25; }
}

// walking grid, 4 cells a metre
class Grid {
  constructor(rooms, runs, solids) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const r of rooms.values()) { a = Math.min(a, r.x); b = Math.min(b, r.z); c = Math.max(c, r.x + r.w); d = Math.max(d, r.z + r.d); }
    this.x = a; this.z = b; const w = this.w = Math.max(1, (c - a) * 4), h = this.h = Math.max(1, (d - b) * 4), g = this.g = new Uint8Array(w * h).fill(1);
    for (const r of rooms.values()) for (let j = 0; j < r.d * 4; j++) for (let i = 0; i < r.w * 4; i++) g[((r.z - b) * 4 + j) * w + (r.x - a) * 4 + i] = 0;
    for (const u of runs) { if (u.kind === 'none') continue; const D = u.open.find(o => o.door); for (let i = 0; i < u.L * 4; i++) { const t = (i + .5) / 4; if (D && t > D.a + .1 && t < D.b - .1) continue; const s = u.o + t, l = u.line + (u.n[0] || u.n[1]) * .1; const [X, Z] = u.side === 'N' || u.side === 'S' ? [s, l] : [l, s]; g[Math.floor((Z - b) * 4) * w + Math.floor((X - a) * 4)] = 1; } }
    for (const [x, z, r, hw, hd] of solids) { const C = Math.cos(r), S = Math.sin(r), R = hw + hd; for (let Z = Math.floor((z - R - b) * 4); Z <= (z + R - b) * 4; Z++) for (let X = Math.floor((x - R - a) * 4); X <= (x + R - a) * 4; X++) { if (X < 0 || Z < 0 || X >= w || Z >= h) continue; const px = a + (X + .5) / 4 - x, pz = b + (Z + .5) / 4 - z; if (Math.abs(px * C - pz * S) < hw + .08 && Math.abs(px * S + pz * C) < hd + .08) g[Z * w + X] |= 2; } }
  }
  cell(x, z) { return [Math.max(0, Math.min(this.w - 1, Math.floor((x - this.x) * 4))), Math.max(0, Math.min(this.h - 1, Math.floor((z - this.z) * 4)))]; }
  pos(i) { return [this.x + (i % this.w + .5) / 4, this.z + ((i / this.w | 0) + .5) / 4]; }
  free(x, z) { const [a, b] = this.cell(x, z); return !this.g[b * this.w + a]; }
  // A*; when the goal is blocked, ends at the reachable cell nearest to it
  path(x0, z0, x1, z1) {
    const { w, h, g } = this, [ax, az] = this.cell(x0, z0), [bx, bz] = this.cell(x1, z1), s = az * w + ax, e = bz * w + bx, cost = new Float32Array(w * h).fill(1e9), from = new Int32Array(w * h).fill(-1), heap = [];
    const H = i => Math.hypot(i % w - bx, (i / w | 0) - bz), push = (f, i) => { let n = heap.push([f, i]) - 1; while (n) { const p = n - 1 >> 1; if (heap[p][0] <= f) break; heap[n] = heap[p]; n = p; } heap[n] = [f, i]; }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { let n = 0; for (; ;) { let c = 2 * n + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[n] = heap[c]; n = c; } heap[n] = l; } return t; };
    cost[s] = 0; push(H(s), s); let best = s, bh = H(s) + (g[s] ? 3 : 0);
    while (heap.length) { const [, i] = pop(); if (!g[i] && H(i) < bh) { bh = H(i); best = i; } if (i === e && !g[i]) { best = i; break; } const X = i % w, Z = i / w | 0; for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dz) continue; const x = X + dx, z = Z + dz; if (x < 0 || z < 0 || x >= w || z >= h) continue; const j = z * w + x; if ((g[j] & 1) || (g[j] && !g[i]) || (dx && dz && (g[Z * w + x] || g[z * w + X]))) continue; const c = cost[i] + (dx && dz ? 1.414 : 1) * (g[j] ? 4 : 1); if (c < cost[j] - 1e-4) { cost[j] = c; from[j] = i; push(c + H(j), j); } } }
    const cells = []; for (let i = best; i !== -1; i = from[i]) cells.push(i); cells.reverse(); const pts = cells.map(i => this.pos(i)); if (best === e && pts.length > 1) pts[pts.length - 1] = [x1, z1];
    const out = [[x0, z0]]; let i = 0; while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !this.see(i ? pts[i] : [x0, z0], pts[j])) j--; out.push(pts[j]); i = j; } return out.slice(1);
  }
  see(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 10); for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (!this.free(x, z)) return false; } return true; }
}
