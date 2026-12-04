<script lang="ts">
  import { page } from '$app/state';
  import { afterNavigate, goto } from '$app/navigation';
  import { onMount, tick } from 'svelte';
  import { LANG_LIST, rememberLang, storedLang, ui, langHome } from '../../lib/lang';

  type Entry = { page: string; title: string; alias: string; group: string; heading: string; anchor: string; href: string };

  let { data, children } = $props();

  let q = $state('');
  let open = $state(false);
  let focused = $state(false);
  let sel = $state(0);
  let input: HTMLInputElement | undefined = $state();
  let nav: HTMLElement | undefined = $state();
  let index = $state<Entry[]>([]);
  let loadedFor = '';

  async function loadIndex() {
    if (loadedFor === data.lang + '|ok') return;
    loadedFor = data.lang + '|ok';
    try {
      const res = await fetch(data.lang ? `/wiki/${data.lang}/search.json` : '/wiki/search.json');
      index = await res.json();
    } catch {
      loadedFor = '';
    }
  }

  const results = $derived.by(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    // Words split on anything that is not a letter or digit, so topic_banner is "topic" + "banner".
    const words = (s: string) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    // A whole word, or the word with a common ending either way: ban <-> bans, banned, banning.
    const ENDINGS = ['', 's', 'es', 'ed', 'ing', 'ned', 'ning', 'er', 'en', 'ene', 'ar', 'na', 'et'];
    const inflected = (a: string, b: string) => a.startsWith(b) && ENDINGS.includes(a.slice(b.length));
    const whole = (t: string, ws: string[]) => ws.some((w) => inflected(w, t) || inflected(t, w));
    const prefix = (t: string, ws: string[]) => ws.some((w) => w.startsWith(t));
    const rank = (match: (t: string, ws: string[]) => boolean) =>
      index
        .map((e) => {
          const title = words(`${e.title} ${e.alias}`);
          const head = words(e.heading);
          const all = [...title, ...head];
          if (!terms.every((t) => match(t, all))) return null;
          const own = e.heading ? head : title;
          let score = e.heading ? 4 : 0;
          if (terms.every((t) => match(t, own))) score -= 2;
          if (own[0]?.startsWith(terms[0])) score -= 2;
          return { e, score };
        })
        .filter((x) => x !== null);
    // Partial words (while typing "insta") only count when nothing matches a whole word.
    let found = rank(whole);
    if (!found.length) found = rank(prefix);
    return found
      .sort((a, b) => a.score - b.score)
      .slice(0, 12)
      .map((x) => x.e);
  });
  $effect(() => {
    results;
    sel = 0;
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
  const hasTranslation = (code: string) => !code || slug === '' || (data.translated[code] ?? []).includes(slug);

  const t = $derived(ui(data.lang));
  const current = $derived.by(() => {
    for (const s of data.sidebar) {
      const l = s.links.find((x: { href: string }) => x.href === here);
      if (l) return { group: s.title, text: l.text };
    }
    return { group: '', text: (page.data.doc?.title as string | undefined) ?? '' };
  });
  const isHome = $derived(here === langHome(data.lang));
  const editHref = $derived((page.data.doc?.edit as string | undefined) ?? 'https://github.com/WoggleSL/woggle/wiki');
  const footer = $derived(data.footer.replaceAll('#edit-page', editHref));

  // Groups: the first two stay open, the rest collapse unless they hold the current page.
  let toggled = $state<Record<string, boolean>>({});
  const titled = $derived(data.sidebar.filter((s: { title: string }) => s.title));
  const isOpen = (title: string, i: number) => toggled[title] ?? (i < 2 || current.group === title);

  onMount(() => {
    const want = storedLang();
    if (want && !data.lang) {
      if (hasTranslation(want) && (data.translated[want] ?? []).includes(slug || 'home')) goto(langHref(want), { replaceState: true });
    }
    reveal();
  });
  afterNavigate(() => {
    open = false;
    if (current.group) toggled[current.group] = true;
    reveal();
  });
  async function reveal() {
    await tick();
    const a = nav?.querySelector('a[aria-current="page"]') as HTMLElement | null;
    if (a && nav) {
      const box = nav.closest('.side') as HTMLElement | null;
      if (box && box.scrollHeight > box.clientHeight && getComputedStyle(box).position === 'sticky') {
        box.scrollTop = Math.max(0, a.offsetTop - box.clientHeight / 3);
      }
    }
  }

  function key(e: KeyboardEvent) {
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName ?? '');
    if ((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
      e.preventDefault();
      input?.focus();
      input?.select();
    }
  }
  function inputKey(e: KeyboardEvent) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      sel = Math.min(sel + 1, results.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      sel = Math.max(sel - 1, 0);
    } else if (e.key === 'Enter') {
      const r = results[sel];
      if (r) {
        e.preventDefault();
        go(r.href);
      }
    } else if (e.key === 'Escape') {
      q = '';
      input?.blur();
    }
  }
  function go(href: string) {
    q = '';
    input?.blur();
    goto(href);
  }
</script>

<svelte:window onkeydown={key} />

<div class="wikiwrap">
  <aside class="side" aria-label="Wiki navigation">
    <div class="searchrow">
      <form class="search" role="search" onsubmit={(e) => e.preventDefault()}>
        <label class="sr" for="wiki-search">{t.search}</label>
        <div class="field">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input
            id="wiki-search"
            type="search"
            placeholder={t.searchPlaceholder}
            bind:value={q}
            bind:this={input}
            autocomplete="off"
            spellcheck="false"
            onfocus={() => {
              focused = true;
              loadIndex();
            }}
            onblur={() => setTimeout(() => (focused = false), 150)}
            onkeydown={inputKey}
            role="combobox"
            aria-expanded={!!q.trim() && focused}
            aria-controls="wiki-results"
            aria-autocomplete="list"
          />
          <kbd aria-hidden="true">/</kbd>
        </div>
        {#if q.trim() && focused}
          <ul class="results" id="wiki-results" role="listbox" aria-live="polite">
            {#each results as r, n}
              <li role="option" aria-selected={n === sel}>
                <a href={r.href} class:sel={n === sel} onmousedown={(e) => { e.preventDefault(); go(r.href); }}>
                  <span class="rt">{r.heading || r.title}</span>
                  <span class="rc">{r.heading ? `${r.title}` : r.group}</span>
                </a>
              </li>
            {:else}
              <li class="none">{index.length ? t.noMatches : '…'}</li>
            {/each}
          </ul>
        {/if}
      </form>
      <button class="toggle" aria-expanded={open} aria-controls="wiki-nav" onclick={() => (open = !open)}>{open ? t.hide : t.browse}</button>
    </div>

    <nav id="wiki-nav" class:open bind:this={nav} aria-label="Wiki pages">
      {#each data.sidebar as s}
        {#if !s.title}
          <ul class="top">
            {#each s.links as l}
              <li><a href={l.href} aria-current={!l.external && here === l.href ? 'page' : undefined}>{l.text}</a></li>
            {/each}
          </ul>
        {/if}
      {/each}
      {#each titled as s, i}
        <details open={isOpen(s.title, i)} ontoggle={(e) => (toggled[s.title] = (e.currentTarget as HTMLDetailsElement).open)}>
          <summary>{s.title}</summary>
          <ul>
            {#each s.links as l}
              <li><a href={l.href} aria-current={!l.external && here === l.href ? 'page' : undefined}>{l.text}{#if l.external}<span class="ext" aria-hidden="true"> ↗</span>{/if}</a></li>
            {/each}
          </ul>
        </details>
      {/each}
    </nav>
  </aside>

  <div class="content">
    <div class="crumbbar">
      <nav class="crumbs" aria-label="Breadcrumb">
        {#if isHome}
          <span aria-current="page">{t.docs}</span>
        {:else}
          <a href={langHome(data.lang)}>{t.docs}</a>{#if current.group}<span class="sep" aria-hidden="true">/</span><span>{current.group}</span>{/if}<span class="sep" aria-hidden="true">/</span><span aria-current="page">{current.text}</span>
        {/if}
      </nav>
      <p class="langs" aria-label={t.language}>
        {#each LANG_LIST as l}
          <a
            href={langHref(l.code)}
            hreflang={l.code || 'en'}
            lang={l.code || 'en'}
            title={hasTranslation(l.code) ? l.label : `${l.label}: ${t.untranslated}`}
            class:missing={!hasTranslation(l.code)}
            aria-current={data.lang === l.code ? 'true' : undefined}
            onclick={() => rememberLang(l.code)}>{l.code || 'en'}</a
          >
        {/each}
      </p>
    </div>
    {@render children()}
    <footer class="wikifoot">{@html footer}</footer>
  </div>
</div>

<style>
  .wikiwrap { --w-font: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; font-family: var(--w-font); display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 36px; align-items: start; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

  .side { position: sticky; top: 0; max-height: 100vh; overflow-y: auto; padding: 24px 12px 32px 0; margin-top: -32px; scrollbar-width: thin; border-right: 1px solid var(--border-soft); }
  .searchrow { position: relative; }
  .search { position: relative; }
  .field { display: flex; align-items: center; gap: 8px; padding: 0 8px; border: 1px solid var(--border); border-radius: 3px; background: var(--bg); color: var(--muted); }
  .field:focus-within { border-color: var(--text); }
  .field input { flex: 1; min-width: 0; border: 0; background: transparent; color: var(--ink); font: inherit; font-size: 0.9rem; padding: 7px 0; outline: none; }
  .field input::-webkit-search-cancel-button { display: none; }
  .field kbd { font-size: 0.7rem; border: 1px solid var(--border); border-radius: 3px; padding: 0 5px; line-height: 1.5; }
  .results { position: absolute; z-index: 20; left: 0; right: 0; top: calc(100% + 4px); list-style: none; margin: 0; padding: 4px 0; max-height: 70vh; overflow-y: auto; border: 1px solid var(--border); border-radius: 3px; background: var(--solid); box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35); }
  .results a { display: block; padding: 6px 10px; text-decoration: none; color: var(--ink); line-height: 1.3; }
  .results a:hover, .results a.sel { background: var(--surface-2); }
  .rt { display: block; font-size: 0.88rem; }
  .rc { display: block; font-size: 0.74rem; color: var(--muted); }
  .results .none { padding: 8px 10px; font-size: 0.86rem; color: var(--muted); }

  nav#wiki-nav { margin-top: 14px; font-size: 0.88rem; }
  #wiki-nav ul { list-style: none; margin: 0; padding: 0; }
  #wiki-nav a { display: block; padding: 4px 8px; color: var(--text); text-decoration: none; line-height: 1.35; border-left: 2px solid transparent; }
  #wiki-nav a:hover { color: var(--ink); background: var(--surface); text-decoration: none; }
  #wiki-nav a[aria-current='page'] { color: var(--ink); font-weight: 650; border-left-color: var(--gold); background: var(--surface); }
  #wiki-nav .top { margin-bottom: 6px; }
  #wiki-nav details { border-top: 1px solid var(--border-soft); padding: 2px 0 6px; }
  #wiki-nav summary { cursor: pointer; list-style: none; padding: 8px 8px 6px; font-size: 0.74rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: var(--muted); display: flex; justify-content: space-between; align-items: center; }
  #wiki-nav summary::-webkit-details-marker { display: none; }
  #wiki-nav summary::after { content: '+'; font-weight: 400; font-size: 1rem; line-height: 1; }
  #wiki-nav details[open] > summary::after { content: '–'; }
  #wiki-nav summary:hover { color: var(--ink); }
  .ext { color: var(--muted); }
  .toggle { display: none; }

  .crumbbar { display: flex; justify-content: space-between; align-items: baseline; gap: 6px 20px; flex-wrap: wrap; margin-bottom: 18px; font-size: 0.85rem; }
  .crumbs { color: var(--muted); display: block; flex: 1 1 auto; min-width: 0; gap: 0; }
  .crumbs a { color: var(--muted); text-decoration: none; }
  .crumbs a:hover { color: var(--ink); text-decoration: underline; }
  .crumbs .sep { margin: 0 7px; opacity: 0.6; }
  .crumbs [aria-current='page'] { color: var(--text); }
  .langs { flex: none; margin: 0; display: inline-flex; border: 1px solid var(--border); border-radius: 3px; overflow: hidden; }
  .langs a { padding: 1px 9px; font-size: 0.78rem; font-weight: 600; text-transform: uppercase; color: var(--muted); text-decoration: none; border-right: 1px solid var(--border); }
  .langs a:last-child { border-right: 0; }
  .langs a:hover { color: var(--ink); background: var(--surface); }
  .langs a.missing { font-weight: 400; }
  .langs a[aria-current='true'] { background: var(--ink); color: var(--bg); }

  .wikifoot { margin-top: 40px; padding-top: 14px; border-top: 1px solid var(--border-soft); color: var(--muted); max-width: 76ch; }
  .wikifoot :global(p) { font-size: 0.82rem; line-height: 1.6; margin: 6px 0; }
  .wikifoot :global(a) { color: var(--link-c); }

  @media (max-width: 860px) {
    .wikiwrap { grid-template-columns: minmax(0, 1fr); gap: 14px; }
    .side { position: static; max-height: none; overflow: visible; padding: 0; margin-top: 0; border-right: 0; }
    .searchrow { display: flex; gap: 8px; align-items: stretch; }
    .search { flex: 1; min-width: 0; }
    .field { height: 100%; }
    .field kbd { display: none; }
    .toggle { display: block; padding: 0 12px; font: inherit; font-size: 0.88rem; color: var(--ink); background: var(--surface); border: 1px solid var(--border); border-radius: 3px; cursor: pointer; white-space: nowrap; }
    nav#wiki-nav { display: none; margin-top: 8px; border: 1px solid var(--border-soft); padding: 6px; }
    nav#wiki-nav.open { display: block; }
    #wiki-nav a { padding: 8px 8px; }
    .crumbs { display: none; }
    .crumbbar { justify-content: flex-end; margin-bottom: 4px; }
  }
</style>
