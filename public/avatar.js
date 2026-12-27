// Characters. LOOK describes every choice: it drives the wardrobe screen, the shuffle button, the photo reader and the safety check on loaded data.
const SKINS = ['#fbe3d3', '#f3cdb3', '#e8b592', '#d69c74', '#bd7f56', '#a0643f', '#7f4a2e', '#5f3522', '#442518'];
const HAIRS = ['#1c1618', '#3a241c', '#5d3a26', '#8a5a35', '#b98549', '#e0bd7a', '#f0dfb8', '#a8432c', '#d9704a', '#8f8d92', '#e8e6e8', '#e87fa6', '#6a62c4', '#3f8f9a'];
const CLOTH = ['#f5f1ec', '#d9cdbd', '#a7a3a3', '#55555e', '#201e25', '#c42f42', '#e8743f', '#e9b13a', '#f0d79a', '#7f9a5b', '#2f6a52', '#5aa3a0', '#2f4a78', '#7fa9d6', '#5d4a9a', '#b08bc9', '#7b2f4b', '#e58fa8', '#f4c6cc', '#7a4a2e'];
const EYES = ['#4a2c1c', '#7a5230', '#8f7a35', '#5a8050', '#4a86a8', '#7f93a5', '#2a1c1a'];
const LIPS = ['#c98576', '#b5535a', '#c42f42', '#8a2f45', '#e0788c', '#a56a4a', '#5d2435'];
const GEMS = ['#e8f4fa', '#c42f52', '#2f6fc4', '#2f9a68', '#8a5ac4', '#f0b43a', '#f4e9dc', '#201e25'];
const LOOK = {
  body: ['Body', 'Shape', ['Feminine', 'Masculine']], ht: ['Body', 'Height', .88, 1.12], bld: ['Body', 'Build', .85, 1.3], skin: ['Body', 'Skin', SKINS],
  eye: ['Face', 'Eyes', EYES], brow: ['Face', 'Brows', ['Soft', 'Arched', 'Straight', 'Bold']], lash: ['Face', 'Lashes', ['Off', 'On']], lips: ['Face', 'Lips', LIPS], blush: ['Face', 'Blush', ['Off', 'On']], freck: ['Face', 'Freckles', ['Off', 'On']],
  beard: ['Face', 'Facial hair', ['None', 'Stubble', 'Moustache', 'Goatee', 'Beard', 'Full beard']], spec: ['Face', 'Glasses', ['None', 'Round', 'Square', 'Cat-eye', 'Sunglasses']], specc: ['Face', 'Frame colour', CLOTH],
  hair: ['Hair', 'Style', ['Bald', 'Buzz cut', 'Short', 'Side part', 'Curly top', 'Afro', 'Pixie', 'Bob', 'Long straight', 'Long waves', 'Long curls', 'Ponytail', 'Top bun', 'Low bun', 'Braids', 'Locs', 'Mohawk', 'Man bun', 'Mullet']], bang: ['Hair', 'Fringe', ['Off', 'On']], hairc: ['Hair', 'Hair colour', HAIRS],
  hat: ['Hair', 'Hat', ['None', 'Beanie', 'Cap', 'Beret', 'Wide brim', 'Fedora', 'Bow', 'Flower crown', 'Headphones']], hatc: ['Hair', 'Hat colour', CLOTH],
  top: ['Top', 'Style', ['T-shirt', 'Tank top', 'Crop top', 'Shirt', 'Blouse', 'Sweater', 'Turtleneck', 'Hoodie', 'Blazer', 'Leather jacket', 'Denim jacket', 'Long coat', 'Waistcoat', 'Sundress', 'Cocktail dress', 'Evening gown', 'Wrap dress']], topc: ['Top', 'Main colour', CLOTH], topc2: ['Top', 'Second colour', CLOTH], topp: ['Top', 'Pattern', ['Plain', 'Stripes', 'Plaid', 'Floral', 'Dots', 'Knit']],
  bot: ['Bottoms', 'Style', ['Jeans', 'Skinny jeans', 'Wide trousers', 'Suit trousers', 'Joggers', 'Shorts', 'Mini skirt', 'Pleated skirt', 'Long skirt', 'Leggings']], botc: ['Bottoms', 'Colour', ['#33507a', '#6f93b8', ...CLOTH]], botp: ['Bottoms', 'Pattern', ['Plain', 'Stripes', 'Plaid', 'Floral', 'Dots']], belt: ['Bottoms', 'Belt', ['Off', 'On']],
  shoe: ['Shoes', 'Style', ['Sneakers', 'High tops', 'Boots', 'Tall boots', 'Loafers', 'Heels', 'Sandals', 'Slippers', 'Barefoot']], shoec: ['Shoes', 'Colour', CLOTH],
  metal: ['Jewellery', 'Metal', ['Gold', 'Silver', 'Rose gold']], gem: ['Jewellery', 'Stone', GEMS], ear: ['Jewellery', 'Earrings', ['None', 'Studs', 'Small hoops', 'Big hoops', 'Drops', 'Pearls']], neck: ['Jewellery', 'Necklace', ['None', 'Fine chain', 'Pendant', 'Pearls', 'Choker', 'Layered', 'Chunky chain', 'Locket']], wrist: ['Jewellery', 'Wrist', ['None', 'Watch', 'Bangles', 'Beads', 'Tennis bracelet']], ring: ['Jewellery', 'Rings', ['None', 'Band', 'Solitaire', 'Stacked']], nose: ['Jewellery', 'Nose ring', ['None', 'Stud', 'Hoop']],
  scarf: ['Extras', 'Neckwear', ['None', 'Scarf', 'Tie', 'Bow tie']], scarfc: ['Extras', 'Neckwear colour', CLOTH], bag: ['Extras', 'Bag', ['None', 'Crossbody', 'Backpack']], bagc: ['Extras', 'Bag colour', CLOTH], nail: ['Extras', 'Nail polish', ['None', 'Red', 'Pink', 'Black', 'White', 'Blue']]
};
const kind = k => { const v = LOOK[k]; return typeof v[2] === 'number' ? 'range' : v[2][0][0] === '#' ? 'col' : 'opt'; };
const BASE = { body: 0, ht: 1, bld: 1, skin: SKINS[2], eye: EYES[1], brow: 0, lash: 1, lips: LIPS[0], blush: 1, freck: 0, beard: 0, spec: 0, specc: '#201e25', hair: 9, bang: 0, hairc: HAIRS[2], hat: 0, hatc: '#c42f42', top: 5, topc: '#e9b13a', topc2: '#f5f1ec', topp: 0, bot: 0, botc: '#33507a', botp: 0, belt: 0, shoe: 0, shoec: '#f5f1ec', metal: 0, gem: GEMS[1], ear: 2, neck: 2, wrist: 1, ring: 1, nose: 0, scarf: 0, scarfc: '#c42f42', bag: 0, bagc: '#7a4a2e', nail: 0 };
const BASE_M = {"bag": 0, "bagc": "#444444", "bang": 1, "beard": 2, "belt": 0, "bld": 0.93, "blush": 0, "body": 1, "bot": 0, "botc": "#9a6a33", "botp": 0, "brow": 3, "ear": 0, "eye": "#4a3524", "freck": 0, "gem": "#8fb8d8", "hair": 2, "hairc": "#2b2623", "hat": 0, "hatc": "#333333", "ht": 1.09, "lash": 0, "lips": "#b97a6e", "metal": 1, "nail": 0, "neck": 0, "nose": 0, "ring": 0, "scarf": 0, "scarfc": "#444444", "shoe": 0, "shoec": "#5a4a3a", "skin": "#e8b592", "spec": 0, "specc": "#222222", "top": 3, "topc": "#4a3b33", "topc2": "#3e5a45", "topp": 2, "wrist": 0};
const cleanLook = l => { const o = {}; l = l && typeof l === 'object' ? l : {}; for (const k in LOOK) { const v = l[k], t = kind(k), s = LOOK[k]; o[k] = t === 'col' ? (/^#[0-9a-f]{6}$/i.test(v) ? v : BASE[k]) : t === 'range' ? (typeof v === 'number' && isFinite(v) ? Math.max(s[2], Math.min(s[3], v)) : BASE[k]) : (Number.isInteger(v) && v >= 0 && v < s[2].length ? v : BASE[k]); } return o; };
const shuffleLook = m => { const o = {}, r = Math.random, p = a => a[r() * a.length | 0]; for (const k in LOOK) { const t = kind(k), s = LOOK[k]; o[k] = t === 'col' ? p(s[2]) : t === 'range' ? s[2] + (s[3] - s[2]) * (.3 + r() * .4) : r() * s[2].length | 0; } o.body = m; if (m) { o.lash = 0; o.blush = 0; o.lips = LIPS[0]; o.nail = 0; o.top = p([0, 3, 5, 6, 7, 8, 9, 10, 11, 12]); o.bot = p([0, 1, 3, 4, 5]); o.shoe = p([0, 1, 2, 4]); o.hair = p([1, 2, 3, 4, 5, 15, 16, 17, 18]); o.ear = r() < .8 ? 0 : 1; } else { o.beard = 0; o.hair = 4 + (r() * 11 | 0); } if (r() < .6) o.hat = 0; if (r() < .6) o.spec = 0; if (r() < .7) o.scarf = 0; if (r() < .7) o.bag = 0; if (r() < .8) o.nose = 0; if (r() < .5) o.topp = 0; if (r() < .7) o.botp = 0; return o; };

const PATS = {
  1: (g, a, b) => { g.fillStyle = b; for (let i = 0; i < 4; i++) g.fillRect(0, i * 32, 128, 13); },
  2: (g, a, b) => { g.globalAlpha = .5; g.fillStyle = b; g.fillRect(0, 0, 128, 40); g.fillRect(0, 0, 40, 128); g.globalAlpha = .9; g.fillRect(0, 80, 128, 5); g.fillRect(80, 0, 5, 128); g.globalAlpha = 1; },
  3: (g, a, b) => { for (const [x, y, s] of [[30, 30, 1], [92, 60, .8], [40, 98, .75], [104, 112, .6]]) { g.fillStyle = b; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.257) * 11 * s, y + Math.sin(i * 1.257) * 11 * s, 8 * s, 0, 7); g.fill(); } g.fillStyle = '#f0b43a'; g.beginPath(); g.arc(x, y, 6 * s, 0, 7); g.fill(); g.fillStyle = '#5a8a55'; g.beginPath(); g.ellipse(x + 22 * s, y + 12 * s, 9 * s, 4 * s, .6, 0, 7); g.fill(); } },
  4: (g, a, b) => { g.fillStyle = b; for (const [x, y] of [[32, 32], [96, 96]]) { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); } },
  5: (g, a) => { g.strokeStyle = sh(a, -.16); g.lineWidth = 5; for (let x = 0; x < 128; x += 21) for (let y = 0; y < 128; y += 16) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 8); g.lineTo(x + 20, y); g.stroke(); } }
};
const patCache = {};
const patMat = (p, a, b) => { if (!p) return null; const k = 'pat' + p + a + b; return patCache[k] || (patCache[k] = (() => { const t = tex(k, 128, 128, g => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); PATS[p](g, a, b); }); t.repeat.set(p === 5 ? 6 : 5, p === 5 ? 4 : 3); return new T.MeshStandardMaterial({ map: t, roughness: .85 }); })()); };

function buildAvatar(look) {
  const L = look, M = L.body === 1, B = L.bld, skin = L.skin, metal = ['#d9a441', '#c6ccd4', '#dc9a86'][L.metal];
  const root = new T.Group(), grp = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const body = grp(root, 0, .76, 0), torso = grp(body, 0, 0, 0), head = grp(torso, 0, .5, 0);
  const J = { body, torso, head };
  const put = (g, pm, fn) => { const k = new Kit(); fn(k); const m = meshes(k.build(pm || MATS.m)); g.add(m); return m; };
  const topM = patMat(L.topp, L.topc, L.topc2), botM = patMat(L.botp, L.botc, sh(L.botc, .55));
  const tc = topM ? 'p' : 'm', bc = botM ? 'p' : 'm';
  const style = LOOK.top[2][L.top], bot = LOOK.bot[2][L.bot], shoe = LOOK.shoe[2][L.shoe], dress = /dress|gown/i.test(style);
  // torso outline [radius, height]
  const pr = (M ? [[.142, -.05], [.15, .02], [.142, .14], [.158, .27], [.176, .37], [.165, .43], [.11, .465], [.05, .485]] : [[.158, -.05], [.165, .01], [.142, .1], [.118, .19], [.138, .29], [.15, .35], [.14, .42], [.09, .462], [.044, .485]]);
  const wb = y => (y < .3 ? B : 1 + (B - 1) * .5);
  const at = y => { for (let i = 1; i < pr.length; i++) if (y <= pr[i][1]) { const [a, b] = [pr[i - 1], pr[i]], t = (y - a[1]) / (b[1] - a[1]); return (a[0] + (b[0] - a[0]) * t) * wb(y); } return .045; };
  const shell = (y0, y1, o, flare = 0) => { const p = []; for (let i = 0; i <= 12; i++) { const y = y0 + (y1 - y0) * i / 12; p.push([at(y) + o + flare * (1 - i / 12) ** 2, y]); } return p; };
  const SZ = .66, sh0 = at(.4) + .012;
  const coat = ['Blazer', 'Leather jacket', 'Denim jacket', 'Long coat'].includes(style);
  const cc = style === 'Leather jacket' ? 'g' : tc;
  put(torso, topM, k => {
    k.lathe(skin, 0, 0, 0, pr.map(p => [p[0] * wb(p[1]), p[1]]), 'm', 1, SZ);
    k.cyl(skin, 0, .45, 0, .046, .043, .1, 'm');
    if (!M) k.sph(coat ? L.topc2 : L.topc, 0, .3, .05, .118 * (1 + (B - 1) * .5), .078, .068, coat ? 'm' : tc);
    const c = L.topc, c2 = L.topc2;
    const lapel = (y0) => { for (const x of [-1, 1]) k.at(x * .045, y0, .1, 0, () => k.soft(sh(c, .1), 0, 0, 0, .05, .2, .015, .007, cc), -.1, x * -.22); };
    if (coat) {
      k.lathe(c2, 0, 0, 0, shell(-.02, .455, .006), 'm', 1, SZ);
      const long = style === 'Long coat', y0 = long ? -.42 : style === 'Blazer' ? -.1 : -.01, p = [];
      for (let i = 0; i <= 12; i++) { const y = y0 + (.458 - y0) * i / 12; p.push(new T.Vector2(at(Math.max(-.05, y)) + .02 + (y < 0 ? -y * .09 : 0), y)); }
      const g = new T.LatheGeometry(p, 26, .34, 6.2832 - .68); k.add(g, c, cc, 0, 0, 0, 1, 1, SZ + .04);
      const g2 = new T.LatheGeometry(p.map(v => new T.Vector2(v.x - .008, v.y)).reverse(), 26, .34, 6.2832 - .68); k.add(g2, sh(c, -.3), 'm', 0, 0, 0, 1, 1, SZ + .04);
      lapel(.22);
      if (style === 'Leather jacket') { for (const x of [-1, 1]) k.box(STEEL, x * .06, .0, .118, .006, .2, .006, 's'); k.box('#c8ccd2', .085, .3, .108, .05, .006, .01, 's'); }
      else if (style === 'Denim jacket') { for (const x of [-1, 1]) { k.soft(sh(c, .12), x * .09, .24, .108, .055, .06, .012, .005); k.ball(BRASS, x * .09, .285, .118, .006, 's'); } }
      else for (const y of [.02, .1]) k.ball(long ? '#2a1c18' : sh(c, -.4), .075, y, .125, .01, 'g');
      if (style === 'Blazer' || long) for (let i = 0; i < 4; i++) k.ball(sh(c2, -.3), 0, .08 + i * .07, at(.08 + i * .07) * SZ + .012, .006);
    } else if (dress) {
      const y1 = style === 'Cocktail dress' ? .365 : style === 'Wrap dress' ? .45 : .37;
      k.lathe(c, 0, 0, 0, shell(-.05, y1, .011), tc, 1, SZ + .01);
      if (style === 'Sundress' || style === 'Evening gown') for (const x of [-1, 1]) k.tube(c, [[x * .07, .36, .092], [x * .078, .44, .05], [x * .078, .46, 0], [x * .07, .4, -.075], [x * .07, .34, -.09]], .009, tc);
      if (style === 'Wrap dress') { k.tube(sh(c, -.2), [[-.07, .45, .05], [-.03, .33, .115], [.06, .22, .1]], .008); k.tor(c2, 0, .17, 0, at(.17) + .014, .012, 1.5708, 0, 'm'); k.sph(c2, .08, .16, .08, .035, .02, .014); }
      if (style === 'Evening gown') k.tor(metal, 0, .185, 0, at(.185) + .01, .007, 1.5708);
    } else {
      const crop = style === 'Crop top', y0 = crop ? .2 : ['Shirt', 'Blouse', 'Tank top', 'Waistcoat', 'Turtleneck'].includes(style) && !/skirt/i.test(bot) ? -.02 : -.055, thick = ['Sweater', 'Hoodie'].includes(style) ? .024 : .012;
      if (style === 'Waistcoat') { k.lathe(c2, 0, 0, 0, shell(-.04, .455, .008), 'm', 1, SZ); const p = shell(-.05, .43, .017).map(v => new T.Vector2(v[0], v[1])); k.add(new T.LatheGeometry(p, 26, .13, 6.2832 - .26), c, tc, 0, 0, 0, 1, 1, SZ); for (let i = 0; i < 4; i++) k.ball(metal, 0, .02 + i * .065, at(.02 + i * .065) * SZ + .02, .008, 's'); }
      else k.lathe(c, 0, 0, 0, shell(y0, style === 'Tank top' ? .39 : .462, thick), tc, 1, SZ + .01);
      if (style === 'Tank top') for (const x of [-1, 1]) k.tube(c, [[x * .075, .375, .095], [x * .085, .45, .045], [x * .085, .462, 0], [x * .08, .4, -.08]], .016, tc);
      if (['Shirt', 'Waistcoat', 'Blouse'].includes(style)) { const q = style === 'Waistcoat' ? c2 : c; for (const x of [-1, 1]) k.at(x * .028, .44, .055, x * .5, () => k.soft(sh(q, .15), 0, 0, 0, .055, .035, .014, .006), -.5, x * .5); k.tor(sh(q, .1), 0, .465, 0, .052, .013, 1.5708, 0, 'm'); if (style !== 'Waistcoat') { for (let i = 0; i < 5; i++) k.ball(sh(q, -.35), 0, .04 + i * .078, at(.04 + i * .078) * SZ + .021, .0065, 'g'); if (style === 'Blouse') for (const x of [-1, 1]) k.sph(sh(q, .15), x * .025, .4, .11, .03, .02, .012); } }
      if (style === 'Sweater' || style === 'Hoodie') { k.tor(sh(c, -.1), 0, y0 + .012, 0, at(y0 + .012) + .012, .016, 1.5708, 0, 'm'); k.tor(sh(c, -.1), 0, .462, 0, .06, .014, 1.5708, 0, 'm'); }
      if (style === 'Turtleneck') { k.cyl(sh(c, .05), 0, .44, 0, .062, .056, .085, tc); k.tor(sh(c, -.05), 0, .52, 0, .05, .01, 1.5708, 0, 'm'); }
      if (style === 'Hoodie') { k.sph(c, 0, .44, -.085, .105, .075, .06); k.tor(c, 0, .465, -.01, .075, .026, 1.4, 0, 'm'); k.soft(sh(c, -.1), 0, .02, at(.06) * SZ + .024, .17, .11, .016, .007); for (const x of [-1, 1]) k.rod(c2, x * .028, .43, .08, x * .032, .31, .13, .005); }
      if (style === 'T-shirt' && !L.topp) { const s = .02, z = at(.3) * SZ + .045; k.sph(c2, 0, .335, M ? z - .025 : z, .024, .024, .004); }
    }
    // hips, belts and skirts
    if (!dress) {
      const jump = pr.filter(p => p[1] < .12).map(p => [p[0] * B + .009, p[1]]); k.lathe(L.botc, 0, 0, 0, [[.02, -.1], [.1, -.095], [jump[0][0], -.05], ...jump.slice(1), [at(.1) + .009, .1]], 'm', 1, SZ + .005);
      if (L.belt) { k.tor('#4a2f22', 0, .085, 0, at(.085) + .016, .012, 1.5708, 0, 'g'); k.box(metal, 0, .067, (at(.085) + .02) * SZ + .012, .038, .034, .014, 's'); }
    }
    // jewellery and neckwear
    const nk = [[-.052, .47, 0], [-.045, .44, .045], [0, .41, .085], [.045, .44, .045], [.052, .47, 0], [.03, .48, -.04], [-.03, .48, -.04], [-.052, .47, 0]], drop = d => nk.map(([x, y, z]) => [x * (1 + d * 1.6), y - (z > .08 ? d : z > .04 ? d * .45 : 0), z + (z > .04 ? .016 + d * .16 : 0)]);
    const n = L.neck, hi = ['Turtleneck', 'Hoodie', 'Shirt', 'Sweater'].includes(style) || coat && 0, e = hi ? .03 : 0, chain = (d, r) => k.tube(metal, drop(d + e), r, 's', 32);
    if (n === 1) chain(.015, .0035); if (n === 2) { chain(.05, .003); const p = drop(.05 + e)[2]; k.sph(L.gem, p[0], p[1] - .014, p[2] + .006, .011, .015, .007, 'g'); k.tor(metal, p[0], p[1] - .014, p[2] + .006, .014, .003); }
    if (n === 3) { const cv = new T.CatmullRomCurve3(drop(.02 + e).map(p => new T.Vector3(...p))); for (let i = 0; i < 30; i++) { const p = cv.getPoint(i / 30); k.ball('#f6eee6', p.x, p.y, p.z, .0085, 'g'); } }
    if (n === 4) { k.tor(L.gem === '#e8f4fa' ? '#201e25' : L.gem, 0, .505, .001, .047, .007, 1.5708, 0, 'm'); k.ball(metal, 0, .5, .052, .008, 's'); }
    if (n === 5) { chain(.01, .003); chain(.05, .003); chain(.09, .003); const p = drop(.09 + e)[2]; k.sph(L.gem, p[0], p[1] - .01, p[2] + .006, .009, .012, .006, 'g'); }
    if (n === 6) { const cv = new T.CatmullRomCurve3(drop(.03 + e).map(p => new T.Vector3(...p))); for (let i = 0; i < 26; i++) { const p = cv.getPoint(i / 26); k.tor(metal, p.x, p.y, p.z, .01, .0035, i % 2 * 1.5, i); } }
    if (n === 7) { chain(.06, .003); const p = drop(.06 + e)[2]; k.sph(metal, p[0], p[1] - .016, p[2] + .007, .015, .018, .006, 's'); }
    if (L.scarf === 1) { k.tor(L.scarfc, 0, .475, .005, .066, .03, 1.45, 0, 'm'); k.tor(sh(L.scarfc, .1), 0, .45, .012, .074, .026, 1.4, .1, 'm'); k.at(.045, .2, .125, 0, () => k.soft(L.scarfc, 0, 0, 0, .065, .25, .025, .011), -.12); }
    if (L.scarf === 2) { k.soft(L.scarfc, 0, .425, .072, .03, .028, .02, .007, 'g'); k.at(0, .16, .118, 0, () => { k.soft(L.scarfc, 0, 0, 0, .042, .27, .01, .004, 'g'); }, -.13); }
    if (L.scarf === 3) { for (const x of [-1, 1]) k.sph(L.scarfc, x * .03, .44, .078, .027, .02, .011, 'g'); k.ball(sh(L.scarfc, -.2), 0, .44, .084, .01, 'g'); }
    if (L.bag === 1) { k.tube(L.bagc, [[-.1, .45, .03], [-.02, .32, .13], [.12, .08, .12], [.19 * B, -.02, .02], [.1, .1, -.13], [-.06, .36, -.12], [-.1, .45, .03]], .008, 'm', 30); k.soft(L.bagc, .2 * B, -.13, .02, .06, .12, .17, .02, 'g'); k.box(metal, .232 * B, -.08, .02, .006, .02, .04, 's'); }
    if (L.bag === 2) { k.soft(L.bagc, 0, .06, -.185, .23, .33, .12, .05); k.soft(sh(L.bagc, -.12), 0, .09, -.25, .16, .13, .04, .02); for (const x of [-1, 1]) k.tube(L.bagc, [[x * .08, .38, -.13], [x * .095, .47, -.02], [x * .09, .38, .095], [x * .11, .2, .1], [x * .14, .12, -.05]], .013); }
  });
  // skirt parts hide when seated and lap covers take over
  const skLen = { Sundress: .36, 'Cocktail dress': .27, 'Evening gown': .72, 'Wrap dress': .46 }[style] || (dress ? .4 : { 'Mini skirt': .22, 'Pleated skirt': .34, 'Long skirt': .66 }[bot] || 0);
  const skC = dress ? L.topc : L.botc, skM = dress ? topM : botM, skc = skM ? 'p' : 'm';
  if (skLen) {
    const fl = style === 'Cocktail dress' || bot === 'Mini skirt' ? .02 : style === 'Evening gown' ? .12 : bot === 'Pleated skirt' || style === 'Sundress' ? .13 : .1;
    J.skirt = put(body, skM, k => { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10, y = .03 - (1 - t) * (skLen + .03); p.push([Math.max(at(Math.max(-.05, y)), .13) + .014 + fl * (1 - t) ** 1.2 * (1 + .1 * Math.sin(t * 9)), y]); } k.lathe(skC, 0, 0, 0, p, skc, 1, .78, 28); k.lathe(sh(skC, -.35), 0, 0, 0, p.map(v => [v[0] - .006, v[1]]).reverse(), 'm', 1, .78, 28); if (bot === 'Pleated skirt' && !dress) for (let i = 0; i < 22; i++) { const a = i * .2856; k.rod(sh(skC, -.15), Math.sin(a) * at(0) * 1.06, 0, Math.cos(a) * at(0) * .78 * 1.06, Math.sin(a) * (p[0][0] + .003), p[0][1], Math.cos(a) * (p[0][0] + .003) * .78, .005); } });
  }
  // arms
  const sleeve = { 'T-shirt': 1, 'Crop top': 1, 'Tank top': 0, Sundress: 0, 'Cocktail dress': 0, 'Evening gown': 0, 'Wrap dress': 3 }[style] ?? 2;
  const sc = style === 'Waistcoat' ? L.topc2 : L.topc, sm = style === 'Waistcoat' ? 'm' : cc, puff = style === 'Blouse' ? .018 : coat || ['Sweater', 'Hoodie'].includes(style) ? .016 : .009;
  const aw = (M ? .042 : .034) * (1 + (B - 1) * .7), nail = [null, '#c42f42', '#e58fa8', '#201e25', '#f5f1ec', '#4a7fc4'][L.nail];
  for (const s of [-1, 1]) {
    const S = s < 0 ? 'R' : 'L', a = grp(torso, s * sh0, .405, 0), f = grp(a, 0, -.25, 0); J['a' + S] = a; J['f' + S] = f;
    put(a, topM, k => { k.sph(sleeve ? sc : skin, 0, -.005, 0, aw * 1.2 + (sleeve ? puff : 0), aw * 1.25, aw * 1.2 + (sleeve ? puff : 0), sleeve ? sm : 'm'); k.cyl(skin, 0, -.25, 0, aw * .82, aw, .25); k.sph(skin, 0, -.25, 0, aw * .82); if (sleeve === 1) k.cyl(sc, 0, -.13, 0, aw + .018, aw + .012, .13, sm); if (sleeve >= 2) { k.cyl(sc, 0, -.25, 0, aw * .82 + puff * 1.2, aw + puff, .25, sm); k.sph(sc, 0, -.25, 0, aw * .82 + puff * 1.15, aw, aw * .82 + puff * 1.15, sm); } });
    put(f, topM, k => {
      k.cyl(skin, 0, -.22, 0, aw * .62, aw * .82, .22); k.sph(skin, 0, -.255, .004, .027, .04, .02); k.sph(skin, s * -.02, -.24, .014, .011, .024, .011);
      if (nail) for (let i = 0; i < 4; i++) k.sph(nail, -.015 + i * .01, -.29, .01, .0045, .007, .005, 'g');
      if (sleeve === 2) { k.cyl(sc, 0, -.205, 0, aw * .62 + puff * (style === 'Blouse' ? 1.6 : 1), aw * .82 + puff * 1.15, .205, sm); k.tor(sh(sc, -.12), 0, -.2, 0, aw * .62 + puff * .8, .008, 1.5708, 0, 'm'); if (coat && s > 0) k.cyl(L.topc2, 0, -.215, 0, aw * .62 + .008, aw * .62 + .008, .02); }
      const wr = aw * .62 + (sleeve === 2 ? puff + .004 : .004), wy = -.215;
      if (s > 0 && L.wrist === 1) { k.tor('#4a2f22', 0, wy, 0, wr, .007, 1.5708, 0, 'm'); k.at(wr + .003, wy, 0, 0, () => { k.cyl(metal, 0, 0, 0, .019, .019, .008, 's'); k.cyl('#f7f2ea', 0, .007, 0, .015, .015, .003); }, 0, -1.5708); }
      if (L.wrist === 2 && s < 0) for (let i = 0; i < 3; i++) k.tor(metal, 0, wy + i * .013, 0, wr + .004, .0035, 1.5708 + i * .1); if (L.wrist === 3) for (let i = 0; i < 12; i++) k.ball(i % 3 ? L.gem : metal, Math.sin(i * .5236) * wr, wy, Math.cos(i * .5236) * wr, .008, 'g'); if (L.wrist === 4 && s < 0) for (let i = 0; i < 16; i++) k.ball(i % 2 ? L.gem : metal, Math.sin(i * .3927) * wr, wy, Math.cos(i * .3927) * wr, .0055, 'g');
      if (s > 0 && L.ring) { k.tor(metal, .004, -.272, .004, .017, .003, 1.5708); if (L.ring === 2) k.sph(L.gem, .004, -.272, .024, .008, .007, .006, 'g'); if (L.ring === 3) for (const d of [.007, -.007]) k.tor(d > 0 ? '#c6ccd4' : '#dc9a86', .004, -.272 + d, .004, .0175, .0025, 1.5708); }
    });
  }
  // legs
  const pant = !skLen, short = bot === 'Shorts', off = { 'Skinny jeans': .006, Leggings: .003, Jeans: .013, 'Wide trousers': .026, 'Suit trousers': .013, Joggers: .017, Shorts: .024 }[bot] || .01;
  const lw = (M ? .072 : .075) * (1 + (B - 1) * .8), heel = shoe === 'Heels' ? .045 : 0, long = skLen > .5;
  J.heel = heel; J.lap = [];
  for (const s of [-1, 1]) {
    const S = s < 0 ? 'R' : 'L', a = grp(body, s * .078 * (1 + (B - 1) * .6), -.03, 0), f = grp(a, 0, -.35, 0); J['l' + S] = a; J['k' + S] = f;
    put(a, botM, k => { k.sph(pant ? L.botc : skin, 0, 0, 0, lw * 1.02, lw, lw, pant ? bc : 'm'); k.cyl(skin, 0, -.35, 0, lw * .68, lw, .35); k.sph(skin, 0, -.35, 0, lw * .68); if (pant) { k.cyl(L.botc, 0, short ? -.24 : -.35, 0, lw * (short ? .8 : .68) + off, lw + .008, short ? .24 : .35, bc); if (!short) k.sph(L.botc, 0, -.35, 0, lw * .68 + off * .95, lw * .7, lw * .68 + off * .95, bc); } });
    if (skLen) { const lap = put(a, skM, k => { k.cyl(skC, 0, long || skLen > .4 ? -.36 : -Math.min(.3, skLen), 0, lw * .8 + .03, lw + .025, long || skLen > .4 ? .37 : Math.min(.3, skLen), skc); }); lap.visible = false; J.lap.push(lap); if (long) { const l2 = put(f, skM, k => k.cyl(skC, 0, -.3, 0, lw * .62 + .05, lw * .7 + .035, .3, skc)); l2.visible = false; J.lap.push(l2); } }
    put(f, botM, k => {
      const cx = L.shoec, tall = shoe === 'Tall boots', fr = bot === 'Wide trousers' ? .05 : bot === 'Suit trousers' ? .018 : off;
      k.cyl(skin, 0, -.34, 0, lw * .46, lw * .68, .34);
      if (pant && !short) { const y = tall ? -.12 : bot === 'Leggings' || bot === 'Skinny jeans' ? -.3 : -.33; k.cyl(L.botc, 0, y, 0, tall ? lw * .6 + fr : lw * .48 + fr, lw * .68 + off * .95, -y, bc); if (bot === 'Joggers') k.tor(sh(L.botc, -.15), 0, -.31, 0, lw * .48 + .012, .014, 1.5708, 0, 'm'); if (bot === 'Jeans') k.tor(sh(L.botc, .35), 0, -.325, 0, lw * .48 + off, .007, 1.5708, 0, 'm'); }
      const foot = (c, o, cls, y = -.365) => { k.sph(c, 0, y, .035, .04 + o, .034 + o, .085 + o, cls); k.sph(c, 0, y + .005, -.015, .037 + o, .042 + o, .042 + o, cls); }, sole = (c, h = .018) => k.soft(c, 0, -.4, .02, .09, h, .205, .008, 'm');
      if (shoe === 'Sneakers' || shoe === 'High tops') { foot(cx, .008, 'm'); sole('#fbf8f3', .025); k.box('#fbf8f3', 0, -.345, .06, .04, .008, .05); if (shoe === 'High tops') k.cyl(cx, 0, -.36, -.012, .05, .044, .11); for (let i = 0; i < 3; i++) k.rod('#fbf8f3', -.02, -.328 + i * .008, .06 - i * .018, .02, -.328 + i * .008, .06 - i * .018, .004); }
      else if (/oots/.test(shoe)) { foot(cx, .01, 'g'); sole('#2a1f1c', .022); k.cyl(cx, 0, -.37, -.012, .046, tall ? lw * .7 : .05, tall ? .32 : .16, 'g'); if (!tall) k.tor(sh(cx, -.2), 0, -.21, -.012, .05, .007, 1.5708, 0, 'm'); }
      else if (shoe === 'Loafers') { foot(cx, .006, 'g'); sole('#2a1f1c'); k.sph(skin, 0, -.335, 0, .034, .03, .04); k.box(metal, 0, -.334, .05, .035, .006, .012, 's'); }
      else if (shoe === 'Heels') { k.at(0, .03, 0, 0, () => { k.sph(skin, 0, -.362, .01, .032, .032, .06); k.sph(cx, 0, -.385, .06, .036, .022, .055, 'g'); k.sph(cx, 0, -.36, -.03, .034, .035, .032, 'g'); k.rod(cx, 0, -.37, -.045, 0, -.43, -.05, .012, 'g', .006); }, .22); }
      else if (shoe === 'Sandals') { foot(skin, -.002, 'm'); sole('#a57a52'); for (const z of [.075, .02]) k.tor(cx, 0, -.375, z, .042, .007, 0, 0, 'g', 3.1416); }
      else if (shoe === 'Slippers') { foot(cx, .016, 'm'); k.tor(sh(cx, .5), 0, -.335, -.005, .042, .018, 1.4, 0, 'm'); sole('#efe6da'); }
      else foot(skin, 0, 'm');
    });
  }
  // head
  const rx = M ? .152 : .15, ry = .172, rz = .158, cy = .19, hc = L.hairc;
  const fz = (x, y) => rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - (y / ry) ** 2));
  put(head, null, k => k.at(0, cy, 0, 0, () => {
    k.sph(skin, 0, 0, 0, rx, ry, rz); k.sph(skin, 0, -.085, .022, M ? .108 : .092, .09, .105); if (M) k.sph(skin, 0, -.135, .06, .055, .035, .045);
    for (const s of [-1, 1]) { k.sph(skin, s * .15, -.01, -.005, .02, .036, .026); k.sph(sh(skin, -.14), s * .16, -.01, .004, .009, .02, .013); }
    // eyes
    for (const s of [-1, 1]) {
      const x = s * .056, y = .004, z = fz(x, y);
      k.sph('#fffdf9', x, y, z - .007, .029, .033, .013, 'g'); k.sph(L.eye, x - s * .002, y - .001, z + .001, .019, .024, .0075, 'g'); k.sph('#150f12', x - s * .002, y - .001, z + .005, .0105, .0145, .005, 'g'); k.ball('#ffffff', x - s * .002 + .007, y + .009, z + .0095, .0045, 'e');
      k.tube(L.lash ? '#1c1416' : sh(skin, -.45), [[x - .029, y + .008, z - .002], [x - .015, y + .03, z + .003], [x + .013, y + .031, z + .003], [x + .029, y + .01, z - .003]], L.lash ? .0042 : .0025, 'm', 10);
      if (L.lash) for (let i = 0; i < 3; i++) k.rod('#1c1416', x + s * (.019 + i * .005), y + .025 - i * .007, z - .001, x + s * (.026 + i * .007), y + .032 - i * .009, z - .002, .0022, 'm', .001);
      const by = .056, bz = fz(x, by) + .004, br = L.brow === 3 ? .0085 : L.brow === 1 ? .0045 : .0055, ar = [.006, .014, 0, .006][L.brow], bc2 = sh(hc, hc === '#1c1618' ? 0 : -.35);
      k.tube(bc2, [[x - s * .027, by - .004, bz + .002], [x + s * .008, by + ar, bz], [x + s * .031, by - .006, bz - .01]], br, 'm', 8);
      if (L.blush) k.sph(new T.Color(skin).lerp(new T.Color('#e8506a'), .32).getStyle(), s * .088, -.05, fz(.088, -.05) - .004, .023, .014, .006);
      if (L.freck) for (const [a, b] of [[.05, -.035], [.066, -.045], [.08, -.034], [.036, -.03], [.075, -.022]]) k.ball(sh(skin, -.3), s * a, b, fz(a, b) + .0005, .0032);
    }
    k.sph(sh(skin, -.04), 0, -.034, .16, M ? .02 : .016, .017, .017); if (M) k.sph(skin, 0, -.012, .154, .011, .026, .011);
    if (L.nose === 1) k.ball(metal, .016, -.034, .166, .0042, 's'); if (L.nose === 2) k.tor(metal, .015, -.04, .166, .008, .002, 0, 1);
    // mouth
    const my = -.082, mz = .137; k.tube(L.lips, [[-.028, my + .006, mz - .006], [-.012, my - .004, mz + .003], [0, my - .006, mz + .005], [.012, my - .004, mz + .003], [.028, my + .006, mz - .006]], M ? .0052 : .0068, 'g', 12); if (!M) k.sph(sh(L.lips, .12), 0, my - .009, mz + .002, .015, .006, .006, 'g');
    // facial hair
    const bd = L.beard, bh = sh(hc, -.12);
    if (bd === 1) { k.sph(new T.Color(skin).lerp(new T.Color(hc), .3).getStyle(), 0, -.094, .024, .1085, .083, .1065); k.sph(skin, 0, -.066, .085, .055, .045, .058); }
    if (bd === 2 || bd === 3 || bd >= 4) for (const s of [-1, 1]) k.sph(bh, s * .017, -.062, .146, .021, .009, .01, 'm', new T.Quaternion().setFromEuler(new T.Euler(0, 0, s * -.35)));
    if (bd === 3) k.sph(bh, 0, -.13, .11, .032, .036, .025);
    if (bd >= 4) { const g = new T.SphereGeometry(1, 20, 12, 0, 6.2832, 1.72, 1.42); k.add(g, bh, 'm', 0, bd === 5 ? -.035 : -.028, .012, .134, bd === 5 ? .19 : .148, .137); for (const s of [-1, 1]) k.sph(bh, s * .138, -.045, .03, .014, .05, .03); }
    // glasses
    if (L.spec) { const c = L.specc, sun = L.spec === 4; for (const s of [-1, 1]) { const x = s * .057, z = .163; if (L.spec === 1) k.tor(c, x, .002, z, .038, .0042, 0, s * .15, 'g'); else { const pts = L.spec === 3 ? [[-.036, .02], [-.03, -.026], [.022, -.03], [.038, .006], [.048, .036], [-.036, .02]] : [[-.036, .026], [-.034, -.026], [.034, -.026], [.038, .026], [-.036, .026]]; k.tube(c, pts.map(p => [x + s * p[0], p[1], z - (p[0] > 0 ? .01 : 0)]), .0045, 'g', 26); } k.sph(sun ? '#1a1a22' : '#dceaf0', x, 0, z - .004, .036, sun ? .031 : .03, .004, sun ? 'g' : 't'); k.rod(c, s * .095, .012, .15, s * .156, .01, .0, .0036, 'g'); } k.rod(c, -.02, .008, .166, .02, .008, .166, .0036, 'g'); }
    // hair
    const st = LOOK.hair[2][L.hair], hat = L.hat, r = rng(11), cap = (s, tilt = -.42, th = 1.72, z = -.004) => { const g = new T.SphereGeometry(1, 24, 14, 0, 6.2832, 0, th); k.add(g, hc, 'm', 0, .008, z, rx * s, ry * s, rz * s, new T.Quaternion().setFromEuler(new T.Euler(tilt, 0, 0))); };
    const lock = (x, y, z, a, b, c, rz2 = 0, rx2 = 0) => k.sph(sh(hc, (r() - .5) * .12), x, y, z, a, b, c, 'm', new T.Quaternion().setFromEuler(new T.Euler(rx2, 0, rz2)));
    const sides = (len, w = .036) => { for (const s of [-1, 1]) { lock(s * .143, -.02 - len * .35, -.01, w, .07 + len * .5, .055, s * .06); } };
    const cover = [1, 2, 3, 4, 5].includes(hat);
    if (st === 'Buzz cut') cap(1.035, -.38, 1.62);
    if (['Short', 'Side part', 'Curly top', 'Man bun', 'Mullet'].includes(st)) { cap(1.07, -.42, 1.7); for (const s of [-1, 1]) k.sph(hc, s * .148, .018, .026, .012, .036, .03); }
    if (st === 'Short' && !cover) for (let i = 0; i < 7; i++) lock(-.075 + i * .025, .15 + r() * .02, .075, .026, .028, .055, (i - 3) * -.12, -.5);
    if (st === 'Side part' && !cover) { for (let i = 0; i < 6; i++) lock(-.07 + i * .033, .162 - i * .007, .06, .034, .028, .085, -.35 - i * .06, -.15); lock(-.1, .12, .06, .03, .036, .07, .5); }
    if (st === 'Curly top' && !cover) for (let i = 0; i < 34; i++) { const a = i * 2.4, q = Math.sqrt(i / 34); k.ball(sh(hc, (r() - .5) * .14), Math.sin(a) * .13 * q, .165 + (1 - q) * .045, .015 + Math.cos(a) * .12 * q, .034); }
    if (st === 'Afro') { for (let i = 0; i < 90; i++) { const y = 1 - i / 90 * 1.45, R = Math.sqrt(1 - y * y), a = i * 2.4, x = Math.sin(a) * R, z = Math.cos(a) * R; if (z > .45 && y < .42) continue; if (cover && y > .3) continue; k.ball(sh(hc, (r() - .5) * .12), x * .178, .035 + y * .195, z * .17 - .025, .056); } cap(1.12); }
    if (st === 'Pixie') { cap(1.07, -.42, 1.75); for (const s of [-1, 1]) lock(s * .145, -.01, .03, .016, .058, .034, s * .1); if (!cover) for (let i = 0; i < 6; i++) lock(.075 - i * .03, .128 - i * .003, .105, .03, .022, .055, .45, .5); }
    if (st === 'Bob') { cap(1.09); sides(.09, .038); k.sph(hc, 0, -.045, -.075, .15, .115, .1); }
    if (['Long straight', 'Long waves', 'Long curls'].includes(st)) { cap(1.09); sides(.14, .036); const n = st === 'Long curls' ? 1 : 0; if (n) { for (let i = 0; i < 60; i++) { const a = -2.2 + (i % 10) * .49 + Math.PI, y = -.02 - (i / 10 | 0) * .062; k.ball(sh(hc, (r() - .5) * .16), Math.sin(a) * .155 + (r() - .5) * .02, y, Math.cos(a) * .125 - .015, .042); } } else { k.sph(hc, 0, -.14, -.095, .142, .225, .066); for (let i = 0; i < 7; i++) { const x = -.13 + i * .043; if (st === 'Long waves') k.tube(sh(hc, (i % 3 - 1) * .07), [[x, .02, -.1], [x + .02, -.1, -.135], [x - .02, -.2, -.125], [x + .02, -.3, -.13], [x, -.38, -.11]], .031, 'm', 14); else k.rod(sh(hc, (i % 3 - 1) * .06), x, .02, -.11, x * .95, -.37, -.115, .031, 'm', .02); } } for (const s of [-1, 1]) if (!n) k.tube(sh(hc, .04), st === 'Long waves' ? [[s * .148, 0, .02], [s * .165, -.12, .03], [s * .14, -.22, .05], [s * .155, -.31, .06]] : [[s * .15, 0, .015], [s * .152, -.14, .03], [s * .142, -.29, .05]], .027, 'm', 12); }
    if (st === 'Ponytail') { cap(1.07, -.4); k.tor('#c42f42', 0, .1, -.175, .03, .012, .5, 0, 'm'); k.tube(hc, [[0, .1, -.17], [0, .12, -.25], [0, 0, -.28], [.01, -.16, -.25], [0, -.27, -.26]], .045, 'm', 16); k.sph(hc, 0, -.27, -.26, .036, .06, .036); }
    if (st === 'Top bun' || st === 'Man bun') { cap(1.065, -.4); if (!cover) { k.sph(hc, 0, st === 'Man bun' ? .15 : .205, st === 'Man bun' ? -.12 : -.04, .068, .056, .068); k.tor(sh(hc, -.15), 0, st === 'Man bun' ? .15 : .195, st === 'Man bun' ? -.12 : -.04, .056, .02, 1.3, 0, 'm'); } }
    if (st === 'Low bun') { cap(1.07); k.sph(hc, 0, -.055, -.18, .075, .065, .055); k.tor(sh(hc, -.12), 0, -.055, -.19, .05, .018, .1, 0, 'm'); }
    if (st === 'Braids') { cap(1.07); for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) k.sph(sh(hc, i % 2 ? -.08 : .06), s * (.15 - i * .003) + (i % 2 ? .008 : -.008), -.03 - i * .037, .0 + i * .007, .031 - i * .001, .026, .029); k.ball(L.gem === '#201e25' ? metal : '#c42f42', s * .126, -.355, .06, .018, 'g'); lock(s * .125, -.385, .06, .018, .03, .018); } }
    if (st === 'Locs') { cap(1.08); for (let i = 0; i < 26; i++) { const a = .95 + i * .176, x = Math.sin(a), z = Math.cos(a), l = .24 + r() * .07; k.tube(sh(hc, (r() - .5) * .16), [[x * .1, .12, z * .1], [x * .165, .03, z * .165 - .005], [x * .165, -.1, z * .15 - .01], [x * .16, -.05 - l, z * .14 - .01]], .014, 'm', 8); if (i % 6 === 2) k.cyl(metal, x * .163, -.16, z * .145 - .01, .017, .017, .02, 's', 8); } }
    if (st === 'Mohawk') { const g = 1.025; const m0 = new T.Color(skin).lerp(new T.Color(hc), .35).getStyle(); k.add(new T.SphereGeometry(1, 24, 14, 0, 6.2832, 0, 1.62), m0, 'm', 0, .008, -.004, rx * g, ry * g, rz * g, new T.Quaternion().setFromEuler(new T.Euler(-.38, 0, 0))); if (!cover) for (let i = 0; i < 9; i++) { const a = -.75 + i * .33; lock(0, Math.cos(a) * .195, -Math.sin(a) * .18, .027, .065, .04, 0, -a); } }
    if (st === 'Mullet') { if (!cover) for (let i = 0; i < 6; i++) lock(-.07 + i * .028, .155, .06, .028, .028, .06, 0, -.4); for (let i = 0; i < 7; i++) lock(-.09 + i * .03, -.12, -.12, .026, .1, .03, 0, .15); }
    if (L.bang && st !== 'Bald' && st !== 'Mohawk') for (let i = 0; i < 9; i++) { const x = -.104 + i * .026; lock(x, .088 - Math.abs(i - 4) * .003, fz(x, .085) + .003, .02, .037, .013, 0, -.35); }
    // hats
    const hq = L.hatc, dome = (c, s, th, y, cls) => k.add(new T.SphereGeometry(1, 24, 12, 0, 6.2832, 0, th), c, cls || 'm', 0, y, -.008, rx * s, ry * s, rz * s, new T.Quaternion().setFromEuler(new T.Euler(-.15, 0, 0)));
    const big = st === 'Bald' || st === 'Buzz cut' ? 1.08 : 1.15;
    if (hat === 1) { dome(hq, big + .02, 1.38, .035); k.tor(sh(hq, .1), 0, .068, -.002, rx * big * .97, .022, 1.42, 0, 'm'); k.ball(sh(hq, .35), 0, .245, -.03, .04); }
    if (hat === 2) { dome(hq, big + .01, 1.42, .03); k.at(0, .072, .12, 0, () => k.sph(sh(hq, -.1), 0, 0, .05, .105, .009, .105), .12); k.ball(sh(hq, -.2), 0, .225, -.03, .012); }
    if (hat === 3) { k.sph(hq, .03, .165, -.02, .19, .05, .18, 'm', new T.Quaternion().setFromEuler(new T.Euler(-.12, 0, -.22))); k.rod(hq, .03, .2, -.02, .035, .235, -.02, .007); }
    if (hat === 4 || hat === 5) { const w = hat === 4 ? .31 : .235; k.lathe(hq, 0, .075, -.01, [[0, 0], [w, -.008], [w + .004, 0], [rx * big, .012], [rx * big * .96, .05], [rx * big * .85, hat === 5 ? .15 : .12], [.06, hat === 5 ? .145 : .15], [0, hat === 5 ? .125 : .15]], 'm', 1, 1, 30); k.tor('#201e25', 0, .1, -.01, rx * big * .985, .014, 1.5708, 0, 'm'); }
    if (hat === 6) { for (const s of [-1, 1]) k.sph(hq, .07 + s * .042, .165, .02, .045, .032, .018, 'g', new T.Quaternion().setFromEuler(new T.Euler(0, 0, s * .4 - .3))); k.ball(sh(hq, -.2), .07, .165, .027, .016, 'g'); }
    if (hat === 7) for (let i = 0; i < 14; i++) { const a = i * .4488, x = Math.sin(a) * .165, z = Math.cos(a) * .165, q = [hq, '#f5f1ec', '#e58fa8', '#e9b13a'][i % 4]; for (let j = 0; j < 5; j++) k.ball(q, x + Math.sin(j * 1.257) * .016, .118 + Math.cos(j * 1.257) * .016 - z * .06, z, .012); k.ball('#e9b13a', x * 1.05, .118 - z * .06, z * 1.05, .009); }
    if (hat === 8) { k.tor('#2a2a30', 0, .02, 0, .185, .012, 0, 0, 'g', 3.1416); for (const s of [-1, 1]) k.sph(hq, s * .178, -.005, 0, .026, .05, .045, 'g'); }
    // earrings
    if (L.ear) for (const s of [-1, 1]) { const x = s * .158, y = -.045, z = .008; if (L.ear === 1) k.ball(L.gem, x, y, z, .008, 'g'); if (L.ear === 2) k.tor(metal, x, y - .014, z, .016, .0032, 0, 1.5708); if (L.ear === 3) k.tor(metal, x + s * .004, y - .036, z, .036, .0036, 0, 1.4); if (L.ear === 4) { k.rod(metal, x, y, z, x, y - .035, z, .002, 's'); k.sph(L.gem, x + s * .002, y - .046, z, .009, .015, .008, 'g'); k.ball(metal, x, y, z, .005, 's'); } if (L.ear === 5) k.ball('#f6eee6', x, y - .006, z, .012, 'g'); }
  }));
  if (/Long|Braids|Locs/.test(LOOK.hair[2][L.hair])) J.longHair = 1;
  root.scale.setScalar(L.ht); J.root = root; J.s = L.ht; J.sh0 = sh0;
  return J;
}

// joint targets for each pose: [x, y, z] rotations
const ease = (o, x, y, z, k) => { o.rotation.x += (x - o.rotation.x) * k; o.rotation.y += (y - o.rotation.y) * k; o.rotation.z += (z - o.rotation.z) * k; };
function poseAvatar(J, act, t, dt, seated) {
  const k = 1 - Math.exp(-dt * 11), br = Math.sin(t * 1.9), S = Math.sin, sit = seated === 1, lie = seated === 2;
  let by = .76, bx = 0, bz = 0, bry = 0, hd = [br * .015, S(t * .45) * .1, 0], tr = [0, 0, 0];
  let aL = [0, 0, .13 + br * .008], aR = [0, 0, -.13 - br * .008], fL = [-.18, 0, 0], fR = [-.18, 0, 0], lL = [0, 0, .02], lR = [0, 0, -.02], kL = [0, 0, 0], kR = [0, 0, 0];
  if (act === 'walk') { const w = S(t * 9.5), c = Math.cos(t * 9.5); lL[0] = -w * .55; lR[0] = w * .55; kL[0] = Math.max(0, c) * .75; kR[0] = Math.max(0, -c) * .75; aL[0] = w * .5; aR[0] = -w * .5; fL[0] = fR[0] = -.45; by += Math.abs(c) * .018 - .006; tr = [.04, w * .07, 0]; hd = [0, 0, 0]; }
  if (sit) { lL = [-1.5, 0, .06]; lR = [-1.5, 0, -.06]; kL = [1.4, 0, 0]; kR = [1.4, 0, 0]; aL = [-.42, 0, .1]; aR = [-.42, 0, -.1]; fL = [-.75, 0, 0]; fR = [-.75, 0, 0]; tr = [-.06, 0, 0]; }
  if (lie) { aL = [-.25, 0, .22]; aR = [-.6, 0, -.1]; fL = [-.2, 0, 0]; fR = [-1.5, .6, 0]; hd = [.12, .25, 0]; kL = [.12, 0, 0]; tr = [br * .012, 0, 0]; }
  if (act === 'wave') { aR = [0, 0, -2.5]; fR = [0, 0, S(t * 10) * .45 - .2]; hd = [0, 0, .08]; }
  if (act === 'dance') { const q = t * 6.2; by += Math.abs(S(q)) * .035 - .03; bry = S(q * .5) * .5; bz = S(q) * .07; lL = [-.25 - S(q) * .2, 0, .1]; lR = [-.25 + S(q) * .2, 0, -.1]; kL = [.45 + S(q) * .3, 0, 0]; kR = [.45 - S(q) * .3, 0, 0]; aL = [-.7 + S(q) * .6, 0, .9 + S(q * .5) * .6]; aR = [-.7 - S(q) * .6, 0, -.9 + S(q * .5) * .6]; fL = [-1.1, 0, 0]; fR = [-1.1, 0, 0]; hd = [S(q * 2) * .08, 0, S(q) * .12]; tr = [0, S(q) * .15, 0]; }
  if (act === 'hug') { aL = [-1.35, -.35, .05]; aR = [-1.35, .35, -.05]; fL = [-.85, -.6, 0]; fR = [-.85, .6, 0]; tr = [.12, 0, 0]; hd = [.12, 0, .3]; }
  if (act === 'kiss') { tr = [.16, 0, 0]; hd = [-.05, 0, .16]; aL = [-.9, 0, .1]; aR = [-.9, 0, -.1]; fL = [-.6, 0, 0]; fR = [-.6, 0, 0]; }
  if (act === 'laugh') { tr = [S(t * 16) * .04 - .08, 0, 0]; hd = [-.2 + S(t * 16) * .05, 0, 0]; aL = [-.75, 0, .1]; aR = [-.75, 0, -.1]; fL = [-1.5, -.6, 0]; fR = [-1.5, .6, 0]; }
  if (act === 'cheer') { aL = [0, 0, 2.7]; aR = [0, 0, -2.7]; if (!sit) by += Math.abs(S(t * 8)) * .09; hd = [-.15, 0, 0]; }
  if (act === 'sleep') { hd = [.4, .1, .22]; }
  if (act === 'music') { aL = [-1, -.1, 0]; aR = [-1, .1, 0]; fL = [-.6 + S(t * 9) * .1, 0, 0]; fR = [-.6 - S(t * 11) * .1, 0, 0]; }
  if (J.skirt && !sit && !lie) for (const q of [lL, lR, kL, kR]) q[0] *= J.lap.length > 2 ? .4 : .75;
  J.body.position.y += (by - J.body.position.y) * k; ease(J.body, bx, bry, bz, k); ease(J.torso, ...tr, k); ease(J.head, ...hd, k);
  ease(J.aL, ...aL, k); ease(J.aR, ...aR, k); ease(J.fL, ...fL, k); ease(J.fR, ...fR, k); ease(J.lL, ...lL, k); ease(J.lR, ...lR, k); ease(J.kL, ...kL, k); ease(J.kR, ...kR, k);
  if (J.skirt) { J.skirt.visible = !sit; J.lap.forEach(m => m.visible = sit); }
}
