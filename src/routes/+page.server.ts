import { data } from '../lib/data';

export const prerender = true;

const asset = (name: string) => data.releases.find((r) => !r.prerelease)?.assets.find((a) => a.name.toLowerCase().includes(name))?.url ?? null;

function nextRelease() {
  const releases = data.projects.find((p) => p.slug === 'releases');
  const roadmap = data.projects.find((p) => p.slug === 'woggle-roadmap');
  const item = releases?.items.find((i) => i.fields.Status !== 'Done' && i.state !== 'CLOSED' && typeof i.fields.Release === 'string');
  if (!item || !roadmap) return null;
  const version = String(item.fields.Release);
  const scoped = roadmap.items.filter((i) => i.fields.Target === version);
  const done = scoped.filter((i) => i.fields.Status === 'Done' || i.state === 'CLOSED').length;
  return { version, total: scoped.length, done };
}

export function load() {
  return { linux: asset('linux'), windows: asset('windows'), next: nextRelease() };
}
