import { mkdir, copyFile, writeFile, readdir, lstat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { PAGE_FILES } from './release-files.js';

const root = fileURLToPath(new URL('../', import.meta.url));
execFileSync(process.execPath, ['scripts/audit-release.js'], { cwd: root, stdio: 'inherit' });
const output = resolve(root, 'dist');
await mkdir(output, { recursive: true });
const allowed = new Set([...PAGE_FILES, '.nojekyll']);
// Refuse stale extra files instead of silently publishing them or deleting data.
async function inspect(directory, prefix = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error(`Symlink is not publishable: ${name}`);
    if (entry.isDirectory()) await inspect(resolve(directory, entry.name), name + '/');
    else if (!allowed.has(name)) throw new Error(`Unexpected dist file: ${name}. Review it before building.`);
  }
}
await inspect(output);
for (const name of PAGE_FILES) {
  const source = resolve(root, 'public', name);
  if (!(await lstat(source)).isFile()) throw new Error(`Not a regular app file: ${name}`);
  const destination = resolve(output, name);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(source, destination);
}
await writeFile(resolve(output, '.nojekyll'), '');
console.log('GitHub Pages artifact ready: dist/ (app files only).');
