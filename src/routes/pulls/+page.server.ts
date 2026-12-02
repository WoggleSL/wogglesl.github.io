import { pullData } from '../../lib/pulls.server';

export const prerender = true;

export function load() {
  return {
    repos: pullData.repos,
    pulls: pullData.pulls.map((p) => ({
      repo: p.repo,
      number: p.number,
      title: p.title,
      state: p.state,
      draft: p.draft,
      author: p.author?.login ?? '',
      updatedAt: p.updatedAt,
      checks: p.checks?.state ?? '',
      changedFiles: p.changedFiles,
      labels: p.labels
    }))
  };
}
