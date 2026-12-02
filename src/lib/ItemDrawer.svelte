<script lang="ts">
  import { onMount } from 'svelte';
  import Avatar from './Avatar.svelte';
  import FileLinks from './FileLinks.svelte';
  import Prose from './Prose.svelte';
  import StatusIcon from './StatusIcon.svelte';
  import { ago, fmtDay, labelStyle } from './data';
  import type { BoardItem } from './board';

  type Props = { item: BoardItem; targetField: string; extraFields: string[]; now: number; onclose: () => void };
  let { item, targetField, extraFields, now, onclose }: Props = $props();

  let closeBtn: HTMLButtonElement | undefined = $state();
  let body: HTMLElement | undefined = $state();
  onMount(() => closeBtn?.focus());
  $effect(() => {
    item.key;
    body?.scrollTo({ top: 0 });
  });

  const rows = $derived(
    extraFields
      .filter((n) => !['Status', 'Priority', 'Component', targetField].includes(n) && item.fields[n])
      .map((n) => [n, String(item.fields[n])] as const)
  );
</script>

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="drawer" role="dialog" aria-modal="true" aria-label={item.title}>
  <header>
    <span class="ref">{item.ref}</span>
    <button type="button" class="x" bind:this={closeBtn} onclick={onclose} aria-label="Close (Esc)">
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none" /></svg>
    </button>
  </header>

  <div class="scroll" bind:this={body}>
    <h2>{item.title}</h2>

    <dl class="fields">
      <dt>Status</dt>
      <dd><StatusIcon status={item.status} /> {item.status}</dd>
      {#if item.priority}<dt>Priority</dt><dd><span class="prio p{item.priority.slice(1)}"><i></i>{item.priority}</span></dd>{/if}
      {#if item.component}<dt>Component</dt><dd>{item.component}</dd>{/if}
      {#if item.target}<dt>{targetField}</dt><dd>{item.target}</dd>{/if}
      {#each rows as [n, v]}<dt>{n}</dt><dd>{n.includes('date') ? fmtDay(v) : v}</dd>{/each}
      <dt>Assignees</dt>
      <dd>
        {#if item.assignees.length}
          <span class="people">{#each item.assignees as p}<span class="person"><Avatar person={p} size={20} /> {p.login}</span>{/each}</span>
        {:else}<span class="muted">Unassigned</span>{/if}
      </dd>
      {#if item.createdAt}<dt>Created</dt><dd>{ago(item.createdAt, now)}</dd>{/if}
      <dt>Updated</dt>
      <dd>{ago(item.updatedAt, now)}</dd>
    </dl>

    {#if item.labels.length}
      <section>
        <h3>Labels</h3>
        <div class="stack">{#each item.labels as l}<span class="lbl" style={labelStyle(l.color)}>{l.name}</span>{/each}</div>
      </section>
    {/if}

    {#if item.files}
      <section>
        <h3>Files</h3>
        <p class="files"><FileLinks files={item.files} repo={item.repo} /></p>
      </section>
    {/if}

    {#if item.linked.length}
      <section>
        <h3>Linked</h3>
        <ul class="linked">
          {#each item.linked as l}
            <li>
              <a href={l.href}>{l.title}</a>
              <span class="muted">{l.kind === 'pr' ? 'PR' : 'issue'} #{l.number} · {l.state.toLowerCase()}{l.closes ? ' · closes' : ''}</span>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    <section>
      <h3>Description</h3>
      {#if item.bodyHtml}<Prose html={item.bodyHtml} />{:else}<p class="muted">No description provided.</p>{/if}
    </section>

    {#if item.comments.length}
      <section>
        <h3>Recent comments{#if item.commentCount > item.comments.length} <span class="muted">({item.comments.length} of {item.commentCount})</span>{/if}</h3>
        {#each item.comments as c}
          <article class="comment">
            <div class="chead">
              {#if c.author}<Avatar person={c.author} size={20} /> <strong>{c.author.login}</strong>{/if}
              <a class="muted" href={c.url}>{ago(c.createdAt, now)}</a>
            </div>
            <Prose html={c.html} />
          </article>
        {/each}
      </section>
    {/if}
  </div>

  {#if item.url}
    <footer>
      <a class="btn" href={item.url}>Open on GitHub ↗</a>
      <a class="btn ghost" href="{item.url}#issuecomment-new">Comment on GitHub ↗</a>
    </footer>
  {/if}
</div>

<style>
  .scrim { position: fixed; inset: 0; z-index: 40; background: rgba(6, 4, 24, 0.5); }
  :global(:root[data-theme='light']) .scrim { background: rgba(27, 24, 56, 0.28); }
  .drawer {
    position: fixed; z-index: 41; top: 0; right: 0; bottom: 0; width: min(520px, 100vw); display: flex; flex-direction: column;
    background: var(--bg); border-left: 1px solid var(--border); box-shadow: -16px 0 40px rgba(0, 0, 0, 0.35); animation: slide 0.16s ease-out;
  }
  @keyframes slide { from { transform: translateX(24px); opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .drawer { animation: none; } }
  header { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px 12px 24px; border-bottom: 1px solid var(--border-soft); }
  .ref { color: var(--muted); font-size: 0.85rem; font-family: var(--mono); }
  .x { display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px; border: 0; background: none; color: var(--muted); cursor: pointer; }
  .x:hover { color: var(--accent-ink); background: var(--surface); }
  .scroll { flex: 1; overflow-y: auto; padding: 8px 24px 28px; overscroll-behavior: contain; }
  h2 { font-size: 1.3rem; margin: 14px 0 18px; color: var(--ink); }
  h3 { font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.07em; color: var(--muted); font-weight: 600; margin: 0 0 8px; }
  section { margin-top: 28px; }
  .fields { display: grid; grid-template-columns: 96px 1fr; gap: 9px 12px; margin: 0; font-size: 0.9rem; align-items: center; }
  .fields dt { color: var(--muted); }
  .fields dd { margin: 0; display: flex; align-items: center; gap: 8px; min-width: 0; }
  .people { display: flex; flex-wrap: wrap; gap: 4px 14px; }
  .person { display: inline-flex; align-items: center; gap: 6px; }
  .stack { display: flex; flex-wrap: wrap; gap: 6px; }
  .files { margin: 0; line-height: 1.9; font-size: 0.85rem; overflow-wrap: anywhere; }
  .files :global(a) { text-decoration: underline; text-decoration-color: var(--link-line); }
  .linked { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; font-size: 0.9rem; }
  .linked li { display: flex; flex-direction: column; }
  .linked .muted { font-size: 0.78rem; }
  .comment { border-top: 1px solid var(--border-soft); padding-top: 14px; margin-top: 14px; font-size: 0.92rem; }
  .chead { display: flex; align-items: center; gap: 8px; font-size: 0.85rem; }
  .chead a { margin-left: auto; }
  footer .btn { flex: 1; text-align: center; white-space: nowrap; padding-left: 8px; padding-right: 8px; }
  footer { display: flex; gap: 10px; padding: 14px 24px; border-top: 1px solid var(--border-soft); background: var(--bg); }
  .muted { color: var(--muted); }
  .prio { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; }
  .prio i { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
  .p0 { color: var(--p0); }
  .p1 { color: var(--p1); }
  .p2 { color: var(--p2); }
</style>
