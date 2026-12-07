import { deltaE2000, rgbToLab } from './color-matching.js';

export class WadaCatalog {
  constructor(sourceColors) {
    if (!Array.isArray(sourceColors) || !sourceColors.length) throw new Error('Wada-Farbdaten fehlen.');
    this.colors = sourceColors.map((color, index) => {
      if (typeof color.name !== 'string' || !/^#[0-9a-f]{6}$/i.test(color.hex)
        || !Array.isArray(color.rgb) || color.rgb.length !== 3
        || !color.rgb.every(c => Number.isInteger(c) && c >= 0 && c <= 255)
        || !Array.isArray(color.combinations) || !color.combinations.length
        || !color.combinations.every(id => Number.isInteger(id) && id > 0)) throw new Error('Ungültige Wada-Farbdaten.');
      const [r, g, b] = color.rgb;
      return { ...color, id: index + 1, labD65: rgbToLab({ r, g, b }) };
    });
    const combinations = new Map();
    // Iterating the original array preserves the dataset's color order.
    // Never move the matched color to the front or sort by hue/HEX.
    for (const color of this.colors) {
      for (const id of color.combinations) {
        if (!combinations.has(id)) combinations.set(id, { id, colors: [] });
        combinations.get(id).colors.push(color);
      }
    }
    this.combinations = [...combinations.values()].sort((a, b) => a.id - b.id);
    if (this.combinations.some(p => ![2, 3, 4].includes(p.colors.length))) throw new Error('Unvollständige Wada-Kombinationen.');
    this.byColor = new Map(this.colors.map(color => [color.id, this.combinations.filter(palette => color.combinations.includes(palette.id))]));
  }

  nearest(rgb) {
    const lab = rgbToLab(rgb);
    let color = this.colors[0], distance = Infinity;
    for (const candidate of this.colors) {
      const next = deltaE2000(lab, candidate.labD65);
      if (next < distance) { color = candidate; distance = next; }
    }
    return { color, distance, combinations: this.byColor.get(color.id) };
  }
}

export async function loadWadaCatalog(fetcher = fetch) {
  const response = await fetcher(new URL('../data/wada-colors.json', import.meta.url));
  if (!response.ok) throw new Error('Wada-Farbdaten konnten nicht geladen werden.');
  return new WadaCatalog(await response.json());
}
