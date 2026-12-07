import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { WadaCatalog, loadWadaCatalog } from '../public/src/wada.js';

const bytes = await readFile(new URL('../public/data/wada-colors.json', import.meta.url));
const source = JSON.parse(bytes);
const catalog = new WadaCatalog(source);

test('Wada data is the unmodified pinned source, with all 159 colors and 348 original combinations', () => {
  const blob = createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex');
  assert.equal(blob, '256dbc53d5e36f9d1c645950fc5c3e3b4ac94299');
  assert.equal(catalog.colors.length, 159);
  assert.equal(catalog.combinations.length, 348);
  assert.deepEqual(catalog.combinations.map(p => p.id), Array.from({ length: 348 }, (_, i) => i + 1));
  const sizes = catalog.combinations.reduce((counts, p) => { counts[p.colors.length] = (counts[p.colors.length] || 0) + 1; return counts; }, {});
  assert.deepEqual(sizes, { 2: 120, 3: 120, 4: 108 });
});

test('every combination retains original color-array order and every color returns all its combinations', () => {
  for (const palette of catalog.combinations) {
    const original = source.map((c, i) => ({ ...c, id: i + 1 })).filter(c => c.combinations.includes(palette.id));
    assert.deepEqual(palette.colors.map(c => c.name), original.map(c => c.name));
    assert.deepEqual(palette.colors.map(c => c.hex), original.map(c => c.hex));
  }
  for (const color of catalog.colors) {
    assert.deepEqual(catalog.byColor.get(color.id).map(p => p.id), [...color.combinations].sort((a, b) => a - b));
    for (const palette of catalog.byColor.get(color.id)) assert.ok(palette.colors.some(c => c.id === color.id));
  }
});

test('matching uses all reference colors and exact source RGB values have zero perceptual difference', () => {
  for (const color of source) {
    const [r, g, b] = color.rgb;
    const match = catalog.nearest({ r, g, b });
    assert.equal(match.distance, 0);
    assert.deepEqual(match.color.rgb, color.rgb);
    assert.equal(match.combinations.length, match.color.combinations.length);
  }
});

test('local data loader reports failures instead of inventing substitute palettes', async () => {
  const loaded = await loadWadaCatalog(async url => {
    assert.ok(url.pathname.endsWith('/data/wada-colors.json'));
    return { ok: true, json: async () => source };
  });
  assert.equal(loaded.combinations.length, 348);
  await assert.rejects(loadWadaCatalog(async () => ({ ok: false })), /nicht geladen/);
  assert.throws(() => new WadaCatalog([]), /fehlen/);
});
