<script lang="ts">
  import WikiDoc from '../../lib/WikiDoc.svelte';
  let { data } = $props();
</script>

<WikiDoc doc={data.doc} toc={false} />
