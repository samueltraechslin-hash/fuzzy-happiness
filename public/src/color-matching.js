// sRGB → XYZ → CIELAB, D65/2° for both the camera and the displayed Wada RGB.
// The source dataset's print-profile Lab values use D50 and are not mixed in.
export function rgbToLab({ r, g, b }) {
  const linear = [r, g, b].map(value => {
    const c = value / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  });
  const [R, G, B] = linear;
  const xyz = [
    (R * .4124564 + G * .3575761 + B * .1804375) / .95047,
    R * .2126729 + G * .7151522 + B * .0721750,
    (R * .0193339 + G * .1191920 + B * .9503041) / 1.08883,
  ].map(t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * xyz[1] - 16, 500 * (xyz[0] - xyz[1]), 200 * (xyz[1] - xyz[2])];
}

// CIEDE2000, kL = kC = kH = 1 (Sharma, Wu & Dalal, 2005).
export function deltaE2000([L1, a1, b1], [L2, a2, b2]) {
  const rad = degrees => degrees * Math.PI / 180;
  const deg = radians => radians * 180 / Math.PI;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2);
  const cMean7 = ((C1 + C2) / 2) ** 7;
  const G = .5 * (1 - Math.sqrt(cMean7 / (cMean7 + 25 ** 7)));
  const A1 = (1 + G) * a1, A2 = (1 + G) * a2;
  const c1 = Math.hypot(A1, b1), c2 = Math.hypot(A2, b2);
  const hue = (a, b) => a === 0 && b === 0 ? 0 : (deg(Math.atan2(b, a)) + 360) % 360;
  const h1 = hue(A1, b1), h2 = hue(A2, b2);
  const dL = L2 - L1, dC = c2 - c1;
  let dh = h2 - h1;
  if (c1 * c2 === 0) dh = 0;
  else if (dh > 180) dh -= 360;
  else if (dh < -180) dh += 360;
  const dH = 2 * Math.sqrt(c1 * c2) * Math.sin(rad(dh / 2));
  const lMean = (L1 + L2) / 2, cMean = (c1 + c2) / 2;
  let hMean;
  if (c1 * c2 === 0) hMean = h1 + h2;
  else if (Math.abs(h1 - h2) <= 180) hMean = (h1 + h2) / 2;
  else hMean = (h1 + h2 + (h1 + h2 < 360 ? 360 : -360)) / 2;
  const T = 1 - .17 * Math.cos(rad(hMean - 30)) + .24 * Math.cos(rad(2 * hMean))
    + .32 * Math.cos(rad(3 * hMean + 6)) - .20 * Math.cos(rad(4 * hMean - 63));
  const lOffset = (lMean - 50) ** 2;
  const sL = 1 + .015 * lOffset / Math.sqrt(20 + lOffset);
  const sC = 1 + .045 * cMean, sH = 1 + .015 * cMean * T;
  const theta = 30 * Math.exp(-(((hMean - 275) / 25) ** 2));
  const rC = 2 * Math.sqrt(cMean ** 7 / (cMean ** 7 + 25 ** 7));
  const rT = -Math.sin(rad(2 * theta)) * rC;
  const l = dL / sL, c = dC / sC, h = dH / sH;
  return Math.sqrt(Math.max(0, l * l + c * c + h * h + rT * c * h));
}
