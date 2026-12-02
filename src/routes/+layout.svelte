<script lang="ts">
  import '../app.css';
  import { page } from '$app/state';
  import { onMount } from 'svelte';
  import { REPO_URL } from '../lib/data';

  let { children } = $props();

  const nav = [
    { href: '/', label: 'Home' },
    { href: '/wiki/', label: 'Wiki' },
    { href: '/projects/', label: 'Projects' },
    { href: '/issues/', label: 'Issues' },
    { href: '/pulls/', label: 'Pulls' },
    { href: '/releases/', label: 'Releases' }
  ];
  const active = (href: string) => (href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href));

  let theme = $state<'dark' | 'light'>('dark');
  onMount(() => {
    theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
  });

  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('meta[name=theme-color]').forEach((m) => {
      m.removeAttribute('media');
      m.setAttribute('content', theme === 'light' ? '#f7f7fb' : '#14103c');
    });
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* storage can be unavailable */
    }
  }

  const wide = $derived(page.url.pathname.startsWith('/wiki'));
  const home = $derived(page.url.pathname === '/');
</script>

<a class="skip" href="#main">Skip to content</a>

<header>
  <div class="wrap bar" class:wide>
    <a class="brand" href="/"><img src="/favicon.svg" alt="" width="24" height="24" /> Woggle</a>
    <nav aria-label="Main">
      {#each nav as n}
        <a href={n.href} aria-current={active(n.href) ? 'page' : undefined}>{n.label}</a>
      {/each}
      <a href={REPO_URL}>GitHub</a>
    </nav>
    <button class="theme" onclick={toggleTheme} aria-label="Switch to {theme === 'dark' ? 'light' : 'dark'} theme">{theme === 'dark' ? 'Light' : 'Dark'}</button>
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
    <p>Woggle is not an official ScoutLink product. <a href="/logo-usage/">Logo usage</a> · <a href="/wiki/get-in-touch/">Contact</a> · <a href="https://github.com/WoggleSL/woggle/blob/main/PRIVACY.md">Privacy</a></p>
    <p>Woggle is free software under the GPL-3.0, based on <a href="https://github.com/squidowl/halloy">Halloy</a>.</p>
  </div>
</footer>

<style>
  header { background: var(--surface); border-bottom: 1px solid var(--border-soft); }
  .bar { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; padding-top: 10px; padding-bottom: 10px; }
  .brand { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; color: var(--ink); text-decoration: none; margin-right: 4px; }
  .brand img { display: block; border-radius: 4px; }
  nav { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-right: auto; font-size: 0.95rem; }
  nav a { color: var(--text); text-decoration: none; padding: 2px 0; border-bottom: 2px solid transparent; }
  nav a:hover { color: var(--ink); border-bottom-color: var(--muted); }
  nav a[aria-current='page'] { color: var(--ink); border-bottom-color: var(--yellow); }
  .theme { font: inherit; font-size: 0.85rem; background: none; border: 1px solid var(--border); color: var(--text); border-radius: 4px; padding: 2px 10px; cursor: pointer; }
  .theme:hover { color: var(--ink); border-color: var(--muted); }

  footer { border-top: 1px solid var(--border-soft); margin-top: 48px; padding: 20px 0 32px; font-size: 0.88rem; color: var(--muted); }
  footer p { margin: 4px 0; }
  footer a { color: var(--muted); }
  footer a:hover { color: var(--ink); }
</style>
