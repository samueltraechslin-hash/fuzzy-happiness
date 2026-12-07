import { lstat, readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { PAGE_FILES, REPOSITORY_FILES } from './release-files.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const allowed = new Set(REPOSITORY_FILES);
const findings = [];
const patterns = [
  ['private key', /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/],
  ['GitHub credential', /(?:github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,})/],
  ['AWS credential', /\bAKIA[0-9A-Z]{16}\b/],
  ['API credential', /\bsk-(?:proj-)?[A-Za-z0-9_-]{24,}\b/],
  ['credential assignment', /(?:password|api[_-]?key|client[_-]?secret|access[_-]?token)\s*[:=]\s*["'][^"']{8,}["']/i],
  ['private workspace link', /https:\/\/linear\.app\/[^/\s]+\//i],
  ['local user path', /[A-Z]:[\\/]Users[\\/][^\s"'<>]+/i],
];
for (const path of REPOSITORY_FILES) {
  const absolute = resolve(root, path);
  const stat = await lstat(absolute);
  if (!stat.isFile() || stat.isSymbolicLink()) { findings.push(`${path}: not a regular file`); continue; }
  const data = await readFile(absolute);
  if (path.endsWith('.png')) {
    // Generated app icons must contain no text, EXIF or other metadata chunks.
    let offset = 8;
    while (offset < data.length) {
      const length = data.readUInt32BE(offset);
      const kind = data.toString('ascii', offset + 4, offset + 8);
      if (!['IHDR', 'IDAT', 'IEND'].includes(kind)) findings.push(`${path}: unexpected PNG metadata (${kind})`);
      offset += length + 12;
    }
  } else {
    for (const [category, pattern] of patterns) if (pattern.test(data.toString('utf8'))) findings.push(`${path}: ${category}`);
  }
}
async function inspectPublic(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    const name = relative(root, path).replaceAll('\\', '/');
    if (entry.isDirectory()) await inspectPublic(path);
    else if (!allowed.has(name) || entry.isSymbolicLink()) findings.push(`${name}: unexpected public file`);
  }
}
await inspectPublic(resolve(root, 'public'));
// When Git exists, ensure no previously tracked private files slip into a push.
let tracked = [];
try { tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\0').filter(Boolean); } catch { /* Repository can be prepared before git init. */ }
for (const path of tracked) if (!allowed.has(path)) findings.push(`${path}: tracked outside reviewed source list`);
if (findings.length) {
  console.error('Release audit failed (values are intentionally not printed):\n' + findings.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Release audit passed: ${REPOSITORY_FILES.length} reviewed source files; ${PAGE_FILES.length} app files. No matching credential patterns, private workspace links, local user paths or icon metadata.`);
  console.log('This automated scan complements a manual file review; it is not proof that arbitrary secrets cannot exist.');
}
