<script lang="ts">
  import { onMount } from 'svelte';
  import { ago, labelStyle } from '../../lib/data';

  let { data } = $props();

  let repo = $state('woggle');
  let st = $state<'OPEN' | 'MERGED' | 'CLOSED'>('OPEN');
  let now = $state(Date.now());
  onMount(() => (now = Date.now()));

  const inRepo = $derived(data.pulls.filter((p) => p.repo === repo));
  const count = (s: string) => inRepo.filter((p) => p.state === s).length;
  const rows = $derived(inRepo.filter((p) => p.state === st));
  const checkText = (s: string) => ({ SUCCESS: 'checks passed', FAILURE: 'checks failed', ERROR: 'checks failed', PENDING: 'checks running', EXPECTED: 'checks running' })[s] ?? '';
</script>

<svelte:head><title>Pull requests | Woggle</title></svelte:head>

<h1>Pull requests</h1>
<p class="muted">Code and documentation changes. Reviewing and merging happen on GitHub.</p>

<div class="tabs" role="tablist" aria-label="Repository">
  {#each data.repos as r}
    <button role="tab" aria-selected={repo === r.slug} onclick={() => (repo = r.slug)}>
      {r.name} <span class="muted">{data.pulls.filter((p) => p.repo === r.slug).length}</span>
    </button>
  {/each}
</div>

<div class="toolbar">
  <div class="seg" role="group" aria-label="State">
    <button aria-pressed={st === 'OPEN'} onclick={() => (st = 'OPEN')}>Open <span>{count('OPEN')}</span></button>
    <button aria-pressed={st === 'MERGED'} onclick={() => (st = 'MERGED')}>Merged <span>{count('MERGED')}</span></button>
    <button aria-pressed={st === 'CLOSED'} onclick={() => (st = 'CLOSED')}>Closed <span>{count('CLOSED')}</span></button>
  </div>
</div>

<ul class="list" aria-live="polite">
  {#each rows as p (p.repo + p.number)}
    <li>
      <span class="st {p.state.toLowerCase()}" aria-label={p.state.toLowerCase()}></span>
      <div class="main">
        <a class="title" href="/pulls/{p.repo}/{p.number}/">{p.title}</a>
        {#if p.draft}<span class="chip field">draft</span>{/if}
        {#each p.labels as l}<span class="lbl" style={labelStyle(l.color)}>{l.name}</span>{/each}
        <div class="meta">
          #{p.number}{#if p.author} by {p.author}{/if} · updated <time datetime={p.updatedAt}>{ago(p.updatedAt, now)}</time> · {p.changedFiles} file{p.changedFiles === 1 ? '' : 's'}{#if checkText(p.checks)} · {checkText(p.checks)}{/if}
        </div>
      </div>
    </li>
  {:else}
    <li class="none">No {st.toLowerCase()} pull requests.</li>
  {/each}
</ul>

<style>
  .seg { display: inline-flex; border: 1px solid var(--border); border-radius: 4px; overflow: hidden; }
  .seg button { font: inherit; font-size: 0.88rem; font-weight: 600; padding: 6px 14px; background: transparent; color: var(--muted); border: 0; cursor: pointer; }
  .seg button[aria-pressed='true'] { background: var(--surface-2); color: var(--ink); }
  .seg span { font-weight: 400; margin-left: 4px; }
  .list { list-style: none; margin: 0; padding: 0; border: 1px solid var(--border-soft); border-radius: 6px; background: var(--surface); }
  .list li { display: flex; gap: 12px; padding: 12px 16px; border-bottom: 1px solid var(--border-soft); align-items: flex-start; }
  .list li:last-child { border-bottom: 0; }
  .none { color: var(--muted); }
  .st { width: 10px; height: 10px; border-radius: 50%; margin-top: 7px; flex: none; }
  .st.open { background: var(--green); }
  .st.merged { background: #a371f7; }
  .st.closed { background: var(--pink); }
  .main { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
  .title { font-weight: 600; margin-right: 4px; }
  .meta { flex-basis: 100%; font-size: 0.8rem; color: var(--muted); }
</style>
