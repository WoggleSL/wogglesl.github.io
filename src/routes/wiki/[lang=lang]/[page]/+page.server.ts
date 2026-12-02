import { error } from '@sveltejs/kit';
import { listPages, loadPage, LANGS, type Lang } from '../../../../lib/wiki.server';

export const prerender = true;

export function entries() {
  const pages = listPages().filter((p) => p !== 'Home');
  return LANGS.flatMap((lang) => pages.map((p) => ({ lang, page: p.toLowerCase() })));
}

export async function load({ params }) {
  const name = listPages().find((p) => p.toLowerCase() === params.page);
  if (!name) error(404, 'Page not found');
  return { doc: await loadPage(name, params.lang as Lang) };
}
