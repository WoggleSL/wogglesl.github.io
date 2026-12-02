<script lang="ts">
  import { onMount } from 'svelte';
  import { data, fmtDay, ago } from '../lib/data';
  import Shot from '../lib/Shot.svelte';
  import Gallery from '../lib/Gallery.svelte';
  import { LANG_LIST, langHome, rememberLang } from '../lib/lang';

  let { data: page } = $props();
  const RELEASE_URL = 'https://github.com/WoggleSL/woggle/releases/latest';
  const REPO = 'https://github.com/WoggleSL/woggle';
  const SCRIPTS_URL = 'https://github.com/WoggleSL/woggle-scripts';

  let os = $state<'Linux' | 'Windows' | ''>('');
  let now = $state(Date.now());
  onMount(() => {
    now = Date.now();
    const ua = navigator.userAgent;
    if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Linux|X11/i.test(ua) && !/Android/i.test(ua)) os = 'Linux';
  });

  const latest = $derived(data.releases.find((r) => !r.prerelease) ?? data.releases[0]);
</script>

<svelte:head>
  <title>Woggle: an IRC client for ScoutLink chanops</title>
  <meta name="description" content="Woggle is an IRC client for ScoutLink chanops, based on Halloy, for Linux and Windows." />
  <meta property="og:title" content="Woggle" />
  <meta property="og:description" content="An IRC client for ScoutLink chanops, based on Halloy." />
  <meta property="og:image" content="https://wogglesl.github.io/shots/panel.webp" />
  <link rel="preload" as="image" type="image/avif" href="/shots/panel-sm.avif" imagesrcset="/shots/panel-sm.avif 720w, /shots/panel.avif 1280w" imagesizes="(min-width: 860px) 820px, 100vw" />
</svelte:head>

<div class="home">
  <header class="intro">
    <h1><img src="/favicon.svg" alt="" width="40" height="40" /> Woggle</h1>
    <p class="lead">An IRC client for ScoutLink chanops, based on Halloy.</p>
    <p class="dl">
      Download {latest?.tag ?? ''}:
      <a href={page.linux ?? RELEASE_URL} class:me={os === 'Linux'}>Linux (x86_64)</a> ·
      <a href={page.windows ?? RELEASE_URL} class:me={os === 'Windows'}>Windows (x86_64)</a> ·
      <a href="/releases/">All releases</a>
    </p>
    {#if latest}
      <p class="small muted">Released {fmtDay(latest.publishedAt)} · GPL-3.0 · <a href={REPO}>Source on GitHub</a></p>
    {/if}
  </header>

  <Shot name="panel" alt="Woggle showing the ScoutLink right-click panel next to flagged chat messages" width={1280} height={800} sizes="(min-width: 860px) 820px, 100vw" priority />

  <h2>Now</h2>
  <ul class="now">
    {#if page.next}
      <li>
        Next release: <a href={page.next.href}>{page.next.version}</a>, {page.next.done} of {page.next.total} items done, {page.next.open} open.
        See the <a href="/projects/woggle-roadmap/">roadmap</a>.
      </li>
    {/if}
    {#if latest}<li>Latest release: <a href="/releases/">{latest.name}</a>, {fmtDay(latest.publishedAt)}.</li>{/if}
  </ul>
  <h3>Recently updated issues</h3>
  <ul class="now">
    {#each page.recent as i}
      <li><a href="/issues/{i.repo}/{i.number}/">{i.title}</a> <span class="muted">({i.repoName} #{i.number}, {i.state === 'OPEN' ? 'open' : 'closed'}, {ago(i.updatedAt, now)})</span></li>
    {/each}
  </ul>
  <h3>Open pull requests</h3>
  {#if page.pulls.length}
    <ul class="now">
      {#each page.pulls as p}
        <li><a href="/pulls/{p.repo}/{p.number}/">{p.title}</a> <span class="muted">(#{p.number}, {ago(p.updatedAt, now)})</span></li>
      {/each}
    </ul>
  {:else}
    <p class="muted">None right now. <a href="/pulls/">All pull requests</a></p>
  {/if}
  <p><a href="/issues/">All issues</a> · <a href="/pulls/">All pull requests</a> · <a href="/projects/">Project boards</a></p>

  <h2>Features</h2>
  <ul>
    <li>Right-click panel to warn, kick or ban a user with a chosen time</li>
    <li>Quick chat: ready-made messages in categories</li>
    <li>Flagged messages, matched against word lists in Norwegian, Danish, Swedish and English</li>
    <li>Coordination between moderators who use Woggle</li>
    <li>Autoreply to private messages</li>
    <li>Nick list groups: IRCop, Ops, Voice and Users</li>
    <li>ntfy notifications</li>
    <li>Chat logs with size warnings, cleanup and export</li>
    <li>Everything else comes from Halloy: IRCv3, themes, multiple servers, the configuration format</li>
  </ul>
  <p>Woggle runs on Linux and Windows. The <a href="/wiki/features/">features page</a> has the full list.</p>

  <h2 id="screenshots">Screenshots</h2>
  <Gallery />

  <h2>Documentation</h2>
  <ul>
    <li><a href="/wiki/installation/">Installation</a></li>
    <li><a href="/wiki/getting-started/">Getting started</a></li>
    <li><a href="/wiki/features/">Features</a></li>
    <li><a href="/wiki/flag-lists/">Flag lists</a></li>
    <li><a href="/wiki/configuration/">Configuration</a></li>
    <li><a href="/wiki/">All pages</a></li>
    <li>
      {#each LANG_LIST as l, n}{#if n > 0}{' '}·{' '}{/if}<a href={langHome(l.code)} onclick={() => rememberLang(l.code)}>{l.label}</a>{/each}
    </li>
  </ul>

  <h2>Help and development</h2>
  <ul>
    <li>Found a bug or have an idea? See the <a href="/issues/">issues</a>, or <a href="{REPO}/issues/new">open one on GitHub</a>.</li>
    <li>To help with the flag lists, start with <a href="/issues/woggle/13/">issue #13</a>.</li>
    <li>To contribute code or docs, read <a href="{REPO}/blob/main/CONTRIBUTING.md">CONTRIBUTING</a>. Plans and progress are on the <a href="/projects/">project boards</a>.</li>
    <li>
      <a href={SCRIPTS_URL}>Woggle Scripts</a>: ScoutLink chanop scripts for mIRC, HexChat, WeeChat, irssi, HexDroid and Halloy,
      based on Oppdageren's ScoutLink script.
    </li>
    <li>Contact: R3d on the ScoutLink IRC network.</li>
  </ul>
</div>

<style>
  .home { max-width: 820px; margin: 0 auto; padding: 40px 20px 0; }
  h1 { display: flex; align-items: center; gap: 12px; font-size: 2rem; margin: 0 0 8px; }
  h1 img { border-radius: 8px; display: block; }
  .lead { font-size: 1.1rem; margin: 0 0 14px; color: var(--ink); }
  .dl { margin: 0 0 4px; }
  .dl a.me { font-weight: 700; }
  .small { font-size: 0.88rem; margin: 0 0 24px; }
  ul { padding-left: 1.3rem; }
  li { margin: 0.25rem 0; }
  h2 { margin-top: 2.2rem; }
  .home :global(picture) { display: block; }
  .home > :global(picture) :global(img) { width: 100%; height: auto; display: block; }
</style>
