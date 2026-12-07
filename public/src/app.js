import { regionInPreview, textColor, toHex } from './color.js';
import { cameraErrorMessage } from './camera-errors.js';
import { CameraSource } from './sources/camera.js';
import { PaletteView } from './palettes.js';

const $ = id => document.getElementById(id);
const video = $('camera');
const button = $('scan-button');
let state = 'idle';
let sample = null;
let hasFrame = false;
const source = new CameraSource(video, { onSample: receiveSample, onError: showError });
const palettes = new PaletteView();

function status(message, error = false) {
  $('status').textContent = message;
  $('status').dataset.error = String(error);
}

function render() {
  const live = state === 'live';
  const frozen = state === 'frozen';
  const starting = state === 'starting';
  const previewActive = live || frozen;
  button.disabled = starting || (live && !hasFrame);
  $('button-label').textContent = starting ? 'Kamera wird gestartet …' : live ? 'Farbe scannen' : frozen ? 'Erneut messen' : state === 'paused' ? 'Kamera fortsetzen' : state === 'error' ? 'Erneut versuchen' : 'Kamera starten';
  $('camera-badge').dataset.state = live && hasFrame ? 'live' : state;
  $('badge-text').textContent = live && hasFrame ? 'LIVE' : frozen ? 'FIXIERT' : starting || live ? 'VERBINDET' : state === 'error' ? 'KEIN ZUGRIFF' : state === 'paused' ? 'PAUSIERT' : 'BEREIT';
  $('placeholder').hidden = previewActive && hasFrame;
  $('reticle').hidden = !previewActive || !hasFrame;
  $('preview-caption').textContent = frozen ? 'Farbton fixiert. Die Kamera bleibt live.' : live ? 'Richte die kleine Mitte auf deine Farbe.' : starting ? 'Bitte erlaube den Kamerazugriff.' : state === 'paused' ? 'Kamera pausiert.' : 'Deine Farbe wartet draussen.';
  $('measurement-state').textContent = frozen ? 'Fixiert' : live && hasFrame ? 'Live-Messung' : sample ? 'Letzter Farbton' : 'Noch keine Messung';
}

function positionRegion() {
  if (!sample?.region) return;
  const box = video.getBoundingClientRect();
  const mapped = regionInPreview(sample.region, sample.videoWidth, sample.videoHeight, box.width, box.height);
  const area = $('sample-area');
  area.style.width = `${mapped.width}px`;
  area.style.height = `${mapped.height}px`;
  // Fractional offsets also match odd video dimensions exactly.
  area.style.left = `calc(50% + ${mapped.x + mapped.width / 2 - box.width / 2}px)`;
  area.style.top = `calc(50% + ${mapped.y + mapped.height / 2 - box.height / 2}px)`;
}

function receiveSample(next) {
  if (state !== 'live' && state !== 'starting') return;
  sample = next;
  $('hex').textContent = toHex(next.rgb);
  $('rgb').textContent = `${next.rgb.r} / ${next.rgb.g} / ${next.rgb.b}`;
  $('color-card').style.backgroundColor = toHex(next.rgb);
  $('color-card').style.color = textColor(next.rgb);
  palettes.update(next.rgb);
  if (!hasFrame) {
    hasFrame = true;
    status('Halte die Kamera ruhig. Mit Scan fixierst du deinen Farbton.');
    render();
  }
  positionRegion();
}

function showError(error) {
  state = 'error';
  hasFrame = false;
  status(cameraErrorMessage(error), true);
  render();
}

async function start() {
  state = 'starting';
  hasFrame = false;
  status('Bitte erlaube IRO den Kamerazugriff. Es wird kein Mikrofon verwendet.');
  render();
  try {
    if (!await source.start()) return;
    state = 'live';
    render();
  } catch (error) { showError(error); }
}

button.addEventListener('click', () => {
  if (state === 'live' && sample && hasFrame) {
    source.pause();
    state = 'frozen';
    status('Deine Farbe ist fixiert. Tippe auf «Erneut messen» für einen neuen Farbton.');
    render();
  } else if (state === 'frozen' && source.active) {
    source.resume();
    state = 'live';
    status('Die Farbmessung läuft wieder.');
    render();
  } else if (state !== 'starting') { start(); }
});

function suspend() {
  if (['live', 'starting', 'frozen'].includes(state)) {
    source.stop();
    state = 'paused';
    hasFrame = false;
    status('Die Kamera ist pausiert. Dein letzter Farbton bleibt sichtbar.');
    render();
  }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
window.addEventListener('pagehide', suspend);
window.addEventListener('resize', positionRegion);
video.addEventListener('resize', positionRegion);
render();

if ('serviceWorker' in navigator && globalThis.isSecureContext) {
  navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {
    // Camera and measurements work even if offline caching is unavailable.
  });
}
