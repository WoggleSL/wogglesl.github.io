// Clones the Woggle wiki into wiki/ (ignored by git). The site renders its pages from there.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(root, 'wiki');
rmSync(dir, { recursive: true, force: true });
execFileSync('git', ['clone', '--depth', '1', '-q', 'https://github.com/WoggleSL/woggle.wiki.git', dir], { stdio: 'inherit' });
rmSync(resolve(dir, '.git'), { recursive: true, force: true });
console.log('wiki cloned');
