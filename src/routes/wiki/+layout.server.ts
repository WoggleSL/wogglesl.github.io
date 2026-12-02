import { loadSidebar, loadFooter, buildSearchIndex } from '../../lib/wiki.server';

export const prerender = true;

export async function load() {
  return { sidebar: loadSidebar(), footer: await loadFooter(), index: await buildSearchIndex() };
}
