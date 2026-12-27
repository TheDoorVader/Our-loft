(() => {
const $ = id => document.getElementById(id), el = (t, o = {}, ...k) => { const e = Object.assign(document.createElement(t), o); e.append(...k); return e; };
const rnd = (v, p = 100) => Math.round(v * p) / p, uid6 = () => Math.random().toString(36).slice(2, 10), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('loft.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('loft.' + k, JSON.stringify(v)); } catch { } } };
const icon = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC = { today: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/><path d="M12 18s-3-1.700-3-3.700a1.600 1.600 0 0 1 3-.8 1.600 1.600 0 0 1 3 .8c0 2-3 3.700-3 3.700z"/>', me: '<circle cx="12" cy="7.5" r="4"/><path d="M4 21c0-5 3.5-7.5 8-7.5s8 2.500 8 7.500"/>', sofa: '<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v6H3zM6 18v2M18 18v2"/>', plan: '<path d="M3 3h18v18H3zM3 12h7M13 12h8M12 3v5M12 16v5"/>', chat: '<path d="M4 4h16v12H10l-5 4v-4H4z"/>', heart: '<path d="M12 20S4 15 4 9.500A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.500C20 15 12 20 12 20z"/>', auto: '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>', day: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', sunset: '<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 4v4M4 11l2 1M20 11l-2 1M7 22h10"/>', night: '<path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/>', left: '<path d="M8 5 4 9l4 4"/><path d="M4 9h9a6 6 0 0 1 0 12h-3"/>', right: '<path d="m16 5 4 4-4 4"/><path d="M20 9h-9a6 6 0 0 0 0 12h3"/>', col: '<path d="M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.500-2.500S14 16 16 16h2a3 3 0 0 0 3-3c0-6-4-10-9-10z"/><path d="M8 9h.01M13 7h.01M17 10h.01M7 14h.01"/>', copy: '<path d="M8 8h12v12H8z"/><path d="M16 8V4H4v12h4"/>', up: '<path d="M12 20V4M6 10l6-6 6 6"/>', down: '<path d="M12 4v16M6 14l6 6 6-6"/>', bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', undo: '<path d="M8 5 4 9l4 4"/><path d="M4 9h10a5 5 0 0 1 0 10H8"/>' };

// ---------- shared store: works offline on this device, or live for everyone when the page has its database
const store = { rooms: new Map(), items: new Map(), people: new Map(), chat: new Map(), home: new Map() };
let db = null, live = null, me = LS.get('uid') || 'guest-' + uid6(), canWrite = true, ready = false, offline = false; LS.set('uid', me);
const queue = new Map(); let running = 0;
const dirty = { rooms: 1, items: 1, people: 1, chat: 1, home: 1 };
function put(col, id, data) {
  if (data) store[col].set(id, data); else store[col].delete(id);
  dirty[col] = 1;
  if (offline || !db) { saveLocal(); return; }
  queue.set(col + '/' + id, { col, id, data, n: 0 }); pump();
}
let lt; const saveLocal = () => { clearTimeout(lt); lt = setTimeout(() => { const o = {}; for (const k in store) o[k] = [...store[k]]; LS.set('save', o); }, 400); };
const inflight = new Set();
function pump() {
  for (const [key, j] of queue) {
    if (running > 4) return; if (inflight.has(key)) continue;
    queue.delete(key); inflight.add(key); running++;
    const ref = db.doc(key);
    (j.data ? ref.set(j.data) : ref.delete()).then(() => { recent.set(key, 0); }, e => {
      if (e && /unavailable|resource_exhausted/.test(e.code) && j.n < 6) return new Promise(r => setTimeout(r, 500 * 2 ** j.n + Math.random() * 400)).then(() => { if (!queue.has(key)) queue.set(key, { ...j, n: j.n + 1 }); });
      if (e && e.code === 'invalid_argument' && !canWriteWarned) { canWriteWarned = 1; toast('You can look around, but changes are not saving. Ask the owner to share the loft with you as an Editor.', 9000); }
      else if (e && e.code === 'quota_exceeded') toast('The loft is full, so that was not saved. Delete a few things and try again.', 6000);
      else toast('That last change did not save. Check your connection.', 5000);
    }).finally(() => { inflight.delete(key); running--; pump(); });
  }
}
let canWriteWarned = 0;
const recent = new Map(), busyKey = k => queue.has(k) || inflight.has(k) || recent.get(k) > Date.now();
function listen(col, q) {
  return new Promise(res => {
    let tm; const merge = s => {
      let held = 0; clearTimeout(tm); const m = new Map(); for (const d of s.docs) { const k = col + '/' + d.id; if (busyKey(k)) { held = 1; if (store[col].has(d.id)) m.set(d.id, store[col].get(d.id)); } else m.set(d.id, d.data()); }
      for (const [id, v] of store[col]) if (!m.has(id) && busyKey(col + '/' + id)) { m.set(id, v); held = 1; }
      store[col] = m; dirty[col] = 1; if (held) tm = setTimeout(() => merge(s), 1500); if (!s.metadata.fromCache) res(true);
    }; q.onSnapshot(merge, () => { toast('Lost the connection to the loft. Reopen it to keep going.', 8000); res(false); });
  });
}
const roomOK = r => r && ['x', 'z', 'w', 'd'].every(k => Number.isInteger(r[k])) && r.w > 0 && r.d > 0 && r.w <= 20 && r.d <= 20 && Math.abs(r.x) < 200 && Math.abs(r.z) < 200;
const hexOK = (c, d) => /^#[0-9a-f]{6}$/i.test(c) ? c : d;
const rooms = () => { const m = new Map(); for (const [id, r] of [...store.rooms].sort((a, b) => a[0] < b[0] ? -1 : 1)) if (roomOK(r)) m.set(id, { ...r, f: FLOORS[r.f] ? r.f : 'oak', p: WALLS[r.p] ? r.p : 'plain', pc: hexOK(r.pc, '#ffffff'), n: String(r.n || 'Room').slice(0, 24) }); return m; };
let R = new Map();
const home = () => store.home.get('main') || {};
const H = () => clamp(+home().h || 3, 2.6, 4.5);

// ---------- scene
let renderer; try { renderer = new T.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { $('hiP').textContent = 'This browser cannot show 3D graphics. Try opening the loft in Chrome or Safari.'; throw new Error('no webgl'); }
renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, .1, 120);
const envFor = rd => { const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(10, 16, 12), new T.MeshBasicMaterial({ color: '#8c8288', side: T.BackSide }))); const p = (c, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(2.6), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; p('#fff3e0', 0, 8, 2, 8, 6); p('#ffd9b8', -7, 3, 3, 4, 6); p('#cfe2ff', 7, 3, -2, 4, 6); const g = new T.PMREMGenerator(rd), t = g.fromScene(s, .04).texture; g.dispose(); return t; };
scene.environment = envFor(renderer);
const hemi = new T.HemisphereLight('#ffffff', '#b58c86', .5), sun = new T.DirectionalLight('#fff2dc', 1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); scene.add(hemi, sun, sun.target);
const fx = new FX(renderer, scene), rig = new CameraRig(camera); camera.layers.enable(1); camera.layers.enable(3); camera.layers.enable(4); renderer.shadowMap.autoUpdate = false;
const lamps = [...Array(5)].map(() => { const l = new T.PointLight('#ffcc88', 0, 7, 1.6); scene.add(l); return l; });
for (const l of [hemi, sun, ...lamps]) l.layers.enableAll();
const house = new House(scene), itemsG = new T.Group(), actorsG = new T.Group(); scene.add(itemsG, actorsG);
const TIMES = { day: { h: .38, s: 1.15, sc: '#fff3df', hc: '#ffffff', env: .42, bg: ['#7cc0dc', '#cfe8e6', '#fbe3cf'], glass: '#d7eef7', lamp: .3, ex: .92 }, sunset: { h: .4, s: 1.2, sc: '#ffb27d', hc: '#ffd9d0', env: .42, bg: ['#7d5a9a', '#e8838a', '#ffc58f'], glass: '#ffc39a', lamp: .8, ex: 1 }, night: { h: .15, s: .26, sc: '#a9b8ff', hc: '#aab4ff', env: .1, bg: ['#120f33', '#2f2358', '#6a3a6e'], glass: '#2a2f62', lamp: 1.15, ex: 1.08 } };
let timeNow = '';
let skyKey = '';
function setSky() { const w = WEATHER[home().weather] ? home().weather : 'none', k = w + timeNow + houseKey + QL().fx; if (k !== skyKey && timeNow && R.size) { skyKey = k; fx.weather(w, timeNow, R, QL().fx); } }
const allMats = () => [...Object.values(MATS), EDGE, ...Object.values(matC), ...Object.values(patCache)];
function setTime() {
  let t = self.loftOurs?.dancing() ? 'night' : home().time || 'auto'; if (!TIMES[t]) { const h = new Date().getHours(); t = h >= 7 && h < 17 ? 'day' : h >= 17 && h < 20 || h === 6 ? 'sunset' : 'night'; }
  const c = TIMES[t]; allMats().forEach(m => { if ('envMapIntensity' in m) m.envMapIntensity = c.env; });
  if (house.glass) house.glass.color.set(c.glass).convertSRGBToLinear();
  if (t !== timeNow) { timeNow = t; hemi.intensity = c.h; hemi.color.set(c.hc); sun.intensity = c.s; sun.color.set(c.sc); renderer.toneMappingExposure = c.ex; $('sky').style.background = `linear-gradient(${c.bg.join(',')})`; document.body.classList.toggle('night', t !== 'day'); fx.light(t); }
  setSky();
  $('timeBtn').innerHTML = icon(IC[TIMES[home().time] ? home().time : 'auto']);
}

// ---------- items
const protoC = new Map(), nodes = new Map();
const proto = (t, c, c2, on, live) => { const k = t + c + c2 + on + (live ?? '~'); if (!protoC.has(k)) { const kit = new Kit(), d = DEF[t]; d.fn(kit, c, c2, on, live); protoC.set(k, kit.build()); } return protoC.get(k); };
const itemOK = i => i && DEF[i.t] && isFinite(i.x) && isFinite(i.z) && isFinite(i.r);
const isOn = i => !!(i.on ?? DEF[i.t].on);
function place(i, d) { // world position
  const r = R.get(i.m); if (!r) return null; let x = clamp(i.x, 0, r.w), z = clamp(i.z, 0, r.d);
  if (d.wall) { x += Math.sin(i.r) * .075; z += Math.cos(i.r) * .075; }
  return [r.x + x, r.z + z];
}
function topAt(x, z, self) { let y = 0; for (const [id, n] of nodes) { if (id === self || !n.d.top) continue; const dx = x - n.x, dz = z - n.z, C = Math.cos(n.r), S = Math.sin(n.r); if (Math.abs(dx * C - dz * S) < n.d.w / 2 && Math.abs(dx * S + dz * C) < n.d.d / 2) y = Math.max(y, n.d.top + (n.y || 0)); } return y; }
let drag = null, sel = null, gridDirty = 1, houseKey = '', grid = null;
function syncItems() {
  for (const [id, n] of nodes) { const i = store.items.get(id); if (!itemOK(i) || !R.has(i.m)) { itemsG.remove(n.g); nodes.delete(id); gridDirty = 1; } }
  let k = 0;
  const list = [...store.items].filter(([, i]) => itemOK(i) && R.has(i.m)).sort((a, b) => (DEF[a[1].t].small ? 1 : 0) - (DEF[b[1].t].small ? 1 : 0));
  for (const [id, i] of list) {
    const d = DEF[i.t], c = hexOK(i.c, d.c), c2 = hexOK(i.c2, d.c2), on = d.use && d.use !== 'pet' && d.use !== 'piano' && d.use !== 'ours' ? isOn(i) : false, live = d.live ? d.live(i) : undefined, look = i.t + c + c2 + on + (live ?? ''); let n = nodes.get(id);
    if (!n || n.look !== look) { if (n) itemsG.remove(n.g); const g = meshes(proto(i.t, c, c2, on, live)); g.traverse(o => { o.userData.item = id; if (o.isMesh) { if (o.material === MATS.t) o.layers.set(3); else if (o.material === MATS.e || o.material.isMeshBasicMaterial) o.layers.enable(1); } }); itemsG.add(g); n = { g, d, look, id }; nodes.set(id, n); }
    const p = drag && drag.id === id ? drag.p : place(i, d), r = drag && drag.id === id ? drag.r : i.r;
    if (!d.toy && (n.x !== p[0] || n.z !== p[1] || n.r !== r)) gridDirty = 1; n.held = !!(drag && drag.id === id);
    n.x = p[0]; n.z = p[1]; n.r = r; n.on = on; n.i = i;
    n.y = d.rug ? .001 * (k++ % 12) : d.ceil ? H() : d.wall ? clamp(isFinite(i.y) ? i.y : d.wy, 0, H() - .2) : d.small ? topAt(p[0], p[1], id) : 0;
    if (!d.toy || !phys.toys.has(id)) { n.g.position.set(n.x, n.y, n.z); n.g.rotation.y = r; }
  }
  const hk = JSON.stringify([...R]) + H() + [...nodes.values()].filter(n => n.d.wall || n.d.fire).map(n => n.id + n.i.x + n.i.z + n.i.r + n.i.m);
  if (hk !== houseKey && !drag) { houseKey = hk; house.build(R, H(), busyWall); house.g.traverse(o => { if (o.material === MATS.t) o.layers.set(3); }); fx.beams(house); gridDirty = 1; setTime(); }
  const wk = houseKey + [...nodes.values()].filter(n => !n.d.toy).map(n => n.id + n.look + [n.x, n.y, n.z, n.r]); if (wk !== worldKey && !drag) { worldKey = wk; unbatch(); batchAt = performance.now() + 350; phys.build(R, house.runs, nodes, H()); fx.contact([...nodes.values()].filter(n => !n.d.rug && !n.d.wall && !n.d.ceil && !n.d.toy && n.y < .01)); }
  phys.sync(nodes); shadowT = 0; music();
}
const busyWall = u => { const o = []; for (const n of nodes.values()) { if (!(n.d.wall || n.d.fire) || /curtains|sheers|fairy/.test(n.d.id) || n.i.m !== u.id) continue; const ns = u.side === 'N' || u.side === 'S', off = ns ? Math.abs(n.z - u.line) : Math.abs(n.x - u.line); if (off > .5 || Math.sin(n.r) * u.n[0] + Math.cos(n.r) * u.n[1] < .7) continue; const t = (ns ? n.x : n.z) - u.o; o.push([t - n.d.w / 2, t + n.d.w / 2]); } return o; };
function buildGrid() { gridDirty = 0; const s = []; for (const n of nodes.values()) if (!(n.d.small && n.y > .1) && !n.d.toy && !n.d.rug && !n.d.wall && !n.d.ceil && !n.d.noblock && !(drag && drag.id === n.id)) s.push([n.x, n.z, n.r, n.d.w / 2, n.d.d / 2]); if (R.size) grid = new Grid(R, house.runs, s); }

// furniture that is not being moved is drawn as a few merged meshes per room; the originals stay for taps only (layer 2)
let worldKey = '', batchAt = 0, batches = [];
function unbatch() { for (const m of batches) { scene.remove(m); m.geometry.dispose(); } batches = []; for (const n of nodes.values()) if (n.packed) { n.packed = 0; n.g.traverse(o => { if (o.isMesh && o.layers.mask === 4) { if (o.material === MATS.t) o.layers.set(3); else { o.layers.set(0); if (o.material === MATS.e) o.layers.enable(1); } } }); } }
function batch() {
  batchAt = 0; unbatch(); const sets = new Map(), v = new T.Vector3(), N = new T.Matrix3();
  for (const n of nodes.values()) { if (n.d.wall || n.d.ceil || n.d.toy) continue; n.g.updateMatrixWorld(true); n.packed = 1; for (const o of n.g.children) { const k = Object.keys(MATS).find(k => MATS[k] === o.material); if (!k) continue; const s = n.i.m + '|' + k; if (!sets.has(s)) sets.set(s, []); sets.get(s).push(o); o.layers.set(2); } }
  for (const [s, l] of sets) {
    const k = s.split('|')[1]; let nv = 0, ni = 0; for (const o of l) { nv += o.geometry.attributes.position.count; ni += o.geometry.index.count; } const P = new Float32Array(nv * 3), Q = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = new Uint32Array(ni); let a = 0, b = 0;
    for (const o of l) { const q = o.geometry, p = q.attributes.position, nn = q.attributes.normal, e = o.matrixWorld.elements; N.getNormalMatrix(o.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).toArray(P, (a + i) * 3); v.fromBufferAttribute(nn, i).applyMatrix3(N).toArray(Q, (a + i) * 3); } C.set(q.attributes.color.array, a * 3); const x = q.index.array; for (let i = 0; i < x.length; i++) I[b + i] = x[i] + a; a += p.count; b += x.length; }
    const geom = new T.BufferGeometry(); geom.setAttribute('position', new T.BufferAttribute(P, 3)); geom.setAttribute('normal', new T.BufferAttribute(Q, 3)); geom.setAttribute('color', new T.BufferAttribute(C, 3)); geom.setIndex(new T.BufferAttribute(I, 1)); const m = new T.Mesh(geom, MATS[k]); m.castShadow = k !== 'e' && k !== 't'; m.receiveShadow = true; if (k === 't') m.layers.set(3); else if (k === 'e') m.layers.enable(1); scene.add(m); batches.push(m);
  }
}
// ---------- physics
const hoopL = () => { const o = []; for (const n of nodes.values()) if (n.d.hoop) { const h = n.d.hoop; o.push({ n, x: n.x + Math.sin(n.r) * h.z, y: n.y + h.y, z: n.z + Math.cos(n.r) * h.z, r: h.r }); } return o; };
let hoopC = [], hoopT = 0, thudT = 0;
const phys = new Physics({
  room: (x, z) => roomAt(R, x, z), home: () => { const r = [...R.values()][0]; return [r.x + r.w / 2, r.z + r.d / 2]; }, hoops: () => hoopC, send: l => { if (live) live.emit('phy', l).catch(() => { }); },
  hit: (t, v) => { const n = performance.now(), p = t.b.position; if (n - thudT < 60) return; thudT = n; if (v > 3) fx.burst('hit', p.x, p.y - t.hh * .7, p.z); if (ac && ac.state === 'running') tone(t.def.box ? 190 : 70 + 26 / t.hh, ac.currentTime, .13, Math.min(.16, v * .025), 'sine'); },
  score: (t, h) => { fx.burst('confetti', h.x, h.y - .2, h.z); chime(); toast('Nice shot!', 1600); if (live) live.emit('score', { x: h.x, y: h.y, z: h.z }).catch(() => { }); },
  rest: t => { const p = t.b.position, q = t.b.quaternion, i = store.items.get(t.id), m = roomAt(R, p.x, p.z), r = R.get(m); if (!i || !r) return; const o = { ...i, m, x: rnd(p.x - r.x, 1000), z: rnd(p.z - r.z, 1000), h: rnd(p.y, 1000), q: [q.x, q.y, q.z, q.w].map(v => rnd(v, 1000)) }; t.key = [o.x, o.z, o.r, o.m].join(','); put('items', t.id, o); }
});
const kick = t => { const a = mine(), p = t.b.position; if (!a) return; let dx = p.x - a.x, dz = p.z - a.z; const l = Math.hypot(dx, dz) || 1, s = t.def.lift ? 2 : t.def.m > 2 ? 4.5 : 3.6; a.ry = Math.atan2(dx, dz); phys.throwIt(t, dx / l * s, t.def.m > 2 ? .3 : 3.1, dz / l * s); fx.burst('puff', p.x, p.y, p.z); };

// ---------- people
const actors = new Map();
const PICK = new T.CylinderGeometry(.26, .26, 1.7, 8).translate(0, .85, 0);
class Actor {
  constructor(id) { this.id = id; this.x = 0; this.z = 0; this.ry = 0; this.act = 'idle'; this.path = []; this.seat = null; this.lk = ''; this.g = new T.Group(); actorsG.add(this.g); this.tag = el('div', { className: 'tag' }); this.bub = el('p', { hidden: true }); this.nm = el('b'); this.tag.append(this.bub, this.nm); $('tags').append(this.tag); this.away = false; this.emT = 0; this.phase = Math.random() * 9; }
  setLook(l) { const k = JSON.stringify(l); if (k === this.lk) return; this.lk = k; const c = cleanLook(l); if (!this.J) { this.J = buildAvatar(c); this.g.add(this.J.root); this.J.onready = () => { shadowT = 0; if (this.id === me) $('dress').hidden = true; }; this.pick = new T.Mesh(PICK, new T.MeshBasicMaterial()); this.pick.layers.set(2); this.pick.userData.actor = this.id; this.g.add(this.pick); } else this.J.set(c); }
  say(t, ms = 7000) { this.bub.textContent = t; this.bub.hidden = false; clearTimeout(this.bt); this.bt = setTimeout(() => this.bub.hidden = true, ms); }
  remove() { actorsG.remove(this.g); if (this.J) this.J.dispose(); if (this.blob) scene.remove(this.blob); this.tag.remove(); actors.delete(this.id); }
}
const actor = id => actors.get(id) || (actors.set(id, new Actor(id)), actors.get(id));
const mine = () => actors.get(me);
const seatPos = s => { const n = s && nodes.get(s[0]), q = n && n.d.seat && n.d.seat[s[1]]; if (!q) return null; const C = Math.cos(n.r), S = Math.sin(n.r); return { x: n.x + q[0] * C + q[2] * S, z: n.z - q[0] * S + q[2] * C, y: n.y + (n.d.lie || q[1]), ry: n.r + q[3], lie: !!n.d.lie }; };
let peers = new Map(), firstPeers = 1;
function syncPeople() {
  for (const [id, p] of store.people) { if (!p || !p.look) continue; const a = actor(id); a.setLook(p.look); a.name = String(p.name || 'Someone').slice(0, 20); if (!a.init && p.pos && id !== me) { a.init = 1; Object.assign(a, { x: +p.pos.x || 0, z: +p.pos.z || 0, ry: +p.pos.ry || 0, seat: Array.isArray(p.pos.s) ? p.pos.s : null }); } a.seen = +p.t || 0; }
  for (const a of [...actors.values()]) if (!store.people.has(a.id) && a.id !== me) a.remove();
  for (const a of actors.values()) if (a.id !== me) { const p = peers.get(a.id); a.away = !p; }
  if ([...peers.keys()].some(id => actors.get(id) && actors.get(id).ract === undefined)) { onPeers({ peers: [...peers.values()] }); for (const id of peers.keys()) { const a = actors.get(id); if (a && isFinite(a.tx) && !a.placed) { a.placed = 1; a.x = a.tx; a.z = a.tz; } } }
  status();
}
const ago = t => { const m = (Date.now() - t) / 6e4; return !t ? '' : m < 2 ? 'just now' : m < 60 ? `${m | 0} min ago` : m < 1440 ? `${m / 60 | 0} h ago` : `${m / 1440 | 0} d ago`; };
function status() {
  const on = [...actors.values()].filter(a => a.id !== me && !a.away).map(a => a.name), off = [...actors.values()].filter(a => a.id !== me && a.away).sort((a, b) => b.seen - a.seen);
  $('who').classList.toggle('on', on.length > 0); $('homeName').textContent = String(home().n || 'Our loft').slice(0, 24);
  $('status').textContent = offline ? 'Saved on this device only' : on.length ? on.join(', ') + (on.length > 1 ? ' are here' : ' is here') : off.length ? `${off[0].name} was here ${ago(off[0].seen)}` : 'Just you so far';
}
let lastP = '', lastPT = 0;
function sendPresence(force) { const a = mine(); if (!live || !a) return; const n = performance.now(); if (!force && n - lastPT < 110) return; const o = { u: me, p: [rnd(a.x), rnd(a.z), rnd(a.ry)], a: a.act === 'walk' ? 'idle' : a.act, s: a.seat }; const k = JSON.stringify(o); if (k === lastP) return; lastP = k; lastPT = n; live.presence(o).catch(() => { }); }
function onPeers({ peers: ps }) {
  const m = new Map(); for (const p of ps) { if (p.kind !== 'viewer' || p.isMe) continue; const id = p.by || p.presence.u; if (typeof id !== 'string' || id === me || !p.presence.p) continue; const o = m.get(id); if (!o || o.updatedAt < p.updatedAt) m.set(id, p); }
  for (const [id, p] of m) { const a = actors.get(id); if (!a) continue; if (!peers.has(id)) { if (!firstPeers) { toast(a.name + ' just came home'); chime(); } a.away = false; } const q = p.presence, v = Array.isArray(q.p) ? q.p.map(Number) : [];
    if (v.every(isFinite) && v.length === 3) { a.tx = v[0]; a.tz = v[1]; a.tr = v[2]; if (Math.hypot(a.tx - a.x, a.tz - a.z) > 9 || !peers.has(id)) { a.x = a.tx; a.z = a.tz; } }
    a.ract = typeof q.a === 'string' ? q.a : 'idle'; a.rseat = Array.isArray(q.s) ? q.s : null; }
  for (const [id] of peers) if (!m.has(id)) { const a = actors.get(id); if (a) { a.away = true; a.seen = Date.now(); a.act = 'idle'; if (isFinite(a.tx)) { a.x = a.tx; a.z = a.tz; a.ry = a.tr; } a.seat = a.rseat || null; } }
  peers = m; setTimeout(() => firstPeers = 0, 4000); status();
}
let posT; const savePos = (d = 2500) => { clearTimeout(posT); posT = setTimeout(() => { const a = mine(), p = store.people.get(me); if (!a || !p) return; const pos = { x: rnd(a.x), z: rnd(a.z), ry: rnd(a.ry), s: a.seat }; if (JSON.stringify(pos) !== JSON.stringify(p.pos)) put('people', me, { ...p, pos, t: Date.now() }); }, d); };

function walkTo(x, z, then) { const a = mine(); if (!a) return; if (gridDirty) buildGrid(); if (!grid) return; stand(); a.path = grid.path(a.x, a.z, x, z); a.then = then || null; a.act = 'idle'; pan.set(0, 0, 0); if (!a.path.length && then) { a.then = null; then(); } }
function stand() { const a = mine(); if (!a || !a.seat) return; const p = seatPos(a.seat); a.seat = null; if (p) { if (gridDirty) buildGrid(); const f = [p.x + Math.sin(p.ry) * .6, p.z + Math.cos(p.ry) * .6]; const e = grid.path(f[0], f[1], f[0], f[1]).pop() || f; let b = e; if (!grid.free(...b)) { let bd = 9; for (let i = 0; i < grid.g.length; i++) if (!grid.g[i]) { const q = grid.pos(i), d = Math.hypot(q[0] - p.x, q[1] - p.z); if (d < bd) { bd = d; b = q; } } } a.x = b[0]; a.z = b[1]; } $('stand').hidden = true; }
function sitOn(id) { const n = nodes.get(id), taken = i => [...actors.values()].some(a => a.id !== me && a.seat && a.seat[0] === id && a.seat[1] === i); let s = -1, bd = 99; n.d.seat.forEach((q, i) => { const p = seatPos([id, i]), d = Math.hypot(p.x - tapP.x, p.z - tapP.z); if (!taken(i) && d < bd) { bd = d; s = i; } }); if (s < 0) return toast('Every seat is taken'); const p = seatPos([id, s]); walkTo(p.x + Math.sin(p.ry) * .5, p.z + Math.cos(p.ry) * .5, () => { const a = mine(); a.seat = [id, s]; a.act = 'idle'; a.path = []; $('stand').hidden = !!mode; sendPresence(1); savePos(); }); }
function emote(k) {
  const a = mine(); if (!a) return; setMode('');
  if (k === 'hug' || k === 'kiss') { const o = [...actors.values()].filter(b => b.id !== me).sort((p, q) => p.away - q.away || Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]; if (!o) return toast('There is nobody to ' + k + ' yet. Send an invite with the button at the top.');
    if (a.seat && o.seat && a.seat[0] === o.seat[0]) { burst(o, 'heart'); burst(a, 'heart'); if (live) live.emit('love', { k, to: o.id }).catch(() => { }); return; }
    const dx = a.x - o.x, dz = a.z - o.z, l = Math.hypot(dx, dz) || 1, q = o.seat ? .75 : k === 'hug' ? .34 : .36; walkTo(o.x + dx / l * q, o.z + dz / l * q, () => { const L = Math.hypot(o.x - a.x, o.z - a.z); if (!o.seat && L > .01 && L < 1.3) { a.x = o.x - (o.x - a.x) / L * q; a.z = o.z - (o.z - a.z) / L * q; } a.ry = Math.atan2(o.x - a.x, o.z - a.z); act(a, k, 3500); burst(o, 'heart'); if (o.away) act(o, 'idle', 1); sendPresence(1); if (live) live.emit('love', { k, to: o.id }).catch(() => { }); }); return; }
  if (a.path.length) { a.path = []; a.then = null; }
  act(a, k, k === 'dance' ? 1e9 : 3500); if (k === 'dance') burst(a, 'note'); if (k === 'cheer') burst(a, 'star'); if (k !== 'dance' && k !== 'cheer' && live) live.emit('fx', { k }).catch(() => { }); if (/dance|cheer/.test(k) && live) live.emit('fx', { k }).catch(() => { }); sendPresence(1);
}
function act(a, k, ms) { a.act = k; clearTimeout(a.at); if (ms < 1e8) a.at = setTimeout(() => { if (a.act === k) { a.act = 'idle'; } }, ms); }
const onLove = m => { if (m.sameTab || !m.data || !['hug', 'kiss'].includes(m.data.k)) return; const o = actors.get(m.by) || [...actors.values()].find(b => b.id !== me && !b.away), a = mine(); if (o) burst(o, 'heart'); if (m.data.to !== me || !o || !a) return; if (!a.seat) { a.path = []; a.ry = Math.atan2(o.tx - a.x, o.tz - a.z); act(a, m.data.k, 3500); } burst(a, 'heart'); toast(o.name + (m.data.k === 'hug' ? ' hugged you' : ' kissed you')); chime(); };

const onFx = m => { if (m.sameTab || !m.data) return; const o = actors.get(m.by); if (o && o !== mine()) burst(o, m.data.k === 'cheer' ? 'star' : m.data.k === 'dance' ? 'note' : ''); };
// particles
const spark = (x, y, z, k) => fx.burst(k, x, y, z), burst = (a, k) => fx.burst(k, a.g.position.x, a.hy || 1.6, a.g.position.z);

// ---------- sound
let ac, mus; const audio = () => { if (!ac) { try { ac = new (window.AudioContext || webkitAudioContext)(); } catch { } } if (ac && ac.state !== 'running') ac.resume().catch(() => { }); return ac; };
const tone = (f, t, d, v, type = 'triangle', dest) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(dest || ac.destination); o.start(t); o.stop(t + d + .05); };
const chime = () => { if (!ac || ac.state !== 'running') return; [659, 784, 1047].forEach((f, i) => tone(f, ac.currentTime + i * .11, .7, .07)); };
const HZ = n => 440 * 2 ** ((n - 69) / 12), CH = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59], [57, 60, 64, 67], [50, 54, 57, 60], [55, 59, 62, 65], [48, 52, 55, 60]], ML = [72, 74, 76, 79, 81, 84];
function music() {
  const want = !self.loftOurs?.dancing() && [...nodes.values()].some(n => n.d.use === 'music' && n.on) && ac && !document.hidden;
  if (want && !mus) { const lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.frequency.value = 1500; g.gain.value = .5; lp.connect(g).connect(ac.destination); mus = { g, bar: 0, t: ac.currentTime + .1, iv: setInterval(() => { while (mus && mus.t < ac.currentTime + 1.2) { const c = CH[mus.bar % 8], t = mus.t, b = .62; tone(HZ(c[0] - 12), t, 1.6, .16, 'sine', lp); tone(HZ(c[2] - 12), t + b * 2, 1.2, .1, 'sine', lp); for (const s of [1, 2.65]) c.forEach((n, i) => tone(HZ(n), t + b * s + i * .012, .9, .045, 'triangle', lp)); for (let i = 0; i < 4; i++) if (Math.random() < .55) tone(HZ(ML[Math.random() * 6 | 0]), t + b * (i + (Math.random() < .4 ? .66 : 0)), 1, .05, 'triangle', lp); mus.t += b * 4; mus.bar++; } }, 300) }; }
  if (!want && mus) { clearInterval(mus.iv); mus.g.gain.linearRampToValueAtTime(0, ac.currentTime + .4); mus = null; }
}

// ---------- camera and input
const cam = { yaw: .55, pitch: .72, dist: 11, tx: 0, ty: .6, tz: 0, off: 0, offx: 0 }, pan = new T.Vector3(); let mode = '', tab = '', W = 1, HH = 1, camSnap = 1;
let keep = null;
const cv = $('c'), ray = new T.Raycaster(), v2 = new T.Vector2(), tapP = new T.Vector3(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), ptr = new Map(); let moved = 0, downT = 0, pinch = 0, mid = null, grab = null, toss = null, fl = [];
ray.layers.enable(1); ray.layers.enable(2); ray.layers.enable(3); ray.layers.enable(4);
const aim = e => { const b = cv.getBoundingClientRect(); v2.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(v2, camera); };
const groundAt = (e, y = 0) => { aim(e); floor.constant = -y; const p = new T.Vector3(); return ray.ray.intersectPlane(floor, p) ? p : null; };
const hitItem = e => { aim(e); const h = ray.intersectObjects(itemsG.children.filter(g => g.visible), true).filter(x => !nodes.get(x.object.userData.item)?.d.rug || mode === 'edit')[0]; return h ? { id: h.object.userData.item, p: h.point, d: h.distance } : null; };
cv.addEventListener('pointerdown', e => {
  try { cv.setPointerCapture(e.pointerId); } catch { } audio(); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = ptr.size > 1 ? 99 : 0; downT = performance.now(); pinch = 0; mid = null; rig.spinX = rig.spinY = 0; fl = [];
  if (ptr.size === 1 && !mode) { const h = hitItem(e), t = h && phys.toys.get(h.id); toss = t ? { t, p: t.b.position.clone() } : null; } else { toss = null; phys.grab = null; }
  if (ptr.size === 1 && mode === 'edit' && sel) { const h = hitItem(e); if (h && h.id === sel) { const n = nodes.get(sel), y = n.d.wall || n.d.ceil ? h.p.y : n.y, g = groundAt(e, y); if (g) grab = { dx: n.x - g.x, dz: n.z - g.z, y }; } } else grab = null;
  if (ptr.size > 1) { grab = null; if (drag) { drag = null; dirty.items = 1; } }
});
cv.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.size === 1) {
    if (moved < 8) return;
    if (toss) { aim(e); const nx = Math.sin(cam.yaw), nz = Math.cos(cam.yaw), pl = new T.Plane().setFromNormalAndCoplanarPoint(new T.Vector3(nx, 0, nz), new T.Vector3(toss.p.x, toss.p.y, toss.p.z)), q = new T.Vector3(); if (ray.ray.intersectPlane(pl, q)) { const c = [...R.values()].some(r => inRoom(r, q.x, q.z)); if (c) phys.grab = { t: toss.t, x: q.x, y: clamp(q.y, toss.t.hh + .02, 3.4), z: q.z }; } return; }
    if (grab) { const g = groundAt(e, grab.y); if (g) dragTo(g.x + grab.dx, g.z + grab.dz); return; }
    if (e.buttons === 2 || e.shiftKey) return slide(dx, dy);
    fl.push([performance.now(), dx, dy]); if (fl.length > 6) fl.shift(); cam.yaw -= dx * .0075; cam.pitch = clamp(cam.pitch + dy * .006, mode === 'me' ? .02 : .22, 1.45);
  } else { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y), m = [(a.x + b.x) / 2, (a.y + b.y) / 2]; if (pinch) { zoom(pinch / d); slide(m[0] - mid[0], m[1] - mid[1]); } pinch = d; mid = m; }
});
const zoom = f => { cam.dist = clamp(cam.dist * f, mode === 'me' ? .5 : 2.6, 42); };
const slide = (dx, dy) => { if (mode === 'me') return; const s = cam.dist * .0011 * 900 / HH; pan.x -= (dx * Math.cos(cam.yaw) + dy * Math.sin(cam.yaw)) * s; pan.z -= (-dx * Math.sin(cam.yaw) + dy * Math.cos(cam.yaw)) * s; };
const up = e => { audio();
  if (!ptr.delete(e.pointerId)) return; const t = e.type === 'pointerup' && moved < 8 && performance.now() - downT < 500 && !ptr.size; pinch = 0;
  if (toss && phys.grab) { const v = toss.t.b.velocity, up = Math.max(0, v.y), s = Math.min(1, 9 / (v.length() || 1)); phys.grab = null; v.set((v.x - Math.sin(cam.yaw) * up * .75) * s, v.y * s, (v.z - Math.cos(cam.yaw) * up * .75) * s); phys.own(toss.t); toss = null; return; } toss = null; phys.grab = null;
  if (!ptr.size && !grab && fl.length > 2 && performance.now() - fl[fl.length - 1][0] < 60) { const T0 = Math.max(16, fl[fl.length - 1][0] - fl[0][0]) / 1000; rig.flick(-fl.reduce((s, f) => s + f[1], 0) * .0075 / T0, fl.reduce((s, f) => s + f[2], 0) * .006 / T0); } fl = [];
  if (drag) { const d = drag; drag = null; commitMove(d); } grab = null; if (t) tap(e);
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * .0011)); }, { passive: false });
for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, e => e.preventDefault());
const keys = {}; addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; keys[e.key.toLowerCase()] = 1; if (mode === 'edit' && sel) { if (e.key === 'r') turn(1); if (e.key === 'Delete' || e.key === 'Backspace') TOOLS.bin[1](); } if (e.key === 'Escape') setMode(''); }); addEventListener('keyup', e => delete keys[e.key.toLowerCase()]); addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
function tap(e) {
  if (!R.size || mode === 'me') return; const h = hitItem(e); if (!mode && self.loftOurs?.hit(ray, h ? h.d : 1e9)) return;
  if (mode === 'edit' || mode === 'furnish') { if (h) { select(h.id); return; } if (mode === 'edit') { sel = null; setMode('furnish'); } return; }
  if (mode) return setMode('');
  const wh = ray.intersectObjects(actorsG.children, true)[0]; if (wh && wh.object.userData.actor !== me && (!h || wh.distance < h.d)) return setMode('acts');
  const n = h && nodes.get(h.id);
  if (n && n.d.toy) { const t = phys.toys.get(h.id), a = mine(); if (!t || !a) return; const p = t.b.position; if (Math.hypot(a.x - p.x, a.z - p.z) < 1.2) return kick(t); const dx = a.x - p.x, dz = a.z - p.z, l = Math.hypot(dx, dz) || 1; return walkTo(p.x + dx / l * .55, p.z + dz / l * .55, () => { if (Math.hypot(a.x - p.x, a.z - p.z) < 1.6) kick(t); }); }
  if (n && (n.d.seat || n.d.use) && !n.d.rug) {
    tapP.copy(h.p); if (n.d.seat) return sitOn(h.id);
    const go = () => { const a = mine(); if (n.d.use === 'ours') { if (!n.d.wall) a.ry = Math.atan2(n.x - a.x, n.z - a.z); return self.loftOurs?.tap(n.d.page, n); } a.ry = Math.atan2(n.x - a.x, n.z - a.z); if (n.d.use === 'pet') { burst({ g: n.g, hy: n.y + n.d.h + .1 }, 'heart'); } else if (n.d.use === 'piano') { act(a, 'music', 4500); burst(a, 'note'); if (audio()) CH.slice(0, 4).flat().forEach((q, i) => tone(HZ(q + 12), ac.currentTime + i * .24, 1.4, .09)); sendPresence(1); } else { if (/^(tv|oldtv|projector|pc|laptop)$/.test(n.d.id)) dispatchEvent(new Event('loft-tv')); const i = store.items.get(n.id); if (i && !(isOn(i) && /^(tv|oldtv|projector|pc|laptop)$/.test(n.d.id))) put('items', n.id, { ...i, on: !isOn(i) }); } };
    const a = mine(); if (!a) return; if (n.d.wall || n.d.ceil) return go(); if (Math.hypot(a.x - n.x, a.z - n.z) < 1.3) return go(); const f = n.d.d / 2 + .3; return walkTo(n.x + Math.sin(n.r) * f, n.z + Math.cos(n.r) * f, go);
  }
  const g = groundAt(e); if (g) { walkTo(g.x, g.z); ringAt(g); }
}
const ring = new T.Mesh(new T.RingGeometry(.13, .19, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff5c8a', transparent: true, depthTest: false })); ring.visible = false; scene.add(ring); let ringT = 0; const ringAt = p => { ring.position.set(p.x, .03, p.z); ringT = 1; };
const box = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: '#ff2f6d', depthTest: false, transparent: true })); box.visible = false; box.renderOrder = 9; scene.add(box);

// ---------- editing furniture
const undo = []; const remember = (...k) => { undo.push(k.map(([c, i]) => [c, i, store[c].get(i) || null])); if (undo.length > 40) undo.shift(); };
function doUndo() { const u = undo.pop(); if (!u) return toast('Nothing to undo'); for (const [c, i, d] of u) put(c, i, d); if (sel && !store.items.has(sel)) { sel = null; if (mode === 'edit') setMode('furnish'); } if (mode === 'rooms') drawRooms(); }
function snapTo(d, x, z, r, m0) {
  if (d.wall) { let b = null; for (const [id, q] of R) { if (q.out) continue; const cx = clamp(x, q.x, q.x + q.w), cz = clamp(z, q.z, q.z + q.d), pen = Math.hypot(x - cx, z - cz) * 3, L = Math.min(d.w / 2, q.w / 2), D = Math.min(d.w / 2, q.d / 2); for (const [ex, ez, er, ds] of [[clamp(cx, q.x + L, q.x + q.w - L), q.z, 0, cz - q.z], [clamp(cx, q.x + L, q.x + q.w - L), q.z + q.d, Math.PI, q.z + q.d - cz], [q.x, clamp(cz, q.z + D, q.z + q.d - D), Math.PI / 2, cx - q.x], [q.x + q.w, clamp(cz, q.z + D, q.z + q.d - D), -Math.PI / 2, q.x + q.w - cx]]) { const nx = Math.sin(er), nz = Math.cos(er), see = nx * Math.sin(cam.yaw) + nz * Math.cos(cam.yaw) > 0 ? 0 : 6, s = ds + pen + see; if (!b || s < b.s) b = { s, x: Math.round(ex * 8) / 8, z: Math.round(ez * 8) / 8, r: er, m: id }; } } return b; }
  let m = roomAt(R, x, z) || m0, q = R.get(m); if (!q) return null; const c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r)), hw = Math.min(q.w / 2, d.w / 2 * c + d.d / 2 * s + .075), hd = Math.min(q.d / 2, d.w / 2 * s + d.d / 2 * c + .075), e = d.small || d.ceil ? 16 : 8;
  return { x: clamp(Math.round(x * e) / e, q.x + hw, q.x + q.w - hw), z: clamp(Math.round(z * e) / e, q.z + hd, q.z + q.d - hd), r, m };
}
function dragTo(x, z) { const n = nodes.get(sel); if (!n) return; const s = snapTo(n.d, x, z, n.r, n.i.m); if (!s) return; drag = { id: sel, p: [s.x + (n.d.wall ? Math.sin(s.r) * .075 : 0), s.z + (n.d.wall ? Math.cos(s.r) * .075 : 0)], r: s.r, s }; dirty.items = 1; }
function commitMove(d) { const i = store.items.get(d.id), q = R.get(d.s.m); if (!i || !q) return; remember(['items', d.id]); put('items', d.id, { ...i, h: undefined, q: undefined, m: d.s.m, x: rnd(d.s.x - q.x, 1000), z: rnd(d.s.z - q.z, 1000), r: rnd(d.s.r, 1000) }); }
function turn(s) { const i = store.items.get(sel), d = i && DEF[i.t]; if (!d) return; remember(['items', sel]); const q = R.get(i.m); if (d.wall) { const o = snapTo(d, q.x + q.w / 2 + Math.sin(i.r + s * Math.PI / 2) * -q.w / 2.05, q.z + q.d / 2 + Math.cos(i.r + s * Math.PI / 2) * -q.d / 2.05, 0, i.m); cam.yaw = o.r + .5; return put('items', sel, { ...i, x: o.x - q.x, z: o.z - q.z, r: rnd(o.r, 1000), m: o.m }); } const r = (Math.round(i.r / (Math.PI / 4)) + s) * Math.PI / 4, o = snapTo(d, q.x + i.x, q.z + i.z, r, i.m); put('items', sel, { ...i, h: undefined, q: undefined, x: o.x - q.x, z: o.z - q.z, r: rnd(r, 1000) }); }
const lift = v => { const i = store.items.get(sel), d = DEF[i.t]; remember(['items', sel]); put('items', sel, { ...i, y: rnd(clamp((isFinite(i.y) ? i.y : d.wy) + v, 0, H() - Math.min(d.h, 2.5))) }); };
const TOOLS = { left: ['Turn', () => turn(1)], right: ['Turn', () => turn(-1)], col: ['Colour', () => { $('cols').hidden = !$('cols').hidden; drawCols(); }], up: ['Higher', () => lift(.15)], down: ['Lower', () => lift(-.15)], copy: ['Copy', () => { const i = store.items.get(sel); add(i.t, { c: i.c, c2: i.c2, x: i.x + .4, z: i.z + .4, m: i.m, r: i.r }); }], bin: ['Remove', () => { remember(['items', sel]); put('items', sel, null); sel = null; setMode('furnish'); toast('Removed. Undo brings it back.'); }], undo: ['Undo', doUndo] };
const PALB = [...CLOTH, OAK, WAL, MAH, PINE, GOLD, BRASS, '#c7ccd1', '#33507a', '#8fb5b0', '#4f7566'];
const swatch = (cols, cur, fn) => { const b = el('div', { className: 'sw' }); for (const c of [...new Set(cols)]) { const x = el('button', { className: c === cur ? 'on' : '', type: 'button', ariaLabel: 'Colour ' + c }); x.style.setProperty('--c', c || 'linear-gradient(135deg,#fff 46%,#c72c5b 47% 53%,#fff 54%)'); if (!c) x.ariaLabel = 'Original colour'; x.onclick = () => { b.querySelector('.on')?.classList.remove('on'); x.classList.add('on'); fn(c); }; b.append(x); } return b; };
function drawCols() { const b = $('cols'), i = store.items.get(sel); if (b.hidden || !i) return; const d = DEF[i.t], set = k => c => { remember(['items', sel]); put('items', sel, { ...store.items.get(sel), [k]: c }); }; b.replaceChildren(el('div', { className: 'lab', textContent: 'Main colour' }), swatch([d.c, ...PALB], i.c || d.c, set('c'))); if (d.fn.length > 2) b.append(el('div', { className: 'lab', textContent: 'Second colour' }), swatch([d.c2, ...PALB], i.c2 || d.c2, set('c2'))); }
function select(id) { sel = id; mode = ''; setMode('edit'); }
function add(t, o = {}) {
  const d = DEF[t]; if (!d || !R.size) return; if (store.items.size > 700) return toast('That is a lot of furniture. Remove something first.'); const a = mine();
  let m = o.m, x, z, r = o.r ?? 0; if (m) { x = R.get(m).x + o.x; z = R.get(m).z + o.z; } else { m = roomAt(R, cam.tx, cam.tz) || (a && roomAt(R, a.x, a.z)) || [...R.keys()][0]; const q = R.get(m); x = clamp(cam.tx, q.x + .3, q.x + q.w - .3); z = clamp(cam.tz, q.z + .3, q.z + q.d - .3); if (d.small) { let b = 3; for (const n of nodes.values()) if (n.d.top && n.i.m === m) { const l = Math.hypot(n.x - x, n.z - z); if (l < b) { b = l; o.sx = n.x; o.sz = n.z; } } if (o.sx !== undefined) { x = o.sx; z = o.sz; } } if (d.wall) { x -= Math.sin(cam.yaw) * 2; z -= Math.cos(cam.yaw) * 2; } }
  const s = snapTo(d, x, z, r, m), q = R.get(s.m), id = uid6(), it = { t, m: s.m, x: rnd(s.x - q.x, 1000), z: rnd(s.z - q.z, 1000), r: rnd(s.r, 1000) }; if (o.c) it.c = o.c; if (o.c2) it.c2 = o.c2; remember(['items', id]); put('items', id, it); syncAll(); select(id);
}

// ---------- panels
let toastT; function toast(t, ms = 3200) { const b = $('toast'); b.textContent = t; b.classList.remove('off'); clearTimeout(toastT); toastT = setTimeout(() => b.classList.add('off'), ms); }
const DOCK = [['me', 'Me', 'me'], ['furnish', 'Furnish', 'sofa'], ['rooms', 'Rooms', 'plan'], ['chat', 'Chat', 'chat'], ['today', 'Today', 'today'], ['acts', 'Together', 'heart']];
$('dock').append(...DOCK.map(([m, n, i]) => { const b = el('button', { id: 'd-' + m, innerHTML: icon(IC[i]) }); b.append(n); b.onclick = () => { audio(); setMode(mode === m ? '' : m); }; return b; }));
const badge = el('em', { hidden: true }); $('d-chat').append(badge);
$('acts').append(...[['Thinking of you', 'love'], ['Slow dance', 'Slow dance'], ['Our things', 'home']].map(([n, p]) => el('button', { className: 'big', textContent: n, onclick: () => self.loftOurs?.go(p) })), el('i', { className: 'br' }), ...[['hug', 'Hug'], ['kiss', 'Kiss'], ['wave', 'Wave'], ['dance', 'Dance'], ['laugh', 'Laugh'], ['cheer', 'Cheer']].map(([k, n]) => el('button', { textContent: n, onclick: () => emote(k) })));
$('stand').onclick = () => { stand(); sendPresence(1); savePos(); }; $('shC').onclick = () => setMode(''); $('edOK').onclick = () => { sel = null; setMode('furnish'); };
$('timeBtn').onclick = () => { audio(); setMode(mode === 'mood' ? '' : 'mood'); };
function setMode(m) {
  if (mode === 'me' && m !== 'me' && keep) { Object.assign(cam, keep); keep = null; } if (m === 'me' && mode !== 'me') { keep = { yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }; cam.yaw = (mine()?.ry || 0) + .3; cam.pitch = .04; cam.dist = 6; stand(); }
  mode = m; if (m !== 'edit') sel = null; $('who').style.visibility = $('timeBtn').style.visibility = m === 'me' ? 'hidden' : '';
  for (const [d] of DOCK) $('d-' + d).classList.toggle('on', d === m || d === 'furnish' && m === 'edit' || d === 'acts' && m === 'ours');
  const sheet = ['me', 'furnish', 'rooms', 'chat', 'mood', 'today', 'ours'].includes(m); $('sheet').hidden = !sheet; $('sheet').classList.toggle('tall', m === 'today' || m === 'ours'); $('edit').hidden = m !== 'edit'; $('acts').hidden = m !== 'acts'; $('say').hidden = m !== 'chat'; $('stand').hidden = !!m || !mine()?.seat; $('shX').replaceChildren(); $('tabs').hidden = m !== 'me' && m !== 'furnish' && m !== 'today';
  self.loftToday?.mode(m); self.loftOurs?.mode(m);
  if (m === 'me') drawMe(); if (m === 'furnish') drawFurnish(); if (m === 'rooms') drawRooms(); if (m === 'mood') drawMood(); if (m === 'chat') { $('shT').textContent = 'Chat'; drawChat(); }
  if (m === 'edit') { const i = store.items.get(sel), d = i && DEF[i.t]; if (!d) return setMode('furnish'); $('edN').textContent = d.name; $('cols').hidden = true; $('tools').replaceChildren(...Object.entries(TOOLS).filter(([k]) => (k !== 'up' && k !== 'down') || d.wall).filter(([k]) => !(d.wall && k === 'right')).map(([k, [n, f]]) => { const b = el('button', { innerHTML: icon(IC[k]) }); b.append(d.wall && k === 'left' ? 'Next wall' : n); b.onclick = f; return b; })); if (!LS.get('dragTip')) { LS.set('dragTip', 1); toast('Drag it to move it. Two fingers move the view.', 4200); } }
}
function drawMood() {
  $('shT').textContent = 'Mood'; const lab = t => el('div', { className: 'lab', textContent: t }), chips = (o, cur, fn) => { const w = el('div', { className: 'chips' }); for (const k in o) { const x = el('button', { textContent: o[k], className: cur === k ? 'on' : '' }); x.onclick = () => { fn(k); drawMood(); }; w.append(x); } return w; }, f = el('p', { className: 'note', id: 'fps' });
  $('body').replaceChildren(lab('Light'), chips({ auto: 'Real time', day: 'Day', sunset: 'Sunset', night: 'Night' }, home().time || 'auto', time => { put('home', 'main', { ...home(), time }); setTime(); }), lab('Weather'), chips(WEATHER, WEATHER[home().weather] ? home().weather : 'none', weather => { put('home', 'main', { ...home(), weather }); setTime(); }), lab('Graphics on this device'), chips({ auto: 'Automatic', best: 'Best looking', saver: 'Battery saver' }, gfx, k => { gfx = k; LS.set('gfx', k); tuned = prevAvg = 0; hold = 900; setLevel(k === 'best' ? 0 : k === 'saver' ? 3 : 1); }), f);
  const show = () => { if (!f.isConnected) return clearInterval(iv); f.textContent = `Running at about ${Math.round(1000 / msAvg)} frames a second. Light and weather change for everyone in the loft.`; }, iv = setInterval(show, 700); show();
}
const tabs = (list, cur, fn) => { $('tabs').replaceChildren(...list.map(t => { const b = el('button', { textContent: t, className: t === cur ? 'on' : '' }); b.onclick = () => { $('tabs').querySelector('.on')?.classList.remove('on'); b.classList.add('on'); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); fn(t); }; return b; })); };
let meTab = 'Face', cat = 'Antiques', lookT;
const myLook = () => cleanLook(store.people.get(me)?.look || BASE);
let lookF = 0; function setLook(p) { const o = store.people.get(me) || { name: 'You' }, look = { ...myLook(), ...p }; store.people.set(me, { ...o, look }); if (!lookF) { lookF = 1; setTimeout(() => { lookF = 0; mine()?.setLook(store.people.get(me)?.look); }, 45); } clearTimeout(lookT); lookT = setTimeout(() => put('people', me, { ...store.people.get(me), t: Date.now() }), 700); }
let sampler = null; const MD = t => ({ Face: 1.05, Skin: 1.05, Eyes: .8, Hair: 1.35, Jewellery: 2 }[t] || (innerWidth < 820 ? 6.2 : 4.7)) * (innerWidth < 820 ? 1 : .85);
function drawMe() {
  $('shT').textContent = 'Your look'; const sb = el('button', { className: 'quiet', textContent: 'Shuffle', onclick: () => { setLook({ ...shuffleLook(myLook().g), e: undefined, tint: undefined }); drawTab(); } }); $('shX').append(sb);
  tabs(['Face', 'Skin', 'Eyes', 'Hair', 'Body', 'Outfit', 'Jewellery'], meTab, t => { meTab = t; cam.dist = MD(t); drawTab(); });
  cam.dist = MD(meTab); drawTab();
}
const range = (n, a, b, v, fn) => { const r = el('input', { type: 'range', min: a, max: b, step: (b - a) / 100, value: v, ariaLabel: n }); r.oninput = () => fn(+r.value); return el('div', { className: 'sl' }, el('div', { className: 'lab', textContent: n }), r); };
const PICS = { hair: 'hair', eyelashes: 'eyelashes', eyebrows: 'eyebrows', clothes: 'clothes' };
function drawTab() {
  const b = $('body'), L = myLook(), out = []; b.scrollTop = 0;
  if (meTab === 'Face') {
    const n = el('input', { id: 'nameIn', maxLength: 20, value: store.people.get(me)?.name || '', placeholder: 'Your name', ariaLabel: 'Your name' }); n.oninput = () => { if (!store.people.get(me)) return; store.people.set(me, { ...store.people.get(me), name: n.value.trim() || 'Someone' }); dirty.people = 1; clearTimeout(lookT); lookT = setTimeout(() => put('people', me, store.people.get(me)), 700); };
    out.push(el('div', { className: 'row' }, n, el('button', { className: 'big', id: 'scan', textContent: 'Match my face', onclick: () => $('photo').click() })), el('p', { className: 'note', textContent: 'Pick a clear selfie, looking straight ahead. It is read on this phone and never uploaded.' }));
  }
  for (const k in LOOK) {
    const [t, n, kd, a, c] = LOOK[k]; if (t !== meTab) continue; const lab = el('div', { className: 'lab', textContent: n });
    if (kd === 'col') out.push(lab, swatch(a, L[k], v => setLook({ [k]: v })));
    else if (kd === 'tone') { const w = swatch(TONES.map(q => q[2]), L.tint ? '' : TONES[L.tone][2], v => setLook({ tone: TONES.findIndex(q => q[2] === v), tint: undefined })); out.push(lab, w); }
    else if (kd === 'eye') out.push(lab, swatch(Object.values(EYEC), EYEC[L.eye], v => setLook({ eye: Object.keys(EYEC).find(e => EYEC[e] === v) })));
    else if (kd === 'num') out.push(range(n, a, c, L[k], v => setLook({ [k]: Math.round(v * 100) / 100 })));
    else if (kd === 'face') { const w = el('div', { className: 'chips' }); FACES[L.g].forEach((f, i) => { const x = el('button', { textContent: f[0], className: L.face === i && !L.e ? 'on' : '' }); x.onclick = () => { setLook({ face: i, d: {}, e: undefined }); drawTab(); }; w.append(x); }); out.push(lab, w); }
    else if (kd === 'pic') { const w = el('div', { className: 'pics' }); for (const id in a) { if (k === 'fit' && FITS[id][1] !== L.g) continue; const x = el('button', { className: L[k] === id ? 'on' : '' }); if (id !== 'bald' && id !== 'buzz') x.append(el('img', { src: `human/previews/${PICS[c]}-${id}.webp`, alt: '', loading: 'lazy' })); else x.append(el('span', { className: 'ball', textContent: id === 'buzz' ? '●' : '○' })); x.append(k === 'fit' ? a[id][0] : a[id]); x.onclick = () => { w.querySelector('.on')?.classList.remove('on'); x.classList.add('on'); setLook({ [k]: id }); }; w.append(x); } out.push(lab, w); }
    else { const w = el('div', { className: 'chips' }); for (const v in a) { const x = el('button', { textContent: a[v], className: String(L[k]) === v ? 'on' : '' }); x.onclick = () => { w.querySelector('.on')?.classList.remove('on'); x.classList.add('on'); if (k === 'g') { const B = +v ? BASE_M : BASE; setLook({ g: +v, face: 0, d: {}, e: undefined, fit: B.fit, hair: B.hair, beard: B.beard, brow: B.brow, tc: B.tc, bc: '', lipa: B.lipa, blush: B.blush, shad: B.shad, sock: B.sock, shoe: B.shoe, ht: B.ht, mus: B.mus, ear: B.ear, neck: B.neck, ring: B.ring }); drawTab(); } else setLook({ [k]: typeof BASE[k] === 'number' ? +v : v }); }; w.append(x); } out.push(lab, w); }
  }
  const groups = { Face: ['head', 'nose', 'mouth', 'ears'], Eyes: ['eyes'], Body: ['body'] }[meTab] || [];
  for (const gr of groups) { const dt = el('details', { className: 'sg', open: groups.length === 1 }, el('summary', { textContent: SGROUP[gr] })); for (const id in SLIDE) if (SLIDE[id].group === gr) dt.append(range(SLIDE[id].label, SLIDE[id].neg.length ? -1 : 0, 1, L.d[id] || 0, v => { const d = { ...myLook().d, [id]: Math.round(v * 100) / 100 }; if (!d[id]) delete d[id]; setLook({ d }); })); const rs = el('button', { className: 'quiet', textContent: 'Reset these', onclick: () => { const d = { ...myLook().d }; for (const id in SLIDE) if (SLIDE[id].group === gr) delete d[id]; setLook({ d }); drawTab(); } }); dt.append(rs); out.push(dt); }
  b.replaceChildren(...out);
}
// selfie: find 478 face points on this device, then solve for the sliders that give the same proportions
let mesher; const loadMesher = () => mesher || (mesher = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'facemesh/face_mesh.js'; s.onload = async () => { try { const f = new FaceMesh({ locateFile: p => 'facemesh/' + p }); f.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: .4, staticImageMode: true }); await f.initialize(); ok(f); } catch (e) { no(e); } }; s.onerror = no; document.head.append(s); }).catch(e => { mesher = null; throw e; }));
async function matchFace(file) {
  const url = URL.createObjectURL(file), im = new Image(); await new Promise((r, j) => { im.onload = r; im.onerror = () => j({ code: 'image' }); im.src = url; }); const pkg = await loadHumans(), fm = await loadMesher();
  const draw = (x, y, w, h, m) => { const k = Math.min(1, m / Math.max(w, h)), c = el('canvas', { width: Math.round(w * k), height: Math.round(h * k) }); c.getContext('2d', { willReadFrequently: true }).drawImage(im, x, y, w, h, 0, 0, c.width, c.height); return c; }, find = c => new Promise((ok, no) => { fm.onResults(r => ok(r.multiFaceLandmarks && r.multiFaceLandmarks[0])); fm.send({ image: c }).catch(no); });
  let c = draw(0, 0, im.width, im.height, 1024), p = await find(c); if (!p) throw { code: 'noface' }; const xs = p.map(q => q.x * im.width), ys = p.map(q => q.y * im.height), x0 = Math.min(...xs), y0 = Math.min(...ys), sz = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0) * 1.8, cx = Math.max(0, (x0 + Math.max(...xs)) / 2 - sz / 2), cy = Math.max(0, (y0 + Math.max(...ys)) / 2 - sz / 2), c2 = draw(cx, cy, Math.min(im.width - cx, sz), Math.min(im.height - cy, sz), 1024), p2 = await find(c2); if (p2) { c = c2; p = p2; } URL.revokeObjectURL(url);
  const L = myLook(), px = c.getContext('2d').getImageData(0, 0, c.width, c.height), r = HF.fitSelfie(pkg, p, { width: c.width, height: c.height }, px, { base: { ...HF.DEFAULT_HUMAN, gender: L.g, age: (L.age - 18) / 72, detail: {} } }).config, d = {};
  for (const id in SLIDE) if (r.detail[id]) { const m = /^brow/.test(id) ? .22 : /^head/.test(id) ? .3 : .6, v = clamp((r.detail[id] - (FB[L.g][id] || 0)) * .75, -m, m); if (Math.abs(v) > .02) d[id] = rnd(v); }
  const eth = /african/.test(r.skin) ? 'african' : /asian/.test(r.skin) ? 'asian' : 'caucasian'; const tone = TONES.findIndex(t => t[0] === eth); setLook({ face: -1, d, e: [r.african, r.asian, r.caucasian].map(v => rnd(clamp(v, 0, 1))), eye: EYEC[r.eyes] ? r.eyes : L.eye, tone: Math.max(0, tone), tint: r.skinTint });
}
$('photo').onchange = async () => { const f = $('photo').files[0]; $('photo').value = ''; if (!f) return; const b = $('scan'); if (b) { b.disabled = true; b.textContent = 'Reading your face…'; } try { await matchFace(f); toast('That is your starting point. Fine-tune it with the sliders.', 4500); } catch (e) { console.warn(e); toast(e.code === 'image' ? 'That photo could not be opened. Try a JPEG or a screenshot of it.' : e.code === 'noface' ? 'No face found. Try a brighter photo, looking straight at the camera.' : 'Face matching did not load on this device. Use the sliders instead.', 5500); } if (mode === 'me') drawTab(); };
// little catalogue pictures
let tr, ts, tc; const thumbs = {}, thq = [];
function thumb(id, c) { if (thumbs[id]) { c.getContext('2d').drawImage(thumbs[id], 0, 0); return; } thq.push([id, c]); }
function thumbStep() {
  const j = thq.shift(); if (!j || !j[1].isConnected) return; const [id, c] = j;
  if (!tr) { tr = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); tr.setSize(176, 176); tr.outputEncoding = T.sRGBEncoding; ts = new T.Scene(); ts.add(new T.HemisphereLight('#fff', '#caa', .9)); const s = new T.DirectionalLight('#fff', 1.3); s.position.set(2, 4, 3); ts.add(s); tc = new T.PerspectiveCamera(24, 1, .05, 60); }
  if (!thumbs[id]) { const k = new Kit(), d = DEF[id]; d.fn(k, d.c, d.c2, false); const g = meshes(k.build().map(([a, m, s]) => { const o = m.clone(); o.envMap = null; if (o.metalness) o.metalness = .1; return [a, o, s]; })); ts.add(g); const b = new T.Box3().setFromObject(g), s = b.getBoundingSphere(new T.Sphere()), D = s.radius / Math.sin(.21) * .92; tc.position.set(s.center.x + D * (d.wall ? .25 : .5), s.center.y + D * (d.rug ? .85 : .4), s.center.z + D * .78); tc.position.sub(s.center).setLength(D).add(s.center); tc.lookAt(s.center); tr.render(ts, tc); ts.remove(g); g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); const t = el('canvas', { width: 176, height: 176 }); t.getContext('2d').drawImage(tr.domElement, 0, 0); thumbs[id] = t; }
  c.getContext('2d').drawImage(thumbs[id], 0, 0);
}
let find = '';
function drawFurnish() {
  $('shT').textContent = 'Furnish'; $('shX').append(el('button', { className: 'quiet', textContent: 'Undo', onclick: doUndo })); $('body').scrollTop = 0;
  const s = el('input', { id: 'findIn', placeholder: `Search ${Object.keys(DEF).length} pieces`, value: find, ariaLabel: 'Search furniture', type: 'search' }), g = el('div', { className: 'grid' }); s.style.cssText = 'width:100%;margin-bottom:10px';
  const fill = () => { thq.length = 0; const q = find.trim().toLowerCase(), l = Object.values(DEF).filter(d => q ? (d.name + ' ' + d.cat).toLowerCase().includes(q) : d.cat === cat); g.replaceChildren(...l.map(d => { const c = el('canvas', { width: 176, height: 176 }), b = el('button', {}, c, d.name); b.onclick = () => add(d.id); setTimeout(() => thumb(d.id, c)); return b; })); if (!l.length) g.append(el('p', { className: 'note', textContent: 'Nothing by that name. Try lamp, rug or clock.' })); };
  s.oninput = () => { find = s.value; fill(); }; tabs(['Antiques', ...CATS.filter(c => c !== 'Antiques')], cat, t => { cat = t; find = s.value = ''; fill(); }); $('body').replaceChildren(s, g); fill(); if (!store.items.size || !LS.get('tapTip')) { LS.set('tapTip', 1); toast('Tap furniture in the room to move or recolour it', 3600); }
}
// rooms
let rs = null; const ft = v => Math.round(v * 3.281);
const clash = (id, r) => [...R].some(([k, q]) => k !== id && r.x < q.x + q.w && q.x < r.x + r.w && r.z < q.z + q.d && q.z < r.z + r.d);
const setRoom = (id, p) => { const r = { ...store.rooms.get(id), ...p }; if (clash(id, r)) { toast('Another room is in the way'); return false; } remember(['rooms', id]); put('rooms', id, r); R = rooms(); return true; };
function newRoom(k, [W, D, f, p, pc, win, o], near) { if (R.size > 23) { toast('That is as many rooms as the loft can hold'); return null; } let best = null; if (!R.size) best = { x: 0, z: 0 }; const c = near || { x: 0, z: 0, w: 1, d: 1 }; for (const q of R.values()) for (let t = -6; t < 16; t++) for (const [x, z, a, b0, l] of [[q.x + q.w, q.z + t, q.z, q.z + q.d, 'z'], [q.x - W, q.z + t, q.z, q.z + q.d, 'z'], [q.x + t, q.z + q.d, q.x, q.x + q.w, 'x'], [q.x + t, q.z - D, q.x, q.x + q.w, 'x']]) { const s = l === 'z' ? [z, z + D] : [x, x + W], ov = Math.min(b0, s[1]) - Math.max(a, s[0]); if (ov < 2 || clash('', { x, z, w: W, d: D })) continue; const e = Math.hypot(x + W / 2 - c.x - c.w / 2, z + D / 2 - c.z - c.d / 2) - ov * .3; if (!best || e < best.e) best = { x, z, e }; } if (!best) { toast('No space next to your rooms. Move one first.'); return null; } const id = 'r' + Date.now().toString(36) + uid6().slice(0, 3); remember(['rooms', id]); put('rooms', id, { n: k, x: best.x, z: best.z, w: W, d: D, f, p, pc, win, open: 0, out: o || 0 }); return id; }
function drawRooms() {
  $('shT').textContent = 'Rooms'; if ($('sheet').hidden) return; $('shX').replaceChildren(el('button', { className: 'quiet', textContent: 'Undo', onclick: doUndo })); R = rooms(); if (!R.has(rs)) { const a = mine(); rs = (a && roomAt(R, a.x, a.z)) || [...R.keys()][0]; }
  const NS = 'http://www.w3.org/2000/svg', sv = document.createElementNS(NS, 'svg'); sv.id = 'plan'; let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const r of R.values()) { x0 = Math.min(x0, r.x); z0 = Math.min(z0, r.z); x1 = Math.max(x1, r.x + r.w); z1 = Math.max(z1, r.z + r.d); } sv.setAttribute('viewBox', `${x0 - 2} ${z0 - 2} ${x1 - x0 + 4} ${z1 - z0 + 4}`);
  const S = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  for (const [id, r] of R) { const on = id === rs, g = S('g', {}), c = S('rect', { fill: on ? '#ffcf5c' : '#fff4f1', stroke: '#4a1a3c', 'stroke-width': .12, rx: .15 }), t = S('text', { 'text-anchor': 'middle', 'font-size': Math.min(.85, r.w / 6.2), 'font-weight': 700, fill: '#3a1730', 'pointer-events': 'none' }), h = S('circle', { r: .55, fill: '#c72c5b', stroke: '#fff', 'stroke-width': .12 }); t.textContent = r.n; const lay = q => { c.setAttribute('x', q.x); c.setAttribute('y', q.z); c.setAttribute('width', q.w); c.setAttribute('height', q.d); t.setAttribute('x', q.x + q.w / 2); t.setAttribute('y', q.z + q.d / 2 + .25); h.setAttribute('cx', q.x + q.w); h.setAttribute('cy', q.z + q.d); }; lay(r); g.append(c, t); sv.append(g);
    const hook = (e, size) => e.addEventListener('pointerdown', ev => { ev.preventDefault(); const m = sv.getScreenCTM().inverse(), at = q => { const p = sv.createSVGPoint(); p.x = q.clientX; p.y = q.clientY; return p.matrixTransform(m); }, a = at(ev); let q = { ...r }, ch = 0; const mv = w => { const p = at(w), dx = Math.round(p.x - a.x), dz = Math.round(p.y - a.y); q = size ? { ...r, w: clamp(r.w + dx, 2, 16), d: clamp(r.d + dz, 2, 16) } : { ...r, x: r.x + dx, z: r.z + dz }; ch = dx || dz; lay(q); c.setAttribute('fill', clash(id, q) ? '#ff8a8a' : '#ffcf5c'); }, end = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); rs = id; if (ch) setRoom(id, { x: q.x, z: q.z, w: q.w, d: q.d }); drawRooms(); }; addEventListener('pointermove', mv); addEventListener('pointerup', end); addEventListener('pointercancel', end); });
    hook(c, 0); if (on) { hook(h, 1); setTimeout(() => sv.append(h)); } }
  const b = $('body'), r = R.get(rs), y = b.scrollTop, out = [sv, el('p', { className: 'note', textContent: 'Drag a room to move it. Drag the pink corner to resize it. Furniture moves with the room.' })];
  if (r) {
    const n = el('input', { id: 'roomIn', value: r.n, maxLength: 24, ariaLabel: 'Room name' }); n.onchange = () => { setRoom(rs, { n: n.value.trim() || 'Room' }); drawRooms(); };
    const step = (lab, v, fn) => { const m = el('button', { textContent: '−', ariaLabel: 'Less ' + lab }), p = el('button', { textContent: '+', ariaLabel: 'More ' + lab }); m.onclick = () => { fn(-1); drawRooms(); }; p.onclick = () => { fn(1); drawRooms(); }; return el('div', { className: 'step' }, m, el('span', {}, v, el('small', { textContent: lab })), p); };
    const chips = (o, cur, fn) => { const w = el('div', { className: 'chips' }); for (const k in o) { const x = el('button', { textContent: o[k], className: String(cur) === k ? 'on' : '' }); x.onclick = () => { fn(k); drawRooms(); }; w.append(x); } return w; }, lab = t => el('div', { className: 'lab', textContent: t });
    const row = el('div', { className: 'row' }, step('wide', ft(r.w) + ' ft', d => r.w + d >= 2 && r.w + d <= 16 && setRoom(rs, { w: r.w + d })), step('deep', ft(r.d) + ' ft', d => r.d + d >= 2 && r.d + d <= 16 && setRoom(rs, { d: r.d + d })), step('ceiling, whole loft', rnd(H() * 3.281, 10) + ' ft', d => { put('home', 'main', { ...home(), h: rnd(clamp(H() + d * .2, 2.6, 4.4)) }); })); row.style.marginTop = '8px';
    out.push(n, row, lab('Floor'), chips(FLOORS, r.f, f => setRoom(rs, { f })));
    if (!r.out) out.push(lab('Walls'), chips(WALLS, r.p, p => setRoom(rs, { p })), lab('Wall colour'), swatch(WALLC, r.pc, pc => setRoom(rs, { pc })), lab('Windows'), chips({ 0: 'None', 1: 'Small', 2: 'Loft size' }, r.win || 0, w => setRoom(rs, { win: +w })), lab('Next to other rooms'), chips({ 0: 'Wall and doorway', 1: 'Open plan' }, r.open ? 1 : 0, w => setRoom(rs, { open: +w })));
    out.push(lab('Type'), chips({ 0: 'Indoor', 1: 'Terrace' }, r.out ? 1 : 0, w => setRoom(rs, { out: +w })));
  }
  const NEW = { Bedroom: [5, 4, 'walnut', 'damask', '#a88bb0', 1], Kitchen: [4, 4, 'checker', 'plain', '#f3dcc0', 1], Bathroom: [3, 3, 'hex', 'tile', '#b9d6d0', 0], Library: [5, 4, 'herring', 'panel', '#2f5a4c', 1], Studio: [6, 5, 'concrete', 'brick', '#ffffff', 2], 'Dining room': [5, 4, 'oak', 'stripe', '#e7b3b8', 1], Hallway: [2, 5, 'mosaic', 'plain', '#ffffff', 0], Terrace: [5, 3, 'deck', 'plain', '#ffffff', 0, 1], Garden: [7, 5, 'grass', 'plain', '#ffffff', 0, 1] }, w = el('div', { className: 'chips' });
  for (const k in NEW) w.append(el('button', { textContent: k, onclick: () => { const id = newRoom(k, NEW[k], R.get(rs)); if (id) { rs = id; drawRooms(); } } }));
  out.push(el('div', { className: 'lab', textContent: 'Add a room' }), w);
  const hn = el('input', { id: 'homeIn', value: home().n || 'Our loft', maxLength: 24, ariaLabel: 'Name of your home' }); hn.style.width = '100%'; hn.onchange = () => put('home', 'main', { ...home(), n: hn.value.trim() || 'Our loft' }); out.push(el('div', { className: 'lab', textContent: 'Name of your home' }), hn);
  if (R.size > 1 && r) { let arm = 0; const x = el('button', { className: 'quiet', textContent: `Delete ${r.n}` }); x.style.marginTop = '16px'; x.onclick = () => { if (!arm) { arm = 1; x.textContent = 'Tap again to delete it and everything inside'; return; } const it = [...store.items].filter(([, i]) => i.m === rs).map(([i]) => ['items', i]); remember(['rooms', rs], ...it); for (const [, i] of it) put('items', i, null); put('rooms', rs, null); rs = null; R = rooms(); drawRooms(); }; out.push(x); }
  b.replaceChildren(...out); b.scrollTop = y;
}
// chat
const msgs = () => [...store.chat].filter(([, m]) => m && typeof m.x === 'string').sort((a, b) => a[1].t - b[1].t);
let chatSeen = null;
function drawChat() { const l = el('div', { id: 'log' }), m = msgs(); if (!m.length) l.append(el('p', { className: 'note', textContent: 'No messages yet. Leave one here and it waits for whoever comes home next.' })); for (const [, c] of m) { const d = new Date(c.t), t = d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { month: 'short', day: 'numeric' }); l.append(el('div', { className: c.by === me ? 'me' : '' }, c.x.slice(0, 280), el('small', { textContent: (c.by === me ? '' : (actors.get(c.by)?.name || 'Someone') + ', ') + t }))); } $('body').replaceChildren(l); $('body').scrollTop = 1e6; LS.set('read', Date.now()); badge.hidden = true; }
function syncChat() { const m = msgs(), last = LS.get('read', 0); if (chatSeen) for (const [id, c] of m) if (!chatSeen.has(id) && c.by !== me) { actors.get(c.by)?.say(c.x.slice(0, 280)); chime(); } chatSeen = new Set(m.map(x => x[0])); if (mode === 'chat') drawChat(); else { const n = m.filter(([, c]) => c.by !== me && c.t > last).length; badge.hidden = !n; badge.textContent = n > 9 ? '9+' : n; } }
$('say').onsubmit = e => { e.preventDefault(); const x = $('sayIn').value.trim(); if (!x) return; $('sayIn').value = ''; put('chat', Date.now().toString(36) + uid6().slice(0, 4), { by: me, t: Date.now(), x }); mine()?.say(x); const m = msgs(); if (m.length > 60) m.slice(0, m.length - 60).forEach(([i]) => put('chat', i, null)); syncAll(); };

// ---------- frame loop
function syncAll() {
  if (dirty.home) { setTime(); status(); dirty.items = 1; } if (dirty.rooms) { R = rooms(); dirty.items = 1; }
  if (dirty.items) syncItems(); if (dirty.people) syncPeople(); if (dirty.chat && ready) { syncChat(); dirty.chat = 0; }
  dirty.home = dirty.rooms = dirty.items = dirty.people = 0;
}
const av = new T.Vector3(); let last = performance.now(), lampT = 0, zT = 0, skip = 0;
function stepActors(dt, t) {
  const a = mine();
  if (a) {
    let kx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), kz = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    if ((kx || kz) && !mode && grid) { if (a.seat) stand(); if (gridDirty) buildGrid(); a.path = []; a.then = null; const l = Math.hypot(kx, kz), C = Math.cos(cam.yaw), S = Math.sin(cam.yaw), dx = (kx * C + kz * S) / l * 2.4 * dt, dz = (-kx * S + kz * C) / l * 2.4 * dt, fr = !grid.free(a.x, a.z); if (fr || grid.free(a.x + dx, a.z)) a.x += dx; if (fr || grid.free(a.x, a.z + dz)) a.z += dz; a.tr = Math.atan2(dx, dz); a.moving = 1; a.act = 'idle'; pan.set(0, 0, 0); savePos(); }
    else if (a.path.length) { const [x, z] = a.path[0], dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz), s = 2.3 * dt; if (d <= s) { a.x = x; a.z = z; a.path.shift(); if (!a.path.length) { const f = a.then; a.then = null; a.tr = null; if (f) f(); savePos(); } } else { a.x += dx / d * s; a.z += dz / d * s; a.tr = Math.atan2(dx, dz); } a.moving = 1; } else { a.moving = 0; a.tr = null; }
    if (a.act === 'dance' && a.moving) a.act = 'idle'; sendPresence();
    if (a.seat) { const o = [...actors.values()].find(b => b !== a && !b.away && b.rseat && b.rseat[0] === a.seat[0] && b.rseat[1] === a.seat[1]); if (o && o.id < me) { const n = nodes.get(a.seat[0]), f = n ? n.d.seat.findIndex((_, i) => ![...actors.values()].some(b => b !== a && b.rseat && b.rseat[0] === a.seat[0] && b.rseat[1] === i)) : -1; if (f < 0) stand(); else a.seat = [a.seat[0], f]; sendPresence(1); savePos(); } }
  }
  for (const b of actors.values()) {
    if (!b.J) continue;
    if (b !== a && !b.away) { const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz) || 0; b.moving = d > .03; if (b.moving) { const s = Math.min(d, Math.max(2.5, d * 3) * dt); b.x += dx / d * s; b.z += dz / d * s; b.ry0 = Math.atan2(dx, dz); b.tr2 = b.ry0; } else b.tr2 = b.tr; if (b.moving) b.seat = null; else b.seat = b.rseat; if (!b.at || b.ract !== 'idle') b.act = b.ract; if (b.tr2 != null) b.tr1 = b.tr2; }
    const want = b === a ? b.tr : b.away ? null : b.tr1; if (want != null) { let d = (want - b.ry) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; b.ry += d * Math.min(1, dt * 12); }
    const D = self.loftOurs?.dance(b.id); if (D) { b.x = D.x; b.z = D.z; b.ry = D.ry; b.seat = null; b.path = []; b.moving = 0; b.act = 'slow'; b.J.lead = D.lead; if (b === a) $('stand').hidden = true; } else if (b.act === 'slow') b.act = 'idle';
    const s = seatPos(b.seat), g = b.g, J = b.J; if (b === a && b.seat && !s) { b.seat = null; $('stand').hidden = true; }
    if (s) { b.x = s.x; b.z = s.z; b.ry = s.ry; }
    const seated = s ? s.lie ? 2 : 1 : b.away ? 1 : 0, y = s ? s.lie ? s.y + .1 : s.y - J.hip + .1 : b.away ? .13 - J.hip : 0;
    g.position.set(b.x, y, b.z); g.rotation.set(s && s.lie ? -Math.PI / 2 : 0, b.ry, 0, 'YXZ');
    poseAvatar(J, b.moving ? 'walk' : b.away ? 'sleep' : b.act, t + b.phase, dt, seated);
    if (b.away && !s) { J.lL.rotation.set(-1.45, .25, .35); J.lR.rotation.set(-1.45, -.25, -.35); J.kL.rotation.x = J.kR.rotation.x = 1.9; }
    J.apply(dt, b.moving ? 'walk' : b.away ? 'sleep' : s && s.lie && b.act === 'idle' ? 'sleep' : b.act, t + b.phase, !!seated);
    b.hy = s && s.lie ? s.y + .5 : y + J.top + .08;
    const nm = b.away ? `${b.name} · away` : b.name || ''; if (b.nmT !== nm) { b.nmT = nm; b.nm.textContent = nm; }
    const lx = s && s.lie ? -Math.sin(b.ry) * 1.35 : 0, lz = s && s.lie ? -Math.cos(b.ry) * 1.35 : 0; av.set(b.x + lx, b.hy + .1, b.z + lz); b.head = av.clone(); av.project(camera); const vis = av.z < 1 && mode !== 'me'; b.tag.style.display = vis ? '' : 'none'; if (vis) b.tag.style.transform = `translate(${clamp((av.x + 1) / 2 * W, b.bub.hidden ? -80 : 112, b.bub.hidden ? W + 80 : W - 112).toFixed(1)}px,${((1 - av.y) / 2 * HH).toFixed(1)}px) translateY(-100%)`;
    g.visible = mode !== 'me' || b === a;
  }
  if (mode === 'me') return; zT += dt; if (zT > 1.5) { zT = 0; for (const b of actors.values()) if (b.away && b.head) spark(b.head.x, b.head.y - .1, b.head.z, 'z'); }
  for (const b of actors.values()) { if (b.moving && !b.seat) { b.st = (b.st || 0) + dt; if (b.st > .33) { b.st = 0; fx.burst('puff', b.x, .06, b.z); } } if (b.act === 'dance') for (let i = fx.due('d' + b.id, 3, dt); i--;) fx.emit({ k: Math.random() < .5 ? 'note' : 'spark', n: 1, c: [1, .9, .6], x: b.x + (Math.random() - .5), y: .5 + Math.random() * 1.2, z: b.z + (Math.random() - .5), vy: .4, life: 1.3, s0: .06, s1: .14, sway: .1 }); }
  for (const n of nodes.values()) fx.item(n, dt, cam.tx, cam.tz);
}
function stepCam(dt) {
  const a = mine(); let x = 0, z = 0, y = .7;
  if (a) { x = a.x; z = a.z; } else if (R.size) { const r = [...R.values()][0]; x = r.x + r.w / 2; z = r.z + r.d / 2; }
  if (mode === 'me' && a) y = /Face|Skin|Eyes|Hair/.test(meTab) ? a.J.headY + (meTab === 'Hair' ? .07 : .06) || 1.6 : meTab === 'Jewellery' ? a.J.top * .86 : a.J.top * .52; else if (mode === 'rooms' && R.get(rs)) { const r = R.get(rs); x = r.x + r.w / 2; z = r.z + r.d / 2; } else { x += pan.x; z += pan.z; if (mode === 'edit' && nodes.get(sel) && !drag && !ptr.size) { const n = nodes.get(sel); pan.x += n.x - x; pan.z += n.z - z; } }
  if (a && a.moving && mode !== 'me' && mode !== 'edit') { x += Math.sin(a.ry) * .55; z += Math.cos(a.ry) * .55; }
  if (camSnap) rig.snap(); camSnap = 0; if (!ptr.size) rig.coast(cam, dt, mode === 'me' ? .02 : .22, 1.45); rig.update(cam, { x, y, z }, dt);
  const wide = innerWidth >= 820, s = !$('sheet').hidden ? $('sheet') : !$('edit').hidden ? $('edit') : null; const oy = s && !wide ? s.offsetHeight / 2 : 30, ox = s && wide ? 210 : 0; cam.off += (oy - cam.off) * Math.min(1, dt * 9); cam.offx += (ox - cam.offx) * Math.min(1, dt * 9); camera.setViewOffset(W, HH, cam.offx, cam.off, W, HH); camera.updateMatrixWorld();
}
function stepWorld(dt, t) {
  const tgt = { x: cam.tx, z: cam.tz }; const solo = mode === 'me'; house.g.visible = itemsG.visible = !solo; for (const m of batches) m.visible = !solo; if (fx.sky) fx.sky.o.visible = !solo; if (fx.ao) fx.ao.visible = !solo; fx.p.o.visible = fx.soft.o.visible = !solo; house.cut(camera.position, tgt, dt, false);
  const dx = camera.position.x - cam.tx, dz = camera.position.z - cam.tz;
  for (const n of nodes.values()) if (n.d.wall) { const nn = [Math.sin(n.r), Math.cos(n.r)], f = Math.abs(nn[0]) > .5; n.g.visible = House.up([Math.round(nn[0]), Math.round(nn[1])], f ? cam.tx - n.x : cam.tz - n.z, dx, dz); }
  for (const w of house.walls) if (w.beam) w.beam.visible = w.s > .55;
  hoopT -= dt; if (hoopT < 0) { hoopT = .5; hoopC = hoopL(); }
  self.loftOurs?.step(dt, t, solo); phys.step(dt, solo ? null : mine());
  for (const n of nodes.values()) if (n.d.ceil) { const s = n.sw || (n.sw = { x: 0, z: 0, u: Math.sin(n.x * 9) * .1, w: 0 }); for (const y of phys.toys.values()) { const p = y.b.position, v = y.b.velocity; if (y.b.sleepState !== 2 && Math.hypot(p.x - n.x, p.z - n.z) < .55 && p.y > n.y - n.d.h - .3) { s.u += v.z * dt * 3; s.w -= v.x * dt * 3; } } for (const b of actors.values()) if (b.act === 'dance' && Math.hypot(b.x - n.x, b.z - n.z) < 2) s.u += Math.sin(t * 6.2) * dt * .5; s.u += (-s.x * 14 - s.u * .5 + Math.sin(t * .7 + n.x) * .02) * dt; s.w += (-s.z * 14 - s.w * .5) * dt; s.x += s.u * dt; s.z += s.w * dt; n.g.rotation.set(s.x, n.r, s.z); }
  for (const b of actors.values()) { if (!b.blob) { b.blob = new T.Mesh(new T.PlaneGeometry(.75, .62).rotateX(-Math.PI / 2), fx.aoM); b.blob.layers.set(3); b.blob.renderOrder = 1; scene.add(b.blob); } b.blob.visible = !b.seat && b.g.visible; b.blob.position.set(b.x, .026, b.z); }
  if (batchAt && performance.now() > batchAt && !drag && mode !== 'edit') batch();
  const gx = Math.round(cam.tx * 2) / 2, gz = Math.round(cam.tz * 2) / 2; if (gx !== sun.target.position.x || gz !== sun.target.position.z) shadowT = 0;
  sun.target.position.set(gx, 0, gz); sun.position.set(gx + 9, 17, gz + 10); const sp = clamp(cam.d * .75, 5, 18); if (Math.abs(sun.shadow.camera.right - sp) > .5) { Object.assign(sun.shadow.camera, { left: -sp, right: sp, top: sp, bottom: -sp }); sun.shadow.camera.updateProjectionMatrix(); shadowT = 0; }
  lampT -= dt; if (lampT < 0) { lampT = .3; const l = [...nodes.values()].filter(n => n.d.light && n.on && mode !== 'me').map(n => [Math.hypot(n.x - cam.tx, n.z - cam.tz), n]).sort((a, b) => a[0] - b[0]).slice(0, 5); lamps.forEach((p, i) => { const n = l[i] && l[i][1]; p.userData.n = n; if (n) { const q = n.d.light, C = Math.cos(n.r), S = Math.sin(n.r); p.position.set(n.x + q[0] * C + q[2] * S, n.y + q[1], n.z - q[0] * S + q[2] * C); p.color.set(q[3]).convertSRGBToLinear(); } }); }
  const L = TIMES[timeNow]?.lamp || 1; for (const p of lamps) { const n = p.userData.n; p.intensity = n && n.on ? n.d.light[4] * L * (n.d.fire ? .85 + Math.sin(t * 9) * .08 + Math.sin(t * 23) * .07 : 1) : 0; }
  ringT = Math.max(0, ringT - dt * 1.4); ring.visible = ringT > 0; ring.material.opacity = ringT; ring.scale.setScalar(1.5 - ringT * .5);
  const n = mode === 'edit' && nodes.get(sel); box.visible = !!n; if (n) { const d = n.d, h = Math.max(.05, d.h); box.position.set(n.x + (d.wall ? Math.sin(n.r) * d.d / 2 : 0), n.y + (d.ceil ? -h / 2 : h / 2), n.z + (d.wall ? Math.cos(n.r) * d.d / 2 : 0)); box.rotation.y = n.r; box.scale.set(d.w + .04, h + .03, d.d + .04); }
}
function size() { W = innerWidth; HH = innerHeight; const r = document.body.getBoundingClientRect(); W = r.width; HH = r.height; renderer.setSize(W, HH, false); camera.aspect = W / HH; camera.fov = W < HH ? 40 : 32; camera.updateProjectionMatrix(); fx.bloom.size(W * renderer.getPixelRatio(), HH * renderer.getPixelRatio()); }
// ---------- quality: draws at the screen's own refresh rate and trims detail only if a device cannot keep up
const LEVELS = [{ dpr: 2, sh: 2048, bloom: 1, fx: 1 }, { dpr: 1.6, sh: 2048, bloom: 1, fx: .8 }, { dpr: 1.3, sh: 1024, bloom: 1, fx: .55 }, { dpr: 1, sh: 1024, bloom: 0, fx: .35 }];
var gfx, level; function QL() { if (gfx === undefined) { gfx = LS.get('gfx', 'auto'); level = gfx === 'best' ? 0 : gfx === 'saver' ? 3 : clamp(LS.get('level', matchMedia('(pointer:coarse)').matches ? 1 : 0) | 0, 0, 3); } return LEVELS[level]; }
var shadowT = 0, msAvg = 16.7; let nF = 0, sum = 0, prevAvg = 0, tuned = 0, hold = 0;
function setLevel(l) { level = l; const q = LEVELS[l]; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.dpr)); if (sun.shadow.mapSize.x !== q.sh) { sun.shadow.mapSize.set(q.sh, q.sh); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } shadowT = 0; size(); setSky(); }
function pace(ms) {
  if (ms > 200) return; if (hold > 0) { hold -= ms; return; } sum += ms; if (++nF < 75) return; msAvg = sum / nF; nF = sum = 0; if (gfx !== 'auto' || tuned) return;
  if (prevAvg && msAvg > prevAvg * .9) { tuned = 1; setLevel(Math.max(0, level - 1)); LS.set('level', level); return; } // cutting detail did not help: the screen itself is the limit
  prevAvg = 0; if (msAvg > 19.5 && level < 3) { prevAvg = msAvg; setLevel(level + 1); LS.set('level', level); hold = 900; }
}
function frame(now) {
  requestAnimationFrame(frame); if (document.hidden) return; const ms = now - last; if (gfx === 'saver' && ms < 31) return;
  pace(ms); last = now; tick(Math.min(.05, ms / 1000), now / 1000);
}
function draw() {
  fx.upload();
  const busy = phys.busy || drag || [...actors.values()].some(a => a.moving || a.act !== 'idle') || mode === 'me'; if (busy || --shadowT < 0) { renderer.shadowMap.needsUpdate = true; shadowT = 5; }
  renderer.render(scene, camera); if (QL().bloom && mode !== 'me') fx.bloom.render(scene, camera, fx.glow);
}
function tick(dt, t, dry) { syncAll(); stepCam(dt); stepActors(dt, t); stepWorld(dt, t); fx.step(dt, HH * renderer.getPixelRatio()); thumbStep(); if (!dry) draw(); }
cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { scene.environment = envFor(renderer); houseKey = worldKey = ''; shadowT = 0; dirty.items = 1; });
addEventListener('click', audio);
new ResizeObserver(size).observe(document.body); QL(); setLevel(level);
document.addEventListener('visibilitychange', () => { music(); if (document.hidden) savePos(0); else last = performance.now(); }); addEventListener('pagehide', () => savePos(0));
setInterval(() => { setTime(); status(); }, 6e4);

// ---------- opening the door
const buttons = (...b) => $('hiB').replaceChildren(...b.map(([t, c, f]) => el('button', { textContent: t, className: c, onclick: f })));
const starterDocs = () => { STARTER.items.forEach(([t, m, x, z, q, o = {}], n) => { const i = { t, m, x, z, r: rnd(q * Math.PI / 2 + (o.a || 0), 1000) }; for (const k of ['c', 'c2', 'y']) if (o[k] !== undefined) i[k] = o[k]; put('items', 's' + n, i); }); for (const k in STARTER.rooms) put('rooms', k, STARTER.rooms[k]); };
let picked = 0;
function enter() {
  R = rooms(); if (!R.size) { if (picked) { setTimeout(enter, 300); return; } $('hello').hidden = false; $('hiP').textContent = 'The keys are yours. How would you like to start?'; buttons(['Move into a furnished loft', 'big', () => { R = rooms(); picked = 1; if (!R.size) starterDocs(); enter(); }], ['Start with one empty room', 'quiet', () => { R = rooms(); picked = 1; if (!R.size) put('rooms', 'r1', { n: 'Loft', x: 0, z: 0, w: 8, d: 6, f: 'oak', p: 'brick', pc: '#d9917a', win: 2, open: 0, out: 0 }); enter(); }]); return; }
  syncAll(); buildGrid(); const p = store.people.get(me);
  if (!p) { $('hello').hidden = false; $('hiP').textContent = 'Come in. Who are you today? You can change every detail afterwards.'; loadHumans().catch(() => { }); const go = b => () => { const o = [...store.people.values()].length; put('people', me, { name: o ? 'Newcomer' : 'You', look: b ? BASE_M : BASE, t: Date.now() }); enter(); setMode('me'); }; buttons(['Start feminine', 'big', go(0)], ['Start masculine', 'big', go(1)]); return; }
  $('hello').hidden = true; syncAll(); const a = actor(me); $('dress').hidden = !!a.J?.ready; a.name = p.name; a.setLook(p.look); const q = p.pos || {}; let x = +q.x, z = +q.z; if (!isFinite(x) || !isFinite(z) || !roomAt(R, x, z)) { const r = [...R.values()][0]; x = Math.min(r.x + r.w - .5, r.x + r.w / 2 + (store.people.size - 1) * .9); z = r.z + r.d / 2 + .2; }
  a.x = x; a.z = z; a.ry = +q.ry || .5; if (Array.isArray(q.s) && seatPos(q.s) && ![...actors.values()].some(b => b !== a && b.seat && b.seat[0] === q.s[0] && b.seat[1] === q.s[1])) { a.seat = q.s; $('stand').hidden = false; } else if (!grid.free(x, z)) { const e = grid.path(x, z, x, z).pop(); let bd = 99; if (!e || !grid.free(...e)) for (let i = 0; i < grid.g.length; i++) if (!grid.g[i]) { const c = grid.pos(i), d = Math.hypot(c[0] - x, c[1] - z); if (d < bd) { bd = d; a.x = c[0]; a.z = c[1]; } } }
  camSnap = 1; ready = true; sendPresence(1); put('people', me, { ...p, t: Date.now() }); if (live) onPeers({ peers: live.peers() }); status();
}
function goLocal() { offline = true; const s = LS.get('save'); if (s) for (const k in store) if (Array.isArray(s[k])) store[k] = new Map(s[k]); for (const k in dirty) dirty[k] = 1; R = rooms(); enter(); toast('Playing on this device only. Open the shared link while signed in to play together.', 6000); }
async function boot() {
  requestAnimationFrame(frame); const use = n => self.claude?.use ? claude.use(n).catch(() => null) : Promise.resolve(null);
  use('sample').then(async s => { if (!s) return; const l = await s.limits().catch(() => null); if (l && l.images) { sampler = s; if (mode === 'me') drawTab(); } });
  const slow = setTimeout(() => { $('hiP').textContent = 'The door is a bit stuck. Still trying to reach your loft…'; buttons(['Play on this device only', 'quiet', () => { done = 1; goLocal(); }]); }, 12000); let done = 0;
  const [d, user] = await Promise.all([use('db'), use('user')]); if (done) return; if (!d) { clearTimeout(slow); return goLocal(); }
  const id = user && await user.id().catch(() => null); if (id) me = id; canWrite = user ? await user.can('data.write').catch(() => null) : null;
  if (done) return; db = d; const ok = await Promise.all([listen('home', d.collection('home')), listen('rooms', d.collection('rooms')), listen('items', d.collection('items').limit(1000)), listen('people', d.collection('people')), listen('chat', d.collection('chat').orderBy('t', 'desc').limit(60))]);
  if (done) return; clearTimeout(slow); if (ok.includes(false)) { $('hiP').textContent = 'Could not reach your loft. Close it and open the link again.'; return; }
  if (canWrite === false) { canWriteWarned = 1; $('hiP').textContent = 'You can only look at this loft for now. Ask whoever shared it to change your access to Editor, then open it again.'; buttons(['Look around', 'big', () => { offline = true; store.people.delete(me); R = rooms(); enter(); }]); return; }
  R = rooms(); enter();
  use('room').then(r => { if (!r) return; live = r; r.onPeers(onPeers, () => { live = null; }); r.on('love', onLove, () => { }); r.on('fx', onFx, () => { }); r.on('phy', m => { if (!m.sameTab) phys.remote(m.data); }, () => { }); r.on('score', m => { const d = m.data || {}; if (!m.sameTab && [d.x, d.y, d.z].every(Number.isFinite)) { fx.burst('confetti', d.x, d.y - .2, d.z); toast((actors.get(m.by)?.name || 'Someone') + ' scored!', 1800); chime(); } }, () => { }); lastP = ''; sendPresence(1); });
}
for (const l of [hemi, sun, ...lamps]) l.layers.enableAll();
self.__loft = { scene, fxLayer: g => g, newRoom, uid6, actor: id => actors.get(id), all: () => actors, seatPos, walkGrid: () => { if (gridDirty || !grid) buildGrid(); return grid; }, H, roomAt: (x, z) => roomAt(R, x, z), burstAt: (k, x, y, z) => fx.burst(k, x, y, z), stand, audio, tone, HZ, dirtyItems: () => dirty.items = 1, focus: (x, z, d) => { const a = mine(); if (a) pan.set(x - a.x, 0, z - a.z); if (d) cam.dist = d; }, ac: () => ac, mode: () => mode, syncAll, tabs, chime, isReady: () => ready, burst: () => mine() && burst(mine(), 'heart'), drawTab, matchFace, myLook, toScreen: p => { const v = new T.Vector3(p.x, p.y, p.z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * HH]; }, phys, fx, draw, batchNow: () => batch(), batches: () => batches, setLevel, tick, info: () => renderer.info.render, cam, store, setMode, setLook, add, me: () => mine(), emote, select, nodes, walkTo, size, sitOn, tapP, put, actors, peers: o => onPeers(o), setTime, rooms: () => R, shuffleLook, setTab: t => { meTab = t; drawMe(); } };
const hot = self.claude?.hot; if (hot) { hot.snapshot?.(() => ({ say: $('sayIn').value })); hot.ready?.(d => { if (d && typeof d.say === 'string') $('sayIn').value = d.say; }); }
boot();
})();
