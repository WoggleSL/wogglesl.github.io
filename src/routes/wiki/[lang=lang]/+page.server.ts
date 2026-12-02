import { loadPage, LANGS, type Lang } from '../../../lib/wiki.server';

export const prerender = true;

export function entries() {
  return LANGS.map((lang) => ({ lang }));
}

export async function load({ params }) {
  return { doc: await loadPage('Home', params.lang as Lang) };
}
