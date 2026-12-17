<script lang="ts">
  /* eslint-disable @typescript-eslint/no-explicit-any */
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import Badge from '#lib/common/ui/components/Badge/Badge.svelte';
  import type { PointEvent } from '#lib/events';
  interface Props {
    points: PointEvent[];
    virtualizer: any;
    scrollEl?: HTMLDivElement | null;
    selectedIds?: string[];
    sortMark: (col: string) => string;
    toggleSort: (col: any) => void;
    changeState: (item: PointEvent) => 'new' | 'edited' | null;
    fmtDate: (iso: string) => string;
    fmtDateTime: (iso: string) => string;
    onEdit: (point: PointEvent) => void;
    onDelete: (id: string) => void;
    onToggle?: (id: string, checked: boolean) => void;
    onToggleAll?: (checked: boolean) => void;
    onRename?: (id: string, title: string) => void;
    onToggleImportant?: (id: string) => void;
    onToggleBookmarked?: (id: string) => void;
    onDuplicate?: (item: any) => void;
    totalCount?: number;
    editHref?: (id: string) => string;
  }
  let {
    points,
    virtualizer,
    scrollEl = $bindable(null),
    selectedIds = [],
    sortMark,
    toggleSort,
    changeState,
    fmtDate,
    fmtDateTime,
    onEdit,
    onDelete,
    onToggle,
    onToggleAll,
    onRename,
    onToggleImportant,
    onToggleBookmarked,
    onDuplicate,
    totalCount = 0,
    editHref,
  }: Props = $props();
  const allSelected = $derived(
    points.length > 0 && points.every((p) => selectedIds.includes(p.id)),
  );
  let editingId = $state<string | null>(null);
  let editingTitle = $state('');
  let titleW = $state(240);
  let descW = $state(320);
  function startRename(point: PointEvent) {
    editingId = point.id;
    editingTitle = point.title;
  }
  function commitRename(point: PointEvent) {
    const t = editingTitle.trim();
    if (t && t !== point.title) onRename?.(point.id, t);
    editingId = null;
  }
  function startResize(kind: 'title' | 'desc', e: PointerEvent) {
    const startX = e.clientX;
    const start = kind === 'title' ? titleW : descW;
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    const onMove = (ev: PointerEvent) => {
      const next = Math.max(120, start + (ev.clientX - startX));
      if (kind === 'title') titleW = next;
      else descW = next;
    };
    const onUp = () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onUp);
    };
    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onUp);
  }
</script>

<div class="admin-table-wrap" style={`--col-title:${titleW}px; --col-desc:${descW}px;`}>
  <div class="admin-table__head admin-table__row admin-table__row--points">
    <label class="admin-table__check">
      <input
        type="checkbox"
        checked={allSelected}
        onchange={(e) => onToggleAll?.(e.currentTarget.checked)}
        aria-label="Select all events"
      />
    </label>
    <div class="admin-table__head-cell">
      <button type="button" class="admin-table__sort" onclick={() => toggleSort('title')}>
        Title{sortMark('title')}
      </button>
      <span
        class="admin-table__resize"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize title column"
        onpointerdown={(e) => startResize('title', e)}
      ></span>
    </div>
    <button type="button" class="admin-table__sort" onclick={() => toggleSort('date')}>
      Date{sortMark('date')}
    </button>
    <div class="admin-table__head-cell">
      <span class="admin-table__label">Description</span>
      <span
        class="admin-table__resize"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize description column"
        onpointerdown={(e) => startResize('desc', e)}
      ></span>
    </div>
    <button type="button" class="admin-table__sort" onclick={() => toggleSort('createdAt')}>
      Created{sortMark('createdAt')}
    </button>
    <button type="button" class="admin-table__sort" onclick={() => toggleSort('updatedAt')}>
      Updated{sortMark('updatedAt')}
    </button>
    <span class="admin-table__label">Flags</span>
    <span class="admin-table__label">Actions</span>
  </div>
  <div class="admin-table__body" bind:this={scrollEl}>
    <div style={`height: ${$virtualizer.getTotalSize()}px; position: relative;`}>
      {#each $virtualizer.getVirtualItems() as row (row.key)}
        {@const point = points[row.index]}
        {#if point}
          {@const change = changeState(point)}
          <div
            class="admin-table__row admin-table__row--points admin-table__row--virtual"
            data-changed={change ?? undefined}
            style={`position:absolute; top:0; left:0; width:100%; transform: translateY(${row.start}px);`}
          >
            <label class="admin-table__check">
              <input
                type="checkbox"
                checked={selectedIds.includes(point.id)}
                onchange={(e) => onToggle?.(point.id, e.currentTarget.checked)}
                aria-label={'Select ' + point.title}
              />
            </label>
            <div class="admin-table__cell admin-table__cell--title" title={point.title}>
              {#if change}<Badge
                  intent={change === 'new' ? 'success' : 'warning'}
                  variant="soft"
                  size="sm"
                >
                  {change === 'new' ? 'New' : 'Edited'}
                </Badge>{/if}
              {#if point.important}<Badge intent="primary" variant="soft" size="sm">
                  Important
                </Badge>{/if}
              {#if point.bookmarked}<Badge intent="neutral" variant="surface" size="sm">
                  Bookmark
                </Badge>{/if}
              {#if editingId === point.id}
                <input
                  class="admin-table__inline-input"
                  bind:value={editingTitle}
                  onblur={() => commitRename(point)}
                  onkeydown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitRename(point);
                    }
                    if (e.key === 'Escape') {
                      editingId = null;
                    }
                  }}
                />
              {:else}
                <button
                  type="button"
                  class="admin-table__title-text admin-table__title-text--btn"
                  onclick={() => startRename(point)}
                >
                  {point.title}
                </button>
              {/if}
            </div>
            <div class="admin-table__cell">{fmtDate(point.date)}</div>
            <div class="admin-table__cell admin-table__cell--desc" title={point.description ?? ''}>
              {point.description ?? ''}
            </div>
            <div class="admin-table__cell admin-table__cell--secondary" title={point.createdAt}>
              {fmtDateTime(point.createdAt)}
            </div>
            <div class="admin-table__cell admin-table__cell--secondary" title={point.updatedAt}>
              {fmtDateTime(point.updatedAt)}
            </div>
            <div class="admin-table__cell admin-table__cell--flags">
              <button
                type="button"
                class="admin-flag"
                class:is-on={!!point.important}
                aria-pressed={!!point.important}
                title="Toggle important"
                onclick={() => onToggleImportant?.(point.id)}
              >
                ★
              </button>
              <button
                type="button"
                class="admin-flag"
                class:is-on={!!point.bookmarked}
                aria-pressed={!!point.bookmarked}
                title="Toggle bookmark"
                onclick={() => onToggleBookmarked?.(point.id)}
              >
                ◆
              </button>
            </div>
            <div class="admin-table__cell admin-table__cell--actions">
              <!-- eslint-disable svelte/no-navigation-without-resolve -->
              {#if editHref}
                <a class="admin-table__link admin-table__link--edit" href={editHref(point.id)}>
                  Edit
                </a>
              {:else}
                <Button size="sm" variant="ghost" onclick={() => onEdit(point)}>Edit</Button>
              {/if}
              <Button size="sm" variant="ghost" onclick={() => onDuplicate?.(point)}>Copy</Button>
              {#if point.url}<a
                  class="admin-table__link"
                  href={point.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Link
                </a>{/if}
              <!-- eslint-enable svelte/no-navigation-without-resolve -->
              <Button size="sm" variant="danger" onclick={() => onDelete(point.id)}>Delete</Button>
            </div>
          </div>
        {/if}
      {/each}
    </div>
    {#if points.length === 0}
      <p class="admin-table__empty">
        {totalCount > 0
          ? 'No events match your filters.'
          : 'No events yet. Create one to get started.'}
      </p>
    {/if}
  </div>
</div>

<style lang="scss">
  @layer components {
    .admin-table-wrap {
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      overflow: hidden;
      background: var(--bg-elevated);
    }
    .admin-table__head {
      background: var(--bg-muted);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 2;
    }
    .admin-table__row {
      display: grid;
      gap: var(--space-1);
      align-items: center;
      padding: 8px 12px;
      border-bottom: 1px solid var(--border);
      min-height: 44px;
    }
    .admin-table__row:last-child {
      border-bottom: 0;
    }
    .admin-table__row--points {
      grid-template-columns:
        40px minmax(160px, var(--col-title, 240px)) minmax(120px, 0.9fr) minmax(
          180px,
          var(--col-desc, 320px)
        )
        minmax(110px, 0.8fr) minmax(110px, 0.8fr) minmax(84px, 0.5fr) minmax(190px, 1fr);
    }
    .admin-table__head-cell {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-width: 0;
    }
    .admin-table__resize {
      width: 8px;
      height: 20px;
      cursor: col-resize;
      border-right: 2px solid var(--border-subtle);
      flex: none;
      touch-action: none;
    }
    .admin-table__resize:hover {
      border-right-color: var(--border-strong);
    }
    .admin-table__check {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .admin-table__label,
    .admin-table__sort {
      font-size: var(--text-xs);
      font-weight: 700;
      color: var(--text-muted);
      text-align: left;
    }
    .admin-table__sort {
      border: 0;
      background: transparent;
      padding: 0;
      cursor: pointer;
      font: inherit;
    }
    .admin-table__cell {
      font-size: var(--text-sm);
      color: var(--text);
      min-width: 0;
    }
    .admin-table__cell--title {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      min-width: 0;
    }
    .admin-table__title-text,
    .admin-table__cell--secondary {
      color: var(--text-muted);
      font-size: var(--text-xs);
    }
    .admin-table__cell--desc {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .admin-table__title-text--btn {
      border: 0;
      background: none;
      padding: 0;
      font: inherit;
      color: inherit;
      cursor: text;
      text-align: left;
      min-width: 0;
    }
    .admin-table__inline-input {
      width: 100%;
      min-width: 0;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      padding: 4px 6px;
      font: inherit;
      font-size: var(--text-sm);
      color: var(--text);
      background: var(--bg);
    }
    .admin-table__cell--actions {
      display: flex;
      gap: var(--space-1);
      flex-wrap: wrap;
    }

    .admin-table__body {
      max-height: 60vh;
      overflow: auto;
    }
    .admin-table__empty {
      padding: 16px 12px;
      margin: 0;
      color: var(--text-muted);
      font-size: var(--text-sm);
    }
  }
</style>
