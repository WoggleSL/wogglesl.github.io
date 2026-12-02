import { data } from '../lib/data';
import { issueData } from '../lib/issues.server';
import { pullData } from '../lib/pulls.server';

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
  return { version, total: scoped.length, done, open: scoped.length - done, href: item.number && item.repo ? `/issues/${item.repo.split('/')[1]}/${item.number}/` : '/projects/releases/' };
}

export function load() {
  const repoName = (slug: string) => issueData.repos.find((r) => r.slug === slug)?.name ?? slug;
  return {
    linux: asset('linux'),
    windows: asset('windows'),
    next: nextRelease(),
    recent: [...issueData.issues]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 5)
      .map((i) => ({ repo: i.repo, repoName: repoName(i.repo), number: i.number, title: i.title, state: i.state, updatedAt: i.updatedAt })),
    pulls: pullData.pulls
      .filter((p) => p.state === 'OPEN')
      .map((p) => ({ repo: p.repo, number: p.number, title: p.title, updatedAt: p.updatedAt }))
  };
}
