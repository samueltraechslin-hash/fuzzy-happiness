import test from 'node:test';
import assert from 'node:assert/strict';
import { averageRgb, centerRegion, regionInPreview, textColor, toHex } from '../public/src/color.js';
import { cameraErrorMessage } from '../public/src/camera-errors.js';

test('averages all 1,600 source pixels with rounding and preserves RGB channel order', () => {
  const pixels = new Uint8ClampedArray(40 * 40 * 4);
  for (let i = 0; i < pixels.length; i += 4) pixels.set(i < pixels.length / 2 ? [100, 120, 80, 255] : [132, 146, 144, 255], i);
  const rgb = averageRgb(pixels);
  assert.deepEqual(rgb, { r: 116, g: 133, b: 112 });
  assert.equal(toHex(rgb), '#748570');
  assert.equal(toHex({ r: 0, g: 15, b: 255 }), '#000FFF');
  assert.throws(() => averageRgb([]), RangeError);
});

test('samples exactly 40 × 40 pixels in landscape and portrait source frames', () => {
  assert.deepEqual(centerRegion(1920, 1080), { x: 940, y: 520, width: 40, height: 40 });
  assert.deepEqual(centerRegion(720, 1280), { x: 340, y: 620, width: 40, height: 40 });
  assert.deepEqual(centerRegion(1281, 721), { x: 620, y: 340, width: 40, height: 40 });
  assert.throws(() => centerRegion(39, 400), RangeError);
});

test('cover mapping accounts for horizontal and vertical crop, regardless of DPR', () => {
  for (const [w, h, pw, ph] of [[1920, 1080, 342, 295], [720, 1280, 342, 295], [1280, 720, 844, 390]]) {
    const rect = regionInPreview(centerRegion(w, h), w, h, pw, ph);
    assert.ok(Math.abs(rect.x + rect.width / 2 - pw / 2) < 1e-8);
    assert.ok(Math.abs(rect.y + rect.height / 2 - ph / 2) < 1e-8);
    assert.equal(rect.width, 40 * Math.max(pw / w, ph / h));
  }
});

test('swatch text meets WCAG AA for a grid of light, dark and saturated colors', () => {
  const lum = c => { const v = c / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  for (let r = 0; r <= 255; r += 17) for (let g = 0; g <= 255; g += 17) for (let b = 0; b <= 255; b += 17) {
    const l = .2126 * lum(r) + .7152 * lum(g) + .0722 * lum(b);
    const ratio = textColor({ r, g, b }) === '#000000' ? (l + .05) / .05 : 1.05 / (l + .05);
    assert.ok(ratio >= 4.5, `${r},${g},${b}: ${ratio}`);
  }
});

test('camera errors explain permission, HTTPS and device recovery in German', () => {
  assert.match(cameraErrorMessage({ name: 'NotAllowedError' }), /Website-Einstellungen von Safari/);
  assert.match(cameraErrorMessage({ name: 'SecurityError' }), /HTTPS/);
  assert.match(cameraErrorMessage({ name: 'NotFoundError' }), /Keine Kamera/);
  assert.match(cameraErrorMessage({ name: 'NotReadableError' }), /andere Kamera-Apps/);
  assert.match(cameraErrorMessage({ name: 'UnknownError' }), /erneut/);
});
