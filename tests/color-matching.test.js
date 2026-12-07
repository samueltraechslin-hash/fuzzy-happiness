import test from 'node:test';
import assert from 'node:assert/strict';
import { rgbToLab, deltaE2000 } from '../public/src/color-matching.js';

test('sRGB conversion uses a consistent D65 white point for camera and reference colors', () => {
  assert.deepEqual(rgbToLab({ r: 0, g: 0, b: 0 }), [0, 0, 0]);
  const white = rgbToLab({ r: 255, g: 255, b: 255 });
  assert.ok(Math.abs(white[0] - 100) < .0001);
  assert.ok(Math.abs(white[1]) < .0001 && Math.abs(white[2]) < .0001);
  const red = rgbToLab({ r: 255, g: 0, b: 0 });
  for (const [actual, expected] of red.map((v, i) => [v, [53.2408, 80.0925, 67.2032][i]])) assert.ok(Math.abs(actual - expected) < .001);
});

test('CIEDE2000 matches published Sharma reference pairs, including achromatic cases', () => {
  const pairs = [
    [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
    [[50, 3.1571, -77.2803], [50, 0, -82.7485], 2.8615],
    [[50, 2.8361, -74.0200], [50, 0, -82.7485], 3.4412],
    [[50, -1.3802, -84.2814], [50, 0, -82.7485], 1],
    [[50, -1.1848, -84.8006], [50, 0, -82.7485], 1],
    [[50, -.9009, -85.5211], [50, 0, -82.7485], 1],
    [[50, 0, 0], [50, -1, 2], 2.3669],
    [[50, -1, 2], [50, 0, 0], 2.3669],
    [[50, 2.49, -.001], [50, -2.49, .001], 7.1792],
    [[50, 2.49, -.001], [50, -2.49, .0011], 7.2195],
  ];
  for (const [a, b, expected] of pairs) {
    assert.ok(Math.abs(deltaE2000(a, b) - expected) < .0001, `${a} / ${b}`);
    assert.ok(Math.abs(deltaE2000(a, b) - deltaE2000(b, a)) < 1e-10);
    assert.equal(deltaE2000(a, a), 0);
  }
});
