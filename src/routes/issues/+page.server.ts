import { issueData } from '../../lib/issues.server';

export const prerender = true;

export function load() {
  return {
    repos: issueData.repos,
    issues: issueData.issues.map((i) => ({
      repo: i.repo,
      number: i.number,
      title: i.title,
      state: i.state,
      labels: i.labels,
      assignees: i.assignees,
      commentCount: i.commentCount,
      component: i.project.Component ?? '',
      files: i.project.Files ?? '',
      updatedAt: i.updatedAt,
      search: `${i.title}\n${i.project.Component ?? ''}\n${i.project.Files ?? ''}\n${i.body}`.toLowerCase().slice(0, 4000)
    }))
  };
}
