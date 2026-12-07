import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPublishedApp } from '../scripts/verify-deployment.js';

const base = 'https://example.github.io/iro/';
const index = '<!doctype html><html lang="de"><button id="scan-button">Kamera starten</button></html>';
const expected = new Map([['index.html', Buffer.from(index)], ['src/app.js', Buffer.from('render();')]]);
const response = (content, status = 200, type = 'text/html') => new Response(content, { status, headers: { 'content-type': type } });

test('deployment check rejects a README homepage even when every request returns HTTP 200', async () => {
  await assert.rejects(verifyPublishedApp(base, expected, async url => {
    if (url.href === base) return response('<html><h1>IRO README</h1><p>node scripts/serve.js</p></html>');
    return response(url.pathname.endsWith('app.js') ? 'render();' : index);
  }), /README\/Jekyll deployment/);
});

test('deployment check catches missing or incorrect app assets', async () => {
  await assert.rejects(verifyPublishedApp(base, expected, async url => {
    return url.pathname.endsWith('app.js') ? response('Not found', 404) : response(index);
  }), /HTTP error/);
  await assert.rejects(verifyPublishedApp(base, expected, async url => {
    return response(url.pathname.endsWith('app.js') ? 'oldCode();' : index);
  }), /differs from the app/);
});

test('deployment check accepts the real index at both root URLs and matching relative modules', async () => {
  const requested = [];
  const result = await verifyPublishedApp(base, expected, async url => {
    requested.push(url.href);
    return url.pathname.endsWith('app.js') ? response('render();', 200, 'application/javascript') : response(index);
  });
  assert.equal(requested.length, 3);
  assert.ok(requested.includes(base));
  assert.ok(requested.includes(base + 'index.html'));
  assert.ok(requested.includes(base + 'src/app.js'));
  assert.match(result, /all 2 assets match/);
});
