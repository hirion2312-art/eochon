// 귀농생활2 서버 (Oracle ARM · Node 24). Caddy가 HTTPS를 맡고 이 서버는 127.0.0.1:PORT 에서만 들어요.
//  - 정적 파일: WWW 폴더(빌드한 dist: index.html · studio.html · models/*.glb)
//  - /api/health: 살아 있는지 · 버전 · 켜진 시간
//  - 멀티플레이(db · user · room)는 다음 단계에서 /api 아래에 붙여요 (게임은 window.claude.use 방식 그대로)
// 실행: PORT=8091 WWW=/opt/guinong2/www node server.js
import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat, readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";

const PORT = +(process.env.PORT || 8091), HOST = process.env.HOST || "127.0.0.1";
const WWW = normalize(process.env.WWW || new URL("../dist", import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const STARTED = Date.now();
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".glb": "model/gltf-binary", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2" };
let version = "?";
async function readVersion() { try { const m = /const VER = "([^"]+)"/.exec(await readFile(join(WWW, "index.html"), "utf8")); if (m) version = m[1]; } catch { /* 빌드 전 */ } }

const send = (res, code, body, type = "text/plain; charset=utf-8", extra = {}) => { res.writeHead(code, { "content-type": type, "x-content-type-options": "nosniff", ...extra }); res.end(body); };

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x"), path = decodeURIComponent(url.pathname);
    if (path === "/api/health") return send(res, 200, JSON.stringify({ ok: true, game: "guinong2", version, uptime: Math.round((Date.now() - STARTED) / 1000) }), MIME[".json"], { "cache-control": "no-store" });
    if (path === "/favicon.ico") return send(res, 204, "", "image/x-icon", { "cache-control": "public, max-age=604800" });
    if (path.startsWith("/api/")) return send(res, 404, JSON.stringify({ ok: false, error: "not yet" }), MIME[".json"]);
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "method not allowed");
    let file = normalize(join(WWW, path === "/" ? "index.html" : path));
    if (file !== WWW && !file.startsWith(WWW + sep)) return send(res, 403, "forbidden");   // 폴더 밖으로 못 나가게
    let st = await stat(file).catch(() => null);
    if (st && st.isDirectory()) { file = join(file, "index.html"); st = await stat(file).catch(() => null); }
    if (!st) return send(res, 404, "not found");
    const ext = extname(file).toLowerCase();
    // html은 늘 새로, 모델 · 그림은 하루 동안 브라우저에 (바뀌면 이름을 바꾸거나 배포 때 ?v= 를 붙여요)
    const cache = ext === ".html" ? "no-cache" : "public, max-age=86400";
    res.writeHead(200, { "content-type": MIME[ext] || "application/octet-stream", "content-length": st.size, "cache-control": cache, "last-modified": st.mtime.toUTCString(), "x-content-type-options": "nosniff" });
    if (req.method === "HEAD") return res.end();
    createReadStream(file).pipe(res);
  } catch (e) { console.error(e); if (!res.headersSent) send(res, 500, "server error"); else res.end(); }
}).listen(PORT, HOST, async () => { await readVersion(); console.log(`귀농생활2 서버 http://${HOST}:${PORT}  (www: ${WWW}, v${version})`); });
