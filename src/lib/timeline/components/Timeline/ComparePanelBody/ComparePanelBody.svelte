<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import Meter from '#lib/common/ui/components/Meter/Meter.svelte';
  import type { CompareColKey } from '../../../logic/compare-panel';

  type CompareRef = { kind: 'point' | 'era'; id: string };
  interface Row {
    ref: CompareRef;
    title: string;
    type: string;
    dateLabel: string;
    dateLabelEnd?: string;
    yearsAgo: string;
    yearsAgoValue: number;
    gap: string;
    gapValue: number;
    tags: string[];
    description: string;
  }
  interface Props {
    rows: Row[];
    visibleCols: Record<CompareColKey, boolean>;
    sortKey: 'date' | 'name';
    sortDir: 1 | -1;
    maxYearsAgo: number;
    maxGap: number;
    onToggleSort: (key: 'date' | 'name') => void;
    onOpen: (ref: CompareRef) => void;
    onRemove: (ref: CompareRef) => void;
    onRequestAdd?: () => void;
  }
  let {
    rows,
    visibleCols,
    sortKey,
    sortDir,
    maxYearsAgo,
    maxGap,
    onToggleSort,
    onOpen,
    onRemove,
    onRequestAdd,
  }: Props = $props();
</script>

<div class="compare-panel__body">
  {#if rows.length === 0}
    <div class="compare-panel__empty-state">
      <p class="compare-panel__empty">No items to compare yet.</p>
      {#if onRequestAdd}
        <Button size="sm" variant="default" onclick={onRequestAdd}>
          <Icon name="plus" size={15} />Add event
        </Button>
      {/if}
    </div>
  {:else}
    <div class="compare-panel__scroll">
      <table class="compare-table">
        <thead>
          <tr>
            <th
              class="compare-table__name-col"
              aria-sort={sortKey === 'name' ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'}
            >
              <button
                type="button"
                class="compare-table__sort"
                onclick={() => onToggleSort('name')}
              >
                Event / Era <span class="compare-table__sort-ind" aria-hidden="true">
                  {sortKey === 'name' ? (sortDir === 1 ? '↑' : '↓') : ''}
                </span>
              </button>
            </th>
            <th
              aria-sort={sortKey === 'date' ? (sortDir === 1 ? 'ascending' : 'descending') : 'none'}
            >
              <button
                type="button"
                class="compare-table__sort"
                onclick={() => onToggleSort('date')}
              >
                Date <span class="compare-table__sort-ind" aria-hidden="true">
                  {sortKey === 'date' ? (sortDir === 1 ? '↑' : '↓') : ''}
                </span>
              </button>
            </th>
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
                <div class="compare-table__name-main">
                  <button type="button" class="compare-table__open" onclick={() => onOpen(row.ref)}>
                    {row.title}
                  </button>
                  <span
                    class={`compare-table__chip ${row.ref.kind === 'era' ? 'compare-table__chip--era' : 'compare-table__chip--event'}`}
                  >
                    {row.type}
                  </span>
                </div>
              </td>
              <td class="compare-table__date">
                <span class="compare-table__date-line">{row.dateLabel}</span>
                {#if row.dateLabelEnd}
                  <span class="compare-table__date-line compare-table__date-line--end">
                    {row.dateLabelEnd}
                  </span>
                {/if}
              </td>
              {#if visibleCols.yearsAgo}
                <td>
                  <div class="compare-table__metric">
                    <span class="compare-table__metric-value">{row.yearsAgo}</span>
                    <Meter
                      value={row.yearsAgoValue}
                      min={0}
                      max={maxYearsAgo || 1}
                      label={`Years ago ${row.yearsAgo}`}
                      intent="primary"
                    />
                  </div>
                </td>
              {/if}
              {#if visibleCols.gap}
                <td>
                  <div class="compare-table__metric">
                    <span class="compare-table__metric-value">
                      {row.gap === '-' ? 'First' : `+${row.gap}`}
                    </span>
                    <Meter
                      value={row.gapValue}
                      min={0}
                      max={maxGap || 1}
                      label={`Gap ${row.gap}`}
                      intent="neutral"
                    />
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

<style lang="scss">
  @layer components {
    .compare-panel__body {
      min-height: 0;
      flex: 1 1 auto;
      overflow: auto;
    }
    .compare-panel__empty-state {
      display: grid;
      justify-items: start;
      gap: 10px;
      padding: 20px 16px;
    }
    .compare-panel__empty {
      margin: 0;
      color: var(--text-muted);
      font-size: var(--text-sm);
    }
    .compare-panel__scroll {
      min-width: 0;
    }
    .compare-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-size: var(--text-sm);
    }
    .compare-table th,
    .compare-table td {
      padding: 10px 12px;
      text-align: left;
      vertical-align: top;
      border-bottom: 1px solid var(--border-subtle);
    }
    .compare-table th {
      position: sticky;
      top: 0;
      z-index: 1;
      background: color-mix(in srgb, var(--bg-elevated) 98%, transparent);
      font-size: var(--text-xs);
      font-weight: 700;
      color: var(--text-muted);
      white-space: nowrap;
    }
    .compare-table__sort {
      border: 0;
      background: none;
      padding: 0;
      margin: 0;
      font: inherit;
      color: inherit;
      font-weight: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .compare-table__sort-ind {
      width: 10px;
      color: var(--text-faint);
    }
    .compare-table__name-col {
      min-width: 220px;
    }
    .compare-table__name-main {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .compare-table__open {
      border: 0;
      background: none;
      padding: 0;
      margin: 0;
      font: inherit;
      font-weight: 600;
      color: var(--text);
      cursor: pointer;
      text-align: left;
      text-decoration: underline;
      text-decoration-color: transparent;
    }
    .compare-table__open:hover {
      text-decoration-color: currentColor;
    }
    .compare-table__chip {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      padding: 2px 7px;
      border-radius: 999px;
      border: 1px solid var(--border);
      color: var(--text-muted);
      background: var(--bg-subtle);
    }
    .compare-table__chip--era {
      color: #0f766e;
      background: color-mix(in srgb, #14b8a6 10%, transparent);
      border-color: color-mix(in srgb, #14b8a6 25%, var(--border));
    }
    .compare-table__date {
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      color: var(--text-muted);
    }
    .compare-table__date-line {
      display: block;
    }
    .compare-table__date-line--end {
      opacity: 0.85;
    }
    .compare-table__metric {
      display: grid;
      gap: 4px;
      min-width: 110px;
    }
    .compare-table__metric-value {
      font-size: var(--text-xs);
      color: var(--text);
      font-variant-numeric: tabular-nums;
    }
    .compare-table__tags {
      display: flex;
      gap: 4px;
      flex-wrap: wrap;
    }
    .compare-table__tag {
      font-size: 10px;
      padding: 2px 6px;
      border-radius: 999px;
      background: var(--bg-subtle);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
    }
    .compare-table__muted {
      color: var(--text-faint);
    }
    .compare-table__desc-cell {
      min-width: 220px;
      max-width: 340px;
    }
    .compare-table__desc {
      margin: 0;
      color: var(--text-muted);
      font-size: var(--text-xs);
      line-height: 1.45;
    }
    .compare-table__actions-col {
      width: 44px;
      text-align: right;
    }
  }
</style>
