<script lang="ts">
  import { page } from '$app/state';
  import { afterNavigate, goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import { LANG_LIST, rememberLang, storedLang } from '../../lib/lang';

  let { data, children } = $props();

  let q = $state('');
  let open = $state(false);
  let input: HTMLInputElement | undefined = $state();

  const results = $derived.by(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return data.index
      .map((e) => {
        const hay = `${e.title} ${e.heading}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return null;
        const score = (e.heading ? 1 : 0) + (hay.startsWith(terms[0]) ? -1 : 0);
        return { e, score };
      })
      .filter((x) => x !== null)
      .sort((a, b) => a.score - b.score)
      .slice(0, 15)
      .map((x) => x.e);
  });

  const here = $derived(page.url.pathname);
  const slug = $derived(
    here
      .replace(/^\/wiki\//, '')
      .replace(/\/$/, '')
      .replace(/^(no|da|sv)(\/|$)/, '')
  );
  const langHref = (code: string) => {
    const base = code ? `/wiki/${code}/` : '/wiki/';
    return slug ? `${base}${slug}/` : base;
  };

  onMount(() => {
    const want = storedLang();
    if (want && !data.lang) {
      const has = slug === '' || (data.translated[want] ?? []).includes(slug);
      if (has) goto(langHref(want), { replaceState: true });
    }
  });
  afterNavigate(() => (open = false));

  function key(e: KeyboardEvent) {
    if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
      e.preventDefault();
      input?.focus();
    }
  }
</script>

<svelte:window onkeydown={key} />

<div class="wikiwrap">
  <aside class="side" aria-label="Wiki navigation">
    <form class="search" role="search" onsubmit={(e) => e.preventDefault()}>
      <label for="wiki-search">Search the wiki</label>
      <div class="field">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input id="wiki-search" type="search" placeholder="Search titles and headings" bind:value={q} bind:this={input} autocomplete="off" />
        <kbd aria-hidden="true">/</kbd>
      </div>
    </form>
    <p class="langs" aria-label="Language">
      {#each LANG_LIST as l, n}{#if n > 0}{' '}·{' '}{/if}<a href={langHref(l.code)} aria-current={data.lang === l.code ? 'true' : undefined} onclick={() => rememberLang(l.code)}>{l.label}</a>{/each}
    </p>
    {#if q.trim()}
      <ul class="results" aria-live="polite">
        {#each results as r}
          <li><a href={r.href} onclick={() => (q = '')}>{r.heading || r.title}{#if r.heading}<small> in {r.title}</small>{/if}</a></li>
        {:else}
          <li class="muted">No matches.</li>
        {/each}
      </ul>
    {/if}
    <button class="toggle" aria-expanded={open} aria-controls="wiki-nav" onclick={() => (open = !open)}>
      {open ? 'Hide pages' : 'Browse pages'}
    </button>
    <nav id="wiki-nav" class:open aria-label="Wiki pages">
      {#each data.sidebar as s}
        {#if s.title}<h2>{s.title}</h2>{/if}
        <ul>
          {#each s.links as l}
            <li><a href={l.href} aria-current={!l.external && here === l.href ? 'page' : undefined}>{l.text}</a></li>
          {/each}
        </ul>
      {/each}
    </nav>
  </aside>

  <div class="content">
    {@render children()}
    <footer class="wikifoot">{@html data.footer}</footer>
  </div>
</div>

<style>
  .wikiwrap { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 48px; align-items: start; }
  .side { position: sticky; top: 84px; max-height: calc(100vh - 104px); overflow-y: auto; padding-right: 8px; scrollbar-width: thin; }
  .search label { display: block; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); margin-bottom: 6px; }
  .field { display: flex; align-items: center; gap: 8px; padding: 0 10px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface); color: var(--muted); }
  .field:focus-within { border-color: var(--lime); }
  .field input { flex: 1; min-width: 0; border: 0; background: transparent; color: var(--ink); font: inherit; font-size: 0.9rem; padding: 9px 0; outline: none; }
  .field input::-webkit-search-cancel-button { display: none; }
  .field kbd { font-size: 0.7rem; border: 1px solid var(--border); border-radius: 5px; padding: 0 5px; }
  .langs { margin: 10px 0 0; font-size: 0.88rem; color: var(--muted); }
  .langs a { color: var(--text); }
  .langs a[aria-current='true'] { font-weight: 700; color: var(--ink); text-decoration: none; }
  .results { list-style: none; padding: 6px; margin: 8px 0 0; font-size: 0.86rem; border: 1px solid var(--border); border-radius: 10px; background: var(--solid); }
  .results li { padding: 0; }
  .results a { display: block; padding: 6px 8px; border-radius: 6px; text-decoration: none; color: var(--ink); }
  .results a:hover { background: var(--surface-2); }
  .results small { color: var(--muted); }
  .results .muted { padding: 6px 8px; }
  nav { margin-top: 18px; }
  nav h2 { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--muted); margin: 22px 0 6px; padding: 0 8px; font-weight: 700; }
  nav ul { list-style: none; padding: 0; margin: 0; font-size: 0.9rem; }
  nav li a { display: block; padding: 5px 10px; border-radius: 8px; text-decoration: none; color: var(--text); line-height: 1.35; }
  nav li a:hover { background: var(--surface-2); color: var(--ink); }
  nav li a[aria-current='page'] { background: color-mix(in srgb, var(--lime) 14%, transparent); color: var(--ink); font-weight: 600; box-shadow: inset 2px 0 0 var(--lime); }
  .toggle { display: none; margin-top: 10px; width: 100%; padding: 10px; font: inherit; font-weight: 600; color: var(--ink); background: var(--surface); border: 1px solid var(--border); border-radius: 10px; cursor: pointer; }
  .wikifoot { margin-top: 64px; padding-top: 18px; border-top: 1px solid var(--border-soft); font-size: 0.84rem; color: var(--muted); max-width: 46rem; }
  .wikifoot :global(p) { margin: 6px 0; }
  .wikifoot :global(a) { color: var(--muted); }
  .wikifoot :global(a:hover) { color: var(--ink); }
  @media (max-width: 860px) {
    .wikiwrap { grid-template-columns: 1fr; gap: 24px; }
    .side { position: static; max-height: none; padding: 0; }
    .toggle { display: block; }
    nav { display: none; }
    nav.open { display: block; }
  }
</style>
