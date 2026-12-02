<script lang="ts">
  import { statusVar } from './board';

  let { status, size = 14 }: { status: string; size?: number } = $props();
  const kind = $derived(status === 'Done' ? 'done' : status === 'In progress' ? 'prog' : status === 'In review' ? 'review' : status === 'Todo' ? 'todo' : 'none');
</script>

<svg class="st" viewBox="0 0 16 16" width={size} height={size} style="color:{statusVar(status)}" role="img" aria-label={status}>
  {#if kind === 'done'}
    <circle cx="8" cy="8" r="7" fill="currentColor" />
    <path d="M4.8 8.2l2.2 2.2 4.2-4.4" fill="none" stroke="var(--bg)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
  {:else if kind === 'prog'}
    <circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6" />
    <path d="M8 4.2a3.8 3.8 0 0 1 0 7.6z" fill="currentColor" />
  {:else if kind === 'review'}
    <circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6" />
    <circle cx="8" cy="8" r="2.2" fill="currentColor" />
  {:else}
    <circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray={kind === 'none' ? '2.2 2.2' : undefined} />
  {/if}
</svg>

<style>
  .st { display: inline-block; flex: none; vertical-align: -2px; }
</style>
