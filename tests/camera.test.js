import test from 'node:test';
import assert from 'node:assert/strict';
import { CameraSource } from '../public/src/sources/camera.js';

let drawArgs, pixelData, callback, errorToThrow;
globalThis.isSecureContext = true;
globalThis.requestAnimationFrame = fn => { callback = fn; return 1; };
globalThis.cancelAnimationFrame = () => { callback = null; };
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ({
  drawImage: (...args) => { drawArgs = args; if (errorToThrow) throw errorToThrow; },
  getImageData: () => ({ data: pixelData }),
}) }) };

function fixture(getUserMedia) {
  const track = { stopped: 0, stop() { this.stopped++; }, addEventListener(name, cb) { this[name] = cb; } };
  const stream = { getTracks: () => [track], getVideoTracks: () => [track] };
  const video = { srcObject: null, readyState: 2, videoWidth: 1280, videoHeight: 720, play: async () => {} };
  const samples = [], errors = [], calls = [];
  const source = new CameraSource(video, {
    mediaDevices: { getUserMedia: async c => { calls.push(c); return getUserMedia ? getUserMedia(c, stream) : stream; } },
    onSample: sample => samples.push(sample), onError: error => errors.push(error),
  });
  pixelData = new Uint8ClampedArray(1600 * 4);
  for (let i = 0; i < pixelData.length; i += 4) pixelData.set([116, 133, 112, 255], i);
  errorToThrow = null;
  return { source, video, stream, track, samples, errors, calls };
}

test('rear camera preferred without audio, exact original-frame crop, pause/resume, cleanup', async () => {
  const f = fixture();
  assert.equal(await f.source.start(), true);
  assert.equal(f.calls[0].audio, false);
  assert.deepEqual(f.calls[0].video.facingMode, { ideal: 'environment' });
  callback(1000);
  assert.deepEqual(drawArgs.slice(1), [620, 340, 40, 40, 0, 0, 40, 40]);
  assert.deepEqual(f.samples[0].rgb, { r: 116, g: 133, b: 112 });
  f.source.pause(); callback(1200);
  assert.equal(f.samples.length, 1);
  assert.equal(f.video.srcObject, f.stream); // Scan freezes only the numeric measurement.
  f.source.resume(); callback(1400);
  assert.equal(f.samples.length, 2);
  f.source.stop();
  assert.equal(f.track.stopped, 1);
  assert.equal(f.video.srcObject, null);
  assert.equal(callback, null);
});

test('a permission response arriving after stop releases the new stream immediately', async () => {
  let resolve;
  const f = fixture(() => new Promise(r => { resolve = r; }));
  const pending = f.source.start();
  f.source.stop(); resolve(f.stream);
  assert.equal(await pending, false);
  assert.equal(f.track.stopped, 1);
  assert.equal(f.video.srcObject, null);
});

test('permission denied propagates, never requests a second permission as fallback', async () => {
  const f = fixture(() => { throw new DOMException('denied', 'NotAllowedError'); });
  await assert.rejects(f.source.start(), { name: 'NotAllowedError' });
  assert.equal(f.calls.length, 1);
  assert.equal(f.video.srcObject, null);
});

test('unsupported resolution retries with relaxed camera constraints', async () => {
  const f = fixture((c, stream) => { if (c.video.width) throw new DOMException('constraints', 'OverconstrainedError'); return stream; });
  await f.source.start();
  assert.equal(f.calls.length, 2);
  assert.equal(f.calls[1].video.width, undefined);
  f.source.stop();
});

test('playback failure, lost track and canvas read failure all release the camera', async () => {
  const play = fixture();
  play.video.play = async () => { throw new DOMException('play failed', 'AbortError'); };
  await assert.rejects(play.source.start(), { name: 'AbortError' });
  assert.equal(play.track.stopped, 1);
  const ended = fixture(); await ended.source.start(); ended.track.ended();
  assert.equal(ended.track.stopped, 1);
  assert.equal(ended.errors[0].name, 'CameraEndedError');
  const canvas = fixture(); await canvas.source.start(); errorToThrow = new Error('draw failed'); callback(1000);
  assert.equal(canvas.track.stopped, 1);
  assert.equal(canvas.errors[0].message, 'draw failed');
});

test('HTTP is rejected before a camera request and missing video frames are not sampled', async () => {
  const f = fixture(); globalThis.isSecureContext = false;
  await assert.rejects(f.source.start(), { name: 'SecurityError' });
  assert.equal(f.calls.length, 0);
  globalThis.isSecureContext = true;
  f.video.readyState = 0; await f.source.start(); callback(1000);
  assert.equal(f.samples.length, 0);
  f.source.stop();
});
