import raw from './data/pulls.json';
import type { Person, IssueLabel } from './issues.server';

export type Check = { name: string; result: string | null; url: string | null };
export type Pull = {
  repo: string;
  number: number;
  title: string;
  state: 'OPEN' | 'CLOSED' | 'MERGED';
  draft: boolean;
  body: string;
  url: string;
  createdAt: string;
  updatedAt: string;
  mergedAt: string | null;
  closedAt: string | null;
  base: string;
  head: string;
  additions: number;
  deletions: number;
  changedFiles: number;
  author: Person | null;
  labels: IssueLabel[];
  closes: { repo: string; number: number; title: string; state: string }[];
  files: { path: string; additions: number; deletions: number; change: string }[];
  checks: { state: string; items: Check[] } | null;
};
export type PullData = { generatedAt: string; repos: { slug: string; name: string }[]; pulls: Pull[] };

export const pullData = raw as unknown as PullData;
