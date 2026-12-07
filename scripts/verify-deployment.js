import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { PAGE_FILES } from './release-files.js';

// Verify the directory URL as well as index.html: a README rendered by Jekyll
// can return HTTP 200, so status checks alone cannot prove a working app.
export async function verifyPublishedApp(baseUrl, expectedFiles, fetcher = fetch) {
  const base = new URL(baseUrl.endsWith('/') ? baseUrl : baseUrl + '/');
  assert.equal(base.protocol, 'https:', 'The deployment must use HTTPS.');
  const entries = [['', expectedFiles.get('index.html')], ...expectedFiles];
  assert.ok(entries[0][1], 'Expected app index.html is missing.');
  await Promise.all(entries.map(async ([path, expected]) => {
    const url = new URL(path, base);
    const response = await fetcher(url, {
      cache: 'no-store', headers: { 'Cache-Control': 'no-cache' },
      signal: AbortSignal.timeout(15000),
    });
    assert.equal(response.status, 200, `HTTP error for ${url}`);
    assert.equal(response.url ? new URL(response.url).protocol : base.protocol, 'https:', `Insecure redirect: ${url}`);
    if (!path || path === 'index.html') assert.match(response.headers.get('content-type') || '', /text\/html/i, `Wrong content type: ${url}`);
    const actual = Buffer.from(await response.arrayBuffer());
    assert.ok(actual.equals(expected), `Published ${path || '/'} differs from the app. A README/Jekyll deployment or stale artifact may have replaced dist/.`);
  }));
  return `${base.href}: app index at / and all ${expectedFiles.size} assets match the reviewed files.`;
}

async function main() {
  const base = process.argv[2];
  if (!base) throw new Error('Usage: node scripts/verify-deployment.js <https-pages-url>');
  const expected = new Map(await Promise.all(PAGE_FILES.map(async path => [path, await readFile(new URL('../public/' + path, import.meta.url))])));
  const attempts = Number(process.env.IRO_VERIFY_ATTEMPTS || 12);
  assert.ok(Number.isInteger(attempts) && attempts >= 1 && attempts <= 24, 'Invalid IRO_VERIFY_ATTEMPTS.');
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      console.log(await verifyPublishedApp(base, expected));
      return;
    } catch (error) {
      if (attempt === attempts) throw error;
      console.log(`Pages verification ${attempt}/${attempts}: ${error.message.split('\n')[0]}; retrying in 5s.`);
      await delay(5000);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
