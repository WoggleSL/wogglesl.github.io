<script lang="ts">
  import { parseFiles } from './files';

  let { files, repo = 'woggle', limit = 0 }: { files?: string | number; repo?: string; limit?: number } = $props();
  const all = $derived(parseFiles(typeof files === 'string' ? files : undefined, repo));
  const shown = $derived(limit ? all.slice(0, limit) : all);
</script>

{#each shown as f, n}{#if n > 0}{', '}{/if}{#if f.href}<a href={f.href}><code>{f.label}</code></a>{:else}<code>{f.label}</code>{/if}{/each}{#if shown.length < all.length}{', …'}{/if}
