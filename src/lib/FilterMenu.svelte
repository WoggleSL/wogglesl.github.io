<script lang="ts">
  type Props = {
    label: string;
    options: { value: string; count: number }[];
    selected: string[];
    onchange: (next: string[]) => void;
  };
  let { label, options, selected, onchange }: Props = $props();

  let open = $state(false);
  let root: HTMLDivElement | undefined = $state();

  function toggle(v: string) {
    onchange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
  }
  function outside(e: Event) {
    if (open && root && !root.contains(e.target as Node)) open = false;
  }
  function key(e: KeyboardEvent) {
    if (open && e.key === 'Escape') {
      e.stopPropagation();
      open = false;
      root?.querySelector('button')?.focus();
    }
  }
</script>

<svelte:window onclick={outside} onkeydown={key} />

<div class="fm" bind:this={root}>
  <button type="button" class="trigger" class:on={selected.length > 0} aria-expanded={open} aria-haspopup="true" onclick={() => (open = !open)}>
    {label}{#if selected.length}<span class="n">{selected.length}</span>{/if}
    <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>
  </button>
  {#if open}
    <div class="pop" role="group" aria-label="{label} filter">
      {#each options as o (o.value)}
        <label class:zero={o.count === 0 && !selected.includes(o.value)}>
          <input type="checkbox" checked={selected.includes(o.value)} onchange={() => toggle(o.value)} />
          <span class="v">{o.value}</span>
          <span class="c">{o.count}</span>
        </label>
      {:else}
        <p class="none">No values</p>
      {/each}
      {#if selected.length}<button type="button" class="clear" onclick={() => onchange([])}>Clear</button>{/if}
    </div>
  {/if}
</div>

<style>
  .fm { position: relative; }
  .trigger {
    display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 11px; border: 1px solid var(--border-soft); border-radius: 8px;
    background: transparent; color: var(--muted); font: inherit; font-size: 0.86rem; cursor: pointer; white-space: nowrap;
  }
  .trigger:hover, .trigger[aria-expanded='true'] { color: var(--ink); border-color: var(--border); }
  .trigger.on { color: var(--ink); border-color: var(--border); }
  .n { background: var(--accent); color: #1a1300; font-size: 0.7rem; font-weight: 700; border-radius: 10px; padding: 0 6px; line-height: 1.5; }
  .pop {
    position: absolute; z-index: 30; top: calc(100% + 6px); left: 0; min-width: 220px; max-height: 340px; overflow-y: auto; padding: 6px;
    background: var(--surface); border: 1px solid var(--border); border-radius: 10px; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
  }
  label { display: flex; align-items: center; gap: 9px; padding: 6px 8px; border-radius: 6px; font-size: 0.86rem; cursor: pointer; color: var(--text); }
  label:hover { background: var(--surface-2); }
  label.zero { color: var(--muted); }
  input { accent-color: var(--accent); margin: 0; }
  .v { flex: 1; }
  .c { color: var(--muted); font-size: 0.78rem; font-variant-numeric: tabular-nums; }
  .none { margin: 6px 8px; color: var(--muted); font-size: 0.86rem; }
  .clear { width: 100%; margin-top: 4px; padding: 6px; border: 0; border-top: 1px solid var(--border-soft); background: none; color: var(--muted); font: inherit; font-size: 0.82rem; cursor: pointer; }
  .clear:hover { color: var(--accent-ink); }
</style>
