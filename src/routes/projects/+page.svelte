<script lang="ts">
  import { onMount } from 'svelte';
  import { ago, data } from '../../lib/data';
  import { statusVar } from '../../lib/board';

  let now = $state(Date.parse(data.generatedAt));
  onMount(() => (now = Date.now()));

  const rows = data.projects.map((p) => {
    const order = ['No status', ...(p.fields.find((f) => f.name === 'Status')?.options ?? [])];
    const counts = order
      .map((s) => ({ s, n: p.items.filter((i) => String(i.fields.Status ?? 'No status') === s).length }))
      .filter((c) => c.n);
    return { p, counts, total: p.items.length };
  });
</script>

<svelte:head><title>Projects | WoggleSL</title></svelte:head>

<div class="wrapper">
  <h1>Projects</h1>
  <p class="lead">Public project boards of the WoggleSL organisation.</p>

  <ul class="list">
    {#each rows as { p, counts, total } (p.slug)}
      <li>
        <div class="head">
          <h2><a href="/projects/{p.slug}/">{p.title}</a></h2>
          <span class="when">Updated {ago(p.updatedAt, now)}</span>
        </div>
        <p class="desc">{p.description}</p>
        <div class="bar" role="img" aria-label={counts.map((c) => `${c.n} ${c.s}`).join(', ')}>
          {#each counts as c}<i style="flex:{c.n};background:{statusVar(c.s)}" title="{c.s}: {c.n}"></i>{/each}
        </div>
        <ul class="legend">
          {#each counts as c}
            <li><i style="background:{statusVar(c.s)}"></i>{c.s} <b>{c.n}</b></li>
          {/each}
          <li class="total">{total} items</li>
        </ul>
      </li>
    {/each}
  </ul>
</div>

<style>
  .wrapper { max-width: 860px; margin: 0 auto; }
  h1 { margin-bottom: 6px; }
  .lead { margin: 0 0 40px; color: var(--muted); }
  .list { list-style: none; margin: 0; padding: 0; }
  .list > li { padding: 28px 0; border-top: 1px solid var(--border-soft); }
  .list > li:last-child { border-bottom: 1px solid var(--border-soft); }
  .head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
  h2 { margin: 0; font-size: 1.2rem; }
  h2 a { color: var(--head); }
  .when { font-size: 0.82rem; color: var(--muted); white-space: nowrap; }
  .desc { margin: 6px 0 16px; color: var(--muted); font-size: 0.92rem; }
  .bar { display: flex; gap: 2px; height: 8px; border-radius: 4px; overflow: hidden; background: var(--surface-2); }
  .bar i { display: block; min-width: 4px; }
  .legend { list-style: none; display: flex; flex-wrap: wrap; gap: 6px 20px; margin: 12px 0 0; padding: 0; font-size: 0.82rem; color: var(--muted); }
  .legend li { display: inline-flex; align-items: center; gap: 7px; }
  .legend i { width: 8px; height: 8px; border-radius: 50%; }
  .legend b { color: var(--ink); font-weight: 600; font-variant-numeric: tabular-nums; }
  .total { margin-left: auto; }
</style>
