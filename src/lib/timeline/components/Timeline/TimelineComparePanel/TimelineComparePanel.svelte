<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import SearchInput from '#lib/common/ui/components/SearchInput/SearchInput.svelte';
  import Segmented from '#lib/common/ui/components/Segmented/Segmented.svelte';
  import { formatIsoToDisplayDateTime } from '#lib/events';
  import type { EraEvent, PointEvent } from '#lib/events';

  type CompareRef = { kind: 'point' | 'era'; id: string };
  interface CompareRow {
    ref: CompareRef;
    title: string;
    type: 'Event' | 'Era';
    dateLabel: string;
    yearsAgo: string;
    gap: string;
    tags: string;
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
    layout: 'columns' | 'rows';
    onLayoutChange: (v: 'columns' | 'rows') => void;
    onClose: () => void;
    onRemove: (ref: CompareRef) => void;
    onOpen: (ref: CompareRef) => void;
    onAdd: (ref: CompareRef) => void;
  }

  let {
    pointEvents,
    eras,
    items,
    layout,
    onLayoutChange,
    onClose,
    onRemove,
    onOpen,
    onAdd,
  }: Props = $props();
  let addQuery = $state('');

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

  function yearsBetween(a: number, b: number): string {
    const years = Math.abs(b - a) / (1000 * 60 * 60 * 24 * 365.2425);
    if (years < 1) {
      const days = Math.round(Math.abs(b - a) / (1000 * 60 * 60 * 24));
      return `${days}d`;
    }
    return `${years.toFixed(years < 10 ? 1 : 0)}y`;
  }

  function tsFromIso(iso: string): number {
    const t = Date.parse(iso);
    if (Number.isFinite(t)) return t;
    // fallback for BCE-ish or non-parseable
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
          gap: '',
          tags: (p.tags ?? []).join(', '),
          description: p.description ?? '',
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
          gap: '',
          tags: '',
          description: e.description ?? '',
          sortMs: ms,
        });
      }
    }
    resolved.sort((a, b) => a.sortMs - b.sortMs);
    for (let i = 0; i < resolved.length; i++) {
      resolved[i] = {
        ...resolved[i],
        gap: i === 0 ? '—' : yearsBetween(resolved[i - 1].sortMs, resolved[i].sortMs),
      };
    }
    return resolved;
  });

  const spanLabel = $derived.by(() => {
    if (rows.length < 2) return '';
    return `${yearsBetween(rows[0].sortMs, rows[rows.length - 1].sortMs)} from earliest to latest`;
  });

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
  style={`--compare-max:${rows.length <= 1 ? '560px' : rows.length === 2 ? '760px' : rows.length === 3 ? '1040px' : '1280px'}`}
>
  <header class="compare-panel__header">
    <div class="compare-panel__heading">
      <p class="compare-panel__eyebrow">Compare</p>
      <h2 class="compare-panel__title">
        {rows.length} selected{#if spanLabel}<span class="compare-panel__span">
            · {spanLabel}
          </span>{/if}
      </h2>
    </div>
    <div class="compare-panel__header-actions">
      <Segmented
        ariaLabel="Compare layout"
        value={layout}
        items={[
          { value: 'columns', label: 'Columns' },
          { value: 'rows', label: 'Rows' },
        ]}
        onValueChange={(v) => onLayoutChange(v as 'columns' | 'rows')}
      />
      <IconButton label="Close compare" variant="ghost" onclick={onClose}>
        <Icon role="close" />
      </IconButton>
    </div>
  </header>

  <div class="compare-panel__add">
    <div class="compare-panel__add-search">
      <SearchInput bind:value={addQuery} placeholder="Add event or era..." label="Add to compare" />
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
  </div>

  <div class="compare-panel__body">
    {#if rows.length === 0}
      <p class="compare-panel__empty">No items to compare yet. Add an event or era.</p>
    {:else if layout === 'columns'}
      <div class="compare-panel__scroll">
        <table class="compare-table compare-table--columns">
          <thead>
            <tr>
              <th class="compare-table__attr">Attribute</th>
              {#each rows as row (row.ref.kind + ':' + row.ref.id)}
                <th class="compare-table__col-head">
                  <div class="compare-table__col-head-top">
                    <span class={`compare-panel__dot ${row.ref.kind === 'era' ? 'is-era' : ''}`}
                    ></span>
                    <span class="compare-table__col-title">{row.title}</span>
                    <button
                      type="button"
                      class="compare-table__remove"
                      aria-label={`Remove ${row.title}`}
                      onclick={() => onRemove(row.ref)}
                    >
                      ×
                    </button>
                  </div>
                  <button type="button" class="compare-table__open" onclick={() => onOpen(row.ref)}>
                    Open
                  </button>
                </th>
              {/each}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th class="compare-table__attr">
                Type
              </th>{#each rows as row (row.ref.kind + ':' + row.ref.id)}<td>{row.type}</td>{/each}
            </tr>
            <tr>
              <th class="compare-table__attr">
                Date
              </th>{#each rows as row (row.ref.kind + ':' + row.ref.id)}<td>
                  {row.dateLabel}
                </td>{/each}
            </tr>
            <tr>
              <th class="compare-table__attr">
                Years ago
              </th>{#each rows as row (row.ref.kind + ':' + row.ref.id)}<td>
                  {row.yearsAgo}
                </td>{/each}
            </tr>
            <tr>
              <th class="compare-table__attr">
                Gap from previous
              </th>{#each rows as row (row.ref.kind + ':' + row.ref.id)}<td>{row.gap}</td>{/each}
            </tr>
            <tr>
              <th class="compare-table__attr">
                Tags
              </th>{#each rows as row (row.ref.kind + ':' + row.ref.id)}<td>
                  {row.tags || '—'}
                </td>{/each}
            </tr>
            <tr>
              <th class="compare-table__attr">
                Description
              </th>{#each rows as row (row.ref.kind + ':' + row.ref.id)}<td
                  class="compare-table__desc"
                >
                  {row.description || '—'}
                </td>{/each}
            </tr>
          </tbody>
        </table>
      </div>
    {:else}
      <div class="compare-panel__scroll">
        <table class="compare-table compare-table--rows">
          <thead>
            <tr>
              <th>Event/Era</th><th>Type</th><th>Date</th><th>Years ago</th><th>Gap</th><th>
                Tags
              </th><th>Description</th><th></th>
            </tr>
          </thead>
          <tbody>
            {#each rows as row (row.ref.kind + ':' + row.ref.id)}
              <tr>
                <td>
                  <div class="compare-table__name-cell">
                    <span class={`compare-panel__dot ${row.ref.kind === 'era' ? 'is-era' : ''}`}
                    ></span>
                    <button
                      type="button"
                      class="compare-table__open"
                      onclick={() => onOpen(row.ref)}
                    >
                      {row.title}
                    </button>
                  </div>
                </td>
                <td>{row.type}</td>
                <td>{row.dateLabel}</td>
                <td>{row.yearsAgo}</td>
                <td>{row.gap}</td>
                <td>{row.tags || '—'}</td>
                <td class="compare-table__desc">{row.description || '—'}</td>
                <td>
                  <button
                    type="button"
                    class="compare-table__remove"
                    aria-label={`Remove ${row.title}`}
                    onclick={() => onRemove(row.ref)}
                  >
                    ×
                  </button>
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
      width: min(calc(100% - 24px), var(--compare-max, 1280px));
      height: min(44dvh, 420px);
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
      gap: 12px;
      padding: 12px 14px;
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
      margin: 2px 0 0;
      font-size: 16px;
      color: var(--text);
    }
    .compare-panel__span {
      color: var(--text-muted);
      font-weight: 500;
    }
    .compare-panel__header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .compare-panel__add {
      padding: 10px 14px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .compare-panel__add-search {
      max-width: 360px;
    }
    .compare-panel__add-results {
      margin-top: 8px;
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
      padding: 16px 14px;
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
      padding: 10px 12px;
      border-bottom: 1px solid var(--border-subtle);
      vertical-align: top;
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
    }
    .compare-table--columns th.compare-table__attr,
    .compare-table--columns td:first-child {
      position: sticky;
      left: 0;
      background: color-mix(in srgb, var(--bg-elevated) 98%, transparent);
      z-index: 2;
      min-width: 140px;
    }
    .compare-table--columns thead th.compare-table__attr {
      z-index: 3;
    }
    .compare-table--columns th.compare-table__col-head {
      min-width: 220px;
    }
    .compare-table__col-head-top {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .compare-table__col-title {
      color: var(--text);
      font-size: 13px;
      font-weight: 600;
      min-width: 0;
    }
    .compare-table__name-cell {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .compare-table__remove {
      margin-left: auto;
      border: 0;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      font: inherit;
      font-size: 16px;
      line-height: 1;
      padding: 0 4px;
    }
    .compare-table__remove:hover {
      color: var(--text);
    }
    .compare-table__open {
      border: 0;
      background: transparent;
      color: var(--accent-text);
      cursor: pointer;
      font: inherit;
      font-size: 12px;
      padding: 0;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .compare-table__desc {
      max-width: 320px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--text-muted);
    }
    @media (max-width: 700px) {
      .compare-panel {
        width: min(calc(100% - 16px), var(--compare-max, 1280px));
        height: min(60dvh, 480px);
      }
      .compare-panel__header {
        flex-direction: column;
        align-items: stretch;
      }
      .compare-panel__header-actions {
        justify-content: space-between;
      }
    }
  }
</style>
