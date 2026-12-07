import { readFile, readdir, access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = new URL('../public/', import.meta.url);
async function checkJs(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
    if (entry.isDirectory()) await checkJs(path);
    else if (entry.name.endsWith('.js')) {
      const result = spawnSync(process.execPath, ['--check', fileURLToPath(path)], { encoding: 'utf8' });
      assert.equal(result.status, 0, result.stderr);
    }
  }
}
await checkJs(root);
const manifest = JSON.parse(await readFile(new URL('manifest.webmanifest', root), 'utf8'));
for (const icon of manifest.icons) {
  const data = await readFile(new URL(icon.src, root));
  assert.equal(data.subarray(1, 4).toString(), 'PNG');
  const size = `${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`;
  assert.equal(size, icon.sizes);
}
const html = await readFile(new URL('index.html', root), 'utf8');
for (const [, path] of html.matchAll(/(?:href|src)="(\.\/[^"#]+)"/g)) await access(new URL(path, root));
const worker = await readFile(new URL('sw.js', root), 'utf8');
const assets = worker.match(/const ASSETS = \[([\s\S]*?)\];/)[1];
for (const [, path] of assets.matchAll(/'([^']+)'/g)) await access(new URL(path, root));
assert.match(html, /<video[^>]+playsinline/);
assert.match(html, /lang="de"/);
console.log('JavaScript, Manifest, PNG-Grössen und verlinkte App-/Offline-Dateien geprüft.');
