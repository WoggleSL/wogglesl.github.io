<script lang="ts">
  import { onMount } from 'svelte';
  import { ago, fmtDate, labelStyle } from '../../../../lib/data';
  import Prose from '../../../../lib/Prose.svelte';
  import FileLinks from '../../../../lib/FileLinks.svelte';
  import { parseFiles } from '../../../../lib/files';

  let { data } = $props();
  const i = $derived(data.issue);
  let now = $state(Date.now());
  onMount(() => (now = Date.now()));

  const proj = $derived(i.project as Record<string, string>);
  const prs = $derived(i.linked.filter((l) => l.kind === 'pr'));
  const mentions = $derived(i.linked.filter((l) => l.kind === 'issue'));
  const prState = (s: string) => s.toLowerCase();
  const fileList = $derived(parseFiles(proj.Files, i.repo));
  const stateText = $derived(i.state === 'OPEN' ? 'Open' : i.stateReason === 'NOT_PLANNED' ? 'Closed as not planned' : 'Closed');
</script>

<svelte:head><title>#{i.number} {i.title} | Woggle issues</title></svelte:head>

<p class="crumbs"><a href="/issues/">Issues</a> / {data.repoName}</p>

<header class="top">
  <h1>{i.title} <span class="num">#{i.number}</span></h1>
  <div class="statusrow">
    <span class="badge {i.state === 'OPEN' ? 'open' : 'closed'}">{stateText}</span>
    <span class="muted">
      {#if i.author}<strong>{i.author.login}</strong> opened this{/if}{' '}<time datetime={i.createdAt}>{ago(i.createdAt, now)}</time>
      · {i.commentCount} comment{i.commentCount === 1 ? '' : 's'}
    </span>
    <span class="muted fresh">Updated <time datetime={i.updatedAt} title={fmtDate(i.updatedAt)}>{ago(i.updatedAt, now)}</time></span>
  </div>
  {#if prs.some((p) => p.closes)}
    <p class="fixed">
      Fixed by
      {#each prs.filter((p) => p.closes) as p, n}{#if n > 0}, {/if}<a href={p.href}>#{p.number}</a> ({prState(p.state)}){/each}
    </p>
  {/if}
  <div class="actions">
    <a class="btn" href={i.url}>Comment on GitHub</a>
    <a class="btn ghost" href={i.url}>Edit on GitHub <span class="muted">(login required)</span></a>
  </div>
</header>

<div class="layout">
  <div class="timeline">
    <section class="post">
      <div class="phead">
        {#if i.author}<img src={i.author.avatar} alt="" width="28" height="28" /><strong>{i.author.login}</strong>{/if}
        <span class="muted">commented <time datetime={i.createdAt}>{ago(i.createdAt, now)}</time></span>
      </div>
      <div class="pbody">
        {#if data.bodyHtml}<Prose html={data.bodyHtml} />{:else}<p class="muted"><em>No description provided.</em></p>{/if}
      </div>
    </section>

    {#each data.comments as c (c.id)}
      <section class="post" id="comment-{c.id}">
        <div class="phead">
          {#if c.author}<img src={c.author.avatar} alt="" width="28" height="28" loading="lazy" /><strong>{c.author.login}</strong>{/if}
          <span class="muted">commented <a href={c.url}><time datetime={c.createdAt}>{ago(c.createdAt, now)}</time></a></span>
        </div>
        <div class="pbody"><Prose html={c.html} /></div>
      </section>
    {/each}

    <div class="cta">
      <a class="btn" href={i.url}>Comment on GitHub</a>
      <span class="muted small">A GitHub login is needed to comment.</span>
    </div>
  </div>

  <aside class="panel" aria-label="Issue details">
    <div class="blk">
      <h2>Labels</h2>
      {#if i.labels.length}<div class="stack">{#each i.labels as l}<span class="lbl" style={labelStyle(l.color)}>{l.name}</span>{/each}</div>{:else}<p class="muted">None</p>{/if}
    </div>
    <div class="blk">
      <h2>Assignees</h2>
      {#if i.assignees.length}
        {#each i.assignees as a}<div class="who"><img src={a.avatar} alt="" width="22" height="22" />{a.login}</div>{/each}
      {:else}<p class="muted">No one assigned</p>{/if}
    </div>
    {#if proj.Component}
      <div class="blk">
        <h2>Component</h2>
        <p>{proj.Component}</p>
      </div>
    {/if}
    {#if fileList.length}
      <div class="blk">
        <h2>Files</h2>
        <ul class="files">
          {#each fileList as f}<li>{#if f.href}<a href={f.href}><code>{f.label}</code></a>{:else}<code>{f.label}</code>{/if}</li>{/each}
        </ul>
      </div>
    {/if}
    {#if prs.length}
      <div class="blk">
        <h2>Pull requests</h2>
        <ul class="files">
          {#each prs as p}<li><a href={p.href}>#{p.number} {p.title}</a> <span class="muted">{p.closes ? 'fixes' : 'mentions'}, {prState(p.state)}</span></li>{/each}
        </ul>
      </div>
    {/if}
    {#if mentions.length}
      <div class="blk">
        <h2>Mentioned in</h2>
        <ul class="files">
          {#each mentions as p}<li><a href={p.href}>{p.repo !== i.repo ? `${p.repo}` : ''}#{p.number} {p.title}</a></li>{/each}
        </ul>
      </div>
    {/if}
    <div class="blk">
      <h2>Project</h2>
      {#if proj.Status || proj.Priority || proj.Target}
        <dl>
          {#if proj.Status}<dt>Status</dt><dd>{proj.Status}</dd>{/if}
          {#if proj.Priority}<dt>Priority</dt><dd><span class="chip prio-{proj.Priority}">{proj.Priority}</span></dd>{/if}
          {#if proj.Area}<dt>Area</dt><dd>{proj.Area}</dd>{/if}
          {#if proj.Target}<dt>Target</dt><dd>{proj.Target}</dd>{/if}
        </dl>
      {:else}<p class="muted">Not on a project board</p>{/if}
    </div>
    <div class="blk">
      <h2>Dates</h2>
      <dl>
        <dt>Opened</dt><dd>{fmtDate(i.createdAt)}</dd>
        <dt>Updated</dt><dd>{fmtDate(i.updatedAt)}</dd>
        {#if i.closedAt}<dt>Closed</dt><dd>{fmtDate(i.closedAt)}</dd>{/if}
      </dl>
    </div>
  </aside>
</div>

<style>
  .crumbs { font-size: 0.85rem; color: var(--muted); margin: 0 0 8px; }
  .top h1 { font-size: clamp(1.5rem, 3vw, 2.1rem); }
  .num { color: var(--muted); font-weight: 450; }
  .statusrow { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; font-size: 0.9rem; }
  .fresh { margin-left: auto; }
  .badge { padding: 3px 12px; border-radius: 999px; font-weight: 650; font-size: 0.82rem; }
  .badge.open { background: color-mix(in srgb, var(--lime) 22%, transparent); color: var(--ink); border: 1px solid var(--lime); }
  .badge.closed { background: color-mix(in srgb, #a371f7 22%, transparent); color: var(--ink); border: 1px solid #a371f7; }
  .actions { display: flex; flex-wrap: wrap; gap: 10px; margin: 18px 0 8px; }
  .layout { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 32px; margin-top: 20px; align-items: start; }
  .timeline { display: grid; gap: 16px; position: relative; }
  .post { border: 1px solid var(--border); border-radius: 14px; background: var(--surface); overflow: hidden; }
  .phead { display: flex; align-items: center; gap: 8px; padding: 10px 16px; background: var(--surface-2); border-bottom: 1px solid var(--border-soft); font-size: 0.88rem; }
  .phead img { border-radius: 50%; }
  .phead a { color: var(--muted); }
  .pbody { padding: 6px 18px 12px; }
  .cta { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; padding: 8px 0; }
  .small { font-size: 0.82rem; }
  .panel { position: sticky; top: 84px; display: grid; gap: 4px; }
  .blk { padding: 14px 0; border-bottom: 1px solid var(--border-soft); }
  .blk h2 { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); margin: 0 0 10px; font-weight: 700; }
  .blk p { margin: 0; font-size: 0.9rem; }
  .fixed { margin: 6px 0 0; font-size: 0.9rem; }
  .files { list-style: none; margin: 0; padding: 0; font-size: 0.82rem; display: grid; gap: 4px; overflow-wrap: anywhere; }
  .stack { display: flex; flex-wrap: wrap; gap: 6px; }
  .who { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; margin: 4px 0; }
  .who img { border-radius: 50%; }
  dl { display: grid; grid-template-columns: auto 1fr; gap: 6px 14px; margin: 0; font-size: 0.88rem; }
  dt { color: var(--muted); }
  dd { margin: 0; color: var(--ink); }
  @media (max-width: 900px) {
    .layout { grid-template-columns: 1fr; }
    .panel { position: static; }
    .fresh { margin-left: 0; }
  }
</style>
