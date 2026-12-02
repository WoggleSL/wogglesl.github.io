import { error } from '@sveltejs/kit';
import { pullData } from '../../../../lib/pulls.server';
import { issueData } from '../../../../lib/issues.server';
import { renderIssueMarkdown } from '../../../../lib/wiki.server';

export const prerender = true;

export function entries() {
  return pullData.pulls.map((p) => ({ repo: p.repo, number: String(p.number) }));
}

export async function load({ params }) {
  const pr = pullData.pulls.find((p) => p.repo === params.repo && String(p.number) === params.number);
  if (!pr) error(404, 'Pull request not found');
  const repo = pullData.repos.find((r) => r.slug === pr.repo);
  return {
    repoName: repo?.name ?? pr.repo,
    pr: {
      ...pr,
      body: undefined,
      closes: pr.closes.map((c) => ({
        ...c,
        href: issueData.issues.some((i) => i.repo === c.repo && i.number === c.number) ? `/issues/${c.repo}/${c.number}/` : `https://github.com/WoggleSL/${c.repo}/issues/${c.number}`
      }))
    },
    bodyHtml: await renderIssueMarkdown(pr.body, pr.repo)
  };
}
