import { textColor } from './color.js';
import { loadWadaCatalog } from './wada.js';

const $ = id => document.getElementById(id);
const number = id => String(id).padStart(3, '0');

export function colorSquare(colors) {
  const square = document.createElement('span');
  square.className = 'palette-square';
  square.dataset.colors = String(colors.length);
  square.setAttribute('aria-hidden', 'true');
  for (const color of colors) {
    const swatch = document.createElement('span');
    swatch.style.backgroundColor = color.hex;
    square.append(swatch);
  }
  return square;
}

export class PaletteView {
  constructor() {
    this.catalog = null;
    this.rgb = null;
    this.match = null;
    this.trigger = null;
    this.dialog = $('palette-dialog');
    $('palette-close').addEventListener('click', () => this.dialog.close());
    $('palette-retry').addEventListener('click', () => this.load());
    this.dialog.addEventListener('close', () => {
      document.body.style.overflow = this.previousOverflow || '';
      const focus = this.trigger?.isConnected ? this.trigger : $('palette-title');
      focus.focus({ preventScroll: true });
    });
    this.dialog.addEventListener('click', event => {
      if (event.target !== this.dialog) return;
      const box = this.dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) this.dialog.close();
    });
    this.ready = this.load();
  }

  async load() {
    $('palette-retry').hidden = true;
    $('palette-empty').textContent = 'Die Wada-Farbkombinationen werden geladen …';
    try {
      this.catalog = await loadWadaCatalog();
      $('palette-source').textContent = `${this.catalog.colors.length} Wada-Farben · ${this.catalog.combinations.length} originale Kombinationen`;
      $('palette-empty').textContent = 'Starte die Kamera. Zu deinem Farbton findest du hier die originalen Wada-Kombinationen.';
      if (this.rgb) this.update(this.rgb);
    } catch {
      $('palette-empty').textContent = 'Die Wada-Farbdaten sind gerade nicht verfügbar. Deine Kamera funktioniert weiterhin.';
      $('palette-retry').hidden = false;
    }
  }

  update(rgb) {
    this.rgb = { ...rgb };
    if (!this.catalog) return;
    const match = this.catalog.nearest(rgb);
    if (this.match?.color.id === match.color.id) return;
    this.match = match;
    const color = match.color;
    const [r, g, b] = color.rgb;
    $('wada-card').style.backgroundColor = color.hex;
    $('wada-card').style.color = textColor({ r, g, b });
    $('wada-name').textContent = color.name;
    $('wada-hex').textContent = color.hex.toUpperCase();
    $('palette-count').textContent = `${match.combinations.length} Kombinationen mit ${color.name}`;
    $('palette-empty').hidden = true;
    const fragment = document.createDocumentFragment();
    for (const combination of match.combinations) {
      const item = document.createElement('li');
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'palette-tile';
      tile.dataset.combination = String(combination.id);
      tile.setAttribute('aria-label', `Kombination ${number(combination.id)}: ${combination.colors.map(c => c.name).join(', ')}`);
      tile.setAttribute('aria-haspopup', 'dialog');
      tile.append(colorSquare(combination.colors));
      tile.addEventListener('click', () => this.open(combination, tile));
      item.append(tile);
      fragment.append(item);
    }
    $('palette-grid').replaceChildren(fragment);
  }

  open(combination, trigger) {
    this.trigger = trigger;
    $('palette-dialog-title').textContent = `Kombination ${number(combination.id)}`;
    $('palette-dialog-description').textContent = `${combination.colors.length} Farben · Originale Farbreihenfolge`;
    $('palette-detail-square').replaceChildren(colorSquare(combination.colors));
    $('palette-copy-status').textContent = '';
    $('palette-copy-fallback').hidden = true;
    const rows = document.createDocumentFragment();
    for (const color of combination.colors) {
      const row = document.createElement('li');
      row.className = 'palette-color-row';
      const chip = document.createElement('span');
      chip.className = 'palette-color-chip';
      chip.style.backgroundColor = color.hex;
      chip.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span');
      name.className = 'palette-color-name';
      name.textContent = color.name;
      if (color.id === this.match.color.id) {
        const label = document.createElement('small');
        label.textContent = 'Zugeordneter Farbton';
        name.append(label);
      }
      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'hex-copy';
      copy.textContent = color.hex.toUpperCase();
      copy.setAttribute('aria-label', `${color.hex.toUpperCase()} kopieren – ${color.name}`);
      copy.addEventListener('click', () => this.copy(color.hex.toUpperCase()));
      row.append(chip, name, copy);
      rows.append(row);
    }
    $('palette-detail-colors').replaceChildren(rows);
    this.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    this.dialog.showModal();
  }

  async copy(hex) {
    try {
      await navigator.clipboard.writeText(hex);
      $('palette-copy-status').textContent = `${hex} kopiert.`;
      $('palette-copy-fallback').hidden = true;
    } catch {
      const fallback = $('palette-copy-fallback');
      fallback.hidden = false;
      fallback.value = hex;
      fallback.focus();
      fallback.select();
      $('palette-copy-status').textContent = 'Bitte den markierten HEX-Wert über das Auswahlmenü kopieren.';
    }
  }
}
