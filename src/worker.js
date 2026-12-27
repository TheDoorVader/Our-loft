// Our Loft server. Each home is one Durable Object: it stores the rooms, furniture, people and chat,
// and passes live movement between whoever is inside. Runs on Cloudflare's free plan.
import { DurableObject } from "cloudflare:workers";

const KEY = /^[a-z0-9-]{12,40}$/;
const PATH = /^(home|rooms|items|people|chat|ask|draw)\/[A-Za-z0-9_-]{1,60}$/;
const MAX_DOCS = 1500, MAX_DOC = 8192, MAX_MSG = 16384, MAX_PEOPLE = 12;
// Answers, selfies and drawing strokes are counted apart from the furniture, and sent after it.
const DAILY = "(k LIKE 'ask/%' OR k LIKE 'snap/%' OR k LIKE 'draw/%')", CAPS = { ask: 6000, draw: 2500 };
const DAY = /^\d{4}-\d{2}-\d{2}$/, UID = /^[A-Za-z0-9_-]{4,40}$/, MAX_PHOTO = 700000, MAX_PHOTOS = 4000;
const near = d => DAY.test(d) && Math.abs(Date.parse(d) - Date.now()) < 2.5 * 864e5;
const dayBack = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);

export default {
  async fetch(req, env) {
    const url = new URL(req.url), k = (url.searchParams.get("k") || "").toLowerCase();
    if (url.pathname === "/ws") {
      if (req.headers.get("Upgrade") !== "websocket") return new Response("Expected a WebSocket", { status: 426 });
      const origin = req.headers.get("Origin");
      if (origin && new URL(origin).host !== url.host) return new Response("Wrong site", { status: 403 });
      if (!KEY.test(k)) return new Response("Bad key", { status: 400 });
      return env.HOME.get(env.HOME.idFromName(k)).fetch(req);
    }
    // Selfies. The home key travels in a header, so it stays out of addresses and other sites cannot send it.
    if (url.pathname === "/api/photo") {
      const h = (req.headers.get("x-loft-key") || "").toLowerCase();
      if (!KEY.test(h)) return new Response("Bad key", { status: 403 });
      return env.HOME.get(env.HOME.idFromName(h)).fetch(req);
    }
    if (url.pathname === "/app.webmanifest") {
      const start = KEY.test(k) ? "/?k=" + k : "/";
      return Response.json({
        id: "/", name: "Our Loft", short_name: "Our Loft", description: "A cosy home for two.",
        start_url: start, scope: "/", display: "standalone", orientation: "any",
        background_color: "#4a1a3c", theme_color: "#4a1a3c", categories: ["games"],
        icons: [192, 512].flatMap(s => [{ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png", purpose: "any" }, { src: `/icon-mask-${s}.png`, sizes: `${s}x${s}`, type: "image/png", purpose: "maskable" }])
      }, { headers: { "content-type": "application/manifest+json", "cache-control": "no-store" } });
    }
    return new Response("Not found", { status: 404 });
  }
};

export class Home extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS docs (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
    ctx.storage.sql.exec("CREATE TABLE IF NOT EXISTS photos (k TEXT PRIMARY KEY, v BLOB NOT NULL)");
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }
  async fetch(req) {
    if (new URL(req.url).pathname === "/api/photo") return this.photo(req);
    if (this.ctx.getWebSockets().length >= MAX_PEOPLE) return new Response("The loft is full", { status: 503 });
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({ peer: crypto.randomUUID().slice(0, 12), by: null, p: null });
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  async photo(req) {
    const q = new URL(req.url).searchParams, d = q.get("d") || "", u = q.get("u") || "", k = d + "_" + u, sql = this.ctx.storage.sql, no = (t, status) => new Response(t, { status });
    if (!DAY.test(d) || !UID.test(u)) return no("Bad request", 400);
    if (req.method === "GET") {
      const row = sql.exec("SELECT v FROM photos WHERE k = ?", k).toArray()[0];
      return row ? new Response(row.v, { headers: { "content-type": "image/jpeg", "cache-control": "private, no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'" } }) : no("No photo", 404);
    }
    if (req.method === "DELETE") {
      sql.exec("DELETE FROM photos WHERE k = ?", k); sql.exec("DELETE FROM docs WHERE k = ?", "snap/" + k); this.others(null, { t: "doc", k: "snap/" + k, d: null });
      return Response.json({ ok: true });
    }
    if (req.method !== "PUT") return no("Not allowed", 405);
    if (!near(d) || !sql.exec("SELECT 1 FROM docs WHERE k = ?", "people/" + u).toArray().length) return no("Bad request", 400);
    if (+req.headers.get("content-length") > MAX_PHOTO) return no("Too big", 413);
    const b = await req.arrayBuffer(), h = new Uint8Array(b, 0, Math.min(3, b.byteLength));
    if (b.byteLength > MAX_PHOTO) return no("Too big", 413);
    if (h[0] !== 0xff || h[1] !== 0xd8 || h[2] !== 0xff) return no("Not a JPEG", 415);
    const doc = { by: u, t: Date.now() };
    sql.exec("INSERT INTO photos (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", k, b);
    sql.exec("INSERT INTO docs (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", "snap/" + k, JSON.stringify(doc));
    for (const o of sql.exec("SELECT k FROM photos ORDER BY k DESC LIMIT 50 OFFSET ?", MAX_PHOTOS).toArray()) { sql.exec("DELETE FROM photos WHERE k = ?", o.k); sql.exec("DELETE FROM docs WHERE k = ?", "snap/" + o.k); }
    this.others(null, { t: "doc", k: "snap/" + k, d: doc });
    return Response.json(doc);
  }
  others(ws, msg) { const t = JSON.stringify(msg); for (const s of this.ctx.getWebSockets()) if (s !== ws) { try { s.send(t); } catch { } } }
  webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > MAX_MSG) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    const a = ws.deserializeAttachment(), sql = this.ctx.storage.sql;
    if (m.t === "hi") {
      sql.exec("DELETE FROM docs WHERE k >= 'draw/' AND k < ?", "draw/" + dayBack(2)); // the drawing board only lives for a day
      const docs = {}; for (const r of sql.exec("SELECT k, v FROM docs WHERE NOT " + DAILY)) docs[r.k] = JSON.parse(r.v);
      const peers = []; for (const s of this.ctx.getWebSockets()) { const q = s.deserializeAttachment(); if (s !== ws && q?.by && q.p) peers.push(q); }
      ws.send(JSON.stringify({ t: "all", docs, peers, peer: a.peer, now: Date.now() }));
      let part = {}, size = 0; const more = end => { ws.send(JSON.stringify({ t: "more", docs: part, end })); part = {}; size = 0; };
      for (const r of sql.exec("SELECT k, v FROM docs WHERE " + DAILY)) { part[r.k] = JSON.parse(r.v); size += r.v.length + r.k.length; if (size > 200000) more(0); }
      more(1);
    } else if (m.t === "who") {
      if (typeof m.u === "string" && /^[A-Za-z0-9_-]{4,60}$/.test(m.u)) ws.serializeAttachment({ ...a, by: m.u });
    } else if (m.t === "set") {
      if (typeof m.k !== "string" || !PATH.test(m.k)) return ws.send(JSON.stringify({ t: "no", n: m.n, code: "invalid_argument" }));
      if (m.d === null) sql.exec("DELETE FROM docs WHERE k = ?", m.k);
      else {
        const v = JSON.stringify(m.d);
        if (typeof m.d !== "object" || Array.isArray(m.d) || v.length > MAX_DOC) return ws.send(JSON.stringify({ t: "no", n: m.n, code: "invalid_argument" }));
        const has = sql.exec("SELECT 1 FROM docs WHERE k = ?", m.k).toArray().length;
        const col = m.k.split("/")[0], cap = CAPS[col];
        if (cap && !near(m.k.slice(col.length + 1, col.length + 11))) return ws.send(JSON.stringify({ t: "no", n: m.n, code: "invalid_argument" }));
        if (!has && (cap ? sql.exec("SELECT COUNT(*) AS c FROM docs WHERE k LIKE ?", col + "/%").one().c >= cap : sql.exec("SELECT COUNT(*) AS c FROM docs WHERE NOT " + DAILY).one().c >= MAX_DOCS)) return ws.send(JSON.stringify({ t: "no", n: m.n, code: "quota_exceeded" }));
        sql.exec("INSERT INTO docs (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v", m.k, v);
      }
      ws.send(JSON.stringify({ t: "ok", n: m.n })); this.others(ws, { t: "doc", k: m.k, d: m.d });
    } else if (m.t === "p" && a.by && m.p && typeof m.p === "object") {
      if (JSON.stringify(m.p).length > 1000) return;
      a.p = m.p; ws.serializeAttachment(a); this.others(ws, { t: "p", peer: a.peer, by: a.by, p: m.p });
    } else if (m.t === "e" && a.by && typeof m.topic === "string" && m.topic.length < 40) this.others(ws, { t: "e", topic: m.topic, d: m.d, by: a.by });
  }
  webSocketClose(ws, code) { const a = ws.deserializeAttachment(); if (a) this.others(ws, { t: "bye", peer: a.peer }); try { ws.close(code === 1005 || code === 1006 ? 1000 : code); } catch { } }
  webSocketError(ws) { const a = ws.deserializeAttachment(); if (a) this.others(ws, { t: "bye", peer: a.peer }); }
}
