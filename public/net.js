// Connects this page to its home on the server, and offers the game the same db, room and user calls it was written for.
(() => {
const $ = id => document.getElementById(id), LS = localStorage, KEY = /^[a-z0-9-]{12,40}$/;
const get = k => { try { return LS.getItem(k); } catch { return null; } }, set = (k, v) => { try { LS.setItem(k, v); } catch { } };
const newId = n => { const a = 'abcdefghjkmnpqrstuvwxyz23456789', b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => a[x % 31]).join(''); };
const q = new URLSearchParams(location.search); let key = (q.get('k') || '').toLowerCase(); if (!KEY.test(key)) key = get('loft.key') || '';
const say = t => $('hiP').textContent = t, show = (...b) => $('hiB').replaceChildren(...b), btn = (t, c, f) => { const b = document.createElement('button'); b.textContent = t; b.className = c; b.onclick = f; return b; };
let ws, uid = '', peer = '', docs = new Map(), n = 0, up = false, skew = 0, started = false, myP = null, retry = 0;
let vk = '';
const DAILY = /^(ask|snap|draw|cal|mem|note|jar|pin)\//; let inbox = {};
const pend = new Map(), subs = new Set(), peers = new Map(), topics = [], watchers = [];
const fire = col => { for (const s of subs) if (s.col === col) s.run(); }, firePeers = () => { const o = { peers: list() }; watchers.forEach(f => f(o)); };
const list = () => [{ peer, by: uid, isMe: true, sameTab: true, kind: 'viewer', presence: myP || {}, updatedAt: 0 }, ...peers.values()];
const mkPeer = m => ({ peer: m.peer, by: m.by, isMe: m.by === uid, sameTab: false, kind: 'viewer', presence: m.p || {}, updatedAt: Date.now() });
const send = o => { if (up) ws.send(JSON.stringify(o)); };
window.loftNow = () => Date.now() + skew;
window.loftPhoto = async (method, d, u, body) => { const r = await fetch('/api/photo?' + (d ? `d=${d}&u=` : 'm=') + encodeURIComponent(u), { method, body, headers: { 'x-loft-key': key }, cache: 'no-store' }); if (!r.ok) throw Object.assign(new Error('photo'), { status: r.status }); return method === 'GET' ? r.blob() : r.json(); };
window.loftLink = () => location.origin + '/?k=' + key;
function connect() {
  ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/ws?k=' + key); let beat, alive = 1;
  ws.onopen = () => { ws.send('{"t":"hi"}'); beat = setInterval(() => { if (!alive) return ws.close(); alive = 0; try { ws.send('ping'); } catch { } }, 20000); };
  ws.onmessage = e => {
    alive = 1; if (e.data === 'pong') return; const m = JSON.parse(e.data);
    if (m.t === 'all') {
      up = true; retry = 0; peer = m.peer; skew = m.now - Date.now(); vk = m.vk; { const old = [...docs].filter(([k]) => DAILY.test(k)); docs = new Map([...Object.entries(m.docs), ...old]); inbox = {}; } peers.clear(); for (const p of m.peers) peers.set(p.peer, mkPeer(p));
      for (const [i, p] of pend) { p.d ? docs.set(p.k, p.d) : docs.delete(p.k); send({ t: 'set', n: i, k: p.k, d: p.d }); }
      if (uid) { send({ t: 'who', u: uid }); if (myP) send({ t: 'p', p: myP }); vis(); resub(); }
      document.body.classList.remove('lost'); if (!started) { started = true; who(); } else { ['home', 'rooms', 'items', 'people', 'chat'].forEach(fire); firePeers(); }
    } else if (m.t === 'more') { Object.assign(inbox, m.docs); if (!m.end) return; const busy = new Set([...pend.values()].map(p => p.k)); for (const k of [...docs.keys()]) if (DAILY.test(k) && !busy.has(k) && !inbox[k]) docs.delete(k); for (const k in inbox) if (!busy.has(k)) docs.set(k, inbox[k]); inbox = {}; ['ask', 'snap', 'draw', 'cal', 'mem', 'note', 'jar', 'pin'].forEach(fire); }
    else if (m.t === 'doc') { m.d ? docs.set(m.k, m.d) : docs.delete(m.k); fire(m.k.split('/')[0]); }
    else if (m.t === 'ok' || m.t === 'no') { const p = pend.get(m.n); pend.delete(m.n); if (p) m.t === 'ok' ? p.ok() : p.no({ code: m.code, message: m.code }); }
    else if (m.t === 'p') { peers.set(m.peer, mkPeer(m)); firePeers(); }
    else if (m.t === 'bye') { peers.delete(m.peer); firePeers(); }
    else if (m.t === 'e') topics.forEach(([t, f]) => t === m.topic && f({ topic: t, data: m.d, by: m.by, isMe: m.by === uid, sameTab: false }));
  };
  ws.onclose = () => { clearInterval(beat); up = false; peers.clear(); firePeers(); document.body.classList.add('lost'); if (!started) say('Trying to reach your loft. Check your internet connection.'); setTimeout(connect, Math.min(8000, 500 * 2 ** retry++)); };
}
const vis = () => send({ t: 'vis', v: !document.hidden }); document.addEventListener('visibilitychange', vis);
// phone notifications: this device signs up with its own push service, and the home keeps the address
const canPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window, raw = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function subscribe() { const reg = await navigator.serviceWorker.ready; let s = await reg.pushManager.getSubscription(); const k = s && s.options.applicationServerKey, same = k && btoa(String.fromCharCode(...new Uint8Array(k))) === btoa(String.fromCharCode(...raw(vk))); if (s && !same) { await s.unsubscribe(); s = null; } s = s || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw(vk) }); send({ t: 'sub', s: s.toJSON() }); return true; }
const resub = () => { if (canPush() && vk && Notification.permission === 'granted' && get('loft.push') === '1') subscribe().catch(() => { }); };
window.loftPush = { state: () => canPush() ? Notification.permission === 'denied' ? 'blocked' : Notification.permission === 'granted' && get('loft.push') === '1' ? 'on' : 'off' : ios && !solo ? 'install' : 'none',
  async on() { if (await Notification.requestPermission() !== 'granted') return false; set('loft.push', '1'); return subscribe(); },
  async off() { set('loft.push', '0'); const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) { send({ t: 'unsub', ep: s.endpoint }); await s.unsubscribe(); } }, nudge: k => send({ t: 'nudge', k }) };
addEventListener('online', () => ws && ws.close()); document.addEventListener('visibilitychange', () => { if (!document.hidden && ws && ws.readyState > 1) retry = 0; });
const freeze = o => { if (o && typeof o === 'object' && !Object.isFrozen(o)) { Object.freeze(o); Object.values(o).forEach(freeze); } return o; };
const query = (col, ord, lim) => ({ orderBy: (f, d) => query(col, [f, d], lim), limit: x => query(col, ord, x), onSnapshot(cb) { const s = { col, run() { let a = []; for (const [k, d] of docs) if (k.startsWith(col + '/')) a.push({ id: k.slice(col.length + 1), exists: true, data: () => freeze(d) }); if (ord) a.sort((x, y) => (x.data()[ord[0]] - y.data()[ord[0]]) * (ord[1] === 'desc' ? -1 : 1)); if (lim) a = a.slice(0, lim); cb({ docs: a, metadata: { fromCache: false } }); } }; subs.add(s); queueMicrotask(s.run); return () => subs.delete(s); } });
const write = (k, d) => new Promise((ok, no) => { const i = ++n; d = d ? JSON.parse(JSON.stringify(d)) : null; d ? docs.set(k, d) : docs.delete(k); pend.set(i, { k, d, ok, no }); send({ t: 'set', n: i, k, d }); });
const db = { collection: c => query(c), doc: k => ({ set: d => write(k, d), delete: () => write(k, null) }) };
const room = { presence: async p => { myP = { ...myP, ...p }; send({ t: 'p', p: myP }); }, peers: list, onPeers: f => { watchers.push(f); queueMicrotask(firePeers); }, on: (t, f) => topics.push([t, f]), emit: async (topic, d) => send({ t: 'e', topic, d }) };
const user = { id: async () => uid, can: async () => true };
window.claude = { use: async x => ({ db, room, user })[x] || null };

// choose or make a home, then say who you are
function door() {
  say('Make a new home, or use the invite someone sent you.');
  const f = document.createElement('input'); f.id = 'keyIn'; f.placeholder = 'Paste your invite link or key'; f.ariaLabel = 'Invite link or key'; f.autocapitalize = 'none'; f.autocomplete = 'off'; f.style.cssText = 'flex:1 1 100%;max-width:320px;color:#3a1730;text-align:center';
  show(btn('Make a new home', 'big', () => home([newId(5), newId(5), newId(5), newId(5)].join('-'))), f, btn('Go in', 'quiet', () => { const v = f.value.trim().toLowerCase(), k = (v.match(/[?&]k=([a-z0-9-]+)/) || [0, v])[1]; if (KEY.test(k)) home(k); else say('That does not look like an invite. Paste the whole link.'); }));
}
function home(k) { key = k; set('loft.key', k); if (q.get('k') !== k) history.replaceState(null, '', '/?k=' + k); const l = document.querySelector('link[rel=manifest]'); l.href = '/app.webmanifest?k=' + k; say('Unlocking the front door…'); show(); connect(); }
function who() {
  const mine = get('loft.uid.' + key), ppl = [...docs].filter(([k, d]) => k.startsWith('people/') && d.look), go = id => { uid = id; set('loft.uid.' + key, id); send({ t: 'who', u: id }); vis(); resub(); show(); start(); };
  if (mine && (docs.has('people/' + mine) || !ppl.length)) return go(mine); if (!ppl.length) return go(newId(12));
  say('Welcome home. Who are you?'); show(...ppl.map(([k, d]) => btn(String(d.name || 'Someone').slice(0, 20), 'big', () => go(k.slice(7)))), btn('Someone new', 'quiet', () => go(newId(12))));
}
function start() { const s = document.createElement('script'); s.src = 'game.js'; s.onload = () => { const w = document.createElement('script'); w.src = 'watch.js'; document.body.append(w); const t = document.createElement('script'); t.src = 'today.js'; t.onload = () => { const o = document.createElement('script'); o.src = 'ours.js'; document.body.append(o); }; document.body.append(t); }; document.body.append(s); }

// invite and install
let inst = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; $('inst').hidden = false; }); addEventListener('appinstalled', () => $('inst').hidden = true);
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, solo = matchMedia('(display-mode: standalone)').matches || navigator.standalone; if (ios && !solo) $('inst').hidden = false;
$('inst').onclick = async () => { if (inst) { inst.prompt(); inst = null; $('inst').hidden = true; } else note('To install on iPhone: open this page in Safari, tap the Share button, then Add to Home Screen.', 9000); };
$('invite').onclick = async () => { const url = loftLink(); if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { return await navigator.share({ title: 'Our Loft', text: 'Come home. This link is the key to our loft.', url }); } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(url); note('Invite link copied. Anyone who has it can come in, so only send it to people you want here.', 6000); } catch { note(url, 15000); } };
let nt; window.loftNote = note; function note(t, ms = 3500) { const b = $('toast'); b.textContent = t; b.classList.remove('off'); clearTimeout(nt); nt = setTimeout(() => b.classList.add('off'), ms); }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => { });
KEY.test(key) ? home(key) : door();
})();
