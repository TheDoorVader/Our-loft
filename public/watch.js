// Watch together: YouTube, or the same video file opened on both devices. home/tv holds what is playing and where.
(() => {
const L = window.__loft, $ = id => document.getElementById(id), P = $('watch'), scr = $('wScreen'); if (!L) return;
const tv = () => L.store.home.get('tv') || {}, note = window.loftNote, now = window.loftNow;
const ytId = s => { s = s.trim(); const m = s.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/); return m ? m[1] : /^[\w-]{11}$/.test(s) ? s : null; };
let pl = null, cur = '', open = false, quiet = 0, files = {}, api = null, lastKey = '';
const at = d => Math.max(0, (+d.at || 0) + (d.on ? (now() - d.t) / 1000 : 0));
const share = p => { const d = { ...tv(), ...p, t: now() }; L.put('home', 'tv', d); lastKey = JSON.stringify(d); };
const user = (on, sec) => { if (Date.now() < quiet) return; const d = tv(); if (d.v !== cur) return; if (!!d.on !== on || Math.abs(at(d) - sec) > 2) share({ on, at: Math.round(sec * 10) / 10 }); };
const loadApi = () => api || (api = new Promise((r, j) => { window.onYouTubeIframeAPIReady = () => r(YT); const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { api = null; j(); }; document.head.append(s); }));
function drop() { if (pl) pl.kill(); pl = null; cur = ''; scr.replaceChildren(); }
const hint = t => { const p = document.createElement('p'); p.textContent = t; scr.replaceChildren(p); };
async function load(d) {
  drop(); cur = d.v || ''; $('wStop').hidden = !cur; if (!cur) return hint('Paste a YouTube link, or open the same video file on both devices. Play, pause and skipping stay in step.');
  if (cur.startsWith('file:')) {
    const f = files[cur]; if (!f) return hint(`Open your own copy of "${cur.slice(5)}" to watch it together.`);
    const v = document.createElement('video'); v.src = f; v.controls = true; v.playsInline = true; scr.replaceChildren(v);
    pl = { sec: () => v.currentTime, on: () => !v.paused, seek: s => v.currentTime = s, play: () => v.play().catch(() => note('Tap play to join in')), pause: () => v.pause(), kill: () => v.pause(), ready: () => v.readyState > 0 };
    v.onplay = () => user(true, v.currentTime); v.onpause = () => { if (!v.ended && !v.seeking) user(false, v.currentTime); }; v.onseeked = () => user(!v.paused, v.currentTime); v.onloadedmetadata = () => sync(1); v.onerror = () => hint('This device cannot play that file. MP4 works on both Android and iPhone.');
    return;
  }
  hint('Loading the video…'); let YT; try { YT = await loadApi(); } catch { return hint('YouTube did not load. Check your connection.'); } if (cur !== d.v) return;
  const box = document.createElement('div'); scr.replaceChildren(box); let ok = 0;
  const y = new YT.Player(box, { videoId: cur, width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0, start: Math.floor(at(d)) }, events: { onReady: () => { ok = 1; sync(1); }, onStateChange: e => { if (e.data === 1) user(true, y.getCurrentTime()); if (e.data === 2) user(false, y.getCurrentTime()); }, onError: e => { note([101, 150].includes(e.data) ? 'The owner of that video does not allow it to play outside YouTube. Try another one.' : 'That video could not be played.', 6000); } } });
  pl = { sec: () => y.getCurrentTime() || 0, on: () => [1, 3].includes(y.getPlayerState()), seek: s => y.seekTo(s, true), play: () => y.playVideo(), pause: () => y.pauseVideo(), kill: () => { try { y.destroy(); } catch { } }, ready: () => ok };
}
function sync(force) { const d = tv(); if (!pl || !pl.ready() || d.v !== cur) return; const s = at(d), diff = Math.abs(pl.sec() - s); if (diff > (force ? .8 : 2.5)) { quiet = Date.now() + 350; pl.seek(s); } if (!!d.on !== pl.on()) { if (d.on && !force) return; quiet = Date.now() + 350; d.on ? pl.play() : pl.pause(); } }
function show(on) { open = on; P.hidden = !on; if (on) { L.setMode(''); load(tv()); lastKey = JSON.stringify(tv()); } else drop(); }
setInterval(() => { const d = tv(), k = JSON.stringify(d); if (k !== lastKey) { const first = !lastKey; lastKey = k; if (open) { if (d.v !== cur) load(d); else sync(1); } else if (d.v && d.on && !first) note('A video just started. Tap a TV, or Together then Watch, to join.', 6000); } else if (open && pl && pl.on() && Date.now() > quiet) sync(0); }, 700);
$('wForm').onsubmit = e => { e.preventDefault(); const id = ytId($('wLink').value); if (!id) return note('That is not a YouTube link. Copy it from the video\'s Share button.'); $('wLink').value = ''; $('wLink').blur(); share({ v: id, on: true, at: 0 }); load(tv()); };
$('wFile').onclick = () => $('wPick').click(); $('wPick').onchange = () => { const f = $('wPick').files[0]; $('wPick').value = ''; if (!f) return; const d = tv(), joining = (d.v || '').startsWith('file:') && !files[d.v], v = joining ? d.v : 'file:' + f.name.slice(0, 80); files[v] = URL.createObjectURL(f); if (!joining && d.v !== v) share({ v, on: false, at: 0 }); load(tv()); };
$('wStop').onclick = () => { share({ v: '', on: false, at: 0 }); load(tv()); }; $('wClose').onclick = () => show(false); addEventListener('loft-tv', () => show(true));
const b = document.createElement('button'); b.textContent = 'Watch'; b.onclick = () => show(true); $('acts').append(b);
})();
