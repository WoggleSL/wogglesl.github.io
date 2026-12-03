// Fetches WoggleSL org Projects v2, open issues and releases into src/lib/data/projects.json.
// Needs GH_TOKEN with read access to org projects and the woggle repository.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ORG = 'WoggleSL';
const REPO = 'woggle';
const token = process.env.GH_TOKEN;
if (!token) {
  console.error('GH_TOKEN is not set');
  process.exit(2);
}

async function gql(query, variables = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'wogglesl-site' },
        body: JSON.stringify({ query, variables })
      });
      const json = await res.json();
      if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors ?? json).slice(0, 800));
      return json.data;
    } catch (e) {
      if (attempt >= 3) throw e;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const PROJECT_LIST = `query($org:String!,$after:String){organization(login:$org){projectsV2(first:50,after:$after,orderBy:{field:NUMBER,direction:ASC}){
  pageInfo{hasNextPage endCursor} nodes{ id number title shortDescription readme public closed url updatedAt }}}}`;

const PROJECT_FIELDS = `query($id:ID!){node(id:$id){... on ProjectV2{
  fields(first:50){nodes{
    ... on ProjectV2Field{ id name dataType }
    ... on ProjectV2SingleSelectField{ id name dataType options{ id name color description } }
    ... on ProjectV2IterationField{ id name dataType }
  }}
  views(first:30){nodes{ id name layout number filter }}
}}}`;

const ITEMS = `query($id:ID!,$after:String){node(id:$id){... on ProjectV2{ items(first:100,after:$after){
  pageInfo{hasNextPage endCursor}
  nodes{ id type
    fieldValues(first:30){nodes{
      ... on ProjectV2ItemFieldSingleSelectValue{ name field{ ... on ProjectV2FieldCommon{ name } } }
      ... on ProjectV2ItemFieldTextValue{ text field{ ... on ProjectV2FieldCommon{ name } } }
      ... on ProjectV2ItemFieldNumberValue{ number field{ ... on ProjectV2FieldCommon{ name } } }
      ... on ProjectV2ItemFieldDateValue{ date field{ ... on ProjectV2FieldCommon{ name } } }
    }}
    content{
      __typename
      ... on DraftIssue{ title body }
      ... on Issue{ number title url state repository{ nameWithOwner } labels(first:20){nodes{name color}} assignees(first:10){nodes{login}} }
      ... on PullRequest{ number title url state repository{ nameWithOwner } labels(first:20){nodes{name color}} assignees(first:10){nodes{login}} }
    }
  }}}}}`;

const ISSUES_Q = `query($owner:String!,$name:String!,$after:String){repository(owner:$owner,name:$name){
  issues(first:50,after:$after,orderBy:{field:CREATED_AT,direction:DESC}){
    pageInfo{hasNextPage endCursor}
    nodes{ number title state stateReason body url createdAt updatedAt closedAt
      author{login avatarUrl(size:64)}
      labels(first:20){nodes{name color}}
      assignees(first:10){nodes{login avatarUrl(size:64)}}
      closedByPullRequestsReferences(first:10,includeClosedPrs:true){nodes{ number title state url repository{name} }}
      timelineItems(first:50,itemTypes:[CROSS_REFERENCED_EVENT]){nodes{
        ... on CrossReferencedEvent{ willCloseTarget source{ __typename
          ... on PullRequest{ number title state url repository{name} }
          ... on Issue{ number title state url repository{name} } } } }}
      comments(first:100){totalCount nodes{ id body createdAt url author{login avatarUrl(size:64)} }}
      projectItems(first:10){nodes{ project{ title number }
        fieldValues(first:20){nodes{
          ... on ProjectV2ItemFieldSingleSelectValue{ name field{ ... on ProjectV2FieldCommon{ name } } }
          ... on ProjectV2ItemFieldDateValue{ date field{ ... on ProjectV2FieldCommon{ name } } }
          ... on ProjectV2ItemFieldTextValue{ text field{ ... on ProjectV2FieldCommon{ name } } }
        }}}}
    }}}}`;

const PULLS_Q = `query($owner:String!,$name:String!,$after:String){repository(owner:$owner,name:$name){
  pullRequests(first:30,after:$after,orderBy:{field:CREATED_AT,direction:DESC}){
    pageInfo{hasNextPage endCursor}
    nodes{ number title state isDraft body url createdAt updatedAt mergedAt closedAt baseRefName headRefName additions deletions changedFiles
      author{login avatarUrl(size:64)}
      labels(first:20){nodes{name color}}
      closingIssuesReferences(first:10){nodes{ number title state repository{name} }}
      files(first:100){nodes{ path additions deletions changeType }}
      commits(last:1){nodes{commit{ statusCheckRollup{ state contexts(first:40){nodes{
        ... on CheckRun{ name conclusion status detailsUrl }
        ... on StatusContext{ context state targetUrl } }}} }}}
    }}}}`;

const REPO_Q = `query($owner:String!,$name:String!){repository(owner:$owner,name:$name){
  url description
  issues(states:OPEN,first:100,orderBy:{field:CREATED_AT,direction:ASC}){nodes{ number title url state createdAt updatedAt labels(first:20){nodes{name color}} assignees(first:10){nodes{login}} }}
  releases(first:10,orderBy:{field:CREATED_AT,direction:DESC}){nodes{ name tagName url isPrerelease isDraft publishedAt description releaseAssets(first:20){nodes{ name size downloadUrl }} }}
}}`;

async function paged(query, vars, pick) {
  const all = [];
  let after = null;
  for (;;) {
    const data = await gql(query, { ...vars, after });
    const page = pick(data);
    all.push(...page.nodes);
    if (!page.pageInfo.hasNextPage) break;
    after = page.pageInfo.endCursor;
  }
  return all;
}

const projectsRaw = await paged(PROJECT_LIST, { org: ORG }, (d) => d.organization.projectsV2);
const projects = [];
for (const p of projectsRaw) {
  if (p.closed || !p.public) continue;
  const meta = (await gql(PROJECT_FIELDS, { id: p.id })).node;
  const rawItems = await paged(ITEMS, { id: p.id }, (d) => d.node.items);
  const items = rawItems.map((it) => {
    const values = {};
    for (const v of it.fieldValues.nodes) {
      if (!v || !v.field) continue;
      const val = v.name ?? v.text ?? v.number ?? v.date;
      if (val !== undefined) values[v.field.name] = val;
    }
    const c = it.content ?? {};
    const isDraft = c.__typename === 'DraftIssue' || !c.__typename;
    return {
      id: it.id,
      kind: isDraft ? 'draft' : c.__typename === 'PullRequest' ? 'pr' : 'issue',
      number: c.number ?? null,
      title: c.title ?? values.Title ?? '(untitled)',
      body: c.body ?? null,
      state: c.state ?? null,
      url: c.url ?? null,
      repo: c.repository?.nameWithOwner ?? null,
      labels: (c.labels?.nodes ?? []).map((l) => ({ name: l.name, color: l.color })),
      assignees: (c.assignees?.nodes ?? []).map((a) => a.login),
      fields: values
    };
  });
  const fields = meta.fields.nodes
    .filter((f) => f && f.name)
    .map((f) => ({ name: f.name, type: f.dataType, options: f.options?.map((o) => o.name) }));
  projects.push({
    number: p.number,
    slug: slugify(p.title),
    title: p.title,
    description: p.shortDescription ?? '',
    readme: p.readme ?? '',
    url: p.url,
    updatedAt: p.updatedAt,
    fields,
    views: (meta.views?.nodes ?? []).map((v) => ({ name: v.name, layout: v.layout, filter: v.filter })),
    items
  });
  console.log(`project ${p.number} ${p.title}: ${items.length} items`);
}

async function rest(path, accept = 'application/vnd.github+json') {
  const res = await fetch(`https://api.github.com/${path}`, { headers: { Authorization: `Bearer ${token}`, Accept: accept, 'User-Agent': 'wogglesl-site' } });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return accept.includes('raw') ? res.text() : res.json();
}
const milestones = (await rest(`repos/${ORG}/${REPO}/milestones?state=open&sort=due_on&direction=asc`)).map((m) => ({
  number: m.number,
  title: m.title,
  description: m.description,
  dueOn: m.due_on,
  open: m.open_issues,
  closed: m.closed_issues,
  url: m.html_url
}));
const changelog = await rest(`repos/${ORG}/${REPO}/contents/CHANGELOG.md?ref=main`, 'application/vnd.github.raw+json');

const r = (await gql(REPO_Q, { owner: ORG, name: REPO })).repository;
const out = {
  generatedAt: new Date().toISOString(),
  org: ORG,
  repo: { name: `${ORG}/${REPO}`, url: r.url, description: r.description },
  projects,
  milestones,
  changelog,
  openIssues: r.issues.nodes.map((i) => ({
    number: i.number,
    title: i.title,
    url: i.url,
    createdAt: i.createdAt,
    labels: i.labels.nodes.map((l) => ({ name: l.name, color: l.color })),
    assignees: i.assignees.nodes.map((a) => a.login)
  })),
  releases: r.releases.nodes
    .filter((x) => !x.isDraft)
    .map((x) => ({ name: x.name || x.tagName, tag: x.tagName, url: x.url, prerelease: x.isPrerelease, publishedAt: x.publishedAt, body: x.description, assets: x.releaseAssets.nodes.map((a) => ({ name: a.name, size: a.size, url: a.downloadUrl })) }))
};

function linkedOf(i) {
  const out = new Map();
  const add = (n, kind, closes) => {
    if (!n || !n.number) return;
    const key = `${n.repository.name}#${n.number}`;
    const prev = out.get(key);
    out.set(key, { kind, repo: n.repository.name, number: n.number, title: n.title, state: n.state, url: n.url, closes: closes || prev?.closes || false });
  };
  for (const n of i.closedByPullRequestsReferences.nodes) add(n, 'pr', true);
  for (const e of i.timelineItems.nodes) {
    if (!e?.source) continue;
    add(e.source, e.source.__typename === 'PullRequest' ? 'pr' : 'issue', !!e.willCloseTarget && e.source.__typename === 'PullRequest');
  }
  return [...out.values()];
}

const REPOS = [
  { slug: 'woggle', name: 'Woggle' },
  { slug: 'woggle-scripts', name: 'Woggle Scripts' },
  { slug: 'wogglesl.github.io', name: 'Website' }
];
const issues = [];
for (const repo of REPOS) {
  try {
    const nodes = await paged(ISSUES_Q, { owner: ORG, name: repo.slug }, (d) => d.repository.issues);
    for (const i of nodes) {
      const proj = {};
      for (const pi of i.projectItems.nodes) {
        for (const v of pi.fieldValues.nodes) {
          if (!v?.field) continue;
          const val = v.name ?? v.date ?? v.text;
          if (val !== undefined) proj[v.field.name] = val;
        }
      }
      issues.push({
        repo: repo.slug,
        number: i.number,
        title: i.title,
        state: i.state,
        stateReason: i.stateReason,
        body: i.body ?? '',
        url: i.url,
        createdAt: i.createdAt,
        updatedAt: i.updatedAt,
        closedAt: i.closedAt,
        author: i.author ? { login: i.author.login, avatar: i.author.avatarUrl } : null,
        labels: i.labels.nodes.map((l) => ({ name: l.name, color: l.color })),
        assignees: i.assignees.nodes.map((a) => ({ login: a.login, avatar: a.avatarUrl })),
        project: proj,
        linked: linkedOf(i),
        commentCount: i.comments.totalCount,
        comments: i.comments.nodes.map((c) => ({
          id: c.id,
          body: c.body,
          createdAt: c.createdAt,
          url: c.url,
          author: c.author ? { login: c.author.login, avatar: c.author.avatarUrl } : null
        }))
      });
    }
    console.log(`issues ${repo.slug}: ${nodes.length}`);
  } catch (e) {
    console.warn(`issues ${repo.slug} failed: ${String(e.message).slice(0, 200)}`);
  }
}
const pulls = [];
for (const repo of REPOS) {
  try {
    const nodes = await paged(PULLS_Q, { owner: ORG, name: repo.slug }, (d) => d.repository.pullRequests);
    for (const n of nodes) {
      const roll = n.commits.nodes[0]?.commit.statusCheckRollup;
      pulls.push({
        repo: repo.slug,
        number: n.number,
        title: n.title,
        state: n.state,
        draft: n.isDraft,
        body: n.body ?? '',
        url: n.url,
        createdAt: n.createdAt,
        updatedAt: n.updatedAt,
        mergedAt: n.mergedAt,
        closedAt: n.closedAt,
        base: n.baseRefName,
        head: n.headRefName,
        additions: n.additions,
        deletions: n.deletions,
        changedFiles: n.changedFiles,
        author: n.author ? { login: n.author.login, avatar: n.author.avatarUrl } : null,
        labels: n.labels.nodes.map((l) => ({ name: l.name, color: l.color })),
        closes: n.closingIssuesReferences.nodes.map((c) => ({ repo: c.repository.name, number: c.number, title: c.title, state: c.state })),
        files: n.files.nodes.map((f) => ({ path: f.path, additions: f.additions, deletions: f.deletions, change: f.changeType })),
        checks: roll
          ? {
              state: roll.state,
              items: roll.contexts.nodes
                .filter(Boolean)
                .map((c) => (c.name ? { name: c.name, result: c.conclusion ?? c.status, url: c.detailsUrl } : { name: c.context, result: c.state, url: c.targetUrl }))
            }
          : null
      });
    }
    console.log(`pulls ${repo.slug}: ${nodes.length}`);
  } catch (e) {
    console.warn(`pulls ${repo.slug} failed: ${String(e.message).slice(0, 200)}`);
  }
}

const issueOut = { generatedAt: out.generatedAt, repos: REPOS, issues };

const file = resolve(dirname(fileURLToPath(import.meta.url)), '../src/lib/data/projects.json');
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
writeFileSync(resolve(dirname(file), 'pulls.json'), JSON.stringify({ generatedAt: out.generatedAt, repos: REPOS, pulls }, null, 2) + '\n');
writeFileSync(resolve(dirname(file), 'issues.json'), JSON.stringify(issueOut, null, 2) + '\n');
console.log(`wrote ${file} and issues.json`);
