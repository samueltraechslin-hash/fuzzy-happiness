// Runs only through scripts/serve-fixture.js, never in the deployed app.
(() => {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const context = canvas.getContext('2d');
  let color = '#748570';
  let permissionDenied = false;
  const draw = () => {
    context.fillStyle = '#D83D2E';
    context.fillRect(0, 0, 1280, 720);
    // Only the central 40 × 40 pixels have the reference color.
    context.fillStyle = color;
    context.fillRect(620, 340, 40, 40);
  };
  draw();
  setInterval(draw, 100);
  Object.defineProperty(navigator, 'mediaDevices', { value: {
    getUserMedia: async () => {
      if (permissionDenied) throw new DOMException('test denied', 'NotAllowedError');
      return canvas.captureStream(10);
    },
  } });
  // Keep this test origin free of service-worker state and expected 404 noise.
  Object.defineProperty(navigator, 'serviceWorker', { value: { register: async () => ({}) } });
  document.addEventListener('DOMContentLoaded', () => {
    const toolbar = document.createElement('aside');
    toolbar.setAttribute('aria-label', 'Browser-Teststeuerung');
    toolbar.style.cssText = 'padding:20px;display:flex;gap:10px;flex-wrap:wrap;background:white;color:black';
    const description = document.createElement('p');
    description.textContent = 'Synthetische Kamera: roter Hintergrund, nur 40 × 40 Pixel in der Mitte sind die Referenzfarbe.';
    toolbar.append(description);
    for (const [label, fn] of [
      ['Testfarbe Blau', () => { color = '#2040D0'; draw(); }],
      ['Testfarbe Grün', () => { color = '#748570'; draw(); }],
      ['Testfarbe Wada-Rosa', () => { color = '#F8B6BA'; draw(); }],
      ['Test Berechtigung ablehnen', () => { permissionDenied = true; window.dispatchEvent(new Event('pagehide')); }],
      ['Test Berechtigung erlauben', () => { permissionDenied = false; }],
    ]) {
      const button = document.createElement('button');
      button.textContent = label;
      button.addEventListener('click', fn);
      toolbar.append(button);
    }
    document.body.append(toolbar);
  });
})();
