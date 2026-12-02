<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { replaceState } from '$app/navigation';
  import Avatar from '../../../lib/Avatar.svelte';
  import FilterMenu from '../../../lib/FilterMenu.svelte';
  import ItemDrawer from '../../../lib/ItemDrawer.svelte';
  import StatusIcon from '../../../lib/StatusIcon.svelte';
  import { ago } from '../../../lib/data';
  import { byPriority, byRecent, isDone, prioRank, statusVar, type BoardItem, type GroupBy, type View } from '../../../lib/board';

  let { data } = $props();
  const meta = $derived(data.meta);
  const all = $derived(data.items as BoardItem[]);

  type Dim = 'Priority' | 'Component' | 'Target' | 'Assignee';
  const DIMS: Dim[] = ['Priority', 'Component', 'Target', 'Assignee'];

  let q = $state('');
  let filters = $state<Record<Dim, string[]>>({ Priority: [], Component: [], Target: [], Assignee: [] });
  let group = $state<GroupBy>('Status');
  let view = $state<View>('board');
  let sortKey = $state('');
  let sortDir = $state<1 | -1>(1);
  let openKey = $state<string | null>(null);
  let showAllDone = $state(false);
  let ready = $state(false);
  let now = $state(0);
  let searchEl: HTMLInputElement | undefined = $state();
  let opener: HTMLElement | null = null;

  const targetLabel = $derived(meta.targetField || 'Target');
  const hasTarget = $derived(meta.targets.length > 0);
  const dims = $derived(DIMS.filter((d) => d !== 'Target' || hasTarget));
  const dimLabel = (d: Dim) => (d === 'Target' ? targetLabel : d);
  const groups = $derived<GroupBy[]>(hasTarget ? ['Status', 'Component', 'Target', 'Priority'] : ['Status', 'Component', 'Priority']);

  const NO_ONE = 'Unassigned';
  const valuesOf = (i: BoardItem, d: Dim): string[] =>
    d === 'Assignee' ? (i.assignees.length ? i.assignees.map((a) => a.login) : [NO_ONE]) : [d === 'Priority' ? i.priority : d === 'Component' ? i.component : i.target].filter(Boolean);

  function passes(i: BoardItem, skip?: Dim) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.every((t) => i.search.includes(t) || i.ref.includes(t))) return false;
    for (const d of dims) {
      if (d === skip) continue;
      const sel = filters[d];
      if (sel.length && !valuesOf(i, d).some((v) => sel.includes(v))) return false;
    }
    return true;
  }

  const items = $derived(all.filter((i) => passes(i)));

  function optionsFor(d: Dim) {
    const pool = all.filter((i) => passes(i, d));
    const order =
      d === 'Priority' ? meta.priorities : d === 'Component' ? meta.components : d === 'Target' ? meta.targets : [...new Set(all.flatMap((i) => valuesOf(i, d)))].sort();
    const seen = new Set(order);
    const extra = [...new Set(all.flatMap((i) => valuesOf(i, d)))].filter((v) => !seen.has(v));
    return [...order, ...extra].map((value) => ({ value, count: pool.filter((i) => valuesOf(i, d).includes(value)).length }));
  }

  const NONE: Record<GroupBy, string> = { Status: 'No status', Component: 'No component', Target: 'No target', Priority: 'No priority' };
  const groupValue = (i: BoardItem, g: GroupBy) => (g === 'Status' ? i.status : g === 'Component' ? i.component : g === 'Target' ? i.target : i.priority) || NONE[g];
  const groupOrder = (g: GroupBy) => {
    const base = g === 'Status' ? meta.statuses : g === 'Component' ? meta.components : g === 'Target' ? meta.targets : meta.priorities;
    return g === 'Status' ? [NONE.Status, ...base] : [...base, NONE[g]];
  };

  function grouped(list: BoardItem[], g: GroupBy, keepEmpty: boolean) {
    const out = groupOrder(g).map((name) => ({ name, items: list.filter((i) => groupValue(i, g) === name) }));
    return out.filter((x) => x.items.length || (keepEmpty && x.name !== NONE[g]));
  }

  const columns = $derived(
    grouped(items, group, group === 'Status').map((c) => ({
      ...c,
      items: [...c.items].sort(c.name === 'Done' || group === 'Priority' ? byRecent : byPriority)
    }))
  );
  const DONE_LIMIT = 5;

  const SORTERS: Record<string, (a: BoardItem, b: BoardItem) => number> = {
    status: (a, b) => groupOrder('Status').indexOf(a.status) - groupOrder('Status').indexOf(b.status),
    title: (a, b) => a.title.localeCompare(b.title),
    component: (a, b) => (a.component || '~').localeCompare(b.component || '~'),
    priority: (a, b) => prioRank(a.priority) - prioRank(b.priority),
    target: (a, b) => (meta.targets.indexOf(a.target) + 1 || 99) - (meta.targets.indexOf(b.target) + 1 || 99),
    assignee: (a, b) => (a.assignees[0]?.login ?? '~').localeCompare(b.assignees[0]?.login ?? '~'),
    updated: (a, b) => a.updatedAt.localeCompare(b.updatedAt)
  };
  const tableGroups = $derived(
    grouped(items, group, false).map((g) => ({
      ...g,
      items: [...g.items].sort(sortKey ? (a, b) => SORTERS[sortKey](a, b) * sortDir || byPriority(a, b) : byPriority)
    }))
  );
  function sortBy(k: string) {
    if (sortKey === k) {
      if (sortDir === 1) sortDir = -1;
      else sortKey = '';
    } else {
      sortKey = k;
      sortDir = k === 'updated' ? -1 : 1;
    }
  }

  const dated = (i: BoardItem, f: string) => (typeof i.fields[f] === 'string' ? String(i.fields[f]) : '');
  const lanes = $derived.by(() => {
    const names = [...meta.targets, NONE.Target];
    return names
      .map((name) => {
        const list = items.filter((i) => (i.target || NONE.Target) === name);
        const done = list.filter(isDone);
        const open = list.filter((i) => !isDone(i)).sort(byPriority);
        const starts = list.map((i) => dated(i, 'Start date')).filter(Boolean).sort();
        const ends = list.map((i) => dated(i, 'Target date')).filter(Boolean).sort();
        return { name, open, done: done.sort(byRecent), total: list.length, range: starts.length && ends.length ? `${short(starts[0])} to ${short(ends[ends.length - 1])}` : '' };
      })
      .filter((l) => l.total);
  });
  const short = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });

  const active = $derived(dims.flatMap((d) => filters[d].map((v) => ({ d, v }))));
  const open = $derived(openKey ? all.find((i) => i.key === openKey) : undefined);

  function removeFilter(d: Dim, v: string) {
    filters[d] = filters[d].filter((x) => x !== v);
  }
  function clearAll() {
    q = '';
    for (const d of DIMS) filters[d] = [];
  }

  function openItem(i: BoardItem, e: Event) {
    e.preventDefault();
    opener = (e.currentTarget as HTMLElement).closest('a, tr') as HTMLElement | null;
    opener = (opener?.querySelector('a.t') as HTMLElement | null) ?? opener;
    openKey = i.key;
  }
  async function closeItem() {
    openKey = null;
    await tick();
    opener?.focus();
  }

  const PARAM: Record<Dim, string> = { Priority: 'priority', Component: 'component', Target: 'target', Assignee: 'assignee' };

  function readUrl() {
    const sp = new URLSearchParams(location.search);
    q = sp.get('q') ?? '';
    for (const d of DIMS) filters[d] = (sp.get(PARAM[d]) ?? '').split(',').filter(Boolean);
    const g = sp.get('group') as GroupBy | null;
    if (g && groups.includes(g)) group = g;
    const v = sp.get('view') as View | null;
    if (v === 'board' || v === 'table' || v === 'roadmap') view = v;
    const s = sp.get('sort') ?? '';
    if (s.replace('-', '') in SORTERS) {
      sortKey = s.replace('-', '');
      sortDir = s.startsWith('-') ? -1 : 1;
    }
    readHash();
  }
  function readHash() {
    const m = location.hash.match(/^#item=(.+)$/);
    const key = m ? decodeURIComponent(m[1]) : null;
    openKey = key && all.some((i) => i.key === key) ? key : null;
  }

  onMount(() => {
    now = Date.now();
    readUrl();
    ready = true;
  });

  $effect(() => {
    const sp = new URLSearchParams();
    if (q) sp.set('q', q);
    for (const d of DIMS) if (filters[d].length) sp.set(PARAM[d], filters[d].join(','));
    if (group !== 'Status') sp.set('group', group);
    if (view !== 'board') sp.set('view', view);
    if (sortKey) sp.set('sort', (sortDir === -1 ? '-' : '') + sortKey);
    const qs = sp.toString();
    const hash = openKey ? `#item=${encodeURIComponent(openKey)}` : '';
    if (!ready) return;
    const url = `${location.pathname}${qs ? '?' + qs : ''}${hash}`;
    if (url !== location.pathname + location.search + location.hash) replaceState(url, {});
  });

  function keydown(e: KeyboardEvent) {
    if (e.key === 'Escape' && openKey) {
      e.preventDefault();
      closeItem();
      return;
    }
    const t = e.target as HTMLElement;
    const typing = t.closest('input, textarea, select, [contenteditable]');
    if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey && !openKey) {
      e.preventDefault();
      searchEl?.focus();
      searchEl?.select();
    }
  }

  const VIEWS: { id: View; label: string }[] = [
    { id: 'board', label: 'Board' },
    { id: 'table', label: 'Table' },
    { id: 'roadmap', label: 'Roadmap' }
  ];
  const updatedAgo = $derived(ago(meta.updatedAt, now || Date.parse(meta.generatedAt)));
</script>

<svelte:head><title>{meta.title} | WoggleSL</title></svelte:head>
<svelte:window onkeydown={keydown} onhashchange={readHash} />

{#snippet prio(p: string)}
  {#if p}<span class="prio p{p.slice(1)}" title="Priority {p}"><i></i>{p}</span>{/if}
{/snippet}

{#snippet who(i: BoardItem)}
  {#if i.assignees.length}
    <span class="who">
      <Avatar person={i.assignees[0]} size={20} />
      {#if i.assignees.length > 1}<span class="more">+{i.assignees.length - 1}</span>{/if}
    </span>
  {/if}
{/snippet}

{#snippet card(i: BoardItem)}
  <article class="card">
    <h3><a class="t" href="#item={i.key}" onclick={(e) => openItem(i, e)}>{i.title}</a></h3>
    <div class="meta">
      <span class="ref">{i.ref}</span>
      {@render prio(i.priority)}
      {#if i.component}<span class="tag" title={i.component}>{i.component}</span>{/if}
      <span class="grow"></span>
      {@render who(i)}
    </div>
  </article>
{/snippet}

<div class="page" inert={openKey !== null}>
  <p class="crumb"><a href="/projects/">Projects</a></p>
  <h1>{meta.title}</h1>
  <p class="desc">{meta.description}</p>
  <p class="byline">
    <a href={meta.url}>Edit on GitHub ↗</a>
    <span aria-hidden="true">·</span>
    <span>Updated {updatedAgo}</span>
  </p>

  <div class="tb" role="toolbar" aria-label="Filter and view">
    <label class="search">
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.5" /><path d="M10.6 10.6L14 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
      <input type="search" bind:this={searchEl} bind:value={q} placeholder="Search items" aria-label="Search items" />
      <kbd aria-hidden="true">/</kbd>
    </label>
    {#each dims as d (d)}
      <FilterMenu label={dimLabel(d)} options={optionsFor(d)} selected={filters[d]} onchange={(v) => (filters[d] = v)} />
    {/each}
    {#if view !== 'roadmap'}
      <label class="group">
        <span>Group by</span>
        <select bind:value={group} aria-label="Group by">
          {#each groups as g}<option value={g}>{g === 'Target' ? targetLabel : g}</option>{/each}
        </select>
      </label>
    {/if}
    <span class="grow"></span>
    <div class="seg" role="group" aria-label="View">
      {#each VIEWS as v}
        <button type="button" aria-pressed={view === v.id} onclick={() => (view = v.id)}>{v.label}</button>
      {/each}
    </div>
    <span class="count" aria-live="polite">{items.length === all.length ? `${all.length} items` : `${items.length} of ${all.length}`}</span>
  </div>

  {#if active.length || q}
    <div class="pills">
      {#if q}<button type="button" class="pill" onclick={() => (q = '')} aria-label="Remove search filter {q}">Search: {q} <b aria-hidden="true">×</b></button>{/if}
      {#each active as a (a.d + a.v)}
        <button type="button" class="pill" onclick={() => removeFilter(a.d, a.v)} aria-label="Remove filter {dimLabel(a.d)} {a.v}">{dimLabel(a.d)}: {a.v} <b aria-hidden="true">×</b></button>
      {/each}
      {#if active.length + (q ? 1 : 0) > 1}<button type="button" class="clear" onclick={clearAll}>Clear all</button>{/if}
    </div>
  {/if}

  {#if view === 'board'}
    <div class="bd" role="region" aria-label="Board" tabindex="-1">
      {#each columns as c (c.name)}
        {@const cut = group === 'Status' && c.name === 'Done' && !showAllDone && c.items.length > DONE_LIMIT}
        <section class="bcol" aria-label={c.name}>
          <header class="ch">
            {#if group === 'Status'}<StatusIcon status={c.name} />{:else}<i class="dot"></i>{/if}
            <span class="cn">{c.name}</span>
            <span class="cc">{c.items.length}</span>
          </header>
          <div class="cards">
            {#each cut ? c.items.slice(0, DONE_LIMIT) : c.items as i (i.key)}
              {@render card(i)}
            {:else}
              <p class="empty">No items</p>
            {/each}
            {#if group === 'Status' && c.name === 'Done' && c.items.length > DONE_LIMIT}
              <button type="button" class="more-btn" onclick={() => (showAllDone = !showAllDone)}>
                {showAllDone ? 'Show last 5 only' : `Show all ${c.items.length}`}
              </button>
            {/if}
          </div>
        </section>
      {/each}
      {#if !items.length}<p class="empty wide">Nothing matches the current filters.</p>{/if}
    </div>
  {:else if view === 'table'}
    <div class="tw">
      <table class="tbl">
        <thead>
          <tr>
            <th class="c-st" aria-label="Status"><button type="button" onclick={() => sortBy('status')} aria-label="Sort by status"><StatusIcon status="Todo" size={12} /></button></th>
            {#each [['title', 'Title'], ['component', 'Component'], ['priority', 'Priority'], ['target', targetLabel], ['assignee', 'Assignee'], ['updated', 'Updated']] as [k, l]}
              <th class="c-{k}" aria-sort={sortKey === k ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'}>
                <button type="button" onclick={() => sortBy(k)}>{l}{#if sortKey === k}<span aria-hidden="true">{sortDir === 1 ? ' ↑' : ' ↓'}</span>{/if}</button>
              </th>
            {/each}
          </tr>
        </thead>
        {#each tableGroups as g (g.name)}
          <tbody>
            <tr class="gh">
              <th colspan="7">
                {#if group === 'Status'}<StatusIcon status={g.name} />{/if}
                {g.name} <span class="cc">{g.items.length}</span>
              </th>
            </tr>
            {#each g.items as i (i.key)}
              <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
              <tr class="row" onclick={(e) => openItem(i, e)}>
                <td class="c-st"><StatusIcon status={i.status} /></td>
                <td class="c-title"><a class="t" href="#item={i.key}" onclick={(e) => { e.stopPropagation(); openItem(i, e); }}>{i.title}</a> <span class="ref">{i.ref}</span></td>
                <td class="c-component">{#if i.component}<span class="tag">{i.component}</span>{/if}</td>
                <td class="c-priority">{@render prio(i.priority)}</td>
                <td class="c-target">{i.target}</td>
                <td class="c-assignee">{#each i.assignees as a}<span class="person"><Avatar person={a} size={18} /> {a.login}</span>{/each}</td>
                <td class="c-updated muted">{ago(i.updatedAt, now || Date.parse(meta.generatedAt))}</td>
              </tr>
            {/each}
          </tbody>
        {:else}
          <tbody><tr><td colspan="7" class="empty">Nothing matches the current filters.</td></tr></tbody>
        {/each}
      </table>
    </div>
  {:else}
    <div class="road">
      {#each lanes as l (l.name)}
        {@const pct = Math.round((l.done.length / l.total) * 100)}
        <section class="lane" aria-label={l.name}>
          <header>
            <h2>{l.name}</h2>
            <span class="rng muted">{l.range}</span>
            <span class="grow"></span>
            <span class="num">{l.done.length}/{l.total} done</span>
          </header>
          <div class="bar" role="progressbar" aria-label="{l.name} progress" aria-valuemin="0" aria-valuemax={l.total} aria-valuenow={l.done.length}>
            <i style="width:{pct}%"></i>
          </div>
          <ul>
            {#each l.open as i (i.key)}
              <li>
                <StatusIcon status={i.status} />
                <a class="t" href="#item={i.key}" onclick={(e) => openItem(i, e)}>{i.title}</a>
                <span class="ref">{i.ref}</span>
                <span class="grow"></span>
                {@render prio(i.priority)}
                {#if i.component}<span class="tag">{i.component}</span>{/if}
                {@render who(i)}
              </li>
            {/each}
          </ul>
          {#if l.done.length}
            <details>
              <summary>{l.done.length} done</summary>
              <ul>
                {#each l.done as i (i.key)}
                  <li class="isdone">
                    <StatusIcon status="Done" />
                    <a class="t" href="#item={i.key}" onclick={(e) => openItem(i, e)}>{i.title}</a>
                    <span class="ref">{i.ref}</span>
                    <span class="grow"></span>
                    {#if i.component}<span class="tag">{i.component}</span>{/if}
                    {@render who(i)}
                  </li>
                {/each}
              </ul>
            </details>
          {/if}
        </section>
      {:else}
        <p class="empty">Nothing matches the current filters.</p>
      {/each}
    </div>
  {/if}
</div>

{#if open}
  <ItemDrawer item={open} targetField={targetLabel} extraFields={meta.fieldNames} {now} onclose={closeItem} />
{/if}

<style>
  .page { padding-bottom: 8px; }
  .crumb { margin: 0 0 6px; font-size: 0.85rem; }
  .crumb a { color: var(--muted); }
  .crumb a:hover { color: var(--accent-ink); }
  h1 { margin: 0 0 6px; font-size: 1.9rem; }
  .desc { margin: 0; color: var(--muted); }
  .byline { margin: 10px 0 0; display: flex; gap: 10px; font-size: 0.85rem; color: var(--muted); }
  .byline a { color: var(--muted); }
  .byline a:hover { color: var(--accent-ink); }
  .grow { flex: 1; }
  .muted { color: var(--muted); }

  /* toolbar */
  .tb { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 28px 0 0; padding-bottom: 16px; border-bottom: 1px solid var(--border-soft); }
  .search { display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 10px; width: 240px; border: 1px solid var(--border-soft); border-radius: 8px; color: var(--muted); }
  .search:focus-within { border-color: var(--accent); }
  .search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; color: var(--ink); font: inherit; font-size: 0.88rem; padding: 0; }
  .search input::-webkit-search-cancel-button { display: none; }
  .search kbd { font-size: 0.7rem; color: var(--muted); border: 1px solid var(--border-soft); border-radius: 4px; padding: 0 5px; line-height: 1.5; }
  .search:focus-within kbd { display: none; }
  .group { display: inline-flex; align-items: center; gap: 8px; font-size: 0.86rem; color: var(--muted); }
  .group select { min-width: 0; height: 34px; padding: 0 8px; border-radius: 8px; border: 1px solid var(--border-soft); background: transparent; color: var(--ink); font-size: 0.86rem; }
  .group select option { background: var(--solid); color: var(--ink); }
  .seg { display: inline-flex; border: 1px solid var(--border-soft); border-radius: 8px; padding: 2px; }
  .seg button { height: 28px; padding: 0 12px; border: 0; border-radius: 6px; background: none; color: var(--muted); font: inherit; font-size: 0.85rem; cursor: pointer; }
  .seg button:hover { color: var(--ink); }
  .seg button[aria-pressed='true'] { background: var(--surface-2); color: var(--ink); font-weight: 600; }
  .count { font-size: 0.85rem; color: var(--muted); min-width: 4.5em; text-align: right; font-variant-numeric: tabular-nums; }

  .pills { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; }
  .pill { display: inline-flex; align-items: center; gap: 7px; height: 26px; padding: 0 10px; border: 1px solid var(--border); border-radius: 13px; background: var(--surface); color: var(--text); font: inherit; font-size: 0.8rem; cursor: pointer; }
  .pill:hover { border-color: var(--gold); }
  .pill b { color: var(--muted); font-weight: 400; font-size: 1rem; line-height: 1; }
  .clear { border: 0; background: none; color: var(--muted); font: inherit; font-size: 0.8rem; cursor: pointer; }
  .clear:hover { color: var(--accent-ink); text-decoration: underline; }

  /* shared bits */
  .ref { color: var(--muted); font-size: 0.78rem; font-family: var(--mono); white-space: nowrap; }
  .tag { display: inline-block; max-width: 100%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 8px; border: 1px solid var(--border-soft); border-radius: 4px; color: var(--muted); font-size: 0.74rem; line-height: 1.6; }
  .prio { display: inline-flex; align-items: center; gap: 5px; font-size: 0.76rem; font-weight: 700; white-space: nowrap; }
  .prio i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
  .p0 { color: var(--p0); }
  .p1 { color: var(--p1); }
  .p2 { color: var(--p2); }
  .who { display: inline-flex; align-items: center; gap: 4px; }
  .more { font-size: 0.72rem; color: var(--muted); }
  .t { color: var(--ink); text-decoration: none; }
  .t:hover { text-decoration: none; color: var(--ink); }
  .empty { color: var(--muted); font-size: 0.86rem; margin: 8px 4px; }
  .empty.wide { padding: 40px 0; }
  .cc { color: var(--muted); font-weight: 400; font-size: 0.82rem; font-variant-numeric: tabular-nums; }

  /* board */
  .bd { display: flex; gap: 16px; overflow: auto; margin-top: 4px; padding: 0 2px 12px; max-height: max(440px, calc(100dvh - 290px)); align-items: flex-start; scroll-snap-type: x proximity; }
  .bcol { flex: 1 0 280px; min-width: 280px; scroll-snap-align: start; }
  .ch { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; gap: 8px; padding: 14px 4px 10px; background: var(--bg); font-size: 0.88rem; font-weight: 600; color: var(--ink); }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: var(--st-none); margin: 0 3px; }
  .cn { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .cards { display: flex; flex-direction: column; gap: 8px; }
  .card { position: relative; padding: 11px 12px 10px; background: var(--surface); border: 1px solid var(--border-soft); border-radius: 8px; transition: border-color 0.12s; }
  .card:hover, .card:focus-within { border-color: var(--gold); }
  .card h3 { margin: 0 0 9px; font-size: 0.9rem; font-weight: 600; line-height: 1.4; color: var(--ink); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .card .t::after { content: ''; position: absolute; inset: 0; border-radius: 8px; }
  .card .t:focus-visible { outline: none; }
  .meta { display: flex; align-items: center; gap: 9px; min-width: 0; }
  .more-btn { padding: 8px; border: 1px dashed var(--border-soft); border-radius: 8px; background: none; color: var(--muted); font: inherit; font-size: 0.82rem; cursor: pointer; }
  .more-btn:hover { color: var(--accent-ink); border-color: var(--gold); }

  /* table */
  .tw { overflow-x: auto; margin-top: 8px; }
  .tbl { width: 100%; margin: 0; border-collapse: collapse; font-size: 0.86rem; }
  .tbl th, .tbl td { padding: 0 10px; height: 38px; vertical-align: middle; border-bottom: 1px solid var(--border-soft); text-align: left; }
  .tbl thead th { height: 40px; font-size: 0.72rem; }
  .tbl thead button { border: 0; background: none; padding: 0; color: inherit; font: inherit; text-transform: inherit; letter-spacing: inherit; cursor: pointer; }
  .tbl thead button:hover { color: var(--accent-ink); }
  .tbl td { line-height: 1.2; }
  .tbl td > :global(*), .tbl .tag, .tbl .prio, .tbl .person { vertical-align: middle; }
  .c-st { width: 34px; padding-right: 0 !important; }
  .c-component { width: 200px; }
  .c-priority { width: 90px; }
  .c-target { width: 110px; color: var(--muted); white-space: nowrap; }
  .c-assignee { width: 140px; white-space: nowrap; }
  .c-updated { width: 120px; white-space: nowrap; }
  .c-title { font-weight: 600; }
  .c-title .ref { font-weight: 400; margin-left: 6px; }
  .person { display: inline-flex; align-items: center; gap: 6px; }
  .gh th { height: 46px; padding-top: 14px; font-size: 0.86rem; font-weight: 600; color: var(--ink); text-transform: none; letter-spacing: 0; background: var(--bg); }
  .row { cursor: pointer; }
  .row:hover td { background: var(--surface); }
  .row:hover .t { color: var(--accent-ink); }

  /* roadmap */
  .road { display: grid; gap: 56px; margin-top: 28px; }
  .lane > header { display: flex; align-items: baseline; gap: 12px; }
  .lane h2 { margin: 0; font-size: 1.15rem; }
  .rng, .num { font-size: 0.82rem; }
  .num { color: var(--muted); font-variant-numeric: tabular-nums; }
  .bar { height: 6px; margin: 10px 0 14px; border-radius: 3px; background: var(--surface-2); overflow: hidden; }
  .bar i { display: block; height: 100%; background: var(--st-done); border-radius: 3px; }
  .lane ul { list-style: none; margin: 0; padding: 0; }
  .lane li { display: flex; align-items: center; gap: 10px; min-height: 38px; padding: 4px 8px; border-bottom: 1px solid var(--border-soft); font-size: 0.88rem; }
  .lane li:hover { background: var(--surface); }
  .lane li .t { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
  .lane li.isdone .t { color: var(--muted); font-weight: 400; }
  .lane li .prio { min-width: 34px; }
  details { margin-top: 10px; }
  summary { cursor: pointer; width: fit-content; padding: 4px 8px; color: var(--muted); font-size: 0.84rem; }
  summary:hover { color: var(--accent-ink); }

  @media (max-width: 900px) {
    .c-component, .c-target, .c-updated { display: none; }
  }
  @media (max-width: 640px) {
    h1 { font-size: 1.6rem; }
    .search { width: 100%; order: -1; }
    .grow { display: none; }
    .group span { display: none; }
    .count { margin-left: auto; }
    .bcol { flex-basis: 84%; min-width: 260px; }
    .lane li { flex-wrap: wrap; }
    .lane li .t { flex-basis: calc(100% - 40px); white-space: normal; }
    .c-assignee { display: none; }
  }
</style>
