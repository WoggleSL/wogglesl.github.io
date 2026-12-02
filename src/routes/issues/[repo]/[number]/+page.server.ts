import { error } from '@sveltejs/kit';
import { issueData } from '../../../../lib/issues.server';
import { renderIssueMarkdown } from '../../../../lib/wiki.server';

export const prerender = true;

export function entries() {
  return issueData.issues.map((i) => ({ repo: i.repo, number: String(i.number) }));
}

export async function load({ params }) {
  const issue = issueData.issues.find((i) => i.repo === params.repo && String(i.number) === params.number);
  if (!issue) error(404, 'Issue not found');
  const repo = issueData.repos.find((r) => r.slug === issue.repo);
  return {
    repoName: repo?.name ?? issue.repo,
    issue: { ...issue, body: undefined, comments: undefined, commentCount: issue.commentCount },
    bodyHtml: await renderIssueMarkdown(issue.body, issue.repo),
    comments: await Promise.all(
      issue.comments.map(async (c) => ({ id: c.id, createdAt: c.createdAt, url: c.url, author: c.author, html: await renderIssueMarkdown(c.body, issue.repo) }))
    )
  };
}
