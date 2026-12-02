import raw from './data/issues.json';

export type Person = { login: string; avatar: string };
export type IssueLabel = { name: string; color: string };
export type Comment = { id: string; body: string; createdAt: string; url: string; author: Person | null };
export type Linked = { kind: 'pr' | 'issue'; repo: string; number: number; title: string; state: string; url: string; closes: boolean };
export type Issue = {
  repo: string;
  number: number;
  title: string;
  state: 'OPEN' | 'CLOSED';
  stateReason: string | null;
  body: string;
  url: string;
  createdAt: string;
  updatedAt: string;
  closedAt: string | null;
  author: Person | null;
  labels: IssueLabel[];
  assignees: Person[];
  project: Record<string, string>;
  linked: Linked[];
  commentCount: number;
  comments: Comment[];
};
export type IssueData = { generatedAt: string; repos: { slug: string; name: string }[]; issues: Issue[] };

export const issueData = raw as unknown as IssueData;
