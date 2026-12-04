<script lang="ts">
  import { page } from '$app/state';
  import { onMount } from 'svelte';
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
  const items = $derived((doc.headings ?? []).filter((h) => h.text && (h.depth === 2 || h.depth === 3)).slice(0, 80));
  const showToc = $derived(toc && items.filter((h) => h.depth === 2).length > 1);
  const tasks = $derived(doc.name === 'Home' ? ((page.data.tasks ?? []) as { text: string; href: string }[]) : []);

  // Previous and next page follow the order of the sidebar.
  const order = $derived(
    ((page.data.sidebar ?? []) as { links: { text: string; href: string; external: boolean }[] }[]).flatMap((s) => s.links.filter((l) => !l.external))
  );
  const at = $derived(order.findIndex((l) => l.href === page.url.pathname));
  const prev = $derived(at > 0 ? order[at - 1] : undefined);
  const next = $derived(at >= 0 && at < order.length - 1 ? order[at + 1] : undefined);

  // The title stays first on the page; the mobile contents list sits right after it.
  const split = $derived.by(() => {
    const i = doc.hasH1 ? doc.html.indexOf('</h1>') : -1;
    return i < 0 ? { head: '', body: doc.html } : { head: doc.html.slice(0, i + 5), body: doc.html.slice(i + 5) };
  });
  const heading = $derived(doc.name === 'Home' ? t.title : at >= 0 ? order[at].text : doc.title);

  // Highlight the section being read.
  let active = $state('');
  onMount(() => {
    const els = () => items.map((h) => document.getElementById(h.anchor)).filter((e): e is HTMLElement => !!e);
    const onScroll = () => {
      let cur = '';
      for (const e of els()) if (e.getBoundingClientRect().top < 120) cur = e.id;
      active = cur;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });
</script>

<svelte:head><title>{doc.name === 'Home' ? t.title : doc.title} | Woggle</title></svelte:head>

<div class="doc" class:withtoc={showToc}>
  <article>
    {#if doc.fallback}<p class="note">{t.untranslatedNote}</p>{/if}
    {#if !doc.hasH1}<h1>{heading}</h1>{/if}
    {#if split.head}<Prose html={split.head} />{/if}

    {#if tasks.length}
      <section class="tasks" aria-label={t.tasks}>
        <h2>{t.tasks}</h2>
        <ul>
          {#each tasks as k}<li><a href={k.href}>{k.text}</a></li>{/each}
        </ul>
      </section>
    {/if}

    {#if showToc}
      <details class="inline-toc">
        <summary>{t.onThisPage}</summary>
        <ul>
          {#each items as h}<li class:sub={h.depth === 3}><a href="#{h.anchor}">{h.text}</a></li>{/each}
        </ul>
      </details>
    {/if}

    <Prose html={split.body} />

    <p class="pageend">
      <a href={edit}>{t.edit}</a>
      <a href={report}>{t.report}</a>
    </p>

    {#if prev || next}
      <nav class="pn" aria-label="Previous and next page">
        {#if prev}
          <a class="prev" href={prev.href} rel="prev"><span class="dir">← {t.prev}</span><span class="name">{prev.text}</span></a>
        {:else}<span></span>{/if}
        {#if next}
          <a class="next" href={next.href} rel="next"><span class="dir">{t.next} →</span><span class="name">{next.text}</span></a>
        {/if}
      </nav>
    {/if}
  </article>

  {#if showToc}
    <aside class="toc" aria-label={t.onThisPage}>
      <h2>{t.onThisPage}</h2>
      <ul>
        {#each items as h}
          <li class:sub={h.depth === 3}><a href="#{h.anchor}" class:on={active === h.anchor}>{h.text}</a></li>
        {/each}
      </ul>
    </aside>
  {/if}
</div>

<style>
  .doc { display: block; }
  article { min-width: 0; max-width: 78ch; font-size: 1rem; }
  article > h1 { font-size: 1.9rem; margin: 0 0 1rem; color: var(--ink); }

  .note { margin: 0 0 16px; padding: 8px 12px; border-left: 3px solid var(--yellow); background: var(--surface); font-size: 0.9rem; color: var(--text); }

  .tasks { margin: 0 0 2rem; padding: 0; }
  .tasks h2 { font-size: 1rem; margin: 0 0 0.5rem; color: var(--ink); }
  .tasks ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); border-top: 1px solid var(--border-soft); }
  .tasks li { border-bottom: 1px solid var(--border-soft); }
  .tasks li:nth-child(odd) { padding-right: 12px; }
  .tasks a { display: block; padding: 8px 0; color: var(--link-c); text-decoration: none; }
  .tasks a::after { content: ' →'; color: var(--muted); }
  .tasks a:hover { text-decoration: underline; }

  .pageend { margin: 3rem 0 0; padding-top: 0.8rem; border-top: 1px solid var(--border-soft); font-size: 0.85rem; display: flex; gap: 18px; flex-wrap: wrap; }
  .pageend a { color: var(--muted); }
  .pageend a:hover { color: var(--ink); }

  .pn { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 1.4rem; }
  .pn a { display: flex; flex-direction: column; gap: 1px; padding: 8px 12px; border: 1px solid var(--border); border-radius: 3px; text-decoration: none; min-width: 0; }
  .pn a:hover { border-color: var(--text); text-decoration: none; }
  .pn .next { grid-column: 2; text-align: right; }
  .pn .dir { font-size: 0.75rem; color: var(--muted); }
  .pn .name { color: var(--link-c); overflow-wrap: anywhere; }

  .inline-toc { margin: 0 0 1.4rem; border: 1px solid var(--border-soft); border-radius: 3px; font-size: 0.9rem; }
  .inline-toc summary { cursor: pointer; padding: 7px 12px; font-weight: 600; color: var(--ink); }
  .inline-toc ul { list-style: none; margin: 0; padding: 0 12px 10px; display: grid; gap: 3px; max-height: 50vh; overflow-y: auto; }
  .inline-toc li.sub { padding-left: 14px; }
  .inline-toc a { color: var(--link-c); }

  .toc { display: none; }
  @media (min-width: 1160px) {
    .inline-toc { display: none; }
    .doc.withtoc { display: grid; grid-template-columns: minmax(0, 78ch) 200px; gap: 40px; justify-content: start; }
    .toc { display: block; position: sticky; top: 16px; align-self: start; max-height: calc(100vh - 32px); overflow-y: auto; font-size: 0.8rem; scrollbar-width: thin; }
    .toc h2 { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.07em; color: var(--muted); margin: 0 0 8px; font-weight: 700; }
    .toc ul { list-style: none; margin: 0; padding: 0; border-left: 1px solid var(--border-soft); }
    .toc li.sub { padding-left: 12px; }
    .toc a { color: var(--muted); text-decoration: none; display: block; line-height: 1.35; padding: 3px 0 3px 10px; margin-left: -1px; border-left: 2px solid transparent; overflow-wrap: anywhere; }
    .toc a:hover { color: var(--ink); }
    .toc a.on { color: var(--ink); border-left-color: var(--gold); }
  }
  @media (max-width: 560px) {
    article > h1 { font-size: 1.6rem; }
    .tasks ul { grid-template-columns: 1fr; }
    .tasks li:nth-child(odd) { padding-right: 0; }
    .pn { grid-template-columns: 1fr; }
    .pn .next { grid-column: 1; }
  }
</style>
