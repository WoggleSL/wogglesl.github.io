<script lang="ts">
  let { html }: { html: string } = $props();
</script>

<div class="prose">{@html html}</div>

<style>
  /* prose */
  .prose :global(a) { text-decoration: underline; text-decoration-color: var(--link-line); }
  .prose :global(a:hover) { text-decoration-color: currentColor; }
  .prose { font-size: 1rem; line-height: 1.75; }
  .prose :global(h1) { font-size: 2.2rem; margin: 0 0 1rem; }
  .prose :global(h2) { font-size: 1.5rem; margin: 2.6rem 0 0.8rem; padding-top: 0.4rem; border-top: 1px solid var(--border-soft); }
  .prose :global(h3) { font-size: 1.15rem; margin: 2rem 0 0.5rem; }
  .prose :global(h4) { font-size: 1rem; margin: 1.5rem 0 0.4rem; color: var(--ink); }
  .prose :global(p), .prose :global(ul), .prose :global(ol) { margin: 0.9rem 0; }
  .prose :global(li) { margin: 0.3rem 0; }
  .prose :global(li > p) { margin: 0.4rem 0; }
  .prose :global(strong) { color: var(--ink); font-weight: 650; }
  .prose :global(img) { max-width: 100%; height: auto; border-radius: 10px; }
  .prose :global(p > img[alt='']), .prose :global(img[width='16']) { border-radius: 0; vertical-align: -3px; }
  .prose :global(hr) { border: 0; border-top: 1px solid var(--border-soft); margin: 2rem 0; }
  .prose :global(table) { display: block; overflow-x: auto; width: auto; font-size: 0.9rem; border: 1px solid var(--border-soft); border-radius: 12px; }
  .prose :global(th) { background: var(--surface); }
  .prose :global(pre) { overflow-x: auto; padding: 16px 18px; border-radius: 12px; border: 1px solid var(--border-soft); background: var(--code-bg); font-size: 0.84rem; line-height: 1.6; margin: 1.1rem 0; }
  .prose :global(pre code) { background: none; padding: 0; font-size: inherit; }
  .prose :global(code) { font-size: 0.86em; }
  .prose :global(:not(pre) > code) { background: var(--surface-2); border: 1px solid var(--border-soft); padding: 1px 6px; border-radius: 6px; color: var(--ink); }
  .prose :global(.shiki span) { color: var(--shiki-dark); }
  :global(:root[data-theme='light']) .prose :global(.shiki span) { color: var(--shiki-light); }
  .prose :global(.shiki) { background: var(--code-bg) !important; }
  .prose :global(blockquote) { margin: 1.1rem 0; padding: 2px 18px; border-left: 3px solid var(--border); color: var(--muted); }
  .prose :global([id]) { scroll-margin-top: 90px; }
  .prose :global(section.footnotes) { font-size: 0.86rem; border-top: 1px solid var(--border-soft); margin-top: 2.5rem; color: var(--muted); }
  .prose :global(kbd) { font-size: 0.8em; padding: 1px 6px; border: 1px solid var(--border); border-bottom-width: 2px; border-radius: 6px; background: var(--surface); }

  /* callouts */
  .prose :global(.callout) { --c: var(--link); margin: 1.3rem 0; padding: 14px 18px; border-radius: 14px; border: 1px solid color-mix(in srgb, var(--c) 35%, transparent); background: color-mix(in srgb, var(--c) 9%, transparent); }
  .prose :global(.callout p) { margin: 0.35rem 0; }
  .prose :global(.callout-title) { display: flex; align-items: center; gap: 8px; font-weight: 700; color: var(--c); text-transform: uppercase; font-size: 0.72rem; letter-spacing: 0.1em; margin: 0 0 4px; }
  .prose :global(.callout-title::before) { content: ''; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
  .prose :global(.callout-tip) { --c: var(--lime); }
  .prose :global(.callout-warning) { --c: var(--yellow); }
  .prose :global(.callout-caution), .prose :global(.callout-important) { --c: var(--magenta); }
  :global(:root[data-theme='light']) .prose :global(.callout-tip .callout-title) { color: #5d6b00; }
  :global(:root[data-theme='light']) .prose :global(.callout-warning .callout-title) { color: #8a5f00; }
  :global(:root[data-theme='light']) .prose :global(.callout-note .callout-title) { color: #135a9e; }
  .prose :global(input[type='checkbox']) { margin-right: 6px; accent-color: var(--lime); vertical-align: -1px; }
  .prose :global(ul.contains-task-list), .prose :global(li:has(> input[type='checkbox'])) { list-style: none; }
  .prose :global(li:has(> input[type='checkbox'])) { margin-left: -1.2rem; }
</style>
