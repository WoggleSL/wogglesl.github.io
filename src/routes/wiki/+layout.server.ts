import { loadSidebar, loadFooter, buildSearchIndex, translatedSlugs, LANGS, type Lang } from '../../lib/wiki.server';

export const prerender = true;

export async function load({ url }) {
  const seg = url.pathname.split('/')[2] ?? '';
  const lang = (LANGS as readonly string[]).includes(seg) ? (seg as Lang) : '';
  return { lang, sidebar: loadSidebar(lang), footer: await loadFooter(lang), index: await buildSearchIndex(lang), translated: translatedSlugs() };
}
