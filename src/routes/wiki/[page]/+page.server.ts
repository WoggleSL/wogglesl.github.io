import { error } from '@sveltejs/kit';
import { listPages, loadPage } from '../../../lib/wiki.server';

export const prerender = true;

export function entries() {
  return listPages()
    .filter((p) => p !== 'Home')
    .map((p) => ({ page: p.toLowerCase() }));
}

export async function load({ params }) {
  const name = listPages().find((p) => p.toLowerCase() === params.page);
  if (!name) error(404, 'Page not found');
  return { doc: await loadPage(name) };
}
