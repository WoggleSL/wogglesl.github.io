<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';
  import { onMount } from 'svelte';
  import { REPO_URL } from '../lib/data';

  let { children } = $props();

  const nav = [
    { href: '/wiki/', label: 'Docs', match: '/wiki' },
    { href: '/releases/', label: 'Download', match: '/releases' },
    { href: '/projects/woggle-roadmap/', label: 'Roadmap', match: '/projects' },
    { href: '/issues/', label: 'Issues', match: '/issues' }
  ];
  const active = (match: string) => page.url.pathname.startsWith(match);

  let theme = $state<'dark' | 'light'>('dark');
  onMount(() => {
    theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  });

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('meta[name=theme-color]').forEach((m) => {
      m.removeAttribute('media');
      m.setAttribute('content', theme === 'light' ? '#f7f7fb' : '#14103f');
    });
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* storage can be unavailable */
    }
  }

  const wide = $derived(page.url.pathname.startsWith('/wiki') || page.url.pathname.startsWith('/projects/'));
  const home = $derived(page.url.pathname === '/');
</script>

<a class="skip" href="#main">Skip to content</a>

<header>
  <div class="wrap bar" class:wide>
    <a class="brand" href="/"><img src="/favicon.svg" alt="" width="28" height="28" /> Woggle</a>
    <nav aria-label="Main">
      {#each nav as n}
        <a href={n.href} aria-current={active(n.match) ? 'page' : undefined}>{n.label}</a>
      {/each}
    </nav>
    <div class="tools">
      <a class="icon" href={REPO_URL} aria-label="Woggle on GitHub">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" /></svg>
      </a>
      <button class="icon" onclick={toggleTheme} aria-label="Switch to {theme === 'dark' ? 'light' : 'dark'} theme">
        {#if theme === 'dark'}
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
        {:else}
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
        {/if}
      </button>
    </div>
  </div>
</header>

<main id="main" class:page={!home}>
  {#if home}
    {@render children()}
  {:else}
    <div class="wrap" class:wide>{@render children()}</div>
  {/if}
</main>

<footer>
  <div class="wrap">
    <p>
      <a href="https://github.com/WoggleSL/woggle-scripts">Woggle Scripts</a> · <a href="/screenshots/">Screenshots</a> · <a href="/logo-usage/">Logo usage</a> ·
      <a href="https://github.com/WoggleSL">GitHub</a>
    </p>
    <p>Not an official ScoutLink product. GPL-3.0, based on <a href="https://github.com/squidowl/halloy">Halloy</a>.</p>
  </div>
</footer>

<style>
  header { background: var(--bg); border-bottom: 1px solid var(--border-soft); }
  .bar { display: flex; align-items: center; gap: 28px; height: 64px; }
  .brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 700; color: var(--ink); text-decoration: none; margin-right: auto; }
  .brand:hover { color: var(--accent-ink); }
  .brand img { display: block; border-radius: 6px; }
  nav { display: flex; gap: 28px; font-size: 0.95rem; }
  nav a { color: var(--muted); text-decoration: none; }
  nav a:hover, nav a[aria-current='page'] { color: var(--accent-ink); }
  nav a[aria-current='page'] { color: var(--ink); }
  nav a[aria-current='page']:hover { color: var(--accent-ink); }
  .tools { display: flex; gap: 4px; align-items: center; margin-left: 4px; }
  .icon { display: inline-grid; place-items: center; width: 34px; height: 34px; border-radius: 8px; color: var(--muted); background: none; border: 0; cursor: pointer; text-decoration: none; }
  .icon:hover { color: var(--accent-ink); }

  footer { margin-top: 112px; padding: 0 0 48px; font-size: 0.85rem; color: var(--muted); text-align: center; }
  footer p { margin: 6px 0; }
  footer a { color: var(--muted); text-decoration: none; }
  footer a:hover { color: var(--accent-ink); text-decoration: underline; }

  @media (max-width: 640px) {
    .bar { height: auto; flex-wrap: wrap; gap: 0 16px; padding-top: 10px; padding-bottom: 8px; }
    .brand { order: 1; }
    .tools { order: 2; }
    nav { order: 3; flex-basis: 100%; gap: 22px; padding: 6px 0 4px; overflow-x: auto; }
  }
</style>
