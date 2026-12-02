import { error } from '@sveltejs/kit';
import { data } from '../../../lib/data';

export const prerender = true;

export function entries() {
  return data.projects.map((p) => ({ slug: p.slug }));
}

export function load({ params }) {
  const project = data.projects.find((p) => p.slug === params.slug);
  if (!project) error(404, 'Project not found');
  return { project };
}
