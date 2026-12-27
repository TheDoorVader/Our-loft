// Our Loft server. Each home is one Durable Object: it stores the rooms, furniture, people and chat,
// and passes live movement between whoever is inside. Runs on Cloudflare's free plan.
import { DurableObject } from "cloudflare:workers";

const KEY = /^[a-z0-9-]{12,40}$/;
const PATH = /^(home|rooms|items|people|chat)\/[A-Za-z0-9_-]{1,60}$/;
const MAX_DOCS = 1500, MAX_DOC = 8192, MAX_MSG = 16384, MAX_PEOPLE = 12;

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
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }
  async fetch() {
    if (this.ctx.getWebSockets().length >= MAX_PEOPLE) return new Response("The loft is full", { status: 503 });
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({ peer: crypto.randomUUID().slice(0, 12), by: null, p: null });
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  others(ws, msg) { const t = JSON.stringify(msg); for (const s of this.ctx.getWebSockets()) if (s !== ws) { try { s.send(t); } catch { } } }
  webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > MAX_MSG) return;
    let m; try { m = JSON.parse(raw); } catch { return; }
    const a = ws.deserializeAttachment(), sql = this.ctx.storage.sql;
    if (m.t === "hi") {
      const docs = {}; for (const r of sql.exec("SELECT k, v FROM docs")) docs[r.k] = JSON.parse(r.v);
      const peers = []; for (const s of this.ctx.getWebSockets()) { const q = s.deserializeAttachment(); if (s !== ws && q?.by && q.p) peers.push(q); }
      ws.send(JSON.stringify({ t: "all", docs, peers, peer: a.peer, now: Date.now() }));
    } else if (m.t === "who") {
      if (typeof m.u === "string" && /^[A-Za-z0-9_-]{4,60}$/.test(m.u)) ws.serializeAttachment({ ...a, by: m.u });
    } else if (m.t === "set") {
      if (typeof m.k !== "string" || !PATH.test(m.k)) return ws.send(JSON.stringify({ t: "no", n: m.n, code: "invalid_argument" }));
      if (m.d === null) sql.exec("DELETE FROM docs WHERE k = ?", m.k);
      else {
        const v = JSON.stringify(m.d);
        if (typeof m.d !== "object" || Array.isArray(m.d) || v.length > MAX_DOC) return ws.send(JSON.stringify({ t: "no", n: m.n, code: "invalid_argument" }));
        const has = sql.exec("SELECT 1 FROM docs WHERE k = ?", m.k).toArray().length;
        if (!has && sql.exec("SELECT COUNT(*) AS c FROM docs").one().c >= MAX_DOCS) return ws.send(JSON.stringify({ t: "no", n: m.n, code: "quota_exceeded" }));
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
