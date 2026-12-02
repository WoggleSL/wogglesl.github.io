export type FileRef = { label: string; href: string | null };

const GH = 'https://github.com/WoggleSL';

/**
 * Turns the "Files" project field into links. Entries after "wiki:" are wiki files and link to the
 * site's wiki pages. Folders and globs link to the folder on GitHub.
 */
export function parseFiles(text: string | undefined, repo = 'woggle'): FileRef[] {
  if (!text) return [];
  let wiki = false;
  const out: FileRef[] = [];
  for (let raw of text.split(',')) {
    raw = raw.trim();
    if (!raw) continue;
    if (/^wiki:/i.test(raw)) {
      wiki = true;
      raw = raw.replace(/^wiki:\s*/i, '');
    }
    if (wiki) {
      out.push({ label: raw, href: wikiHref(raw) });
      continue;
    }
    const path = raw.replace(/^\/+/, '');
    if (path.endsWith('/')) out.push({ label: raw, href: `${GH}/${repo}/tree/main/${path.replace(/\/$/, '')}` });
    else if (path.includes('*')) {
      const dir = path.slice(0, path.lastIndexOf('/'));
      out.push({ label: raw, href: dir ? `${GH}/${repo}/tree/main/${dir}` : `${GH}/${repo}` });
    } else out.push({ label: raw, href: `${GH}/${repo}/blob/main/${path}` });
  }
  return out;
}

function wikiHref(entry: string): string | null {
  const lang = entry.match(/^(no|da|sv)\//);
  if (lang) return `/wiki/${lang[1]}/`;
  const m = entry.match(/^([A-Za-z0-9-]+)\.md$/);
  if (m && !m[1].startsWith('_')) return m[1].toLowerCase() === 'home' ? '/wiki/' : `/wiki/${m[1].toLowerCase()}/`;
  return null;
}
