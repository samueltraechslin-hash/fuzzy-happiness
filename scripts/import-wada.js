// Reproducible import of the MIT-licensed source data; no palettes are invented.
import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const commit = 'c142bd0bc8049ea48db4da5eb397981f047e8ef4';
const upstream = `https://raw.githubusercontent.com/mattdesl/dictionary-of-colour-combinations/${commit}/`;
const files = [
  ['colors.json', 'wada-colors.json', '256dbc53d5e36f9d1c645950fc5c3e3b4ac94299'],
  ['LICENSE.md', 'wada-LICENSE.txt', 'fa3c78432a59cc2b4b50d03e5f3bd5712045c524'],
];
const destination = new URL('../public/data/', import.meta.url);
await mkdir(destination, { recursive: true });
for (const [source, name, expected] of files) {
  const response = await fetch(upstream + source);
  if (!response.ok) throw new Error(`Could not download ${source}: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const blob = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
  if (blob !== expected) throw new Error(`Upstream integrity mismatch: ${source}`);
  await writeFile(new URL(name, destination), bytes);
  console.log(`${name}: verified Git blob ${blob}`);
}
