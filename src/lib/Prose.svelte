<script lang="ts">
  let { html }: { html: string } = $props();
</script>

<div class="prose">{@html html}</div>

<style>
  .prose { font-size: 1rem; line-height: 1.6; overflow-wrap: break-word; }
  .prose :global(h1), .prose :global(h2), .prose :global(h3), .prose :global(h4) { color: var(--ink); line-height: 1.25; position: relative; }
  .prose :global(h1) { font-size: 1.9rem; margin: 0 0 1rem; }
  .prose :global(h2) { font-size: 1.4rem; margin: 2.4rem 0 0.7rem; padding-bottom: 0.3rem; border-bottom: 1px solid var(--border-soft); }
  .prose :global(h2:first-child) { margin-top: 0; }
  .prose :global(h3) { font-size: 1.1rem; margin: 1.8rem 0 0.5rem; }
  .prose :global(h4) { font-size: 1rem; margin: 1.4rem 0 0.4rem; }
  .prose :global(.anchor) { margin-left: 0.4em; color: var(--muted); text-decoration: none; font-weight: 400; opacity: 0; }
  .prose :global(h2:hover .anchor), .prose :global(h3:hover .anchor), .prose :global(h4:hover .anchor), .prose :global(.anchor:focus) { opacity: 1; }
  .prose :global(p), .prose :global(ul), .prose :global(ol) { margin: 0.9rem 0; }
  .prose :global(ul), .prose :global(ol) { padding-left: 1.4rem; }
  .prose :global(li) { margin: 0.25rem 0; }
  .prose :global(li > p) { margin: 0.4rem 0; }
  .prose :global(strong) { color: var(--ink); font-weight: 650; }
  .prose :global(a) { overflow-wrap: anywhere; }
  .prose :global(img) { max-width: 100%; height: auto; object-fit: contain; border-radius: 3px; border: 1px solid var(--border); }
  .prose :global(img:not([width]):not([src*='img.shields.io'])) { width: auto; max-height: 620px; }
  .prose :global(p > img:not([width]):not([src*='img.shields.io'])) { display: block; }
  .prose :global(p[align='center']) { text-align: left; }
  .prose :global(p > img[alt='']), .prose :global(img[width='16']), .prose :global(img[width='24']), .prose :global(img[src*='img.shields.io']) { border: 0; border-radius: 0; vertical-align: -3px; max-height: none; }
  .prose :global(hr) { border: 0; border-top: 1px solid var(--border-soft); margin: 2rem 0; }
  .prose :global(em:has(+ br)), .prose :global(img + br + em) { color: var(--muted); font-size: 0.88rem; }

  .prose :global(.tablewrap) { overflow-x: auto; max-width: 100%; margin: 1.2rem 0; border: 1px solid var(--border-soft); }
  .prose :global(table) { border-collapse: collapse; width: 100%; font-size: 0.9rem; line-height: 1.45; margin: 0; }
  .prose :global(th), .prose :global(td) { padding: 7px 12px; text-align: left; vertical-align: top; border-bottom: 1px solid var(--border-soft); }
  .prose :global(tbody tr:last-child td) { border-bottom: 0; }
  .prose :global(th) { background: var(--surface); color: var(--ink); font-weight: 650; font-size: 0.85rem; text-transform: none; letter-spacing: 0; white-space: nowrap; border-bottom: 1px solid var(--border); }
  .prose :global(td:first-child code) { white-space: nowrap; }
  .prose :global(sup) { line-height: 0; }

  .prose :global(pre) { overflow-x: auto; padding: 12px 14px; border-radius: 3px; border: 1px solid var(--border-soft); background: var(--code-bg); font-size: 0.85rem; line-height: 1.55; margin: 1.1rem 0; tab-size: 2; }
  .prose :global(pre code) { background: none; padding: 0; font-size: inherit; border: 0; }
  .prose :global(code) { font-size: 0.88em; }
  .prose :global(:not(pre) > code) { background: var(--code-bg); border: 1px solid var(--border-soft); padding: 0 4px; border-radius: 3px; color: var(--ink); overflow-wrap: anywhere; }
  .prose :global(.shiki span) { color: var(--shiki-dark); }
  :global(:root[data-theme='light']) .prose :global(.shiki span) { color: var(--shiki-light); }
  .prose :global(.shiki) { background: var(--code-bg) !important; }
  .prose :global(blockquote) { margin: 1.1rem 0; padding: 0.1rem 14px; border-left: 3px solid var(--border); color: var(--text); }
  .prose :global(blockquote > :first-child) { margin-top: 0.5rem; }
  .prose :global(blockquote > :last-child) { margin-bottom: 0.5rem; }
  .prose :global([id]) { scroll-margin-top: 20px; }
  .prose :global(section.footnotes) { font-size: 0.86rem; border-top: 1px solid var(--border-soft); margin-top: 2.5rem; color: var(--muted); }
  .prose :global(kbd) { font-family: var(--mono); font-size: 0.82em; padding: 1px 6px; border: 1px solid var(--border); border-bottom-width: 2px; border-radius: 3px; background: var(--surface); color: var(--ink); white-space: nowrap; }

  /* callouts */
  .prose :global(.callout) { --c: var(--muted); margin: 1.1rem 0; padding: 8px 14px; border-left: 3px solid var(--c); background: var(--surface); }
  .prose :global(.callout p) { margin: 0.35rem 0; }
  .prose :global(.callout-title) { font-weight: 700; color: var(--ink); font-size: 0.85rem; margin: 0 0 2px; }
  .prose :global(.callout-note) { --c: #5aa0ff; }
  .prose :global(.callout-tip) { --c: var(--lime); }
  .prose :global(.callout-warning) { --c: var(--yellow); }
  .prose :global(.callout-caution), .prose :global(.callout-important) { --c: var(--magenta); }
  .prose :global(input[type='checkbox']) { margin-right: 6px; accent-color: var(--lime); vertical-align: -1px; }
  .prose :global(ul.contains-task-list), .prose :global(li:has(> input[type='checkbox'])) { list-style: none; }
  .prose :global(li:has(> input[type='checkbox'])) { margin-left: -1.2rem; }
</style>
