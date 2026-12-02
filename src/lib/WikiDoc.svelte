<script lang="ts">
  import Prose from './Prose.svelte';
  type Doc = {
    name: string;
    title: string;
    hasH1: boolean;
    html: string;
    headings?: { text: string; anchor: string }[];
    edit?: string;
    fallback?: boolean;
  };
  let { doc, toc = true }: { doc: Doc; toc?: boolean } = $props();
  const edit = $derived(doc.edit ?? `https://github.com/WoggleSL/woggle/wiki/${doc.name}`);
  const items = $derived((doc.headings ?? []).slice(0, 40));
</script>

<svelte:head><title>{doc.title} | Woggle</title></svelte:head>

<div class="doc" class:withtoc={toc && items.length > 2}>
  <article>
    <div class="top">
      <a class="edit-link" href={edit}>
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
        Edit on GitHub <span class="muted">(login required)</span>
      </a>
    </div>
    {#if doc.fallback}<p class="note">This page is not translated yet. Showing the English version.</p>{/if}
    {#if !doc.hasH1}<h1>{doc.title}</h1>{/if}
    <Prose html={doc.html} />
  </article>

  {#if toc && items.length > 2}
    <aside class="toc" aria-label="On this page">
      <h2>On this page</h2>
      <ul>
        {#each items as h}<li><a href="#{h.anchor}">{h.text}</a></li>{/each}
      </ul>
    </aside>
  {/if}
</div>

<style>
  .doc { display: block; }
  .top { margin-bottom: 18px; }
  .edit-link { display: inline-flex; align-items: center; gap: 7px; font-size: 0.82rem; font-weight: 600; text-decoration: none; color: var(--text); padding: 6px 12px; border: 1px solid var(--border); border-radius: 999px; background: var(--surface); }
  .edit-link:hover { border-color: var(--lime); color: var(--ink); }
  .edit-link .muted { font-weight: 450; }
  article { min-width: 0; max-width: 46rem; }

  .note { margin: 0 0 16px; padding: 8px 12px; border: 1px solid var(--border); border-left: 3px solid var(--yellow); border-radius: 4px; font-size: 0.9rem; color: var(--muted); }

  .toc { display: none; }
  @media (min-width: 1240px) {
    .doc.withtoc { display: grid; grid-template-columns: minmax(0, 46rem) 220px; gap: 48px; justify-content: start; }
    .toc { display: block; position: sticky; top: 92px; align-self: start; max-height: calc(100vh - 120px); overflow-y: auto; font-size: 0.84rem; padding-left: 16px; border-left: 1px solid var(--border-soft); }
    .toc h2 { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); margin: 0 0 10px; }
    .toc ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
    .toc a { color: var(--muted); text-decoration: none; display: block; line-height: 1.35; }
    .toc a:hover { color: var(--ink); }
  }

</style>
