<script lang="ts">
  import type { Person } from './board';

  let { person, size = 20 }: { person: Person; size?: number } = $props();
</script>

{#if person.avatar}
  <img class="av" src={person.avatar} alt={person.login} title={person.login} width={size} height={size} loading="lazy" />
{:else}
  <span class="av ph" title={person.login} style="width:{size}px;height:{size}px;font-size:{size * 0.5}px">{person.login.slice(0, 1).toUpperCase()}</span>
{/if}

<style>
  .av { display: inline-block; border-radius: 50%; flex: none; background: var(--surface-2); object-fit: cover; border: 1px solid var(--border-soft); }
  .ph { display: inline-grid; place-items: center; font-weight: 700; color: var(--muted); }
</style>
