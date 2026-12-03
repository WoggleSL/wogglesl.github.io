<script lang="ts">
  import { data as site, REPO_URL, fmtDate, fmtDay } from '../../lib/data';
  import Prose from '../../lib/Prose.svelte';

  let { data } = $props();
  const size = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
</script>

<svelte:head><title>Releases | Woggle</title></svelte:head>

<h1>Releases</h1>
<div class="edit linkish">
  <a href="{REPO_URL}/releases">All releases on GitHub</a>
  <span class="updated">Last updated {fmtDate(site.generatedAt)}</span>
</div>

{#snippet release(r: (typeof data.stable)[number])}
  <section class="release">
    <h3><a href={r.url}>{r.name}</a> {#if r.prerelease}<span class="chip prio-P1">Pre-release</span>{/if}</h3>
    <p class="muted">{fmtDay(r.publishedAt)}</p>
    {#if r.downloads.length}
      <ul class="dl">
        {#each r.downloads as a}
          <li><span class="os">{a.os}</span><a href={a.url}>{a.name}</a><span class="muted">{size(a.size)}</span></li>
        {/each}
        {#if r.checksums}<li><span class="os">Checksums</span><a href={r.checksums.url}>{r.checksums.name}</a><span class="muted">{size(r.checksums.size)}</span></li>{/if}
      </ul>
    {/if}
    {#if r.bodyHtml}<Prose html={r.bodyHtml} />{/if}
  </section>
{/snippet}

{#if data.upcoming.length}
  <h2>Upcoming</h2>
  {#each data.upcoming as m}
    <section class="release">
      <h3><a href={m.url}>{m.title}</a></h3>
      <p class="muted">{m.dueOn ? `Due ${fmtDay(m.dueOn)}` : 'No due date'} · {m.closed} of {m.total} done</p>
      {#if m.description}<p>{m.description}</p>{/if}
      <div class="bar" role="progressbar" aria-valuenow={m.pct} aria-valuemin="0" aria-valuemax="100" aria-label="{m.title} progress"><span style="width:{m.pct}%"></span></div>
      {#if m.changelogHtml}
        <details class="log" open>
          <summary>Changes so far</summary>
          <Prose html={m.changelogHtml} />
        </details>
      {/if}
      <p class="more"><a href={m.url}>Milestone on GitHub</a></p>
    </section>
  {/each}
{/if}

<h2>Published</h2>
{#each data.stable as r}{@render release(r)}{:else}<p>No releases yet.</p>{/each}

{#if data.earlier.length}
  <details class="earlier">
    <summary>Earlier test builds ({data.earlier.length})</summary>
    {#each data.earlier as r}{@render release(r)}{/each}
  </details>
{/if}

<style>
  .release { margin-bottom: 16px; }
  .dl { list-style: none; margin: 10px 0 14px; padding: 0; border: 1px solid var(--border-soft); border-radius: 8px; }
  .dl li { display: grid; grid-template-columns: 90px 1fr auto; gap: 12px; align-items: baseline; padding: 8px 14px; font-size: 0.9rem; }
  .dl li + li { border-top: 1px solid var(--border-soft); }
  .dl a { color: var(--link-c); text-underline-offset: 3px; overflow-wrap: anywhere; }
  .os { font-weight: 700; color: var(--ink); }
  .bar { height: 8px; border-radius: 4px; background: var(--surface-2); overflow: hidden; margin: 10px 0 12px; }
  .bar span { display: block; height: 100%; background: var(--gold); }
  .log { margin-top: 8px; }
  .log summary, .earlier > summary { cursor: pointer; font-weight: 600; color: var(--ink); }
  .earlier { margin-top: 28px; }
  .earlier > summary { font-size: 1.1rem; margin-bottom: 14px; }
  .more { margin: 10px 0 0; font-size: 0.9rem; }
  .more a { color: var(--link-c); text-underline-offset: 3px; }
  @media (max-width: 560px) { .dl li { grid-template-columns: 1fr auto; } .dl .os { grid-column: 1 / -1; } }
</style>
