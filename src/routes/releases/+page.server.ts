import { data, issueHref } from '../../lib/data';
import { renderIssueMarkdown } from '../../lib/wiki.server';

export const prerender = true;

export async function load() {
  const project = data.projects.find((p) => p.slug === 'releases');
  const groups = new Map<string, { version: string; items: { title: string; status: string; href: string | null; bodyHtml: string }[] }>();
  for (const i of project?.items ?? []) {
    if (i.fields.Status === 'Done' || i.state === 'CLOSED') continue;
    const version = String(i.fields.Release ?? 'Other');
    if (!groups.has(version)) groups.set(version, { version, items: [] });
    groups.get(version)!.items.push({
      title: i.title,
      status: String(i.fields.Status ?? ''),
      href: issueHref(i),
      bodyHtml: i.kind === 'draft' && i.body ? await renderIssueMarkdown(i.body, 'woggle') : ''
    });
  }
  const published = await Promise.all(
    data.releases.map(async (r) => ({ ...r, body: undefined, bodyHtml: r.body ? await renderIssueMarkdown(r.body, 'woggle') : '' }))
  );
  return { upcoming: [...groups.values()], published };
}
