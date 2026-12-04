import { json } from '@sveltejs/kit';
import { buildSearchIndex } from '../../../lib/wiki.server';

export const prerender = true;

export async function GET() {
  return json(await buildSearchIndex(''));
}
