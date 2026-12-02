<script lang="ts">
  import { data as site, REPO_URL, fmtDate, fmtDay } from '../../lib/data';
  import Prose from '../../lib/Prose.svelte';

  let { data } = $props();
  const size = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
</script>

<svelte:head><title>Releases | Woggle</title></svelte:head>

<h1>Releases</h1>
<div class="edit">
  <a href="{REPO_URL}/releases">All releases on GitHub</a>
  <span class="updated">Last updated {fmtDate(site.generatedAt)}</span>
</div>

{#if data.upcoming.length}
  <h2>Upcoming</h2>
  {#each data.upcoming as g}
    <div class="release">
      <h3>{g.version}</h3>
      <ul>
        {#each g.items as i}
          <li>
            {#if i.href}<a href={i.href}>{i.title}</a>{:else}{i.title}{/if} <span class="chip field">{i.status}</span>
            {#if i.bodyHtml}<Prose html={i.bodyHtml} />{/if}
          </li>
        {/each}
      </ul>
    </div>
  {/each}
{/if}

<h2>Published</h2>
{#each data.published as r}
  <div class="release">
    <h3><a href={r.url}>{r.name}</a> {#if r.prerelease}<span class="chip prio-P1">Pre-release</span>{/if}</h3>
    <p class="muted">{fmtDay(r.publishedAt)}</p>
    {#if r.bodyHtml}<Prose html={r.bodyHtml} />{/if}
    {#if r.assets.length}
      <h4>Downloads</h4>
      <ul>
        {#each r.assets as a}<li><a href={a.url}>{a.name}</a> <span class="muted">({size(a.size)})</span></li>{/each}
      </ul>
    {/if}
  </div>
{:else}
  <p>No releases yet.</p>
{/each}
