<script lang="ts">
  import Shot from './Shot.svelte';
  
  const items = [
    { n: 'flags', c: 'Flagged messages in #norge, with the matched words marked' },
    { n: 'panel', c: 'The ScoutLink right-click panel: warn, kick or ban with a time' },
    { n: 'quick-chat', c: 'Quick chat with ready-made conversation starters' },
    { n: 'whois', c: 'WHOIS card with copy buttons' },
    { n: 'moderation', c: 'Active bans and moderator statistics' },
    { n: 'woglog', c: 'Coordination between Woggle users, seen in the log' },
    { n: 'settings', c: 'Settings window' },
    { n: 'settings-flags', c: 'Flag settings: languages per channel and behaviour' },
    { n: 'settings-ntfy', c: 'ntfy notification settings' },
    { n: 'settings-autoreply', c: 'PM autoreply settings' },
    { n: 'chat-logs', c: 'Chat logs: size warnings, cleanup and export' }
  ];

  let dlg: HTMLDialogElement | undefined = $state();
  let idx = $state(0);
  let opener: HTMLElement | null = null;

  function open(i: number, el: HTMLElement) {
    idx = i;
    opener = el;
    dlg?.showModal();
  }
  const step = (d: number) => (idx = (idx + d + items.length) % items.length);

  function key(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  }
  function click(e: MouseEvent) {
    if (e.target === dlg) dlg?.close();
  }
  const closed = () => opener?.focus();
</script>

<ul class="grid">
  {#each items as it, i}
    <li>
      <button type="button" onclick={(e) => open(i, e.currentTarget)} aria-label="Enlarge: {it.c}">
        <span class="frame"><Shot name={it.n} alt="" width={1280} height={800} sizes="(min-width: 860px) 260px, (min-width: 600px) 45vw, 92vw" /></span>
        <span class="cap">{it.c}</span>
      </button>
    </li>
  {/each}
</ul>

<dialog bind:this={dlg} onkeydown={key} onclick={click} onclose={closed} aria-label="Screenshot viewer">
  <figure>
    <Shot name={items[idx].n} alt={items[idx].c} width={1280} height={800} sizes="min(92vw, 1280px)" lazy={false} small={false} />
    <figcaption>{items[idx].c} <span class="count">{idx + 1} / {items.length}</span></figcaption>
  </figure>
  <div class="ctl">
    <button type="button" onclick={() => step(-1)} aria-label="Previous screenshot">&larr;</button>
    <button type="button" onclick={() => step(1)} aria-label="Next screenshot">&rarr;</button>
    <button type="button" onclick={() => dlg?.close()} aria-label="Close">&times;</button>
  </div>
</dialog>

<style>
  .grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  @media (max-width: 1000px) { .grid { grid-template-columns: repeat(2, 1fr); } }
  @media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
  li button { all: unset; display: block; cursor: zoom-in; width: 100%; }
  li button:focus-visible { outline: 2px solid var(--yellow); outline-offset: 4px; }
  .frame { display: block; overflow: hidden; border: 1px solid var(--border); background: var(--code-bg); aspect-ratio: 16 / 10; }
  li button:hover .frame { border-color: var(--muted); }
  .cap { display: block; margin-top: 10px; font-size: 0.85rem; color: var(--muted); line-height: 1.4; }

  dialog { border: 0; padding: 0; background: transparent; max-width: min(96vw, 1320px); width: 100%; max-height: 96vh; color: var(--ink); overflow: visible; }
  dialog::backdrop { background: rgba(3, 5, 20, 0.88); }
  figure { margin: 0; }
  figure :global(img) { border: 1px solid var(--border); max-height: 82vh; width: auto; margin: 0 auto; max-width: 100%; object-fit: contain; }
  figcaption { text-align: center; color: #d5d8f0; margin-top: 12px; font-size: 0.95rem; }
  .count { color: #9ba1c7; margin-left: 8px; font-variant-numeric: tabular-nums; }
  .ctl { display: flex; justify-content: center; gap: 10px; margin-top: 12px; }
  .ctl button { width: 44px; height: 44px; border-radius: 12px; border: 1px solid rgba(255, 255, 255, 0.2); background: rgba(255, 255, 255, 0.08); color: #fff; font-size: 1.3rem; cursor: pointer; }
  .ctl button:hover { background: rgba(255, 255, 255, 0.18); }
  .ctl button:focus-visible { outline: 2px solid var(--yellow); outline-offset: 2px; }
</style>
