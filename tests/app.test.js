import test from 'node:test';
import assert from 'node:assert/strict';

test('UI: initial state → camera → scan → resume → background → restart → denied permission → retry', async () => {
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id, { textContent: '', dataset: {}, style: {}, hidden: false, disabled: false, listeners: {}, addEventListener(name, cb) { this.listeners[name] = cb; } });
    return elements.get(id);
  };
  let raf;
  let channels = [116, 133, 112, 255];
  const documentListeners = {}, windowListeners = {};
  const track = { stopCount: 0, stop() { this.stopCount++; }, addEventListener() {} };
  let rejectPermission = false;
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { mediaDevices: { getUserMedia: async () => {
    if (rejectPermission) throw new DOMException('denied', 'NotAllowedError');
    return { getTracks: () => [track], getVideoTracks: () => [track] };
  } } } });
  globalThis.document = {
    getElementById: element, hidden: false,
    addEventListener: (name, cb) => { documentListeners[name] = cb; },
    createElement: () => ({ getContext: () => ({ drawImage() {}, getImageData: () => ({ data: new Uint8ClampedArray(channels) }) }) }),
  };
  globalThis.window = { addEventListener: (name, cb) => { windowListeners[name] = cb; } };
  globalThis.isSecureContext = true;
  globalThis.requestAnimationFrame = cb => { raf = cb; return 1; };
  globalThis.cancelAnimationFrame = () => { raf = null; };
  Object.assign(element('camera'), { readyState: 2, videoWidth: 1280, videoHeight: 720, play: async () => {}, getBoundingClientRect: () => ({ width: 342, height: 295 }) });
  const flush = () => new Promise(resolve => setImmediate(resolve));
  await import('../public/src/app.js');
  const click = async () => { element('scan-button').listeners.click(); await flush(); };
  assert.equal(element('button-label').textContent, 'Kamera starten');
  await click();
  assert.equal(element('scan-button').disabled, true); // A scan cannot fix an old/nonexistent frame.
  raf(1000);
  assert.equal(element('hex').textContent, '#748570');
  assert.equal(element('rgb').textContent, '116 / 133 / 112');
  assert.equal(element('badge-text').textContent, 'LIVE');
  await click(); channels = [255, 0, 0, 255]; raf(1200);
  assert.equal(element('hex').textContent, '#748570');
  assert.equal(element('badge-text').textContent, 'FIXIERT');
  await click(); raf(1400);
  assert.equal(element('hex').textContent, '#FF0000');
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
