import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { WadaCatalog } from '../public/src/wada.js';

test('UI: initial state → camera → scan → resume → background → restart → denied permission → retry', async () => {
  const elements = new Map();
  const createElement = tag => ({
    tagName: tag, textContent: '', dataset: {}, style: {}, hidden: false, disabled: false,
    children: [], attributes: {}, listeners: {}, isConnected: true,
    addEventListener(name, cb) { this.listeners[name] = cb; },
    setAttribute(name, value) { this.attributes[name] = value; },
    append(...children) { for (const child of children) this.children.push(...(child.tagName === '#fragment' ? child.children : [child])); },
    replaceChildren(...children) { this.children = []; this.append(...children); },
    focus() { this.focused = true; }, select() { this.selected = true; },
    showModal() { this.open = true; }, close() { this.open = false; this.listeners.close?.(); },
    getContext: () => ({ drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray(channels) }) }),
  });
  const element = id => {
    if (!elements.has(id)) elements.set(id, createElement(id));
    return elements.get(id);
  };
  let raf;
  let channels = [116, 133, 112, 255];
  const documentListeners = {}, windowListeners = {};
  const track = { stopCount: 0, stop() { this.stopCount++; }, addEventListener() {} };
  let rejectPermission = false;
  const copied = [];
  const wadaData = JSON.parse(await readFile(new URL('../public/data/wada-colors.json', import.meta.url)));
  const catalog = new WadaCatalog(wadaData);
  globalThis.fetch = async () => ({ ok: true, json: async () => wadaData });
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { mediaDevices: { getUserMedia: async () => {
    if (rejectPermission) throw new DOMException('denied', 'NotAllowedError');
    return { getTracks: () => [track], getVideoTracks: () => [track] };
  } }, clipboard: { writeText: async value => { copied.push(value); } } } });
  globalThis.document = {
    getElementById: element, hidden: false,
    addEventListener: (name, cb) => { documentListeners[name] = cb; },
    createElement, createDocumentFragment: () => createElement('#fragment'), body: element('body'),
  };
  globalThis.window = { addEventListener: (name, cb) => { windowListeners[name] = cb; } };
  globalThis.isSecureContext = true;
  globalThis.requestAnimationFrame = cb => { raf = cb; return 1; };
  globalThis.cancelAnimationFrame = () => { raf = null; };
  Object.assign(element('camera'), { readyState: 2, videoWidth: 1280, videoHeight: 720, play: async () => {}, getBoundingClientRect: () => ({ width: 342, height: 295 }) });
  const flush = () => new Promise(resolve => setImmediate(resolve));
  await import('../public/src/app.js');
  await flush();
  const click = async () => { element('scan-button').listeners.click(); await flush(); };
  assert.equal(element('button-label').textContent, 'Kamera starten');
  await click();
  assert.equal(element('scan-button').disabled, true); // A scan cannot fix an old/nonexistent frame.
  raf(1000);
  assert.equal(element('hex').textContent, '#748570');
  assert.equal(element('rgb').textContent, '116 / 133 / 112');
  assert.equal(element('badge-text').textContent, 'LIVE');
  const green = catalog.nearest({ r: 116, g: 133, b: 112 });
  assert.equal(element('wada-name').textContent, green.color.name);
  assert.equal(element('palette-grid').children.length, green.combinations.length);
  await click(); channels = [255, 0, 0, 255]; raf(1200);
  assert.equal(element('hex').textContent, '#748570');
  assert.equal(element('badge-text').textContent, 'FIXIERT');
  assert.equal(element('wada-name').textContent, green.color.name);
  const firstTile = element('palette-grid').children[0].children[0];
  firstTile.listeners.click();
  assert.equal(element('palette-dialog').open, true);
  assert.equal(element('palette-detail-colors').children.length, green.combinations[0].colors.length);
  assert.deepEqual(element('palette-detail-colors').children.map(row => row.children[1].textContent), green.combinations[0].colors.map(c => c.name));
  element('palette-detail-colors').children[0].children[2].listeners.click(); await flush();
  assert.equal(copied[0], green.combinations[0].colors[0].hex.toUpperCase());
  assert.match(element('palette-copy-status').textContent, /kopiert/);
  navigator.clipboard.writeText = async () => { throw new Error('Clipboard unavailable'); };
  element('palette-detail-colors').children[0].children[2].listeners.click(); await flush();
  assert.equal(element('palette-copy-fallback').hidden, false);
  assert.equal(element('palette-copy-fallback').value, copied[0]);
  assert.equal(element('palette-copy-fallback').selected, true);
  assert.match(element('palette-copy-status').textContent, /Auswahlmenü/);
  element('palette-close').listeners.click();
  assert.equal(element('palette-dialog').open, false);
  assert.equal(firstTile.focused, true);
  await click(); raf(1400);
  assert.equal(element('hex').textContent, '#FF0000');
  assert.equal(element('wada-name').textContent, catalog.nearest({ r: 255, g: 0, b: 0 }).color.name);
  globalThis.document.hidden = true; documentListeners.visibilitychange();
  assert.equal(track.stopCount, 1);
  assert.equal(element('hex').textContent, '#FF0000');
  assert.equal(element('button-label').textContent, 'Kamera fortsetzen');
  globalThis.document.hidden = false;
  await click(); raf(1600);
  windowListeners.pagehide(); rejectPermission = true;
  await click();
  assert.equal(element('badge-text').textContent, 'KEIN ZUGRIFF');
  assert.match(element('status').textContent, /Safari/);
  assert.equal(element('scan-button').disabled, false);
  rejectPermission = false; await click(); raf(1800);
  assert.equal(element('badge-text').textContent, 'LIVE');
  windowListeners.pagehide();
});
