export type Person = { login: string; avatar: string };
export type BoardLabel = { name: string; color: string };
export type BoardLink = { kind: 'pr' | 'issue'; number: number; repo: string; title: string; state: string; href: string; closes: boolean };
export type BoardComment = { createdAt: string; url: string; author: Person | null; html: string };
export type BoardItem = {
  key: string;
  ref: string;
  number: number | null;
  title: string;
  url: string | null;
  state: string | null;
  status: string;
  priority: string;
  component: string;
  target: string;
  fields: Record<string, string | number>;
  assignees: Person[];
  labels: BoardLabel[];
  files: string;
  repo: string;
  createdAt: string | null;
  updatedAt: string;
  bodyHtml: string;
  comments: BoardComment[];
  commentCount: number;
  linked: BoardLink[];
  search: string;
};

export type GroupBy = 'Status' | 'Component' | 'Target' | 'Priority';
export type View = 'board' | 'table' | 'roadmap';

export const PRIORITY_RANK: Record<string, number> = { P0: 0, P1: 1, P2: 2 };
export const prioRank = (p: string) => PRIORITY_RANK[p] ?? 3;
export const isDone = (i: BoardItem) => i.status === 'Done' || i.state === 'CLOSED';

export function statusVar(s: string): string {
  switch (s) {
    case 'Done':
      return 'var(--st-done)';
    case 'In progress':
      return 'var(--st-prog)';
    case 'In review':
      return 'var(--st-review)';
    case 'Todo':
      return 'var(--st-todo)';
    default:
      return 'var(--st-none)';
  }
}

export function byRecent(a: BoardItem, b: BoardItem) {
  return b.updatedAt.localeCompare(a.updatedAt);
}
export function byPriority(a: BoardItem, b: BoardItem) {
  return prioRank(a.priority) - prioRank(b.priority) || byRecent(a, b);
}
