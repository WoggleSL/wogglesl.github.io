<script lang="ts">
  import FileLinks from '../../../lib/FileLinks.svelte';
  import { data as site, fmtDate, statusColumns, filterFields, issueHref, type Item } from '../../../lib/data';

  let { data } = $props();
  const project = $derived(data.project);

  let view = $state<'board' | 'roadmap' | 'table'>('board');
  let selected = $state<Record<string, string>>({});
  let label = $state('');

  const cols = $derived(statusColumns(project));
  const selects = $derived(filterFields(project));
  const labels = $derived([...new Set(project.items.flatMap((i) => i.labels.map((l) => l.name)))].sort());

  const items = $derived(
    project.items.filter((i) => {
      for (const [k, v] of Object.entries(selected)) if (v && i.fields[k] !== v) return false;
      if (label && !i.labels.some((l) => l.name === label)) return false;
      return true;
    })
  );

  const byStatus = (c: string) => items.filter((i) => (i.fields.Status ?? 'No status') === c);
  const link = (i: Item) => issueHref(i) ?? i.url ?? project.url;
  const ref = (i: Item) => (i.number ? `#${i.number}` : 'draft');
  const laneField = $derived(['Target', 'Release', 'Language'].find((n) => project.fields.some((f) => f.name === n)) ?? '');
  const DAY = 86400000;
  const day = (s: string) => Date.parse(s + 'T00:00:00Z');
  const laneOf = (i: Item) => String(i.fields[laneField] ?? 'Ungrouped');
  const dated = $derived(items.filter((i) => i.fields['Target date']));
  const span = $derived.by(() => {
    const starts = dated.map((i) => day(String(i.fields['Start date'] ?? i.fields['Target date'])));
    const ends = dated.map((i) => day(String(i.fields['Target date'])));
    const min = Math.min(...starts, Date.now());
    const max = Math.max(...ends, min + 14 * DAY);
    return { min, max: max + DAY };
  });
  const lanes = $derived.by(() => {
    const order = project.fields.find((f) => f.name === laneField)?.options ?? [];
    const extra = [...new Set(dated.map(laneOf))].filter((n) => !order.includes(n));
    return [...order, ...extra]
      .map((n) => ({ name: n, items: dated.filter((i) => laneOf(i) === n) }))
      .filter((l) => l.items.length);
  });
  const pct = (t: number) => ((t - span.min) / (span.max - span.min)) * 100;
  const months = $derived.by(() => {
    const out: { label: string; left: number }[] = [];
    const d = new Date(span.min);
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + 1);
    while (d.getTime() < span.max) {
      out.push({ label: d.toISOString().slice(0, 7), left: pct(d.getTime()) });
      d.setUTCMonth(d.getUTCMonth() + 1);
    }
    return out;
  });
  const filtering = $derived(label !== '' || Object.values(selected).some(Boolean));
  const clear = () => {
    selected = {};
    label = '';
  };
</script>

<svelte:head><title>{project.title} | WoggleSL</title></svelte:head>

{#snippet chips(i: Item)}
  <div class="chips">
    {#each selects as f}
      {#if i.fields[f.name]}
        <span class="chip {f.name === 'Priority' ? 'prio-' + i.fields[f.name] : 'field'}">{i.fields[f.name]}</span>
      {/if}
    {/each}
    {#each i.labels as l}<span class="chip field">{l.name}</span>{/each}
  </div>
{/snippet}

<p><a href="/projects/">All projects</a></p>
<h1>{project.title}</h1>
<p>{project.description}</p>

<div class="edit">
  <a class="btn" href={project.url}>Edit on GitHub (login required)</a>
  <span class="updated">Last updated {fmtDate(site.generatedAt)}</span>
</div>

{#if project.readme}
  <details class="readme">
    <summary><strong>About this project</strong></summary>
    <pre>{project.readme}</pre>
  </details>
{/if}

<div class="toolbar" role="group" aria-label="Filters">
  {#each selects as f}
    <label>
      {f.name}
      <select bind:value={selected[f.name]}>
        <option value="">All</option>
        {#each f.options ?? [] as o}<option value={o}>{o}</option>{/each}
      </select>
    </label>
  {/each}
  {#if labels.length}
    <label>
      Label
      <select bind:value={label}>
        <option value="">All</option>
        {#each labels as l}<option value={l}>{l}</option>{/each}
      </select>
    </label>
  {/if}
  {#if filtering}<button class="btn ghost" onclick={clear}>Clear filters</button>{/if}
  <span class="muted" aria-live="polite">{items.length} of {project.items.length} items</span>
</div>

<div class="tabs" role="tablist" aria-label="View">
  <button role="tab" id="tab-board" aria-selected={view === 'board'} aria-controls="panel" onclick={() => (view = 'board')}>Board</button>
  <button role="tab" id="tab-roadmap" aria-selected={view === 'roadmap'} aria-controls="panel" onclick={() => (view = 'roadmap')}>Roadmap</button>
  <button role="tab" id="tab-table" aria-selected={view === 'table'} aria-controls="panel" onclick={() => (view = 'table')}>Table</button>
</div>

<div id="panel" role="tabpanel" aria-labelledby={'tab-' + view}>
  {#if view === 'board'}
    <div class="board">
      {#each cols as c}
        {@const list = byStatus(c)}
        <section class="col" aria-label={c}>
          <h3>{c} <span class="muted">{list.length}</span></h3>
          {#each list as i (i.id)}
            <div class="ticket">
              <a href={link(i)}>{i.title}</a>
              <span class="muted"> {ref(i)}</span>
              {#if i.url && issueHref(i)}<a class="gh" href={i.url} aria-label="Open {ref(i)} on GitHub">GitHub</a>{/if}
              {@render chips(i)}
              {#if i.fields.Files}<div class="files"><FileLinks files={i.fields.Files} repo={i.repo?.split('/')[1]} limit={3} /></div>{/if}
            </div>
          {/each}
        </section>
      {/each}
    </div>
  {:else if view === 'roadmap'}
    <div class="road">
      <p class="muted">Bars run from start date to target date{laneField ? `, grouped by ${laneField}` : ''}. The magenta line is today.</p>
      <div class="axis" aria-hidden="true">
        <span style="left:0%">{new Date(span.min).toISOString().slice(0, 10)}</span>
        {#each months as m}<span style="left:{m.left}%">{m.label}</span>{/each}
      </div>
      {#each lanes as lane}
        <section class="lane" aria-label={lane.name}>
          <h3>{lane.name}</h3>
          <div class="track">
            {#each months as m}<i class="tick" style="left:{m.left}%"></i>{/each}
            <i class="today" style="left:{pct(Date.now())}%"></i>
            {#each lane.items as i (i.id)}
              {@const a = pct(day(String(i.fields['Start date'] ?? i.fields['Target date'])))}
              {@const b = pct(day(String(i.fields['Target date'])) + DAY)}
              <a class="bar" href={link(i)} style="left:{a}%;width:max({b - a}%, 6%)" title="{i.title}{i.fields.Component ? ' · ' + i.fields.Component : ''} ({i.fields['Start date'] ?? ''} to {i.fields['Target date']})">{i.title}</a>
            {/each}
          </div>
        </section>
      {:else}
        <p>No dated items match the filters.</p>
      {/each}
      {#if items.length > dated.length}<p class="muted">{items.length - dated.length} items have no target date and are not shown.</p>{/if}
    </div>
  {:else}
    <div class="tablewrap">
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Status</th>
            {#each selects as f}<th>{f.name}</th>{/each}
            <th>Files</th>
            <th>Labels</th>
            <th>Assignees</th>
          </tr>
        </thead>
        <tbody>
          {#each items as i (i.id)}
            <tr>
              <td><a href={link(i)}>{i.title}</a> <span class="muted">{ref(i)}</span>{#if i.url && issueHref(i)} <a class="gh" href={i.url}>GitHub</a>{/if}</td>
              <td>{i.fields.Status ?? ''}</td>
              {#each selects as f}<td>{i.fields[f.name] ?? ''}</td>{/each}
              <td class="files">{#if i.fields.Files}<FileLinks files={i.fields.Files} repo={i.repo?.split('/')[1]} />{/if}</td>
              <td>{#each i.labels as l}<span class="chip field">{l.name}</span>{/each}</td>
              <td>{i.assignees.join(', ')}</td>
            </tr>
          {:else}
            <tr><td colspan={5 + selects.length}>No items match the filters.</td></tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</div>

<style>
  .files { margin-top: 6px; font-size: 0.76rem; color: var(--muted); overflow-wrap: anywhere; }
  .files :global(a) { color: var(--muted); }
  td.files { font-size: 0.78rem; margin: 0; max-width: 280px; }
  .gh { font-size: 0.72rem; font-weight: 500 !important; color: var(--muted) !important; margin-left: 6px; }
  .road { padding: 16px 0; }
  .axis { position: relative; height: 1.4rem; font-size: 0.75rem; color: var(--muted); }
  .axis span { position: absolute; white-space: nowrap; }
  .lane { margin: 12px 0; }
  .lane h3 { margin: 0 0 4px; }
  .track { position: relative; background: var(--surface); border-radius: 12px; border: 1px solid var(--border-soft); padding: 6px 0; display: flex; flex-direction: column; gap: 4px; min-height: 40px; overflow: hidden; }
  .tick { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--border); }
  .today { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--magenta); }
  .bar { position: relative; display: block; height: 28px; line-height: 28px; padding: 0 8px; background: var(--navy); color: #fff; border-radius: 4px; font-size: 0.8rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-decoration: none; border-left: 4px solid var(--lime); }
  .bar:hover { background: var(--magenta); color: #fff; }
</style>
