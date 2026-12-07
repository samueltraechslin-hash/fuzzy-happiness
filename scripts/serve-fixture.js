// Fixture server. Injects a synthetic video source; never part of public/.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const fixture = new URL('../tests/browser-fixture.js', import.meta.url);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png' };
createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname === '/sw.js') { response.writeHead(404); response.end(); return; }
    let body;
    if (pathname === '/__fixture.js') body = await readFile(fixture);
    else {
      const file = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
      if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !types[extname(file)]) { response.writeHead(404); response.end(); return; }
      body = await readFile(file);
      if (pathname === '/' || pathname === '/index.html') {
        body = Buffer.from(body.toString().replace('<head>', '<head><script src="./__fixture.js"></script>'));
      }
    }
    response.writeHead(200, { 'Content-Type': types[extname(pathname)] || 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(body);
  } catch { response.writeHead(404); response.end(); }
}).listen(4174, '127.0.0.1', () => console.log('Synthetic-camera test: http://127.0.0.1:4174'));
