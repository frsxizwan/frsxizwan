/* The whole shop on your own computer: npm run dev */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)), port = +process.env.PORT || 3000;
if (existsSync(join(root, ".env"))) process.loadEnvFile(join(root, ".env"));
process.env.SITE_URL ||= `http://localhost:${port}`;
const { handle } = await import("./app.js"), { setup } = await import("./setup.js");
console.log(`database ready, ${await setup()} bottles and sizes added`);

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".mp4": "video/mp4", ".mp3": "audio/mpeg", ".m4a": "audio/mp4" };
const headers = Object.fromEntries(JSON.parse(readFileSync(join(root, "vercel.json"))).headers[0].headers.filter(h => h.key !== "Strict-Transport-Security").map(h => [h.key, h.value]));

createServer(async (req, res) => {
  const url = new URL(req.url, process.env.SITE_URL);
  try {
    if (url.pathname.startsWith("/api")) {
      const chunks = []; for await (const c of req) chunks.push(c);
      const h = new Headers(Object.entries(req.headers).filter(([k]) => !k.startsWith("x-")).map(([k, v]) => [k, String(v)])); h.set("x-real-ip", req.headers["x-real-ip"] || req.socket.remoteAddress);
      const out = await handle(new Request(url, { method: req.method, headers: h, body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks) }));
      const set = out.headers.getSetCookie(); res.writeHead(out.status, { ...Object.fromEntries(out.headers), ...(set.length && { "set-cookie": set }) });
      return res.end(Buffer.from(await out.arrayBuffer()));
    }
    const path = normalize(url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname));
    if (url.pathname === "/admin") { res.writeHead(307, { location: "/#admin" }); return res.end(); }
    if (!/^\/(index\.html|css\/|js\/|assets\/)/.test(path)) throw 0;
    const file = join(root, path), size = (await stat(file)).size, range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || ""), type = { ...headers, "content-type": TYPES[extname(file)] || "application/octet-stream", "accept-ranges": "bytes" };
    if (range) { const a = +range[1], b = range[2] ? +range[2] : size - 1; res.writeHead(206, { ...type, "content-range": `bytes ${a}-${b}/${size}`, "content-length": b - a + 1 }); return createReadStream(file, { start: a, end: b }).pipe(res); }
    res.writeHead(200, type); res.end(await readFile(file));
  } catch (e) { if (e && e.code !== "ENOENT" && e !== 0) console.error(e); if (!res.headersSent) res.writeHead(404); res.end("Not found"); }
}).listen(port, () => console.log(`open ${process.env.SITE_URL}`));
