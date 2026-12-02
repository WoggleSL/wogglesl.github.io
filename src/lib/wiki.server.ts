import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { Marked } from 'marked';
import markedFootnote from 'marked-footnote';
import { codeToHtml } from 'shiki';
import { issueData } from './issues.server';

const WIKI_DIR = resolve(process.cwd(), 'wiki');
const REPO = 'https://github.com/WoggleSL/woggle';
const WIKI_REPO = `${REPO}/wiki`;

export type SidebarSection = { title: string; links: { text: string; href: string; external: boolean }[] };
export type SearchEntry = { page: string; title: string; heading: string; anchor: string; href: string };

const slugOf = (name: string) => name.toLowerCase();
export const pageHref = (name: string) => (slugOf(name) === 'home' ? '/wiki/' : `/wiki/${slugOf(name)}/`);

export function listPages(): string[] {
  return readdirSync(WIKI_DIR)
    .filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    .map((f) => basename(f, '.md'))
    .sort();
}

export const LANGS = ['no', 'da', 'sv'] as const;
export type Lang = (typeof LANGS)[number];
export const langHref = (lang: Lang, name: string) => (slugOf(name) === 'home' ? `/wiki/${lang}/` : `/wiki/${lang}/${slugOf(name)}/`);

/** Translated pages of a language: lowercase name to real name, e.g. "features" to "Features". */
export function langPages(lang: Lang): Map<string, string> {
  const dir = resolve(WIKI_DIR, lang);
  if (!existsSync(dir)) return new Map();
  return new Map(
    readdirSync(dir)
      .filter((f) => f.startsWith(`${lang}-`) && f.endsWith('.md'))
      .map((f) => basename(f, '.md').slice(lang.length + 1))
      .map((n) => [n.toLowerCase(), n] as [string, string])
  );
}

const pageSet = () => new Map(listPages().map((p) => [p.toLowerCase(), p]));

export const prettyName = (name: string) => name.replace(/-/g, ' ');

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function ghSlug(text: string, used: Map<string, number>): string {
  const base = text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
  const n = used.get(base) ?? 0;
  used.set(base, n + 1);
  return n ? `${base}-${n}` : base;
}

function rewriteTarget(url: string, pages: Map<string, string>): string {
  if (/^https:\/\/github\.com\/WoggleSL\/woggle\/blob\/main\/LOGO-USAGE\.md$/i.test(url)) return '/logo-usage/';
  if (/^([a-z][a-z0-9+.-]*:|#|\/\/)/i.test(url)) return url;
  const [path, hash] = url.split('#');
  const frag = hash ? `#${hash}` : '';
  if (/^(images|sounds)\//.test(path)) return `/wiki/${path}`;
  if (path.startsWith('assets/')) {
    const file = path.slice('assets/'.length);
    if (!file.includes('/') && existsSync(resolve(process.cwd(), 'content/wiki-assets', file))) return `/wiki/assets/${file}`;
    return `${REPO}/blob/main/${path}`;
  }
  if (path.startsWith('/') || path.includes('.') || path.includes('/')) return `${REPO}/blob/main/${path.replace(/^\/+/, '')}${frag}`;
  const lm = path.match(/^(no|da|sv)-(.+)$/);
  if (lm) {
    const lang = lm[1] as Lang;
    const key = lm[2].toLowerCase();
    const tr = langPages(lang).get(key);
    if (tr) return langHref(lang, tr) + frag;
    const en = pages.get(key);
    if (en) return pageHref(en) + frag;
  }
  const real = pages.get(path.toLowerCase());
  if (real) return pageHref(real) + frag;
  return `${WIKI_REPO}/${path}${frag}`;
}

function rewriteHtml(html: string, pages: Map<string, string>): string {
  return html.replace(/\b(href|src)="([^"]*)"/g, (_m, attr, url) => `${attr}="${rewriteTarget(url.replace(/&amp;/g, '&'), pages).replace(/&/g, '&amp;')}"`);
}

const CALLOUTS: Record<string, string> = { NOTE: 'Note', TIP: 'Tip', WARNING: 'Warning', CAUTION: 'Caution', IMPORTANT: 'Important' };

export async function renderMarkdown(md: string): Promise<{ html: string; headings: { text: string; anchor: string; depth: number }[] }> {
  const pages = pageSet();
  const headings: { text: string; anchor: string; depth: number }[] = [];
  const used = new Map<string, number>();
  const marked = new Marked({ gfm: true, async: true });
  marked.use(markedFootnote());
  marked.use({
    walkTokens: async (tok) => {
      if (tok.type !== 'code') return;
      const lang = (tok as { lang?: string }).lang?.split(/\s+/)[0] || 'text';
      const code = (tok as { text: string }).text;
      let out: string;
      try {
        out = await codeToHtml(code, { lang, themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false });
      } catch {
        out = await codeToHtml(code, { lang: 'text', themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false });
      }
      (tok as { highlighted?: string }).highlighted = out;
    },
    renderer: {
      code(tok) {
        return (tok as { highlighted?: string }).highlighted ?? `<pre><code>${escapeHtml(tok.text)}</code></pre>`;
      },
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const text = inner.replace(/<[^>]+>/g, '');
        const anchor = ghSlug(text, used);
        if (depth >= 2 && depth <= 4) headings.push({ text, anchor, depth });
        return `<h${depth} id="${anchor}">${inner}</h${depth}>\n`;
      },
      blockquote({ tokens }) {
        const inner = this.parser.parse(tokens);
        const m = inner.match(/^\s*<p>\[!(NOTE|TIP|WARNING|CAUTION|IMPORTANT)\]\s*(?:<br>\s*)?/);
        if (!m) return `<blockquote>${inner}</blockquote>\n`;
        const kind = m[1];
        const body = inner.slice(m[0].length).replace(/^<\/p>\s*/, '');
        const rest = inner.slice(m[0].length).startsWith('</p>') ? body : `<p>${body}`;
        return `<div class="callout callout-${kind.toLowerCase()}" role="note"><p class="callout-title">${CALLOUTS[kind]}</p>${rest}</div>\n`;
      }
    }
  });
  const raw = (await marked.parse(md)) as string;
  return { html: rewriteHtml(raw, pages), headings };
}

const pageCache = new Map<string, ReturnType<typeof loadPageUncached>>();
export function loadPage(name: string, lang: Lang | '' = '') {
  const key = `${lang}:${name}`;
  if (!pageCache.has(key)) pageCache.set(key, loadPageUncached(name, lang));
  return pageCache.get(key)!;
}

async function loadPageUncached(name: string, lang: Lang | '') {
  const tr = lang ? langPages(lang).get(name.toLowerCase()) : undefined;
  const file = lang && tr ? resolve(WIKI_DIR, lang, `${lang}-${tr}.md`) : resolve(WIKI_DIR, `${name}.md`);
  const md = readFileSync(file, 'utf8');
  const h1 = md.match(/^# (.+)$/m);
  const title = h1 ? h1[1].trim() : prettyName(name);
  const { html, headings } = await renderMarkdown(md);
  const edit = `${lang && tr ? `${WIKI_REPO}/${lang}-${tr}` : `${WIKI_REPO}/${name}`}/_edit`;
  return { name, title, hasH1: !!h1 && md.trimStart().startsWith('# '), html, headings, edit, lang, fallback: !!lang && !tr };
}

export function loadSidebar(lang: Lang | '' = ''): SidebarSection[] {
  const pages = pageSet();
  const lines = readFileSync(resolve(WIKI_DIR, lang, '_Sidebar.md'), 'utf8').split('\n');
  const sections: SidebarSection[] = [{ title: '', links: [] }];
  const seen = new Set<string>();
  for (const line of lines) {
    const bold = line.match(/^\*\*([^[*]+)\*\*\s*$/);
    if (bold) {
      sections.push({ title: bold[1], links: [] });
      continue;
    }
    if (line.startsWith('[English]') || line.startsWith('<img')) continue;
    const link = line.match(/\[([^\]]+)\]\(([^)]+)\)(.*)$/);
    if (!link) continue;
    const [, text0, target, rest] = link;
    const tail = rest.replace(/\*+/g, '').trim();
    const text = text0 + (tail && !tail.includes('[') ? ' ' + tail : '');
    const href = rewriteTarget(target, pages);
    if (seen.has(href)) continue;
    seen.add(href);
    sections[sections.length - 1].links.push({ text, href, external: /^https?:/.test(href) });
  }
  return sections.filter((s) => s.links.length);
}

export async function loadLogoUsage() {
  const md = readFileSync(resolve(process.cwd(), 'content/LOGO-USAGE.md'), 'utf8');
  const h1 = md.match(/^# (.+)$/m);
  const { html, headings } = await renderMarkdown(md);
  return { name: 'LOGO-USAGE', title: h1 ? h1[1].trim() : 'Logo usage', hasH1: true, html, headings, edit: `${REPO}/edit/main/LOGO-USAGE.md` };
}

export async function loadFooter(lang: Lang | '' = ''): Promise<string> {
  const f = resolve(WIKI_DIR, lang, '_Footer.md');
  if (!existsSync(f)) return '';
  const html = (await renderMarkdown(readFileSync(f, 'utf8'))).html;
  // "edit the page" has no link in the wiki source; the layout fills in the current page's edit URL.
  return html.replace(/\b(edit the page|rediger siden|redigera sidan)\b/i, '<a href="#edit-page">$1</a>');
}

const indexCache = new Map<string, Promise<SearchEntry[]>>();
export function buildSearchIndex(lang: Lang | '' = ''): Promise<SearchEntry[]> {
  if (!indexCache.has(lang)) indexCache.set(lang, buildSearchIndexUncached(lang));
  return indexCache.get(lang)!;
}

async function buildSearchIndexUncached(lang: Lang | ''): Promise<SearchEntry[]> {
  const out: SearchEntry[] = [];
  const names = lang ? [...langPages(lang).values()].sort() : listPages();
  for (const name of names) {
    const p = await loadPage(name, lang);
    const href = lang ? langHref(lang, name) : pageHref(name);
    out.push({ page: name, title: p.title, heading: '', anchor: '', href });
    for (const h of p.headings) out.push({ page: name, title: p.title, heading: h.text, anchor: h.anchor, href: `${href}#${h.anchor}` });
  }
  return out;
}

/** Slugs of pages that exist in each language, so the selector can send people to the right page. */
export function translatedSlugs(): Record<string, string[]> {
  return Object.fromEntries(LANGS.map((l) => [l, [...langPages(l).keys()]]));
}

/** Turns "#12" in rendered HTML text into links to the site's issue pages. */
function linkRefs(html: string, repo: string): string {
  let skip = 0;
  return html
    .split(/(<[^>]+>)/)
    .map((seg) => {
      if (seg.startsWith('<')) {
        if (/^<(a|code|pre)[\s>]/i.test(seg)) skip++;
        else if (/^<\/(a|code|pre)>/i.test(seg)) skip = Math.max(0, skip - 1);
        return seg;
      }
      if (skip) return seg;
      return seg.replace(/(^|[\s(])#(\d{1,5})\b/g, (_m, pre: string, n: string) => {
        const known = issueData.issues.some((i) => i.repo === repo && String(i.number) === n);
        const href = known ? `/issues/${repo}/${n}/` : `https://github.com/WoggleSL/${repo}/issues/${n}`;
        return `${pre}<a href="${href}">#${n}</a>`;
      });
    })
    .join('');
}

export async function renderIssueMarkdown(md: string, repo: string): Promise<string> {
  if (!md.trim()) return '';
  const { html } = await renderMarkdown(md);
  return linkRefs(html, repo);
}
