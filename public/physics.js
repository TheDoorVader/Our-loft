// Rigid-body physics (cannon-es). Whoever touches a toy last runs it and streams it to everyone else, so both screens agree.
class Physics {
  constructor(o) {
    this.o = o; const w = this.w = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.8, 0), allowSleep: true }); w.broadphase = new CANNON.SAPBroadphase(w); w.solver.iterations = 12; w.defaultContactMaterial.friction = .4; w.defaultContactMaterial.restitution = .3;
    this.solid = new CANNON.Material('solid'); this.mats = {}; this.toys = new Map(); this.statics = []; this.acc = 0; this.sent = 0; this.grab = null; this.busy = false;
    this.me = new CANNON.Body({ type: CANNON.Body.KINEMATIC, mass: 0, material: this.solid, collisionFilterGroup: 2, collisionFilterMask: 4 }); this.me.addShape(new CANNON.Sphere(.2), new CANNON.Vec3(0, .2, 0)); this.me.addShape(new CANNON.Sphere(.2), new CANNON.Vec3(0, .75, 0)); this.me.addShape(new CANNON.Sphere(.18), new CANNON.Vec3(0, 1.4, 0)); this.me.allowSleep = false; w.addBody(this.me);
    this.me.addEventListener('collide', e => { const t = e.body.toy; if (t) { this.own(t); if (this.meV > .8 && t.def.r) e.body.velocity.y += Math.min(1.6, .5 / t.def.m * .5 + .5); } });
  }
  mat(def) { const k = def.bounce + ',' + def.fric; if (!this.mats[k]) { const m = this.mats[k] = new CANNON.Material(k); this.w.addContactMaterial(new CANNON.ContactMaterial(m, this.solid, { restitution: def.bounce, friction: def.fric })); for (const j in this.mats) this.w.addContactMaterial(new CANNON.ContactMaterial(m, this.mats[j], { restitution: Math.min(.5, def.bounce), friction: def.fric })); } return this.mats[k]; }
  build(rooms, runs, nodes, H) { // solid world: floors, walls with their doorways, furniture
    for (const b of this.statics) this.w.removeBody(b); this.statics = []; const box = (x, y, z, w, h, d, r = 0) => { if (w <= 0 || h <= 0 || d <= 0) return; const b = new CANNON.Body({ mass: 0, material: this.solid, collisionFilterGroup: 1, collisionFilterMask: 4 }); b.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2))); b.position.set(x, y, z); b.quaternion.setFromEuler(0, r, 0); this.w.addBody(b); this.statics.push(b); };
    for (const r of rooms.values()) box(r.x + r.w / 2, -.5, r.z + r.d / 2, r.w, 1, r.d);
    for (const u of runs) { if (u.kind === 'none' || u.kind === 'outer') continue; const h = u.kind === 'rail' ? 1.05 : H + 2, ns = u.side === 'N' || u.side === 'S', ds = u.open.filter(o => o.door), out = u.nb ? .03 : -.12, put = (a, b, y0, y1) => { const m = u.o + (a + b) / 2, q = u.line + (u.n[0] || u.n[1]) * out, t = u.nb ? .1 : .4; ns ? box(m, (y0 + y1) / 2, q, b - a, y1 - y0, t) : box(q, (y0 + y1) / 2, m, t, y1 - y0, b - a); }; let x = 0; for (const o of ds) { put(x, o.a, 0, h); put(o.a, o.b, o.y1, h); x = o.b; } put(x, u.L, 0, h); }
    for (const n of nodes.values()) { const d = n.d; if (d.toy || d.rug || d.ceil) continue; if (d.hoop) { const C = Math.cos(n.r), S = Math.sin(n.r); box(n.x + S * .04, n.y + .36, n.z + C * .04, .9, .62, .05, n.r); continue; } if (d.wall && d.d < .2) continue; const h = d.seat && !d.lie ? Math.max(.2, d.seat[0][1]) : d.lie || (d.top || d.h); box(n.x + (d.wall ? Math.sin(n.r) * d.d / 2 : 0), n.y + h / 2, n.z + (d.wall ? Math.cos(n.r) * d.d / 2 : 0), d.w * .96, h, d.d * .94, n.r); if (d.seat && !d.lie && d.h > h + .2) { const q = d.d * .5 - .08; box(n.x - Math.sin(n.r) * q, n.y + d.h / 2, n.z - Math.cos(n.r) * q, d.w * .94, d.h, .14, n.r); } }
    for (const t of this.toys.values()) t.b.wakeUp();
  }
  sync(nodes) { // follow the saved items
    for (const [id, t] of this.toys) if (!nodes.has(id) || nodes.get(id).look !== t.look) { this.w.removeBody(t.b); this.toys.delete(id); }
    for (const [id, n] of nodes) { if (!n.d.toy) continue; const key = n.i.x + ',' + n.i.z + ',' + n.i.r + ',' + n.i.m; let t = this.toys.get(id); if (!t) { const def = n.d.toy, b = new CANNON.Body({ mass: def.m, material: this.mat(def), linearDamping: def.air || (def.box ? .08 : .16), angularDamping: def.box ? .25 : .55, collisionFilterGroup: 4, collisionFilterMask: 7, allowSleep: true, sleepSpeedLimit: .14, sleepTimeLimit: .7 }); b.addShape(def.r ? new CANNON.Sphere(def.r) : new CANNON.Box(new CANNON.Vec3(n.d.w / 2, n.d.h / 2, n.d.d / 2))); t = { id, n, def, b, look: n.look, hh: def.r || n.d.h / 2, owner: 0, key: '', prev: new T.Vector3(), rot: new T.Quaternion() }; b.toy = t; this.w.addBody(b); this.toys.set(id, t); b.addEventListener('collide', e => { const u = e.body.toy; if (u && t.owner === 1 && u.owner !== 1) this.own(u); const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 1.3 && t.owner !== 2) this.o.hit(t, v); }); }
      t.n = n; if (t.key !== key) { t.key = key; if (t.owner !== 1 || n.held) { const q = n.i.q, ok = Array.isArray(q) && q.length === 4 && q.every(Number.isFinite) && Number.isFinite(n.i.h) && n.i.h < 6; t.b.position.set(n.x, ok ? n.i.h + .002 : n.y + t.hh + .005, n.z); if (ok) { t.b.quaternion.set(...q); t.b.quaternion.normalize(); } else t.b.quaternion.setFromEuler(0, n.r, 0); t.b.velocity.setZero(); t.b.angularVelocity.setZero(); t.owner = 0; t.b.wakeUp(); } } }
  }
  own(t) { t.owner = 1; t.touch = performance.now(); t.b.wakeUp(); }
  throwIt(t, x, y, z) { this.own(t); t.b.velocity.set(x, y, z); t.b.angularVelocity.set((Math.random() - .5) * 9, (Math.random() - .5) * 5, (Math.random() - .5) * 9); }
  remote(list) { // [id, x,y,z, qx,qy,qz,qw, vx,vy,vz]
    if (!Array.isArray(list)) return; for (const r of list.slice(0, 40)) { if (!Array.isArray(r) || r.length !== 11 || !r.slice(1).every(v => Number.isFinite(v) && Math.abs(v) < 400)) continue; const t = this.toys.get(r[0]); if (!t || t.owner === 1 && (this.grab && this.grab.t === t || performance.now() - t.touch < 350)) continue; const p = t.b.position; t.owner = 2; t.touch = performance.now(); if (Math.hypot(p.x - r[1], p.y - r[2], p.z - r[3]) > 1.5) p.set(r[1], r[2], r[3]); else { p.x += (r[1] - p.x) * .5; p.y += (r[2] - p.y) * .5; p.z += (r[3] - p.z) * .5; } t.b.quaternion.set(r[4], r[5], r[6], r[7]); t.b.velocity.set(r[8], r[9], r[10]); t.b.wakeUp(); }
  }
  step(dt, me) {
    const now = performance.now(), w = this.w; this.busy = false; for (const t of this.toys.values()) if (t.b.sleepState !== 2 || t.owner) { this.busy = true; break; }
    if (me) { const m = this.me, vx = (me.x - m.position.x) / Math.max(dt, .001), vz = (me.z - m.position.z) / Math.max(dt, .001); this.meV = Math.hypot(vx, vz); if (this.meV > 9) { m.position.set(me.x, 0, me.z); m.velocity.setZero(); this.meV = 0; } else m.velocity.set(vx, 0, vz); m.collisionResponse = !me.seat; if (this.meV > .1) for (const t of this.toys.values()) if (t.b.sleepState === 2 && Math.hypot(t.b.position.x - me.x, t.b.position.z - me.z) < 1.2) t.b.wakeUp(); }
    if (this.busy) {
      const g = this.grab; if (g) { const p = g.t.b.position; g.t.b.velocity.set((g.x - p.x) * 13, (g.y - p.y) * 13, (g.z - p.z) * 13); g.t.b.angularVelocity.scale(.9, g.t.b.angularVelocity); this.own(g.t); }
      this.acc = Math.min(this.acc + dt, .1); while (this.acc >= 1 / 120) { for (const t of this.toys.values()) if (t.def.lift && t.b.sleepState !== 2) t.b.force.y += t.def.m * 9.8 * t.def.lift; w.step(1 / 120); this.acc -= 1 / 120; }
    }
    if (me) this.me.position.set(me.x, 0, me.z);
    const out = []; for (const t of this.toys.values()) {
      const b = t.b, p = b.position; if (t.n.held) { p.set(t.n.x, t.n.y + t.hh, t.n.z); b.velocity.setZero(); b.wakeUp(); t.owner = 0; } if (p.y < -5) { p.set(t.prev.x || 0, 1.2, t.prev.z || 0); b.velocity.setZero(); if (!this.o.room(p.x, p.z)) { const c = this.o.home(); p.x = c[0]; p.z = c[1]; } }
      if (this.o.room(p.x, p.z)) t.prev.set(p.x, p.y, p.z); if (b.velocity.length() > 11) b.velocity.scale(11 / b.velocity.length(), b.velocity);
      const f = this.acc * (b.sleepState === 2 ? 0 : 1), G = t.n.g; t.rot.set(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w); G.quaternion.slerp(t.rot, 1 - Math.exp(-dt * 40)); const off = new T.Vector3(0, -t.hh, 0).applyQuaternion(G.quaternion); G.position.set(p.x + b.velocity.x * f + off.x, p.y + b.velocity.y * f + off.y, p.z + b.velocity.z * f + off.z);
      for (const h of this.o.hoops()) { const hy = h.y; if (t.def.r && t.def.r < h.r && t.lastY > hy && p.y <= hy && b.velocity.y < 0 && Math.hypot(p.x - h.x, p.z - h.z) < h.r && t.owner !== 2) this.o.score(t, h); } t.lastY = p.y;
      if (t.owner === 1) { if (b.sleepState === 2 && !(this.grab && this.grab.t === t)) { t.owner = 0; this.o.rest(t); } else if (now - this.sent > 75) out.push([t.id, ...[p.x, p.y, p.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w, b.velocity.x, b.velocity.y, b.velocity.z].map(v => Math.round(v * 1000) / 1000)]); }
      else if (t.owner === 2 && now - t.touch > 1500) t.owner = 0;
    }
    if (out.length) { this.sent = now; for (let i = 0; i < out.length; i += 12) this.o.send(out.slice(i, i + 12)); }
  }
}
