// Critically damped camera: every value eases to its goal with no overshoot, at any frame rate, and flicks keep their momentum.
class CameraRig {
  constructor(camera) { this.c = camera; this.v = {}; this.s = {}; this.spinX = this.spinY = 0; }
  damp(k, goal, time, dt) { // smooth-damp (Game Programming Gems 4)
    if (this.s[k] === undefined) { this.s[k] = goal; this.v[k] = 0; return goal; }
    const w = 2 / time, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = this.s[k] - goal, t = (this.v[k] + w * d) * dt;
    this.v[k] = (this.v[k] - w * t) * e; return this.s[k] = goal + (d + t) * e;
  }
  snap() { this.s = {}; this.v = {}; this.spinX = this.spinY = 0; }
  flick(vx, vy) { this.spinX = Math.max(-4.5, Math.min(4.5, vx)); this.spinY = Math.max(-2, Math.min(2, vy)); }
  coast(cam, dt, lo, hi) { if (Math.abs(this.spinX) + Math.abs(this.spinY) < .02) return; cam.yaw += this.spinX * dt; cam.pitch = Math.max(lo, Math.min(hi, cam.pitch + this.spinY * dt)); const k = Math.exp(-dt * 6); this.spinX *= k; this.spinY *= k; }
  update(cam, goal, dt) {
    const x = this.damp('x', goal.x, .28, dt), y = this.damp('y', goal.y, .28, dt), z = this.damp('z', goal.z, .28, dt), d = this.damp('d', cam.dist, .22, dt), yaw = this.damp('yaw', cam.yaw, .09, dt), p = this.damp('p', cam.pitch, .09, dt), c = Math.cos(p) * d;
    this.c.position.set(x + Math.sin(yaw) * c, y + Math.sin(p) * d, z + Math.cos(yaw) * c); this.c.lookAt(x, y, z); cam.tx = x; cam.ty = y; cam.tz = z; cam.d = d;
  }
}
