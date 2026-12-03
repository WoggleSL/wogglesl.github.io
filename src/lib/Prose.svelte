<script lang="ts">
  let { html }: { html: string } = $props();
</script>

<div class="prose">{@html html}</div>

<style>
  /* prose */
  .prose { font-size: 1rem; line-height: 1.7; overflow-wrap: break-word; }
  .prose :global(h1) { font-size: 2.2rem; margin: 0 0 1rem; }
  .prose :global(h2) { font-size: 1.5rem; margin: 3rem 0 0.9rem; padding-top: 1.1rem; border-top: 1px solid var(--border-soft); }
  .prose :global(h2:first-child) { margin-top: 0; padding-top: 0; border-top: 0; }
  .prose :global(h3) { font-size: 1.18rem; margin: 2.2rem 0 0.6rem; }
  .prose :global(h4) { font-size: 1rem; margin: 1.6rem 0 0.4rem; color: var(--ink); }
  .prose :global(p), .prose :global(ul), .prose :global(ol) { margin: 1rem 0; }
  .prose :global(ul), .prose :global(ol) { padding-left: 1.5rem; }
  .prose :global(li) { margin: 0.35rem 0; }
  .prose :global(li > p) { margin: 0.4rem 0; }
  .prose :global(strong) { color: var(--ink); font-weight: 650; }
  .prose :global(img) { max-width: 100%; height: auto; border-radius: 8px; border: 1px solid var(--border); }
  .prose :global(p > img[alt='']), .prose :global(img[width='16']), .prose :global(img[width='24']) { border: 0; border-radius: 0; vertical-align: -3px; }
  .prose :global(hr) { border: 0; border-top: 1px solid var(--border-soft); margin: 2.2rem 0; }
  .prose :global(table) { display: block; overflow-x: auto; max-width: 100%; width: max-content; min-width: 50%; font-size: 0.9rem; line-height: 1.5; border: 1px solid var(--border); border-radius: 8px; border-collapse: separate; border-spacing: 0; margin: 1.4rem 0; }
  .prose :global(sup) { line-height: 0; }
  .prose :global(td code) { white-space: nowrap !important; overflow-wrap: normal !important; }
  .prose :global(th), .prose :global(td) { padding: 9px 14px; border-bottom: 1px solid var(--border-soft); border-right: 1px solid var(--border-soft); }
  .prose :global(th:last-child), .prose :global(td:last-child) { border-right: 0; }
  .prose :global(tbody tr:last-child td) { border-bottom: 0; }
  .prose :global(th) { background: var(--surface-2); color: var(--ink); font-size: 0.78rem; text-transform: none; letter-spacing: 0; font-weight: 700; white-space: nowrap; border-bottom: 1px solid var(--border); }
  .prose :global(tbody tr:nth-child(even) td) { background: var(--zebra); }
  .prose :global(pre) { overflow-x: auto; padding: 16px 18px; border-radius: 8px; border: 1px solid var(--border-soft); background: var(--code-bg); font-size: 0.86rem; line-height: 1.6; margin: 1.3rem 0; }
  .prose :global(pre code) { background: none; padding: 0; font-size: inherit; border: 0; }
  .prose :global(code) { font-size: 0.87em; }
  .prose :global(:not(pre) > code) { background: var(--surface-2); border: 1px solid var(--border-soft); padding: 1px 6px; border-radius: 5px; color: var(--ink); overflow-wrap: anywhere; }
  .prose :global(.shiki span) { color: var(--shiki-dark); }
  :global(:root[data-theme='light']) .prose :global(.shiki span) { color: var(--shiki-light); }
  .prose :global(.shiki) { background: var(--code-bg) !important; }
  .prose :global(blockquote) { margin: 1.3rem 0; padding: 0.6rem 18px; border-left: 4px solid var(--accent); border-radius: 0 8px 8px 0; background: color-mix(in srgb, var(--surface) 80%, transparent); color: var(--text); }
  .prose :global(blockquote > :first-child) { margin-top: 0; }
  .prose :global(blockquote > :last-child) { margin-bottom: 0; }
  .prose :global([id]) { scroll-margin-top: 90px; }
  .prose :global(section.footnotes) { font-size: 0.86rem; border-top: 1px solid var(--border-soft); margin-top: 2.5rem; color: var(--muted); }
  .prose :global(kbd) { font-family: var(--mono); font-size: 0.82em; padding: 2px 7px; border: 1px solid var(--border); border-bottom-width: 3px; border-radius: 6px; background: var(--surface-2); color: var(--ink); white-space: nowrap; }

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
