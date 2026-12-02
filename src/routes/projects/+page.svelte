<script lang="ts">
  import { data, fmtDate } from '../../lib/data';
</script>

<svelte:head><title>Projects | WoggleSL</title></svelte:head>

<h1>Projects</h1>
<p class="muted">Public project boards of the WoggleSL organisation.</p>

<div class="cards">
  {#each data.projects as p}
    <article class="card">
      <h3><a href="/projects/{p.slug}/">{p.title}</a></h3>
      <p>{p.description}</p>
      <div class="meta">
        {p.items.length} items · updated {fmtDate(p.updatedAt)}
      </div>
      <a class="btn ghost" href="/projects/{p.slug}/">Open board</a>
    </article>
  {/each}
</div>

<p class="updated">Last updated {fmtDate(data.generatedAt)}</p>
