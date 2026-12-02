import { loadPage } from '../../lib/wiki.server';

export const prerender = true;

export async function load() {
  return { doc: await loadPage('Home') };
}
