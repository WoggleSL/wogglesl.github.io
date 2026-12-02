<script lang="ts">
  import { onMount } from 'svelte';
  import { ago, fmtDate, labelStyle } from '../../../../lib/data';
  import Prose from '../../../../lib/Prose.svelte';

  let { data } = $props();
  const p = $derived(data.pr);
  let now = $state(Date.now());
  onMount(() => (now = Date.now()));

  const stateText = $derived(p.state === 'MERGED' ? 'Merged' : p.state === 'CLOSED' ? 'Closed' : p.draft ? 'Draft' : 'Open');
  const result = (r: string | null) => (r ?? '').toLowerCase().replace('_', ' ');
  const ok = (r: string | null) => ['success', 'neutral', 'skipped'].includes(result(r));
  const blob = (path: string) => `https://github.com/WoggleSL/${p.repo}/blob/${p.state === 'MERGED' ? p.base : p.head}/${path}`;
</script>

<svelte:head><title>#{p.number} {p.title} | Woggle pull requests</title></svelte:head>

<p class="crumbs"><a href="/pulls/">Pull requests</a> / {data.repoName}</p>
<h1>{p.title} <span class="num">#{p.number}</span></h1>
<p class="statusrow">
  <span class="badge {p.state.toLowerCase()}">{stateText}</span>
  <span class="muted">
    {#if p.author}<strong>{p.author.login}</strong> wants to merge{/if}{' '}<code>{p.head}</code> into <code>{p.base}</code>
    · +{p.additions} −{p.deletions} in {p.changedFiles} file{p.changedFiles === 1 ? '' : 's'}
    · updated <time datetime={p.updatedAt} title={fmtDate(p.updatedAt)}>{ago(p.updatedAt, now)}</time>
  </span>
</p>
<div class="edit">
  <a class="btn" href={p.url}>View on GitHub</a>
  <a class="btn ghost" href="{p.url}/files">Review files on GitHub (login required)</a>
</div>

<div class="layout">
  <div>
    <section class="post">
      <div class="pbody">
        {#if data.bodyHtml}<Prose html={data.bodyHtml} />{:else}<p class="muted"><em>No description provided.</em></p>{/if}
      </div>
    </section>

    <h2>Files changed</h2>
    <div class="tablewrap">
      <table>
        <thead><tr><th>File</th><th>Change</th><th>+</th><th>−</th></tr></thead>
        <tbody>
          {#each p.files as f}
            <tr>
              <td><a href={blob(f.path)}><code>{f.path}</code></a></td>
              <td>{f.change.toLowerCase()}</td>
              <td class="add">+{f.additions}</td>
              <td class="del">−{f.deletions}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    {#if p.changedFiles > p.files.length}<p class="muted">Showing the first {p.files.length} of {p.changedFiles} files.</p>{/if}
  </div>

  <aside class="panel" aria-label="Pull request details">
    <div class="blk">
      <h2>Labels</h2>
      {#if p.labels.length}<div class="stack">{#each p.labels as l}<span class="lbl" style={labelStyle(l.color)}>{l.name}</span>{/each}</div>{:else}<p class="muted">None</p>{/if}
    </div>
    <div class="blk">
      <h2>Linked issues</h2>
      {#if p.closes.length}
        <ul class="plain">{#each p.closes as c}<li>Closes <a href={c.href}>#{c.number} {c.title}</a> <span class="muted">({c.state.toLowerCase()})</span></li>{/each}</ul>
      {:else}<p class="muted">None</p>{/if}
    </div>
    <div class="blk">
      <h2>Checks</h2>
      {#if p.checks}
        <ul class="plain">
          {#each p.checks.items as c}
            <li><span class="dot {ok(c.result) ? 'good' : result(c.result) === 'pending' || result(c.result) === 'in progress' ? 'wait' : 'bad'}"></span>{#if c.url}<a href={c.url}>{c.name}</a>{:else}{c.name}{/if} <span class="muted">{result(c.result)}</span></li>
          {/each}
        </ul>
      {:else}<p class="muted">No checks</p>{/if}
    </div>
    <div class="blk">
      <h2>Dates</h2>
      <dl>
        <dt>Opened</dt><dd>{fmtDate(p.createdAt)}</dd>
        {#if p.mergedAt}<dt>Merged</dt><dd>{fmtDate(p.mergedAt)}</dd>{:else if p.closedAt}<dt>Closed</dt><dd>{fmtDate(p.closedAt)}</dd>{/if}
      </dl>
    </div>
  </aside>
</div>

<style>
  .crumbs { font-size: 0.85rem; color: var(--muted); margin: 0 0 8px; }
  .num { color: var(--muted); font-weight: 400; }
  .statusrow { display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; font-size: 0.9rem; margin: 0; }
  .badge { padding: 1px 10px; border-radius: 4px; font-weight: 700; font-size: 0.8rem; border: 1px solid var(--border); }
  .badge.open { border-color: var(--green); }
  .badge.merged { border-color: #a371f7; }
  .badge.closed { border-color: var(--pink); }
  .layout { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 32px; align-items: start; }
  .post { border: 1px solid var(--border-soft); border-radius: 6px; background: var(--surface); }
  .pbody { padding: 4px 16px 10px; }
  .panel { position: sticky; top: 16px; }
  .blk { padding: 12px 0; border-bottom: 1px solid var(--border-soft); }
  .blk h2 { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--muted); margin: 0 0 8px; }
  .blk p { margin: 0; font-size: 0.9rem; }
  .stack { display: flex; flex-wrap: wrap; gap: 6px; }
  .plain { list-style: none; margin: 0; padding: 0; font-size: 0.86rem; display: grid; gap: 4px; overflow-wrap: anywhere; }
  .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; }
  .dot.good { background: var(--green); }
  .dot.bad { background: var(--pink); }
  .dot.wait { background: var(--gold); }
  dl { display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; margin: 0; font-size: 0.86rem; }
  dt { color: var(--muted); }
  dd { margin: 0; }
  .add { color: var(--accent-ink); }
  .del { color: var(--muted); }
  @media (max-width: 900px) {
    .layout { grid-template-columns: 1fr; }
    .panel { position: static; }
  }
</style>
