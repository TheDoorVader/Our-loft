// Today: one question, one selfie each and one shared drawing. Everything turns over at midnight in the home's time zone.
(() => {
const L = window.__loft, $ = id => document.getElementById(id), now = window.loftNow, note = window.loftNote; if (!L || !self.claude) return;
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('loft.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('loft.' + k, JSON.stringify(v)); } catch { } } };
const el = (t, p = {}, ...c) => { const e = Object.assign(document.createElement(t), p); e.append(...c); return e; };
const TABS = ['Question', 'Selfie', 'Draw', 'Past days'], FIRST = Date.UTC(2026, 11, 27);
let me = '', db, room, on = false, tab = 'Question', draft = null, day = '', D = { ask: new Map(), snap: new Map(), draw: new Map() }, seen = {}, quietUntil = 0, page = 14;

// ---- the day, the question and the people
const tz = () => (L.store.home.get('day') || {}).tz;
function today() { const f = z => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: z, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now()).map(x => [x.type, x.value])); return `${p.year}-${p.month}-${p.day}`; }; try { return f(tz()); } catch { return f(); } }
const question = d => { const n = Math.round((Date.parse(d) - FIRST) / 864e5), c = QUESTIONS.length; return QUESTIONS[((n % c) + c) % c]; };
const nice = d => new Date(d + 'T12:00:00Z').toLocaleDateString([], { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });
const name = id => id === me ? 'You' : (L.store.people.get(id) || {}).name || 'Someone';
const others = () => [...L.store.people].filter(([id, p]) => id !== me && p && p.look).map(([id]) => id);
const on1 = (c, d) => [...D[c]].filter(([k]) => k.startsWith(d + '_')).map(([k, v]) => ({ id: k.slice(11), ...v })), get = (c, d, u) => D[c].get(d + '_' + u);
const waiting = () => { const o = others().filter(id => !get('ask', day, id)); return o.length === 1 ? name(o[0]) : 'the others'; };

// ---- badge on the dock
const badge = el('em', { hidden: true }); $('d-today').append(badge);
function mark() {
  const s = LS.get('today', {}), fresh = s.day === day ? s : { day }; let n = get('ask', day, me) ? 0 : 1;
  for (const [t, c] of [['Question', 'ask'], ['Selfie', 'snap'], ['Draw', 'draw']]) { const last = Math.max(0, ...on1(c, day).filter(x => (x.by || x.id) !== me).map(x => +x.t || 0)); if (on && tab === t) fresh[t] = Math.max(fresh[t] || 0, last); else if (last > (fresh[t] || 0)) n++; }
  LS.set('today', fresh); badge.hidden = !n; badge.textContent = n;
}

// ---- the question
const answer = x => { const t = x.trim().slice(0, 400); if (!t) return; draft = null; save('ask', day + '_' + me, { by: me, t: now(), x: t }); D.ask.set(day + '_' + me, { by: me, t: now(), x: t }); L.chime(); draw(); mark(); hidePrompt(); self.loftPush?.nudge('answer'); };
const save = (c, id, d) => { const p = db.doc(c + '/' + id); return (d ? p.set(d) : p.delete()).catch(e => { D[c].delete(id); note(e.code === 'quota_exceeded' ? 'The board is full for today.' : 'That did not save. Try again.'); draw(); }); };
const said = (id, x) => el('div', { className: 'ans' + (id === me ? ' me' : '') }, el('small', { textContent: name(id) }), x);
function drawQuestion() {
  const mine = get('ask', day, me), box = el('div', { className: 'tq' }, el('small', { textContent: nice(day) }), el('p', { textContent: question(day) })), out = [box];
  if (!mine || draft !== null) {
    const a = el('textarea', { id: 'ansIn', rows: 3, maxLength: 400, placeholder: 'Your answer', value: draft ?? '', ariaLabel: 'Your answer' }); a.oninput = () => draft = a.value;
    const f = el('form', { className: 'af' }, a, el('button', { className: 'big', textContent: mine ? 'Save' : 'Answer' })); f.onsubmit = e => { e.preventDefault(); answer(a.value); }; out.push(f);
  } else out.push(said(me, mine.x), el('button', { className: 'quiet', textContent: 'Change my answer', onclick: () => { draft = mine.x; draw(); $('ansIn').focus(); } }));
  const w = el('div', { id: 'theirs' }); out.push(w); $('body').replaceChildren(...out); theirs();
}
function theirs() {
  const w = $('theirs'); if (!w) return; const mine = get('ask', day, me), a = on1('ask', day).filter(x => x.id !== me && typeof x.x === 'string');
  if (!mine) w.replaceChildren(el('p', { className: 'note', textContent: a.length ? `${a.map(x => name(x.id)).join(' and ')} already answered. Answer to see it.` : 'You will see each other\'s answers once you have both answered.' }));
  else w.replaceChildren(...a.map(x => said(x.id, x.x.slice(0, 400))), ...(others().length && a.length < others().length ? [el('p', { className: 'note', textContent: `Waiting for ${waiting()} to answer.` })] : []), ...(!others().length ? [el('p', { className: 'note', textContent: 'Nobody else lives here yet. Send an invite with the button at the top.' })] : []));
}

// ---- selfies
const pics = new Map(); let shot = null, sending = false;
async function pic(d, u, t) { const k = `${d}_${u}`, h = pics.get(k); if (h && h.t === t) return h.p; if (h) h.p.then(x => URL.revokeObjectURL(x)).catch(() => { }); const p = loftPhoto('GET', d, u).then(b => URL.createObjectURL(b)); pics.set(k, { t, p }); p.catch(() => pics.delete(k)); return p; }
function photo(d, u, t, cls = '') { const i = el('img', { alt: `${u === me ? 'Your' : name(u) + '\'s'} selfie, ${nice(d)}`, className: cls }), b = el('button', { className: 'ph', ariaLabel: i.alt, onclick: () => i.src && big(i.src, d, u) }, i); pic(d, u, t).then(s => i.src = s).catch(() => { b.replaceChildren(el('span', { className: 'note', textContent: 'Could not load this one. Check your connection.' })); }); return b; }
function big(src, d, u) {
  const v = el('div', { id: 'bigPic', role: 'dialog', ariaLabel: 'Selfie' }), close = () => { v.remove(); removeEventListener('keydown', esc, true); }, esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }; addEventListener('keydown', esc, true);
  const bar = el('div', { className: 'row' }, el('a', { className: 'quiet bt', textContent: 'Save photo', href: src, download: `our-loft-${d}.jpg` })); if (u === me) { let sure = 0; const x = el('button', { className: 'quiet', textContent: 'Delete' }); x.onclick = async () => { if (!sure) { sure = 1; x.textContent = 'Delete for everyone?'; return; } x.disabled = true; try { await loftPhoto('DELETE', d, me); D.snap.delete(d + '_' + me); close(); draw(); mark(); } catch { x.disabled = false; note('That did not delete. Try again.'); } }; bar.append(x); }
  const c = el('button', { className: 'big', textContent: 'Close', onclick: close }); bar.append(c); v.append(el('img', { src, alt: '' }), bar); v.onclick = e => { if (e.target === v) close(); }; document.body.append(v); c.focus();
}
const pick = el('input', { type: 'file', accept: 'image/*', id: 'selfieIn', hidden: true }); pick.setAttribute('capture', 'user'); document.body.append(pick);
pick.onchange = async () => {
  const f = pick.files[0]; pick.value = ''; if (!f) return; const u = URL.createObjectURL(f);
  try { const i = new Image(); await new Promise((r, j) => { i.onload = r; i.onerror = j; i.src = u; }); // redrawing it shrinks the photo and drops hidden details such as location
    const k = Math.min(1, 1080 / Math.max(i.naturalWidth, i.naturalHeight)), c = el('canvas', { width: Math.round(i.naturalWidth * k), height: Math.round(i.naturalHeight * k) }); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    let b; for (const q of [.84, .7, .5]) { b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b && b.size < 600000) break; } if (!b) throw 0; dropShot(); shot = { b, u: URL.createObjectURL(b) }; if (on && tab === 'Selfie') draw();
  } catch { note('That photo could not be opened. Try taking it again.'); } finally { URL.revokeObjectURL(u); }
};
const dropShot = () => { if (shot) URL.revokeObjectURL(shot.u); shot = null; };
async function sendShot() { if (!shot || sending) return; sending = true; draw(); const d = day; try { const s = await loftPhoto('PUT', d, me, shot.b); D.snap.set(d + '_' + me, s); dropShot(); L.chime(); self.loftPush?.nudge('selfie'); note(others().length ? 'Selfie sent' : 'Selfie saved. It will be here when someone joins you.'); } catch { note('Your selfie did not send. Check your connection and try again.'); } sending = false; if (on && tab === 'Selfie') draw(); mark(); }
function drawSelfie() {
  const m = get('snap', day, me), a = on1('snap', day).filter(x => x.id !== me);
  if (shot) return $('body').replaceChildren(el('img', { className: 'shot', src: shot.u, alt: 'The selfie you are about to send' }), el('div', { className: 'row mid' }, el('button', { className: 'quiet', textContent: 'Retake', disabled: sending, onclick: () => pick.click() }), el('button', { className: 'big', id: 'sendShot', textContent: sending ? 'Sending…' : m ? 'Replace today\'s' : 'Send', disabled: sending, onclick: sendShot }), el('button', { className: 'quiet', textContent: 'Cancel', disabled: sending, onclick: () => { dropShot(); draw(); } })));
  const cell = (id, s) => el('figure', {}, s ? photo(day, id, s.t) : el('div', { className: 'ph none' }, id === me ? el('button', { className: 'big', textContent: 'Take selfie', onclick: () => pick.click() }) : el('span', { className: 'note', textContent: 'Not yet today' })), el('figcaption', { textContent: name(id) }));
  const list = [me, ...new Set([...others(), ...a.map(x => x.id)])]; $('body').replaceChildren(el('div', { className: 'pair' }, ...list.map(id => cell(id, get('snap', day, id)))), ...(m ? [el('button', { className: 'quiet', textContent: 'Take a new one', onclick: () => pick.click() })] : []), el('p', { className: 'note', textContent: 'One selfie each per day. Anyone with your loft\'s invite link can see them, and you can delete yours by tapping it.' }));
}

// ---- drawing board: 1000 by 1000 units, one saved record per stroke, with the line sent live while it is being drawn
const INK = ['#3a1730', '#c72c5b', '#ef7f8f', '#f2a033', '#ffcf5c', '#4e9a5f', '#3c8fc4', '#7a57b5', '#8a5a3c'], PAPER = '#fffdf8', SIZES = { 6: 'Thin', 14: 'Medium', 34: 'Thick' };
let ink = INK[1], wide = 14, rub = false, cv = null, base = null, cur = null, live = new Map(), raf = 0, sent = 0, lastEmit = 0;
const okInk = s => s && /^#[0-9a-f]{6}$/i.test(s.c) && s.w > 0 && s.w <= 120 && Array.isArray(s.p) && s.p.length >= 2;
function line(g, s, k) { const p = s.p, n = p.length; g.strokeStyle = g.fillStyle = s.c; g.lineWidth = s.w * k; g.lineCap = g.lineJoin = 'round'; if (n < 6) { g.beginPath(); g.arc(p[0] * k, p[1] * k, s.w * k / 2, 0, 7); g.fill(); if (n < 4) return; } g.beginPath(); g.moveTo(p[0] * k, p[1] * k); for (let i = 2; i < n - 3; i += 2) g.quadraticCurveTo(p[i] * k, p[i + 1] * k, (p[i] + p[i + 2]) / 2 * k, (p[i + 1] + p[i + 3]) / 2 * k); g.lineTo(p[n - 2] * k, p[n - 1] * k); g.stroke(); }
const strokes = () => on1('draw', day).filter(okInk).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
function paint(c) { const g = c.getContext('2d'), k = c.width / 1000; g.fillStyle = PAPER; g.fillRect(0, 0, c.width, c.height); for (const s of strokes()) line(g, s, k); return c; }
function rebase() { if (!cv) return; paint(base); show(); }
function show() { if (!raf) raf = requestAnimationFrame(showNow); }
function showNow() { raf = 0; if (!cv || !cv.isConnected) return; const g = cv.getContext('2d'), k = cv.width / 1000; g.drawImage(base, 0, 0); for (const s of live.values()) if (okInk(s)) line(g, s, k); if (cur) line(g, cur, k); const h = $('drawHint'); if (h) h.hidden = !!(cur || live.size || on1('draw', day).length); const u = $('undoInk'); if (u) u.disabled = !on1('draw', day).some(s => s.by === me); }
const newId = () => now().toString(36) + Math.random().toString(36).slice(2, 6);
const emit = end => { if (!room || !cur) return; const t = Date.now(); if (!end && t - lastEmit < 70) return; lastEmit = t; room.emit('ink', { id: cur.id, d: cur.d, c: cur.c, w: cur.w, i: sent, p: cur.p.slice(sent) }).catch(() => { }); sent = cur.p.length; };
function begin(x, y) { cur = { id: newId(), d: day, c: rub ? PAPER : ink, w: rub ? Math.max(40, wide * 2) : wide, p: [x, y] }; sent = 0; emit(); show(); }
function finish() { if (!cur) return; emit(1); const s = cur, id = s.d + '_' + s.id, d = { by: me, t: now(), c: s.c, w: s.w, p: s.p }; cur = null; D.draw.set(id, d); if (cv) line(base.getContext('2d'), d, base.width / 1000); show(); save('draw', id, d); }
function drawBoard() {
  cur = null; cv = el('canvas', { id: 'board', width: 1000, height: 1000 }); cv.setAttribute('role', 'img'); cv.ariaLabel = 'Shared drawing board'; base = el('canvas', { width: 1000, height: 1000 }); let pid = null;
  const at = e => { const r = cv.getBoundingClientRect(), f = v => Math.max(0, Math.min(1000, Math.round(v * 1000))); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
  cv.onpointerdown = e => { if (pid !== null || e.button) return; e.preventDefault(); pid = e.pointerId; try { cv.setPointerCapture(pid); } catch { } begin(...at(e)); };
  cv.onpointermove = e => { if (e.pointerId !== pid || !cur) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = at(q), p = cur.p, n = p.length; if (Math.hypot(x - p[n - 2], y - p[n - 1]) < 3) continue; p.push(x, y); if (p.length >= 1400) { finish(); begin(x, y); } } emit(); show(); };
  cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = e => { if (e.pointerId !== pid) return; pid = null; finish(); };
  const inks = el('div', { className: 'sw' }), pens = el('div', { className: 'chips' }), sync = () => { [...inks.children].forEach((b, i) => b.classList.toggle('on', !rub && INK[i] === ink)); [...pens.children].forEach(b => b.classList.toggle('on', b.dataset.k === (rub ? 'rub' : '') || !!b.dataset.w && +b.dataset.w === wide)); };
  const NAMES = ['Plum', 'Raspberry', 'Pink', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Brown']; INK.forEach((c, i) => { const b = el('button', { ariaLabel: NAMES[i], onclick: () => { ink = c; rub = false; sync(); } }); b.style.setProperty('--c', c); inks.append(b); });
  for (const w in SIZES) { const b = el('button', { textContent: SIZES[w], onclick: () => { wide = +w; sync(); } }); b.dataset.w = w; pens.append(b); } const rb = el('button', { textContent: 'Eraser', onclick: () => { rub = !rub; sync(); } }); rb.dataset.k = 'rub'; pens.append(rb);
  const un = el('button', { className: 'quiet', id: 'undoInk', textContent: 'Undo', onclick: () => { const s = strokes().filter(x => x.by === me).pop(); if (!s) return; D.draw.delete(day + '_' + s.id); rebase(); save('draw', day + '_' + s.id, null); } });
  const sv = el('button', { className: 'quiet', textContent: 'Save picture', onclick: () => { const c = paint(el('canvas', { width: 1600, height: 1600 })); c.toBlob(async b => { const f = new File([b], `our-drawing-${day}.png`, { type: 'image/png' }); if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } } const u = URL.createObjectURL(b), a = el('a', { href: u, download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }); } });
  $('body').replaceChildren(el('div', { className: 'bd' }, cv, el('p', { id: 'drawHint', className: 'note', textContent: 'Draw something together. It is wiped at midnight.' })), inks, pens, el('div', { className: 'row', style: 'margin-top:8px' }, un, sv)); sync(); rebase();
}
const onInk = m => { const d = m.data; if (m.sameTab || !d || d.d !== day || typeof d.id !== 'string' || !Array.isArray(d.p) || !d.p.every(Number.isFinite) || D.draw.has(day + '_' + d.id)) return; let s = live.get(d.id); if (!s) { if (live.size > 20) live.clear(); live.set(d.id, s = { c: d.c, w: d.w, p: [] }); } if (d.i === s.p.length && s.p.length < 3000) s.p.push(...d.p); clearTimeout(s.k); s.k = setTimeout(() => { live.delete(d.id); show(); }, 6000); show(); };

// ---- past days
function drawPast() {
  const days = [...new Set([...D.ask.keys(), ...D.snap.keys()].map(k => k.slice(0, 10)))].filter(d => d < day).sort().reverse(); if (!days.length) return $('body').replaceChildren(el('p', { className: 'note', textContent: 'Your answers and selfies collect here, starting tomorrow.' }));
  $('body').replaceChildren(...days.slice(0, page).map(d => { const mine = get('ask', d, me), a = on1('ask', d).filter(x => typeof x.x === 'string'), s = on1('snap', d); return el('section', { className: 'pd' }, el('h3', { textContent: nice(d) }), ...(a.length ? [el('p', { className: 'pq', textContent: question(d) }), ...a.sort((x, y) => (y.id === me) - (x.id === me)).map(x => said(x.id, x.x.slice(0, 400)))] : []), ...(s.length ? [el('div', { className: 'mini' }, ...s.map(x => photo(d, x.id, x.t)))] : [])); }), ...(days.length > page ? [el('button', { className: 'quiet', textContent: 'Show more', onclick: () => { page += 14; const t = $('body').scrollTop; drawPast(); $('body').scrollTop = t; } })] : []));
}

// ---- panel, prompt and updates
function draw() { if (!on) return; if (tab !== 'Draw') cv = null; ({ Question: drawQuestion, Selfie: drawSelfie, Draw: drawBoard, 'Past days': drawPast })[tab](); }
function open(t) { if (t) tab = t; $('shT').textContent = 'Today'; L.tabs(TABS, tab, x => { finish(); tab = x; $('body').scrollTop = 0; draw(); mark(); }); $('body').scrollTop = 0; draw(); mark(); }
const card = el('section', { id: 'ask', hidden: true }); document.body.append(card); const hidePrompt = () => card.hidden = true;
function prompt() {
  if (on || get('ask', day, me) || LS.get('asked') === day || !L.isReady() || !L.me() || !$('hello').hidden || !$('sheet').hidden || !$('edit').hidden || !$('watch').hidden) return;
  LS.set('asked', day); const who = on1('ask', day).filter(x => x.id !== me).map(x => name(x.id)); card.replaceChildren(el('small', { textContent: who.length ? `${who.join(' and ')} answered today's question` : 'Today\'s question' }), el('p', { textContent: question(day) }), el('div', { className: 'row' }, el('button', { className: 'big', textContent: 'Answer', onclick: () => { hidePrompt(); tab = 'Question'; L.setMode('today'); } }), el('button', { className: 'quiet', textContent: 'Later', onclick: hidePrompt }))); card.hidden = false;
}
self.loftToday = { mode(m) { if (m) hidePrompt(); const was = on; if (was && m !== 'today') finish(); on = m === 'today'; if (on) open(); else { cv = null; if (was) mark(); } }, day: () => day || today(), open: t => { tab = t; L.setMode('today'); } };
function news(c, k, v) { // something arrived while we are here
  const u = v.by; if (u === me || k.slice(0, 10) !== day || now() < quietUntil) return; if (c === 'ask') note(get('ask', day, me) ? `${name(u)} answered today's question` : `${name(u)} answered today's question. Answer to see it.`); if (c === 'snap') note(`${name(u)} sent today's selfie`); if (c === 'draw') { if (on && tab === 'Draw' || seen.draw === day) return; seen.draw = day; note(`${name(u)} is drawing on the board`); } L.chime();
}
function listen(c) { db.collection(c).onSnapshot(q => {
  const old = D[c], m = new Map(q.docs.map(d => [d.id, d.data()])); D[c] = m; let diff = m.size !== old.size; const add = []; for (const [k, v] of m) { const o = old.get(k); if (!o || o.t !== v.t) { diff = true; if (!o || c === 'snap') add.push([k, v]); } } if (!diff) return;
  if (c === 'draw') for (const [k] of add) { const s = live.get(k.slice(11)); if (s) { clearTimeout(s.k); live.delete(k.slice(11)); } } add.slice(0, 1).forEach(([k, v]) => news(c, k, v));
  if (on) { if (c === 'draw') { if (tab === 'Draw') rebase(); } else if (c === 'ask' && tab === 'Question') { if (draft !== null || document.activeElement?.id === 'ansIn') theirs(); else draw(); } else if (c === 'snap' && tab === 'Selfie' && !shot) draw(); } mark();
}); }
(async () => {
  [db, room, me] = await Promise.all([claude.use('db'), claude.use('room'), claude.use('user').then(u => u.id())]); quietUntil = now() + 2500; day = today(); ['ask', 'snap', 'draw'].forEach(listen); room.on('ink', onInk);
  setInterval(() => { if (!L.isReady()) return; if (!tz()) { let z; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { } if (z) L.put('home', 'day', { tz: z }); }
    const d = today(); if (d !== day) { finish(); day = d; draft = null; live.clear(); quietUntil = now() + 1500; if (on) draw(); else hidePrompt(); mark(); } prompt(); }, 2000); mark();
})();
})();
