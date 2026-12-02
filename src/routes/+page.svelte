<script lang="ts">
  import { onMount } from 'svelte';
  import { data } from '../lib/data';
  import Shot from '../lib/Shot.svelte';

  let { data: page } = $props();

  let os = $state<'Linux' | 'Windows' | ''>('Linux');
  onMount(() => {
    const ua = navigator.userAgent;
    if (/Windows/i.test(ua)) os = 'Windows';
    else if (!/Linux|X11/i.test(ua) || /Android/i.test(ua)) os = '';
  });

  const latest = $derived(data.releases.find((r) => !r.prerelease) ?? data.releases[0]);
  const target = $derived(os === 'Windows' ? page.windows : os === 'Linux' ? page.linux : null);

  const features = [
    { t: 'ScoutLink panel', d: 'Right-click a user to warn, kick or ban with a chosen time.' },
    { t: 'Flagged messages', d: 'Word lists in Norwegian, Danish, Swedish and English mark risky lines.' },
    { t: 'Quick chat', d: 'Ready-made messages in categories, one click away.' },
    { t: 'Moderator coordination', d: 'Woggle users in a channel can see what the others are handling.' },
    { t: 'Notifications', d: 'ntfy alerts when something needs a moderator.' },
    { t: 'Chat logs', d: 'Size warnings, cleanup and export to text.' }
  ];
</script>

<svelte:head>
  <title>Woggle: the IRC client for ScoutLink chanops</title>
  <meta name="description" content="Woggle is an IRC client for ScoutLink chanops, based on Halloy, for Linux and Windows." />
  <meta property="og:title" content="Woggle" />
  <meta property="og:description" content="The IRC client for ScoutLink chanops, based on Halloy." />
  <meta property="og:image" content="https://wogglesl.github.io/shots/panel.webp" />
  <link rel="preload" as="image" type="image/avif" href="/shots/panel-sm.avif" imagesrcset="/shots/panel-sm.avif 720w, /shots/panel.avif 1280w" imagesizes="(min-width: 1120px) 1080px, 92vw" />
</svelte:head>

<section class="hero">
  <img class="logo" src="/favicon.svg" alt="" width="72" height="72" />
  <h1>Woggle</h1>
  <p class="tag">The IRC client for ScoutLink chanops.</p>
  <p class="tag two">Warn, kick and ban from a right-click. Flagged messages in four languages. Based on Halloy.</p>
  <div class="cta">
    <a class="btn" href={target ?? '/releases/'}>{os ? `Download for ${os}` : 'Download'}</a>
    <a class="other" href="/releases/">Other downloads →</a>
  </div>
  <p class="facts">{latest?.tag ?? ''} · Linux, Windows · GPL-3.0</p>
</section>

<div class="shot">
  <Shot name="panel" alt="Woggle showing the ScoutLink right-click panel next to flagged chat messages" width={1280} height={800} sizes="(min-width: 1120px) 1080px, 92vw" priority />
</div>

<section class="features" aria-label="Features">
  {#each features as f}
    <div>
      <h2>{f.t}</h2>
      <p>{f.d}</p>
    </div>
  {/each}
</section>

<p class="status">
  {#if page.next}Next: {page.next.version} — {page.next.done} of {page.next.total} done · <a href="/projects/woggle-roadmap/">Roadmap →</a> · {/if}
  {#if latest}Latest release <a href="/releases/">{latest.tag} →</a>{/if}
</p>

<style>
  .hero { text-align: center; padding: 120px 20px 0; }
  .logo { display: block; margin: 0 auto 20px; border-radius: 16px; }
  h1 { font-size: 3.25rem; font-weight: 700; letter-spacing: -0.02em; margin: 0 0 14px; }
  .tag { margin: 0; color: var(--muted); font-size: 1.1rem; }
  .tag.two { margin-top: 4px; font-size: 1rem; }
  .cta { display: flex; justify-content: center; align-items: center; gap: 24px; margin: 36px 0 14px; }
  .btn { padding: 13px 26px; font-size: 1rem; }
  .other { color: var(--ink); text-decoration: none; }
  .other:hover { color: var(--accent-ink); text-decoration: underline; }
  .facts { margin: 0; font-size: 0.85rem; color: var(--muted); }

  .shot { max-width: 1080px; margin: 80px auto 0; padding: 0 20px; }
  .shot :global(img) { border-radius: 10px; border: 1px solid rgba(255, 255, 255, 0.08); }
  :global(:root[data-theme='light']) .shot :global(img) { border-color: rgba(27, 24, 56, 0.12); }

  .features { max-width: 960px; margin: 120px auto 0; padding: 0 20px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 56px 48px; }
  .features h2 { font-size: 1.05rem; margin: 0 0 6px; }
  .features p { margin: 0; color: var(--muted); font-size: 0.95rem; }

  .status { max-width: 960px; margin: 120px auto 0; padding: 20px 20px 0; border-top: 1px solid var(--border-soft); color: var(--muted); font-size: 0.9rem; }
  .status a { color: var(--ink); text-decoration: none; }
  .status a:hover { color: var(--accent-ink); text-decoration: underline; }

  @media (max-width: 800px) {
    .hero { padding-top: 64px; }
    h1 { font-size: 2.6rem; }
    .features { grid-template-columns: 1fr 1fr; gap: 40px 28px; margin-top: 80px; }
  }
  @media (max-width: 560px) {
    .cta { flex-direction: column; gap: 14px; }
    .btn { width: 100%; text-align: center; }
    .hero { padding-left: 20px; padding-right: 20px; }
    .features { grid-template-columns: 1fr; }
    .status { margin-top: 80px; }
  }
</style>
