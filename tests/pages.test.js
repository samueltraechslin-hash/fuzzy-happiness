import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import vm from 'node:vm';
import { PAGE_FILES } from '../scripts/release-files.js';

const root = new URL('../public/', import.meta.url);

test('HTML, modules, manifest and icons stay inside the GitHub Pages project subpath', async () => {
  const base = new URL('https://example.github.io/iro-pocket-color-scanner/');
  const published = new Set(PAGE_FILES.map(path => new URL(path, base).href));
  const verify = (path, source = base) => {
    const url = new URL(path, source);
    assert.ok(url.href.startsWith(base.href), `Escapes project subpath: ${path}`);
    assert.ok(url.href === base.href || published.has(url.href), `Not in Pages artifact: ${url}`);
    return url;
  };
  const html = await readFile(new URL('index.html', root), 'utf8');
  for (const [, path] of html.matchAll(/(?:href|src)="([^"]+)"/g)) verify(path);
  const manifest = JSON.parse(await readFile(new URL('manifest.webmanifest', root), 'utf8'));
  for (const path of [manifest.id, manifest.scope, manifest.start_url, ...manifest.icons.map(icon => icon.src)]) verify(path);
  for (const name of PAGE_FILES.filter(path => path.endsWith('.js') && path !== 'sw.js')) {
    const code = await readFile(new URL(name, root), 'utf8');
    for (const [, path] of code.matchAll(/(?:from\s+|new URL\()'([^']+)'/g)) verify(path, new URL(name, base));
  }
  for (const path of PAGE_FILES) await access(new URL(path, root));
  assert.match(html, /http-equiv="Content-Security-Policy"/);
  assert.match(html, /<video[^>]*autoplay[^>]*muted[^>]*playsinline/);
});

test('service worker separates sibling Pages projects and caches only app files', async () => {
  const handlers = {};
  let urls, deleted = [];
  const origin = 'https://example.github.io/iro-pocket-color-scanner/';
  const cacheKey = 'iro-shell:/iro-pocket-color-scanner/:v2';
  const code = await readFile(new URL('sw.js', root), 'utf8');
  const context = {
    URL, Set, Promise,
    self: { location: { href: origin + 'sw.js' }, addEventListener: (name, cb) => { handlers[name] = cb; }, skipWaiting: async () => {}, clients: { claim: async () => {} } },
    caches: {
      open: async key => { assert.equal(key, cacheKey); return { addAll: async list => { urls = list; }, match: async request => `cached:${request.url}` }; },
      keys: async () => [cacheKey, 'iro-shell:/iro-pocket-color-scanner/:v1', 'iro-shell:/another-app/:v1', 'unrelated-cache'],
      delete: async key => { deleted.push(key); },
    },
    fetch: async () => { throw new Error('offline'); },
  };
  vm.runInNewContext(code, context);
  let pending;
  handlers.install({ waitUntil: p => { pending = p; } }); await pending;
  for (const path of urls) assert.ok(path === './' || PAGE_FILES.includes(path.slice(2)));
  handlers.activate({ waitUntil: p => { pending = p; } }); await pending;
  assert.deepEqual(deleted, ['iro-shell:/iro-pocket-color-scanner/:v1']);
  let response;
  handlers.fetch({ request: { method: 'GET', url: origin + 'styles.css' }, respondWith: p => { response = p; } });
  assert.equal(await response, `cached:${origin}styles.css`);
  response = null;
  handlers.fetch({ request: { method: 'GET', url: 'https://example.github.io/another-app/styles.css' }, respondWith: p => { response = p; } });
  assert.equal(response, null);
});
