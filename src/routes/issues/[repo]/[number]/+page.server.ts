import { error } from '@sveltejs/kit';
import { issueData } from '../../../../lib/issues.server';
import { pullData } from '../../../../lib/pulls.server';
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
    issue: {
      ...issue,
      body: undefined,
      comments: undefined,
      linked: issue.linked.map((l) => {
        const known =
          l.kind === 'pr'
            ? pullData.pulls.some((p) => p.repo === l.repo && p.number === l.number)
            : issueData.issues.some((i) => i.repo === l.repo && i.number === l.number);
        return { ...l, href: known ? `/${l.kind === 'pr' ? 'pulls' : 'issues'}/${l.repo}/${l.number}/` : l.url };
      })
    },
    bodyHtml: await renderIssueMarkdown(issue.body, issue.repo),
    comments: await Promise.all(
      issue.comments.map(async (c) => ({ id: c.id, createdAt: c.createdAt, url: c.url, author: c.author, html: await renderIssueMarkdown(c.body, issue.repo) }))
    )
  };
}
