// Visual effects: GPU particles with animated sprites, weather, bloom, light shafts, soft contact shadows.
// Layers: 0 solid world, 1 glowing things (also drawn into bloom), 3 effects that should not glow.
const CELL = { flame: 0, smoke: 16, heart: 24, note: 25, star: 26, z: 27, dot: 28, flake: 29, petal: 30, paper: 31, rain: 32, leaf: 33, bubble: 34, spark: 36, beat: 40 };
function fxAtlas() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), N = 128;
  const at = (i, f) => { g.save(); g.beginPath(); g.rect(i % 8 * N + 1, (i / 8 | 0) * N + 1, N - 2, N - 2); g.clip(); g.translate(i % 8 * N + 64, (i / 8 | 0) * N + 64); f(); g.restore(); };
  const glow = (x, y, r, col) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  for (let f = 0; f < 16; f++) at(CELL.flame + f, () => { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const p = (i / 22 + f / 16) % 1, a = Math.sin(p * Math.PI); glow(Math.sin(i * 2.4 + p * 5) * (15 - p * 9), 46 - p * 92, 27 * (1 - p * .8), p < .3 ? `rgba(255,190,90,${.3 * a + .06})` : p < .65 ? `rgba(255,120,35,${.36 * a})` : `rgba(230,50,15,${.4 * a})`); } glow(0, 34, 24, 'rgba(255,240,190,.6)'); });
  for (let f = 0; f < 8; f++) at(CELL.smoke + f, () => { const r = rng(5); for (let i = 0; i < 12; i++) { const a = i * 2.4 + f * .12, R = 6 + r() * 20 + f * 1.6; glow(Math.cos(a) * R, Math.sin(a) * R, 18 + r() * 14, `rgba(255,255,255,${.24 - f * .02})`); } });
  const heart = (s, col) => { g.scale(s, s); g.fillStyle = col; g.beginPath(); g.moveTo(0, 44); g.bezierCurveTo(-70, -2, -38, -58, 0, -22); g.bezierCurveTo(38, -58, 70, -2, 0, 44); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-20, -20, 8, 12, .6, 0, 7); g.fill(); };
  at(CELL.heart, () => heart(1, '#ff4f7d')); for (let f = 0; f < 8; f++) at(CELL.beat + f, () => heart([.8, .95, 1.08, .98, .9, 1.02, .92, .84][f], '#ff4f7d'));
  at(CELL.note, () => { g.fillStyle = g.strokeStyle = '#ffcf5c'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.ellipse(-20, 32, 21, 15, -.3, 0, 7); g.fill(); g.beginPath(); g.moveTo(-3, 28); g.lineTo(-3, -44); g.quadraticCurveTo(32, -32, 32, -4); g.stroke(); });
  at(CELL.star, () => { g.fillStyle = '#ffd65a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.57, r = i % 2 ? 23 : 54; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
  at(CELL.z, () => { g.strokeStyle = '#4a1a3c'; g.lineJoin = g.lineCap = 'round'; for (const [w, c] of [[26, '#4a1a3c'], [13, '#fff']]) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(-26, -28); g.lineTo(26, -28); g.lineTo(-26, 28); g.lineTo(26, 28); g.stroke(); } });
  at(CELL.dot, () => glow(0, 0, 60, 'rgba(255,255,255,1)'));
  at(CELL.flake, () => { g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'round'; glow(0, 0, 40, 'rgba(255,255,255,.6)'); for (let i = 0; i < 6; i++) { g.rotate(1.0472); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 46); g.moveTo(-13, 40); g.lineTo(0, 26); g.lineTo(13, 40); g.stroke(); } });
  at(CELL.petal, () => { g.fillStyle = '#ffc3d2'; g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-52, 10, -30, -50, -6, -40); g.lineTo(0, -28); g.lineTo(6, -40); g.bezierCurveTo(30, -50, 52, 10, 0, 46); g.fill(); });
  at(CELL.paper, () => { g.fillStyle = '#fff'; g.fillRect(-34, -20, 68, 40); });
  at(CELL.rain, () => { const q = g.createLinearGradient(0, -60, 0, 60); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,.95)'); g.fillStyle = q; g.fillRect(-2.5, -60, 5, 120); });
  at(CELL.leaf, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -50); g.quadraticCurveTo(44, -4, 0, 50); g.quadraticCurveTo(-44, -4, 0, -50); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -40); g.lineTo(0, 50); g.stroke(); });
  at(CELL.bubble, () => { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke(); glow(-16, -18, 16, 'rgba(255,255,255,.95)'); });
  for (let f = 0; f < 4; f++) at(CELL.spark + f, () => { const s = [.5, 1, .7, .3][f]; g.fillStyle = '#fff'; glow(0, 0, 34 * s, 'rgba(255,255,255,.9)'); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * .7854, r = (i % 2 ? 7 : 56) * s; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
  const t = new T.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; return t;
}
const FXV = `attribute vec3 aV;attribute vec4 aT;attribute vec4 aC;attribute vec4 aF;attribute vec4 aG;uniform float uT,uPx;varying vec4 vC;varying vec2 vR;varying float vCell,vAdd;
void main(){float life=abs(aT.y),t=aT.y<0.?mod(uT-aT.x,life):uT-aT.x;if(t<0.||t>life){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;}
float q=t/life;vec3 p=position+aV*t;p.y+=.5*aG.x*t*t;p.x+=sin(t*1.7+position.x*7.+position.z*3.)*aG.y;p.z+=cos(t*1.3+position.z*7.)*aG.y;p.y=max(p.y,aG.z);
vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(mix(aT.z,aT.w,q)*projectionMatrix[1][1]*uPx/-m.z,0.,420.);
vC=aC;vC.a*=smoothstep(0.,.12,q)*(1.-smoothstep(.65,1.,q));float r=aF.w*t+(aF.w==0.?0.:position.x*40.);vR=vec2(cos(r),sin(r));vCell=aF.x+floor(mod(t*aF.z+(aF.y>1.?floor(fract(position.x*91.7)*aF.y):0.),aF.y));vAdd=aG.w;}`;
const FXF = `uniform sampler2D uM;varying vec4 vC;varying vec2 vR;varying float vCell,vAdd;
void main(){vec2 c=gl_PointCoord-.5;c=vec2(c.x*vR.x-c.y*vR.y,c.x*vR.y+c.y*vR.x);if(max(abs(c.x),abs(c.y))>.49)discard;vec4 s=texture2D(uM,(vec2(mod(vCell,8.),floor(vCell/8.))+c+.5)/8.);float a=s.a*vC.a;if(a<.004)discard;gl_FragColor=vec4(s.rgb*vC.rgb*a,a*(1.-vAdd));}`;
const FXA = [['position', 3], ['aV', 3], ['aT', 4], ['aC', 4], ['aF', 4], ['aG', 4]];
class ParticleField {
  constructor(max, mat) { this.max = max; this.n = 0; this.a = {}; const g = this.g = new T.BufferGeometry(); for (const [k, s] of FXA) { const a = new T.BufferAttribute(new Float32Array(max * s), s); a.usage = T.DynamicDrawUsage; g.setAttribute(k, a); this.a[k] = a; } this.a.aT.array.fill(0); for (let i = 0; i < max; i++) this.a.aT.array[i * 4] = -1e6; this.o = new T.Points(g, mat); this.o.frustumCulled = false; this.o.renderOrder = 8; this.lo = 1e9; this.hi = -1; }
  put(i, p, now) {
    const { position: P, aV, aT, aC, aF, aG } = this.a; P.array.set([p.x, p.y, p.z], i * 3); aV.array.set([p.vx || 0, p.vy || 0, p.vz || 0], i * 3); aT.array.set([now, p.life || 1, p.s0 ?? .1, p.s1 ?? p.s0 ?? .1], i * 4);
    const c = p.c || [1, 1, 1]; aC.array.set([c[0], c[1], c[2], p.a ?? 1], i * 4); aF.array.set([CELL[p.k] ?? 28, p.n || 1, p.fps || 0, p.spin || 0], i * 4); aG.array.set([p.g || 0, p.sway || 0, p.min ?? -99, p.add || 0], i * 4); this.lo = Math.min(this.lo, i); this.hi = Math.max(this.hi, i);
  }
  add(p, now) { const i = this.n; this.n = (i + 1) % this.max; this.put(i, p, now); if (!this.n) this.wrap = 1; }
  flush() { if (this.hi < 0) return; for (const [k, s] of FXA) { const a = this.a[k]; if (this.wrap) { a.updateRange.offset = 0; a.updateRange.count = -1; } else { a.updateRange.offset = this.lo * s; a.updateRange.count = (this.hi - this.lo + 1) * s; } a.needsUpdate = true; } this.wrap = 0; this.lo = 1e9; this.hi = -1; }
}
const QUAD = new T.PlaneGeometry(2, 2), FSV = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
class Bloom { // draws only glowing things, hidden correctly behind solid ones, at quarter size, then blurs and adds them on top
  constructor(r) {
    this.r = r; this.black = new T.MeshBasicMaterial({ color: 0 }); this.black.colorWrite = false; this.blackS = new T.MeshBasicMaterial({ color: 0, skinning: true, side: T.DoubleSide }); this.blackS.colorWrite = false; const o = { minFilter: T.LinearFilter, magFilter: T.LinearFilter, encoding: r.outputEncoding }; this.t = [0, 1, 2, 3, 4].map(i => new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: !i, stencilBuffer: false }));
    this.blur = new T.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new T.Vector2() } }, vertexShader: FSV, fragmentShader: 'uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec4 c=texture2D(t,v)*.227;c+=(texture2D(t,v+d*1.385)+texture2D(t,v-d*1.385))*.316;c+=(texture2D(t,v+d*3.231)+texture2D(t,v-d*3.231))*.07;gl_FragColor=c;}', depthTest: false, depthWrite: false });
    this.mix = new T.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 } }, vertexShader: FSV, fragmentShader: 'uniform sampler2D a,b;uniform float k;varying vec2 v;void main(){vec3 c=(texture2D(a,v).rgb*.55+texture2D(b,v).rgb*.95)*k;gl_FragColor=vec4(c,0.);}', depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor });
    this.q = new T.Mesh(QUAD, this.blur); this.q.frustumCulled = false; this.s = new T.Scene(); this.s.add(this.q); this.c = new T.Camera();
  }
  size(w, h) { this.t.forEach((t, i) => { const d = i < 3 ? 4 : 8; t.setSize(Math.max(2, w / d | 0), Math.max(2, h / d | 0)); }); }
  pass(mat, to) { this.q.material = mat; this.r.setRenderTarget(to); this.r.render(this.s, this.c); }
  render(scene, cam, k) {
    const r = this.r, [a, b, c, d, e] = this.t, m = cam.layers.mask, au = r.shadowMap.autoUpdate, ac = r.autoClear, B = this.blur.uniforms; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(a); r.setClearColor(0, 0); r.clear(); r.autoClear = false; cam.layers.set(0); scene.overrideMaterial = this.black; r.render(scene, cam); cam.layers.set(4); scene.overrideMaterial = this.blackS; r.render(scene, cam); scene.overrideMaterial = null; cam.layers.set(1); r.render(scene, cam); cam.layers.mask = m;
    const go = (src, dst, x, y) => { B.t.value = src.texture; B.d.value.set(x / dst.width, y / dst.height); this.pass(this.blur, dst); };
    go(a, b, 1, 0); go(b, c, 0, 1); go(c, d, 1.3, 0); go(d, e, 0, 1.3); go(e, d, 2.2, 0); go(d, e, 0, 2.2);
    this.mix.uniforms.a.value = c.texture; this.mix.uniforms.b.value = e.texture; this.mix.uniforms.k.value = k; this.pass(this.mix, null); r.autoClear = ac; r.shadowMap.autoUpdate = au;
  }
}
const WEATHER = { none: 'Clear', snow: 'Snow', rain: 'Rain', petals: 'Blossom', leaves: 'Autumn leaves', fireflies: 'Fireflies' };
const CONF = ['#ff4f7d', '#ffcf5c', '#5ad1c4', '#8f9bff', '#fff4f1'].map(h => { const c = new T.Color(h); return [c.r, c.g, c.b]; });
class FX {
  constructor(renderer, scene) {
    this.r = renderer; this.scene = scene; this.now = 0; this.live = 0; this.u = { uT: { value: 0 }, uPx: { value: 400 }, uM: { value: fxAtlas() } };
    this.mat = new T.ShaderMaterial({ uniforms: this.u, vertexShader: FXV, fragmentShader: FXF, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor });
    this.p = new ParticleField(6000, this.mat); this.p.o.layers.set(1); scene.add(this.p.o); this.soft = new ParticleField(1500, this.mat); this.soft.o.layers.set(3); scene.add(this.soft.o); this.sky = null; this.bloom = new Bloom(renderer); this.rate = new Map();
    this.beamM = new T.ShaderMaterial({ uniforms: { c: { value: new T.Color('#fff') }, k: { value: 0 } }, vertexShader: 'attribute float f;varying vec2 v;varying float w;void main(){v=uv;w=f;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float k;varying vec2 v;varying float w;void main(){float a;if(w>.5){vec2 g=abs(fract(v*vec2(3.,4.))-.5);a=smoothstep(.49,.42,max(g.x,g.y))*smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x)*(1.-v.y*.55)*1.5;}else a=v.y*v.y*smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x);gl_FragColor=vec4(c*a*k,0.);}', transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });
    this.aoT = tex('ao', 64, 64, (g, w) => { g.clearRect(0, 0, w, w); g.shadowColor = '#000'; g.shadowBlur = 13; g.shadowOffsetX = 200; g.fillStyle = '#000'; g.fillRect(-200 + 14, 14, w - 28, w - 28); }); this.aoM = new T.MeshBasicMaterial({ map: this.aoT, transparent: true, opacity: .42, depthWrite: false, color: '#2a0f22', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); this.ao = null;
  }
  emit(p) { (p.soft ? this.soft : this.p).add(p, this.now); this.live++; }
  // steady emitters: how many are due since the last frame
  due(key, perSec, dt) { let v = (this.rate.get(key) || 0) + perSec * dt; const n = Math.min(12, v | 0); this.rate.set(key, v - n); return n; }
  burst(k, x, y, z) {
    const R = Math.random, r = () => R() - .5;
    if (k === 'heart') for (let i = 0; i < 16; i++) this.emit({ k: 'beat', n: 8, fps: 11, x: x + r() * .5, y: y + r() * .3, z: z + r() * .5, vx: r() * .5, vy: .35 + R() * .5, vz: r() * .5, life: 1.4 + R(), s0: .06, s1: .2 + R() * .1, sway: .06 });
    else if (k === 'note') for (let i = 0; i < 8; i++) this.emit({ k: 'note', x: x + r() * .7, y: y + r() * .3, z: z + r() * .7, vy: .4 + R() * .3, life: 1.6 + R(), s0: .08, s1: .17, sway: .12 });
    else if (k === 'confetti') for (let i = 0; i < 160; i++) { const a = R() * 6.28, s = R() * 2.2; this.emit({ soft: 1, k: 'paper', c: CONF[i % 5], x, y, z, vx: Math.cos(a) * s, vy: 2.4 + R() * 2.6, vz: Math.sin(a) * s, g: -5.5, life: 2 + R() * 1.4, s0: .055, spin: 6 + R() * 9, min: .03, sway: .1 }); }
    else if (k === 'splash') for (let i = 0; i < 26; i++) this.emit({ k: 'dot', n: 1, c: [.62, .86, 1], x: x + r() * .9, y: y + .35 + R() * .3, z: z + r() * .5, vx: r() * .4, vy: .5 + R() * .7, vz: r() * .4, g: -4.5, life: .5 + R() * .3, s0: .05, s1: .03, a: .8 });
    else if (k === 'glint') for (let i = 0; i < 5; i++) this.emit({ k: 'spark', n: 4, fps: 6, c: [1, .85, .55], x: x + r() * .4, y: y + r() * .25, z: z + r() * .2, vy: .08, life: 1 + R() * .6, s0: .09, a: .8, add: 1 });
    else if (k === 'dust') { for (let i = 0; i < 7; i++) this.emit({ k: 'spark', n: 4, fps: 4, c: [1, .8, .5], x: x + r() * 3, y: y + r() * 2, z: z + r() * 3, vy: .06, life: 2.5 + R() * 1.5, s0: .07, a: .55, add: 1, sway: .1 }); this.emit({ k: 'beat', n: 8, fps: 6, x: x + r() * .6, y: y + .6, z: z + r() * .6, vy: .22, life: 2.6, s0: .05, s1: .15, sway: .1 }); }
    else if (k === 'star') { this.burst('confetti', x, y, z); for (let i = 0; i < 20; i++) this.emit({ k: 'spark', n: 4, fps: 9, c: [1, .85, .45], x: x + r() * 1.1, y: y + r() * .8, z: z + r() * 1.1, vy: .2, life: .7 + R() * .7, s0: .13, a: .6, add: 1 }); }
    else if (k === 'z') this.emit({ k: 'z', x, y, z, vx: .12, vy: .3, life: 2.8, s0: .07, s1: .17, sway: .08 });
    else if (k === 'puff') for (let i = 0; i < 5; i++) this.emit({ soft: 1, k: 'smoke', n: 8, fps: 7, x: x + r() * .12, y, z: z + r() * .12, vx: r() * .3, vy: .12, vz: r() * .3, life: .7, s0: .07, s1: .24, a: .3 });
    else if (k === 'hit') for (let i = 0; i < 9; i++) { const a = R() * 6.28; this.emit({ k: 'dot', c: [1, .9, .6], x, y, z, vx: Math.cos(a) * 1.1, vy: R() * 1.2, vz: Math.sin(a) * 1.1, g: -3, life: .45, s0: .06, s1: .01, add: 1 }); }
  }
  item(n, dt, cx, cz) { // furniture that steams, burns, sings or glitters
    const d = n.d, id = d.id; if (Math.hypot(n.x - cx, n.z - cz) > 13) return; const R = Math.random, r = () => R() - .5, C = Math.cos(n.r), S = Math.sin(n.r), P = (x, y, z) => ({ x: n.x + x * C + z * S, y: n.y + y, z: n.z - x * S + z * C });
    if (id === 'fireplace' && n.on) { for (let i = this.due(n.id, 9, dt); i--;) this.emit({ ...P(r() * .42, .3, .07 + r() * .08), k: 'flame', n: 16, fps: 17 + R() * 7, vy: .14, life: .75 + R() * .4, s0: .33 + R() * .12, s1: .22, a: .4, add: 1 }); for (let i = this.due(n.id + 'e', 7, dt); i--;) this.emit({ ...P(r() * .4, .25, .1), k: 'dot', c: [1, .5, .12], vx: r() * .2, vy: .4 + R() * .5, vz: .1 + r() * .15, life: 1 + R(), s0: .022, s1: .006, sway: .04, add: 1 }); }
    else if (id === 'woodstove' && n.on) for (let i = this.due(n.id, 8, dt); i--;) this.emit({ ...P(r() * .16, .4, .27), k: 'flame', n: 16, fps: 18, vy: .05, life: .6, s0: .2, s1: .13, a: .35, add: 1 });
    else if (/^(teaset|kettle|coffeemk|clawfoot)$/.test(id)) for (let i = this.due(n.id, id === 'clawfoot' ? 5 : 2.4, dt); i--;) this.emit({ ...(id === 'clawfoot' ? P(r(), .55, r() * .4) : id === 'kettle' ? P(.14, .16, 0) : id === 'coffeemk' ? P(0, .14, .07) : P(.11, .06, .06)), soft: 1, k: 'smoke', n: 8, fps: 4, vy: .16 + R() * .08, life: 1.9, s0: .05, s1: id === 'clawfoot' ? .4 : .17, a: .24, sway: .02 });
    else if (d.use === 'music' && n.on) for (let i = this.due(n.id, 1.1, dt); i--;) this.emit({ ...P(r() * .3, d.h, r() * .2), k: 'note', vy: .3, life: 2, s0: .06, s1: .14, sway: .12 });
    else if (/^(xmas|chandelier)$/.test(id) && n.on) for (let i = this.due(n.id, 4, dt); i--;) { const h = R(), a = R() * 6.28, q = id === 'xmas' ? .52 * (1 - h) : .42; this.emit({ ...P(Math.sin(a) * q, id === 'xmas' ? .25 + h * 1.6 : -.95 + h * .3, Math.cos(a) * q), k: 'spark', n: 4, fps: 7, c: [1, .9, .65], life: .55, s0: .1, add: 1 }); }
    else if (id === 'aquarium') for (let i = this.due(n.id, 3, dt); i--;) this.emit({ ...P(.3 + r() * .05, .67, .05), soft: 1, k: 'bubble', vy: .2, life: 1.6, s0: .016, s1: .03, a: .8 });
  }
  weather(kind, time, rooms, q) { // looping particles that live entirely on the GPU
    if (this.sky) { this.scene.remove(this.sky.o); this.sky.g.dispose(); this.sky = null; } if (!rooms.size) return; const rs = [...rooms.values()], inside = (x, z) => rs.some(r => !r.out && x > r.x - .25 && x < r.x + r.w + .25 && z > r.z - .25 && z < r.z + r.d + .25), R = Math.random, L = [];
    const x0 = Math.min(...rs.map(r => r.x)) - 9, x1 = Math.max(...rs.map(r => r.x + r.w)) + 9, z0 = Math.min(...rs.map(r => r.z)) - 9, z1 = Math.max(...rs.map(r => r.z + r.d)) + 9, spot = () => { for (let i = 0; i < 30; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (!inside(x, z)) return [x, z]; } return [x0, z0]; };
    const T0 = { snow: 2600, rain: 2200, petals: 520, leaves: 420, fireflies: 170 }[kind] || 0; for (let i = 0; i < T0 * q; i++) { const [x, z] = spot(), o = { x, z, t: -R() * 30 }; L.push(kind === 'snow' ? { ...o, k: R() < .3 ? 'flake' : 'dot', y: 8, vy: -.9 - R() * .5, life: -11, s0: .045 + R() * .06, sway: .22, spin: R() - .5, a: .95 } : kind === 'rain' ? { ...o, k: 'rain', y: 9, vy: -11 - R() * 2, life: -(.9 + R() * .15), s0: .55, a: .42, c: [.75, .85, 1] } : kind === 'petals' ? { ...o, k: 'petal', y: 7.5, vx: .25, vy: -.5 - R() * .3, life: -16, s0: .1 + R() * .05, sway: .5, spin: 1 + R() * 1.5 } : kind === 'leaves' ? { ...o, k: 'leaf', c: [[.85, .4, .15], [.9, .62, .2], [.7, .25, .15]][i % 3], y: 7.5, vy: -.7 - R() * .4, life: -12, s0: .13 + R() * .07, sway: .6, spin: 1.5 + R() * 2 } : { ...o, k: 'dot', c: [.85, 1, .35], y: .3 + R() * 2.4, vy: .04, life: -(3 + R() * 4), s0: .07, sway: .7, add: 1 }); }
    if (time !== 'night') for (const r of rs) if (!r.out) for (let i = 0; i < r.w * r.d * 2.2 * q; i++) L.push({ k: 'dot', c: [1, .9, .7], x: r.x + R() * r.w, y: .3 + R() * 2.3, z: r.z + R() * r.d, vy: .02, life: -(5 + R() * 6), s0: .016 + R() * .012, sway: .3, a: .55, add: 1, t: -R() * 30 });
    if (!L.length) return; this.sky = new ParticleField(L.length, this.mat); L.forEach((p, i) => this.sky.put(i, p, this.now + p.t)); this.sky.wrap = 1; this.sky.flush(); this.sky.o.layers.set(kind === 'fireflies' ? 1 : 3); this.scene.add(this.sky.o);
  }
  beams(house) { // shafts and window-shaped light on the floor, attached to each outside wall
    for (const w of house.walls) { const o = w.u.open.filter(q => !q.door); if (!o.length) continue; const p = [], u = [], f = [], ix = [], quad = (a, k) => { const b = p.length / 3; p.push(...a.flat()); u.push(0, 1, 1, 1, 1, 0, 0, 0); f.push(k, k, k, k); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); };
      const D = Math.min(3, (w.u.side === 'N' || w.u.side === 'S' ? w.u.r.d : w.u.r.w) - .2), sx = .5; for (const q of o) { for (const e of [0, .5, 1]) { const y = q.y1 - (q.y1 - q.y0) * e, d = D * (y / q.y1); quad([[q.a, y, .12], [q.b, y, .12], [q.b + sx * y / 2, .03, .12 + d], [q.a + sx * y / 2, .03, .12 + d]], 0); } const n = .12 + D * q.y0 / q.y1, F = .12 + D, s0 = sx * q.y0 / 2, s1 = sx * q.y1 / 2, b = p.length / 3; p.push(q.a + s0, .024, n, q.b + s0, .024, n, q.b + s1, .024, F, q.a + s1, .024, F); u.push(0, 0, 1, 0, 1, 1, 0, 1); f.push(1, 1, 1, 1); ix.push(b, b + 2, b + 1, b, b + 3, b + 2); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('f', new T.Float32BufferAttribute(f, 1)); g.setIndex(ix); const m = new T.Mesh(g, this.beamM); m.layers.set(3); m.renderOrder = 6; m.userData.own = 1; w.beam = m; w.G.add(m); }
  }
  light(time) { const q = { day: ['#fff0d0', .15], sunset: ['#ff9a5c', .26], night: ['#7f93ff', .1] }[time]; if (q) { this.beamM.uniforms.c.value.set(q[0]); this.beamM.uniforms.k.value = q[1]; this.glow = { day: .25, sunset: .5, night: .8 }[time]; } }
  contact(list) { // one mesh for every soft shadow
    if (this.ao) { this.scene.remove(this.ao); this.ao.geometry.dispose(); this.ao = null; } if (!list.length) return; const p = [], u = [], ix = []; for (const n of list) { const w = n.d.w / 2 * 1.28 + .1, d = n.d.d / 2 * 1.28 + .1, C = Math.cos(n.r), S = Math.sin(n.r), b = p.length / 3; for (const [x, z, a, c] of [[-w, -d, 0, 0], [w, -d, 1, 0], [w, d, 1, 1], [-w, d, 0, 1]]) { p.push(n.x + x * C + z * S, .021, n.z - x * S + z * C); u.push(a, c); } ix.push(b, b + 2, b + 1, b, b + 3, b + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); this.ao = new T.Mesh(g, this.aoM); this.ao.layers.set(3); this.ao.renderOrder = 1; this.scene.add(this.ao);
  }
  step(dt, h) { this.now += dt; this.u.uT.value = this.now; this.u.uPx.value = h / 2; }
  upload() { if (this.p.o.visible) { this.p.flush(); this.soft.flush(); } }
}
