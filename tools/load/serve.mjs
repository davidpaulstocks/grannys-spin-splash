/** Static server for an existing dist/ (read-only), gzip for text like a CDN would. node serve.mjs <dir> <port> */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { join, extname, normalize } from 'node:path';
const dir = process.argv[2]; const port = Number(process.argv[3] ?? 5990);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.ktx2': 'image/ktx2', '.bin': 'application/octet-stream' };
const cache = new Map();
createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = join(dir, normalize(p)); if (!f.startsWith(dir)) { res.writeHead(403); return res.end(); }
    await stat(f);
    const ext = extname(f); let body = cache.get(f);
    const zip = ['.html', '.js', '.css', '.json', '.svg'].includes(ext);
    if (!body) { body = await readFile(f); if (zip) body = gzipSync(body, { level: 6 }); cache.set(f, body); }
    res.writeHead(200, { 'content-type': types[ext] ?? 'application/octet-stream', 'content-length': body.length, ...(zip ? { 'content-encoding': 'gzip' } : {}), 'cache-control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(port, () => console.log('serving', dir, 'on', port));
