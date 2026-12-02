// Copies the static files of the wiki (images, sounds, icons) to static/wiki so the site serves them.
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'static/wiki');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const d of ['images', 'sounds', 'assets']) {
  const src = resolve(root, 'wiki', d);
  if (existsSync(src)) cpSync(src, resolve(out, d), { recursive: true });
}
console.log('wiki static files copied');
