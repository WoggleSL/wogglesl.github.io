import { json } from '@sveltejs/kit';
import { buildSearchIndex, LANGS, type Lang } from '../../../../lib/wiki.server';

export const prerender = true;

export function entries() {
  return LANGS.map((lang) => ({ lang }));
}

export async function GET({ params }) {
  return json(await buildSearchIndex(params.lang as Lang));
}
