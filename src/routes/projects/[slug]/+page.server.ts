import { error } from '@sveltejs/kit';
import { data } from '../../../lib/data';
import { issueData } from '../../../lib/issues.server';
import { pullData } from '../../../lib/pulls.server';
import { renderIssueMarkdown } from '../../../lib/wiki.server';
import type { BoardItem, Person } from '../../../lib/board';

export const prerender = true;

export function entries() {
  return data.projects.map((p) => ({ slug: p.slug }));
}

const avatars = new Map<string, string>();
for (const i of issueData.issues) {
  for (const p of [i.author, ...i.assignees, ...i.comments.map((c) => c.author)]) if (p?.avatar) avatars.set(p.login, p.avatar);
}
const person = (login: string): Person => ({ login, avatar: avatars.get(login) ?? '' });

export async function load({ params }) {
  const project = data.projects.find((p) => p.slug === params.slug);
  if (!project) error(404, 'Project not found');

  const targetField = ['Target', 'Release', 'Language'].find((n) => project.fields.some((f) => f.name === n)) ?? '';
  const optionsOf = (name: string) => project.fields.find((f) => f.name === name)?.options ?? [];

  const items: BoardItem[] = await Promise.all(
    project.items.map(async (it, n) => {
      const repoSlug = it.repo ? it.repo.split('/')[1] : 'woggle';
      const issue = it.number ? issueData.issues.find((i) => i.repo === repoSlug && i.number === it.number) : undefined;
      const body = issue?.body ?? it.body ?? '';
      const comments = issue ? issue.comments.slice(-3) : [];
      const f = it.fields;
      return {
        key: it.number ? `${repoSlug}-${it.number}` : `draft-${n + 1}`,
        ref: it.number ? `${repoSlug}#${it.number}` : 'draft',
        number: it.number,
        title: it.title,
        url: it.url,
        state: it.state,
        status: String(f.Status ?? 'No status'),
        priority: String(f.Priority ?? ''),
        component: String(f.Component ?? ''),
        target: targetField ? String(f[targetField] ?? '') : '',
        fields: f,
        assignees: it.assignees.map(person),
        labels: it.labels,
        files: typeof f.Files === 'string' ? f.Files : '',
        repo: repoSlug,
        createdAt: issue?.createdAt ?? null,
        updatedAt: issue?.updatedAt ?? project.updatedAt,
        bodyHtml: await renderIssueMarkdown(body, repoSlug),
        comments: await Promise.all(
          comments.map(async (c) => ({ createdAt: c.createdAt, url: c.url, author: c.author, html: await renderIssueMarkdown(c.body, repoSlug) }))
        ),
        commentCount: issue?.commentCount ?? 0,
        linked: (issue?.linked ?? []).map((l) => {
          const known =
            l.kind === 'pr'
              ? pullData.pulls.some((p) => p.repo === l.repo && p.number === l.number)
              : issueData.issues.some((i) => i.repo === l.repo && i.number === l.number);
          return { kind: l.kind, number: l.number, repo: l.repo, title: l.title, state: l.state, closes: l.closes, href: known ? `/${l.kind === 'pr' ? 'pulls' : 'issues'}/${l.repo}/${l.number}/` : l.url };
        }),
        search: `${it.title}\n${f.Component ?? ''}\n${it.labels.map((l) => l.name).join(' ')}\n${it.assignees.join(' ')}\n${body}`.toLowerCase().slice(0, 4000)
      } satisfies BoardItem;
    })
  );

  return {
    meta: {
      slug: project.slug,
      title: project.title,
      description: project.description,
      url: project.url,
      updatedAt: project.updatedAt,
      generatedAt: data.generatedAt,
      targetField,
      statuses: optionsOf('Status'),
      priorities: optionsOf('Priority'),
      components: optionsOf('Component'),
      targets: targetField ? optionsOf(targetField) : [],
      fieldNames: project.fields.filter((f) => f.type === 'SINGLE_SELECT' || f.type === 'DATE').map((f) => f.name)
    },
    items
  };
}
