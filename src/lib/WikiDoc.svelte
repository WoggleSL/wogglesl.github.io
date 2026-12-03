<script lang="ts">
  import { page } from '$app/state';
  import Prose from './Prose.svelte';
  import { ui } from './lang';

  type Doc = {
    name: string;
    title: string;
    hasH1: boolean;
    html: string;
    headings?: { text: string; anchor: string; depth?: number }[];
    edit?: string;
    fallback?: boolean;
  };
  let { doc, toc = true }: { doc: Doc; toc?: boolean } = $props();

  const lang = $derived((page.data.lang as string) ?? '');
  const t = $derived(ui(lang));
  const edit = $derived(doc.edit ?? `https://github.com/WoggleSL/woggle/wiki/${doc.name}/_edit`);
  const report = $derived(`https://github.com/WoggleSL/woggle/issues/new?title=${encodeURIComponent(`Docs: ${doc.title}`)}`);
  const items = $derived((doc.headings ?? []).filter((h) => h.text && h.depth === 2).slice(0, 40));

  // Previous and next page follow the order of the sidebar.
  const order = $derived(
    ((page.data.sidebar ?? []) as { links: { text: string; href: string; external: boolean }[] }[]).flatMap((s) => s.links.filter((l) => !l.external))
  );
  const at = $derived(order.findIndex((l) => l.href === page.url.pathname));
  const prev = $derived(at > 0 ? order[at - 1] : undefined);
  const next = $derived(at >= 0 && at < order.length - 1 ? order[at + 1] : undefined);
</script>

<svelte:head><title>{doc.title} | Woggle</title></svelte:head>

<div class="doc" class:withtoc={toc && items.length > 1}>
  <article>
    {#if doc.fallback}<p class="note">This page is not translated yet. Showing the English version.</p>{/if}
    {#if !doc.hasH1}<h1>{at >= 0 ? order[at].text : doc.title}</h1>{/if}

    {#if toc && items.length > 1}
      <details class="inline-toc">
        <summary>{t.onThisPage}</summary>
        <ul>
          {#each items as h}<li><a href="#{h.anchor}">{h.text}</a></li>{/each}
        </ul>
      </details>
    {/if}

    <Prose html={doc.html} />

    <div class="pageend linkish">
      <p>
        <a href={edit}>{t.edit}</a>
        <span aria-hidden="true">·</span>
        <a href={report}>{t.report}</a>
      </p>
    </div>

    {#if prev || next}
      <nav class="pn" aria-label="Previous and next page">
        {#if prev}
          <a class="prev" href={prev.href}><span class="dir">← {t.prev}</span><span class="name">{prev.text}</span></a>
        {:else}<span></span>{/if}
        {#if next}
          <a class="next" href={next.href}><span class="dir">{t.next} →</span><span class="name">{next.text}</span></a>
        {/if}
      </nav>
    {/if}
  </article>

  {#if toc && items.length > 1}
    <aside class="toc" aria-label={t.onThisPage}>
      <h2>{t.onThisPage}</h2>
      <ul>
        {#each items as h}<li><a href="#{h.anchor}">{h.text}</a></li>{/each}
      </ul>
    </aside>
  {/if}
</div>

<style>
  .doc { display: block; }
  article { min-width: 0; max-width: 72ch; font-size: 1.0625rem; }
  article :global(.prose) { font-size: 1.0625rem; line-height: 1.65; }
  article > :global(h1) { font-size: 2.3rem; margin: 0 0 1.2rem; }
  article :global(.prose h1) { font-size: 2.3rem; margin-bottom: 1.2rem; }

  .note { margin: 0 0 16px; padding: 8px 12px; border: 1px solid var(--border); border-left: 3px solid var(--yellow); border-radius: 4px; font-size: 0.9rem; color: var(--muted); }

  .pageend { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid var(--border-soft); font-size: 0.9rem; color: var(--muted); }
  .pageend p { margin: 0; display: flex; gap: 10px; flex-wrap: wrap; }

  .pn { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 1.6rem; }
  .pn a { display: flex; flex-direction: column; gap: 2px; padding: 12px 16px; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); text-decoration: none; min-width: 0; }
  .pn a:hover { border-color: var(--gold); text-decoration: none; }
  .pn .next { grid-column: 2; text-align: right; }
  .pn .dir { font-size: 0.78rem; color: var(--muted); }
  .pn .name { color: var(--link-c); font-weight: 600; overflow-wrap: anywhere; }
  .pn a:hover .name { color: var(--link-hover); }

  .inline-toc { margin: 0 0 1.6rem; border: 1px solid var(--border-soft); border-radius: 8px; background: var(--surface); font-size: 0.92rem; }
  .inline-toc summary { cursor: pointer; padding: 9px 14px; font-weight: 600; color: var(--ink); }
  .inline-toc ul { margin: 0; padding: 0 14px 12px 32px; display: grid; gap: 4px; }
  .inline-toc a { color: var(--link-c); }

  .toc { display: none; }
  @media (min-width: 1300px) {
    .inline-toc { display: none; }
    .doc.withtoc { display: grid; grid-template-columns: minmax(0, 72ch) 210px; gap: 44px; justify-content: start; }
    .toc { display: block; position: sticky; top: 92px; align-self: start; max-height: calc(100vh - 120px); overflow-y: auto; font-size: 0.84rem; padding-left: 16px; border-left: 1px solid var(--border-soft); scrollbar-width: thin; }
    .toc h2 { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); margin: 0 0 10px; }
    .toc ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 7px; }
    .toc a { color: var(--muted); text-decoration: none; display: block; line-height: 1.35; }
    .toc a:hover { color: var(--gold); }
  }
  @media (max-width: 560px) {
    article, article :global(.prose) { font-size: 1rem; }
    article > :global(h1) { font-size: 1.75rem; }
    .pn { grid-template-columns: 1fr; }
    .pn .next { grid-column: 1; }
  }
</style>
