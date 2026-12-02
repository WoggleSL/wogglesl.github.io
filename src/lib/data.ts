import raw from './data/projects.json';

export type Label = { name: string; color: string };
export type Item = {
  id: string;
  kind: 'issue' | 'pr' | 'draft';
  number: number | null;
  title: string;
  body: string | null;
  state: string | null;
  url: string | null;
  repo: string | null;
  labels: Label[];
  assignees: string[];
  fields: Record<string, string | number>;
};
export type Field = { name: string; type: string; options?: string[] };
export type Project = {
  number: number;
  slug: string;
  title: string;
  description: string;
  readme: string;
  url: string;
  updatedAt: string;
  fields: Field[];
  views: { name: string; layout: string; filter: string | null }[];
  items: Item[];
};
export type Release = {
  name: string;
  tag: string;
  url: string;
  prerelease: boolean;
  publishedAt: string | null;
  body: string | null;
  assets: { name: string; size: number; url: string }[];
};
export type Data = {
  generatedAt: string;
  org: string;
  repo: { name: string; url: string; description: string | null };
  projects: Project[];
  openIssues: { number: number; title: string; url: string; createdAt: string; labels: Label[]; assignees: string[] }[];
  releases: Release[];
  milestones: { number: number; title: string; description: string | null; dueOn: string | null; open: number; closed: number; url: string }[];
  changelog: string;
};

export const data = raw as unknown as Data;

export const ORG_URL = 'https://github.com/WoggleSL';
export const REPO_URL = 'https://github.com/WoggleSL/woggle';
export const WIKI_URL = 'https://github.com/WoggleSL/woggle/wiki';

export function fmtDate(iso: string | null): string {
  if (!iso) return '';
  return new Date(iso).toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
}

export function fmtDay(iso: string | null): string {
  return iso ? iso.slice(0, 10) : '';
}

export const SELECT_FIELDS_SKIP = new Set(['Title', 'Status']);

export function statusColumns(p: Project): string[] {
  const f = p.fields.find((x) => x.name === 'Status');
  const cols = [...(f?.options ?? ['Todo', 'In progress', 'Done'])];
  if (p.items.some((i) => !i.fields.Status)) cols.unshift('No status');
  return cols;
}

export function filterFields(p: Project): Field[] {
  return p.fields.filter((f) => f.type === 'SINGLE_SELECT' && f.name !== 'Status' && f.options?.length);
}

/** Link to the site's own page for a project item, or null for drafts. */
export function issueHref(i: { number: number | null; repo: string | null }): string | null {
  if (!i.number || !i.repo) return null;
  return `/issues/${i.repo.split('/')[1]}/${i.number}/`;
}

export function ago(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  const units: [number, string][] = [[31536000, 'year'], [2592000, 'month'], [604800, 'week'], [86400, 'day'], [3600, 'hour'], [60, 'minute']];
  for (const [n, u] of units) if (s >= n) { const v = Math.floor(s / n); return `${v} ${u}${v > 1 ? 's' : ''} ago`; }
  return 'just now';
}

/** Inline style for a GitHub label colour: tinted background, readable text in both themes. */
export function labelStyle(hex: string): string {
  return `--lc:#${hex}`;
}
