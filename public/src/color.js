export const SAMPLE_SIZE = 40;

// Coordinates are in the original video frame, never in CSS or device pixels.
export function centerRegion(width, height, size = SAMPLE_SIZE) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < size || height < size) {
    throw new RangeError('Das Kamerabild ist für die Messung zu klein.');
  }
  return { x: Math.floor((width - size) / 2), y: Math.floor((height - size) / 2), width: size, height: size };
}

// Matches object-fit: cover and object-position: center in styles.css.
export function regionInPreview(region, videoWidth, videoHeight, previewWidth, previewHeight) {
  const scale = Math.max(previewWidth / videoWidth, previewHeight / videoHeight);
  return {
    x: region.x * scale + (previewWidth - videoWidth * scale) / 2,
    y: region.y * scale + (previewHeight - videoHeight * scale) / 2,
    width: region.width * scale,
    height: region.height * scale,
  };
}

export function averageRgb(rgba) {
  if (!rgba.length || rgba.length % 4) throw new RangeError('Ungültige Pixeldaten.');
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    r += rgba[i]; g += rgba[i + 1]; b += rgba[i + 2];
  }
  const count = rgba.length / 4;
  return { r: Math.round(r / count), g: Math.round(g / count), b: Math.round(b / count) };
}

export function toHex({ r, g, b }) {
  return '#' + [r, g, b].map(value => value.toString(16).padStart(2, '0')).join('').toUpperCase();
}

function luminance({ r, g, b }) {
  const linear = [r, g, b].map(value => {
    const c = value / 255;
    return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
  });
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
}

export function textColor(rgb) {
  // Black or white guarantees >= 4.5:1 contrast for every measured sRGB color.
  return luminance(rgb) > .179 ? '#000000' : '#FFFFFF';
}
