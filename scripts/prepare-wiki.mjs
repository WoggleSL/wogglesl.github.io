// Copies the static files of the wiki to static/wiki so the site serves them.
// Clones the wiki first when wiki/ is missing.
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (!existsSync(resolve(root, 'wiki/Home.md'))) {
  execFileSync('node', [resolve(root, 'scripts/sync-wiki.mjs')], { stdio: 'inherit' });
}

const out = resolve(root, 'static/wiki');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const d of ['images', 'sounds']) {
  const src = resolve(root, 'wiki', d);
  if (existsSync(src)) cpSync(src, resolve(out, d), { recursive: true });
}
cpSync(resolve(root, 'content/wiki-assets'), resolve(out, 'assets'), { recursive: true });
