<script lang="ts">
  import { onMount } from 'svelte';
  import { ago, fmtDay, labelStyle } from '../../lib/data';
  import FileLinks from '../../lib/FileLinks.svelte';

  let { data } = $props();

  let repo = $state('woggle');
  let st = $state<'OPEN' | 'CLOSED'>('OPEN');
  let q = $state('');
  let label = $state('');
  let component = $state('');
  let now = $state(Date.now());
  onMount(() => (now = Date.now()));

  const inRepo = $derived(data.issues.filter((i) => i.repo === repo));
  const count = (s: string) => inRepo.filter((i) => i.state === s).length;
  const labels = $derived(
    [...new Map(inRepo.flatMap((i) => i.labels).map((l) => [l.name, l])).values()].sort((a, b) => a.name.localeCompare(b.name))
  );
  const components = $derived([...new Set(inRepo.map((i) => i.component).filter(Boolean))].sort());
  const rows = $derived(
    inRepo.filter((i) => {
      if (i.state !== st) return false;
      if (label && !i.labels.some((l) => l.name === label)) return false;
      if (component && i.component !== component) return false;
      const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
      return terms.every((t) => i.search.includes(t));
    })
  );
  $effect(() => {
    // changing repo resets filters that may not exist there
    repo;
    label = '';
    component = '';
  });

  // new issue form
  let formOpen = $state(false);
  let fRepo = $state('woggle');
  let fType = $state('Bug');
  let fTitle = $state('');
  let fBody = $state('');
  const typeLabel: Record<string, string> = { Bug: 'bug', Idea: 'enhancement', 'Flag list': 'flags', Translation: 'wiki' };
  const newUrl = $derived(
    `https://github.com/WoggleSL/${fRepo}/issues/new?title=${encodeURIComponent(fTitle)}&body=${encodeURIComponent(fBody)}&labels=${encodeURIComponent(typeLabel[fType])}`
  );
  function submit(e: SubmitEvent) {
    e.preventDefault();
    window.open(newUrl, '_blank', 'noopener');
  }
</script>

<svelte:head><title>Issues | Woggle</title></svelte:head>

<div class="headrow">
  <div>
    <h1>Issues</h1>
    <p class="muted">Read what is being worked on. Commenting and editing happen on GitHub.</p>
  </div>
  <button class="btn" onclick={() => (formOpen = !formOpen)} aria-expanded={formOpen} aria-controls="newissue">New issue</button>
</div>

{#if formOpen}
  <form id="newissue" class="newissue" onsubmit={submit}>
    <div class="row">
      <label>Repository
        <select bind:value={fRepo}>
          {#each data.repos as r}<option value={r.slug}>{r.name}</option>{/each}
        </select>
      </label>
      <label>Type
        <select bind:value={fType}>
          {#each Object.keys(typeLabel) as t}<option>{t}</option>{/each}
        </select>
      </label>
    </div>
    <label class="full">Title <input type="text" bind:value={fTitle} required maxlength="200" /></label>
    <label class="full">Description <textarea bind:value={fBody} rows="6"></textarea></label>
    <div class="row end">
      <button class="btn" type="submit">Continue on GitHub</button>
      <span class="muted small">Opens a prefilled issue in a new tab. You need to be logged in to GitHub to submit it.</span>
    </div>
  </form>
{/if}

<div class="tabs" role="tablist" aria-label="Repository">
  {#each data.repos as r}
    <button role="tab" aria-selected={repo === r.slug} onclick={() => (repo = r.slug)}>
      {r.name} <span class="muted">{data.issues.filter((i) => i.repo === r.slug).length}</span>
    </button>
  {/each}
</div>

<div class="toolbar">
  <div class="seg" role="group" aria-label="State">
    <button aria-pressed={st === 'OPEN'} onclick={() => (st = 'OPEN')}>Open <span>{count('OPEN')}</span></button>
    <button aria-pressed={st === 'CLOSED'} onclick={() => (st = 'CLOSED')}>Closed <span>{count('CLOSED')}</span></button>
  </div>
  {#if components.length}
    <label>Component
      <select bind:value={component}>
        <option value="">All</option>
        {#each components as c}<option>{c}</option>{/each}
      </select>
    </label>
  {/if}
  <label class="grow">Search
    <input type="search" placeholder="Title or text" bind:value={q} />
  </label>
</div>

{#if labels.length}
  <div class="filters" role="group" aria-label="Filter by label">
    <button class="fchip" aria-pressed={label === ''} onclick={() => (label = '')}>All</button>
    {#each labels as l}
      <button class="lbl" style={labelStyle(l.color)} aria-pressed={label === l.name} onclick={() => (label = label === l.name ? '' : l.name)}>{l.name}</button>
    {/each}
  </div>
{/if}

<ul class="list" aria-live="polite">
  {#each rows as i (i.repo + i.number)}
    <li>
      <span class="st {i.state === 'OPEN' ? 'open' : 'closed'}" title={i.state === 'OPEN' ? 'Open' : 'Closed'} aria-label={i.state === 'OPEN' ? 'Open' : 'Closed'}></span>
      <div class="main">
        <a class="title" href="/issues/{i.repo}/{i.number}/">{i.title}</a>
        {#each i.labels as l}<span class="lbl" style={labelStyle(l.color)}>{l.name}</span>{/each}
        <div class="meta">#{i.number} · updated <time datetime={i.updatedAt} title={fmtDay(i.updatedAt)}>{ago(i.updatedAt, now)}</time>{#if i.component}{' '}· {i.component}{/if}</div>
        {#if i.files}<div class="meta files"><FileLinks files={i.files} repo={i.repo} limit={3} /></div>{/if}
      </div>
      <div class="side">
        {#if i.assignees.length}
          <span class="avs">{#each i.assignees as a}<img src={a.avatar} alt={a.login} title={a.login} width="22" height="22" loading="lazy" />{/each}</span>
        {/if}
        {#if i.commentCount}<span class="cc" title="{i.commentCount} comments"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z" /></svg>{i.commentCount}</span>{/if}
      </div>
    </li>
  {:else}
    <li class="none">No {st === 'OPEN' ? 'open' : 'closed'} issues match.</li>
  {/each}
</ul>

<style>
  .headrow { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
  .newissue { background: var(--surface); border: 1px solid var(--border-soft); border-radius: 16px; padding: 20px; margin: 16px 0; display: grid; gap: 14px; }
  .newissue label { display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; font-weight: 600; color: var(--muted); }
  .newissue input[type='text'], textarea { font: inherit; padding: 9px 11px; border: 1px solid var(--border); border-radius: 10px; background: var(--solid); color: var(--ink); width: 100%; }
  .row { display: flex; gap: 14px; flex-wrap: wrap; }
  .row.end { align-items: center; }
  .small { font-size: 0.82rem; }
  .seg { display: inline-flex; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; }
  .seg button { font: inherit; font-size: 0.88rem; font-weight: 600; padding: 8px 14px; background: transparent; color: var(--muted); border: 0; cursor: pointer; }
  .seg button[aria-pressed='true'] { background: var(--surface-2); color: var(--ink); }
  .seg span { color: var(--muted); font-weight: 450; margin-left: 4px; }
  .grow { flex: 1; min-width: 200px; }
  .grow input { width: 100%; }
  .filters { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 16px; }
  .fchip, .filters .lbl { cursor: pointer; font-family: inherit; }
  .fchip { padding: 1px 12px; border-radius: 999px; font-size: 0.74rem; font-weight: 600; color: var(--ink); background: var(--surface); border: 1px solid var(--border); line-height: 1.7; }
  .filters button[aria-pressed='true'] { outline: 2px solid var(--lime); outline-offset: 2px; }

  .list { list-style: none; margin: 0; padding: 0; border: 1px solid var(--border-soft); border-radius: 16px; overflow: hidden; background: var(--surface); }
  .list li { display: flex; gap: 14px; padding: 14px 18px; border-bottom: 1px solid var(--border-soft); align-items: flex-start; }
  .list li:last-child { border-bottom: 0; }
  .list li:hover { background: var(--surface-2); }
  .none { color: var(--muted); }
  .st { width: 10px; height: 10px; border-radius: 50%; margin-top: 8px; flex: none; }
  .st.open { background: var(--lime); }
  .st.closed { background: #a371f7; }
  .main { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
  .title { color: var(--ink); font-weight: 600; text-decoration: none; margin-right: 4px; }
  .title:hover { color: var(--lime); }
  .meta { flex-basis: 100%; font-size: 0.8rem; color: var(--muted); }
  .meta.files { margin-top: -2px; }
  .meta :global(a) { color: var(--muted); }
  .side { display: flex; gap: 12px; align-items: center; color: var(--muted); font-size: 0.82rem; flex: none; }
  .avs { display: inline-flex; }
  .avs img { border-radius: 50%; border: 2px solid var(--bg); margin-left: -6px; }
  .cc { display: inline-flex; gap: 4px; align-items: center; }
</style>
