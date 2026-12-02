// Refreshes content/LOGO-USAGE.md from WoggleSL/woggle. Keeps the committed copy when nothing can be fetched.
import { writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../content/LOGO-USAGE.md');
const token = process.env.GH_TOKEN;

async function get(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': 'wogglesl-site', ...headers } });
  return res.ok ? await res.text() : null;
}

let text = await get('https://raw.githubusercontent.com/WoggleSL/woggle/main/LOGO-USAGE.md');
if (!text && token) {
  text = await get('https://api.github.com/repos/WoggleSL/woggle/contents/LOGO-USAGE.md', {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github.raw+json'
  });
}
if (text && text.trim().startsWith('#')) {
  writeFileSync(out, text);
  console.log('LOGO-USAGE.md updated');
} else {
  console.log('LOGO-USAGE.md not fetched, keeping the committed copy');
}
