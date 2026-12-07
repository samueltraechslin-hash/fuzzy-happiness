// Explicit publication boundary; no docs, test fixtures or host-specific files.
export const PAGE_FILES = [
  'index.html', 'styles.css', 'manifest.webmanifest', 'sw.js',
  'src/app.js', 'src/color.js', 'src/camera-errors.js', 'src/sources/camera.js',
  'src/color-matching.js', 'src/wada.js', 'src/palettes.js',
  'data/wada-colors.json', 'data/wada-LICENSE.txt', 'data/wada-CREDITS.txt',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

export const REPOSITORY_FILES = [
  '.gitignore', '.gitattributes', '.github/workflows/pages.yml',
  'package.json', 'README.md', 'netlify.toml',
  'docs/acceptance.md', 'docs/github-pages.md', 'docs/wada-data.md',
  'scripts/serve.js', 'scripts/serve-fixture.js', 'scripts/create-icons.py', 'scripts/check.js',
  'scripts/release-files.js', 'scripts/build-pages.js', 'scripts/audit-release.js', 'scripts/verify-deployment.js',
  'scripts/import-wada.js',
  'tests/app.test.js', 'tests/camera.test.js', 'tests/color.test.js', 'tests/pages.test.js', 'tests/deployment.test.js', 'tests/browser-fixture.js',
  'tests/color-matching.test.js', 'tests/wada.test.js',
  'public/_headers', ...PAGE_FILES.map(path => `public/${path}`),
];
