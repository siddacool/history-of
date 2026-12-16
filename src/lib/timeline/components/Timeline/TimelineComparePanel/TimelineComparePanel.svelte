<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import SearchInput from '#lib/common/ui/components/SearchInput/SearchInput.svelte';
  import { formatIsoToDisplayDateTime } from '#lib/events';
  import type { EraEvent, PointEvent } from '#lib/events';

  type CompareRef = { kind: 'point' | 'era'; id: string };
  interface CompareRow {
    ref: CompareRef;
    title: string;
    type: 'Event' | 'Era';
    dateLabel: string;
    yearsAgo: string;
    yearsAgoValue: number;
    gap: string;
    gapValue: number;
    tags: string[];
    description: string;
    sortMs: number;
  }
  interface AddItem {
    kind: 'point' | 'era';
    id: string;
    label: string;
    meta: string;
  }

  interface Props {
    pointEvents: PointEvent[];
    eras: EraEvent[];
    items: CompareRef[];
    onClose: () => void;
    onRemove: (ref: CompareRef) => void;
    onOpen: (ref: CompareRef) => void;
    onAdd: (ref: CompareRef) => void;
    onFit?: () => void;
  }

  let { pointEvents, eras, items, onClose, onRemove, onOpen, onAdd, onFit }: Props = $props();
  let addQuery = $state('');

  type ColKey = 'date' | 'yearsAgo' | 'gap' | 'tags' | 'description';
  const colDefs: { key: ColKey; label: string }[] = [
    { key: 'date', label: 'Date' },
    { key: 'yearsAgo', label: 'Years ago' },
    { key: 'gap', label: 'Gap' },
    { key: 'tags', label: 'Tags' },
    { key: 'description', label: 'Description' },
  ];
  let visibleCols = $state<Record<ColKey, boolean>>({
    date: true,
    yearsAgo: true,
    gap: true,
    tags: true,
    description: false,
  });

  function toggleCol(key: ColKey) {
    visibleCols[key] = !visibleCols[key];
  }

  function yearsAgoLabel(iso: string): string {
    const year = Number(iso.slice(0, 4));
    if (!Number.isFinite(year)) return '';
    const nowYear = new Date().getFullYear();
    const diff = nowYear - year;
    if (diff === 0) return 'this year';
    if (diff > 0) return `${diff}y ago`;
    const ahead = Math.abs(diff);
    return `in ${ahead}y`;
  }

  function yearsAgoValue(iso: string): number {
    const year = Number(iso.slice(0, 4));
    if (!Number.isFinite(year)) return 0;
    return Math.abs(new Date().getFullYear() - year);
  }

  function yearsBetween(a: number, b: number): { label: string; value: number } {
    const years = Math.abs(b - a) / (1000 * 60 * 60 * 24 * 365.2425);
    if (years < 1) {
      const days = Math.round(Math.abs(b - a) / (1000 * 60 * 60 * 24));
      return { label: `${days}d`, value: years };
    }
    return { label: `${years.toFixed(years < 10 ? 1 : 0)}y`, value: years };
  }

  function tsFromIso(iso: string): number {
    const t = Date.parse(iso);
    if (Number.isFinite(t)) return t;
    const m = iso.match(/^(-?)(\d{4,})/);
    if (!m) return 0;
    const sign = m[1] === '-' ? -1 : 1;
    return sign * Number(m[2]) * 365.2425 * 24 * 60 * 60 * 1000;
  }

  const rows = $derived.by(() => {
    const resolved: CompareRow[] = [];
    for (const ref of items) {
      if (ref.kind === 'point') {
        const p = pointEvents.find((x) => x.id === ref.id);
        if (!p) continue;
        const ms = tsFromIso(p.date);
        resolved.push({
          ref,
          title: p.title,
          type: 'Event',
          dateLabel: formatIsoToDisplayDateTime(p.date),
          yearsAgo: yearsAgoLabel(p.date),
          yearsAgoValue: yearsAgoValue(p.date),
          gap: '-',
          gapValue: 0,
          tags: p.tags ?? [],
          description: (p.description ?? '').trim(),
          sortMs: ms,
        });
      } else {
        const e = eras.find((x) => x.id === ref.id);
        if (!e) continue;
        const ms = tsFromIso(e.start);
        resolved.push({
          ref,
          title: e.title,
          type: 'Era',
          dateLabel: `${formatIsoToDisplayDateTime(e.start)} → ${formatIsoToDisplayDateTime(e.end)}`,
          yearsAgo: yearsAgoLabel(e.start),
          yearsAgoValue: yearsAgoValue(e.start),
          gap: '-',
          gapValue: 0,
          tags: [],
          description: (e.description ?? '').trim(),
          sortMs: ms,
        });
      }
    }
    resolved.sort((a, b) => a.sortMs - b.sortMs);
    for (let i = 0; i < resolved.length; i++) {
      if (i === 0) continue;
      const g = yearsBetween(resolved[i - 1].sortMs, resolved[i].sortMs);
      resolved[i] = { ...resolved[i], gap: g.label, gapValue: g.value };
    }
    return resolved;
  });

  const maxYearsAgo = $derived(Math.max(1, ...rows.map((r) => r.yearsAgoValue)));
  const maxGap = $derived(Math.max(1, ...rows.map((r) => r.gapValue)));

  const addOptions = $derived.by(() => {
    const q = addQuery.trim().toLowerCase();
    const selected = new Set(items.map((i) => i.kind + ':' + i.id));
    const all: AddItem[] = [
      ...eras.map((e) => ({
        kind: 'era' as const,
        id: e.id,
        label: e.title,
        meta: `${formatIsoToDisplayDateTime(e.start)} → ${formatIsoToDisplayDateTime(e.end)}`,
      })),
      ...pointEvents.map((p) => ({
        kind: 'point' as const,
        id: p.id,
        label: p.title,
        meta: formatIsoToDisplayDateTime(p.date),
      })),
    ].filter((i) => !selected.has(i.kind + ':' + i.id));
    const filtered = q
      ? all.filter((i) => (i.label + ' ' + i.meta).toLowerCase().includes(q))
      : all;
    return filtered.slice(0, 20);
  });
</script>

<section
  class="compare-panel"
  aria-label="Compare items"
  style={`--compare-max:${rows.length <= 2 ? '750px' : rows.length === 3 ? '980px' : '1180px'}`}
>
  <header class="compare-panel__header">
    <div class="compare-panel__heading">
      <p class="compare-panel__eyebrow">Compare</p>
      <h2 class="compare-panel__title">{rows.length} selected</h2>
    </div>
    <div class="compare-panel__header-actions">
      {#if onFit}
        <Button size="sm" variant="ghost" onclick={onFit}><Icon role="fit" size={15} />Fit</Button>
      {/if}
      <IconButton label="Close compare" variant="ghost" onclick={onClose}>
        <Icon role="close" />
      </IconButton>
    </div>
  </header>

  <div class="compare-panel__toolbar">
    <div class="compare-panel__add-search">
      <SearchInput bind:value={addQuery} placeholder="Add event or era..." label="Add to compare" />
    </div>
    <div class="compare-panel__cols" aria-label="Show columns">
      <span class="compare-panel__cols-label">Show</span>
      {#each colDefs as col (col.key)}
        <button
          type="button"
          class="compare-panel__col-toggle"
          aria-pressed={visibleCols[col.key]}
          onclick={() => toggleCol(col.key)}
        >
          {col.label}
        </button>
      {/each}
    </div>
  </div>

  {#if addQuery.trim()}
    <div class="compare-panel__add-results" role="listbox" aria-label="Add results">
      {#if addOptions.length === 0}
        <p class="compare-panel__empty">No matches.</p>
      {:else}
        {#each addOptions as opt (opt.kind + ':' + opt.id)}
          <button
            type="button"
            class="compare-panel__add-item"
            onclick={() => {
              onAdd({ kind: opt.kind, id: opt.id });
              addQuery = '';
            }}
          >
            <span class={`compare-panel__dot ${opt.kind === 'era' ? 'is-era' : ''}`}></span>
            <span class="compare-panel__add-label">{opt.label}</span>
            <span class="compare-panel__add-meta">{opt.meta}</span>
          </button>
        {/each}
      {/if}
    </div>
  {/if}

  <div class="compare-panel__body">
    {#if rows.length === 0}
      <p class="compare-panel__empty">No items to compare yet. Add an event or era.</p>
    {:else}
      <div class="compare-panel__scroll">
        <table class="compare-table">
          <thead>
            <tr>
              <th class="compare-table__name-col">Event / Era</th>
              {#if visibleCols.date}<th>Date</th>{/if}
              {#if visibleCols.yearsAgo}<th>Years ago</th>{/if}
              {#if visibleCols.gap}<th>Gap</th>{/if}
              {#if visibleCols.tags}<th>Tags</th>{/if}
              {#if visibleCols.description}<th>Description</th>{/if}
              <th class="compare-table__actions-col"></th>
            </tr>
          </thead>
          <tbody>
            {#each rows as row (row.ref.kind + ':' + row.ref.id)}
              <tr>
                <td class="compare-table__name-col">
                  <div class="compare-table__name-cell">
                    <span class={`compare-panel__dot ${row.ref.kind === 'era' ? 'is-era' : ''}`}
                    ></span>
                    <div class="compare-table__name-main">
                      <button
                        type="button"
                        class="compare-table__open"
                        onclick={() => onOpen(row.ref)}
                      >
                        {row.title}
                      </button>
                      <span class={`compare-table__type ${row.ref.kind === 'era' ? 'is-era' : ''}`}>
                        {row.type}
                      </span>
                    </div>
                  </div>
                </td>
                {#if visibleCols.date}<td class="compare-table__date">{row.dateLabel}</td>{/if}
                {#if visibleCols.yearsAgo}
                  <td>
                    <div class="compare-table__metric">
                      <span class="compare-table__metric-value">{row.yearsAgo}</span>
                      <span class="compare-table__bar" aria-hidden="true">
                        <span
                          class="compare-table__bar-fill"
                          style={`width:${(row.yearsAgoValue / maxYearsAgo) * 100}%`}
                        ></span>
                      </span>
                    </div>
                  </td>
                {/if}
                {#if visibleCols.gap}
                  <td>
                    <div class="compare-table__metric">
                      <span class="compare-table__metric-value">
                        {row.gap === '-' ? 'First' : `+${row.gap}`}
                      </span>
                      <span class="compare-table__bar" aria-hidden="true">
                        <span
                          class="compare-table__bar-fill is-muted"
                          style={`width:${row.gapValue <= 0 ? 0 : (row.gapValue / maxGap) * 100}%`}
                        ></span>
                      </span>
                    </div>
                  </td>
                {/if}
                {#if visibleCols.tags}
                  <td>
                    {#if row.tags.length > 0}
                      <div class="compare-table__tags">
                        {#each row.tags as tag (tag)}<span class="compare-table__tag">
                            {tag}
                          </span>{/each}
                      </div>
                    {:else}
                      <span class="compare-table__muted">-</span>
                    {/if}
                  </td>
                {/if}
                {#if visibleCols.description}
                  <td class="compare-table__desc-cell">
                    {#if row.description}
                      <p class="compare-table__desc">
                        {row.description.slice(0, 140)}{row.description.length > 140 ? '…' : ''}
                      </p>
                    {:else}
                      <span class="compare-table__muted">-</span>
                    {/if}
                  </td>
                {/if}
                <td class="compare-table__actions-col">
                  <IconButton
                    label={`Remove ${row.title}`}
                    variant="ghost"
                    size="sm"
                    onclick={() => onRemove(row.ref)}
                  >
                    <Icon role="close" size={14} />
                  </IconButton>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
</section>

<style lang="scss">
  @layer components {
    .compare-panel {
      position: absolute;
      left: 50%;
      bottom: 16px;
      transform: translateX(-50%);
      width: min(calc(100% - 24px), var(--compare-max, 1180px));
      height: min(48dvh, 460px);
      z-index: 25;
      display: flex;
      flex-direction: column;
      border: 1px solid var(--border);
      border-radius: 14px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      box-shadow: 0 10px 32px var(--shadow-color);
      backdrop-filter: blur(8px);
      overflow: hidden;
    }
    .compare-panel__header {
      flex: 0 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      padding: 16px 18px 12px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .compare-panel__heading {
      min-width: 0;
    }
    .compare-panel__eyebrow {
      margin: 0;
      font-size: 11px;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .compare-panel__title {
      margin: 4px 0 0;
      font-size: 22px;
      line-height: 1.15;
      font-weight: 800;
      color: var(--text);
      letter-spacing: -0.01em;
    }
    .compare-panel__header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .compare-panel__toolbar {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 16px;
      border-bottom: 1px solid var(--border-subtle);
      flex-wrap: wrap;
    }
    .compare-panel__add-search {
      width: min(340px, 100%);
    }
    .compare-panel__cols {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .compare-panel__cols-label {
      font-size: 12px;
      color: var(--text-muted);
      margin-right: 4px;
    }
    .compare-panel__col-toggle {
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text-muted);
      font: inherit;
      font-size: 12px;
      font-weight: 600;
      line-height: 1;
      padding: 7px 12px;
      border-radius: 999px;
      cursor: pointer;
    }
    .compare-panel__col-toggle:hover {
      background: var(--bg-ui-hover);
      color: var(--text);
    }
    .compare-panel__col-toggle[aria-pressed='true'] {
      background: color-mix(in srgb, var(--accent-subtle) 80%, transparent);
      border-color: color-mix(in srgb, var(--accent-solid) 30%, var(--border));
      color: var(--text);
    }
    .compare-panel__add-results {
      max-height: 180px;
      overflow: auto;
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      background: var(--bg);
    }
    .compare-panel__add-item {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 8px 10px;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .compare-panel__add-item:hover {
      background: var(--bg-ui-hover);
    }
    .compare-panel__add-label {
      font-size: 13px;
      color: var(--text);
      min-width: 0;
    }
    .compare-panel__add-meta {
      font-size: 11px;
      color: var(--text-muted);
      margin-left: auto;
      white-space: nowrap;
    }
    .compare-panel__dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: var(--timeline-event-color);
      flex: none;
      display: inline-block;
    }
    .compare-panel__dot.is-era {
      border-radius: 2px;
      background: var(--timeline-era-color);
    }
    .compare-panel__body {
      flex: 1 1 auto;
      min-height: 0;
      overflow: hidden;
    }
    .compare-panel__scroll {
      height: 100%;
      overflow: auto;
    }
    .compare-panel__empty {
      margin: 0;
      padding: 16px;
      color: var(--text-muted);
      font-size: 13px;
    }

    .compare-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-size: 13px;
      color: var(--text);
    }
    .compare-table th,
    .compare-table td {
      padding: 14px 14px;
      border-bottom: 1px solid var(--border-subtle);
      vertical-align: middle;
      text-align: left;
    }
    .compare-table th {
      color: var(--text-muted);
      font-weight: 600;
      font-size: 12px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      position: sticky;
      top: 0;
      z-index: 1;
      white-space: nowrap;
    }
    .compare-table__name-col {
      min-width: 220px;
    }
    .compare-table__actions-col {
      width: 44px;
      text-align: right;
    }
    .compare-table__name-cell {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }
    .compare-table__name-main {
      display: grid;
      gap: 4px;
      min-width: 0;
    }
    .compare-table__open {
      border: 0;
      background: transparent;
      color: var(--text);
      cursor: pointer;
      font: inherit;
      font-size: 14px;
      font-weight: 600;
      padding: 0;
      text-align: left;
    }
    .compare-table__open:hover {
      color: var(--accent-text);
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .compare-table__type {
      display: inline-flex;
      width: fit-content;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
    }
    .compare-table__type.is-era {
      color: var(--timeline-era-color);
    }
    .compare-table__date {
      white-space: nowrap;
      color: var(--text);
    }
    .compare-table__metric {
      display: grid;
      gap: 6px;
      min-width: 110px;
    }
    .compare-table__metric-value {
      font-variant-numeric: tabular-nums;
      font-size: 13px;
      color: var(--text);
      white-space: nowrap;
    }
    .compare-table__bar {
      display: block;
      width: 100%;
      max-width: 120px;
      height: 4px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--border) 80%, transparent);
      overflow: hidden;
    }
    .compare-table__bar-fill {
      display: block;
      height: 100%;
      border-radius: 999px;
      background: var(--accent-solid);
      min-width: 0;
    }
    .compare-table__bar-fill.is-muted {
      background: color-mix(in srgb, var(--text-muted) 70%, transparent);
    }
    .compare-table__tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .compare-table__tag {
      font-size: 11px;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid var(--border);
      color: var(--text-muted);
      background: transparent;
    }
    .compare-table__muted {
      color: var(--text-muted);
    }

    @media (max-width: 700px) {
      .compare-panel {
        width: min(calc(100% - 16px), var(--compare-max, 1180px));
        height: min(62dvh, 520px);
      }
      .compare-panel__header {
        padding: 12px;
      }
      .compare-panel__toolbar {
        padding: 10px 12px;
        flex-direction: column;
        align-items: stretch;
      }
      .compare-panel__add-search {
        width: 100%;
      }
      .compare-table th,
      .compare-table td {
        padding: 12px 10px;
      }
    }
  }
</style>
