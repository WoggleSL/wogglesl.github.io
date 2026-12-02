<script lang="ts">
  import { data, REPO_URL, fmtDate, fmtDay } from '../../lib/data';
  const upcoming = data.projects
    .find((p) => p.slug === 'releases')
    ?.items.filter((i) => i.fields.Status !== 'Done') ?? [];
</script>

<svelte:head><title>Releases | WoggleSL</title></svelte:head>

<h1>Releases</h1>
<div class="edit">
  <a class="btn" href="{REPO_URL}/releases">All releases on GitHub</a>
  <span class="updated">Last updated {fmtDate(data.generatedAt)}</span>
</div>

{#if upcoming.length}
  <h2>Upcoming</h2>
  {#each upcoming as i (i.id)}
    <div class="release">
      <h3>{#if i.url}<a href={i.url}>{i.title}</a>{:else}{i.title}{/if}</h3>
      <span class="chip field">{i.fields.Status}</span>
      {#if i.body}<pre>{i.body}</pre>{/if}
    </div>
  {/each}
{/if}

<h2>Published</h2>
{#each data.releases as r}
  <div class="release">
    <h3><a href={r.url}>{r.name}</a></h3>
    <span class="muted">{fmtDay(r.publishedAt)}</span>
    {#if r.prerelease}<span class="chip prio-P1">Pre-release</span>{/if}
    {#if r.body}<pre>{r.body}</pre>{/if}
  </div>
{:else}
  <p>No releases yet.</p>
{/each}
