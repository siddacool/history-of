<script lang="ts">
  import { startColumnResize } from '../../logic/table-resize';
  /* eslint-disable @typescript-eslint/no-explicit-any */
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import Badge from '#lib/common/ui/components/Badge/Badge.svelte';
  import Checkbox from '#lib/common/ui/components/Checkbox/Checkbox.svelte';
  import type { EraEvent } from '#lib/events';
  interface Props {
    eras: EraEvent[];
    virtualizer: any;
    scrollEl?: HTMLDivElement | null;
    selectedIds?: string[];
    sortMark: (col: string) => 'asc' | 'desc' | '';
    toggleSort: (col: any) => void;
    changeState: (item: EraEvent) => 'new' | 'edited' | null;
    fmtDate: (iso: string) => string;
    fmtDateTime: (iso: string) => string;
    onEdit: (era: EraEvent) => void;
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
    eras,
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
  const allSelected = $derived(eras.length > 0 && eras.every((e) => selectedIds.includes(e.id)));
  let editingId = $state<string | null>(null);
  let editingTitle = $state('');
  let titleW = $state(240);
  let descW = $state(280);
  function startRename(era: EraEvent) {
    editingId = era.id;
    editingTitle = era.title;
  }
  function commitRename(era: EraEvent) {
    const t = editingTitle.trim();
    if (t && t !== era.title) onRename?.(era.id, t);
    editingId = null;
  }
  function startResize(kind: 'title' | 'desc', e: PointerEvent) {
    startColumnResize(e, kind === 'title' ? titleW : descW, (next) => {
      if (kind === 'title') titleW = next;
      else descW = next;
    });
  }
</script>

<div class="admin-table-wrap" style={`--col-title:${titleW}px; --col-desc:${descW}px;`}>
  <div class="admin-table__head admin-table__row admin-table__row--eras">
    <div class="admin-table__check">
      <Checkbox
        checked={allSelected}
        ariaLabel="Select all eras"
        onCheckedChange={(v) => onToggleAll?.(v)}
      />
    </div>
    <div class="admin-table__head-cell">
      <button type="button" class="admin-table__sort" onclick={() => toggleSort('title')}>
        <span>Title</span>
        <span class="admin-table__sort-icon" class:is-active={sortMark('title') !== ''}>
          <Icon name={sortMark('title') === 'asc' ? 'chevron-up' : 'chevron-down'} size={14} />
        </span>
      </button>
      <span
        class="admin-table__resize"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize title column"
        onpointerdown={(e) => startResize('title', e)}
      ></span>
    </div>
    <button type="button" class="admin-table__sort" onclick={() => toggleSort('start')}>
      <span>Start</span>
      <span class="admin-table__sort-icon" class:is-active={sortMark('start') !== ''}>
        <Icon name={sortMark('start') === 'asc' ? 'chevron-up' : 'chevron-down'} size={14} />
      </span>
    </button>
    <button type="button" class="admin-table__sort" onclick={() => toggleSort('end')}>
      <span>End</span>
      <span class="admin-table__sort-icon" class:is-active={sortMark('end') !== ''}>
        <Icon name={sortMark('end') === 'asc' ? 'chevron-up' : 'chevron-down'} size={14} />
      </span>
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
      <span>Created</span>
      <span class="admin-table__sort-icon" class:is-active={sortMark('createdAt') !== ''}>
        <Icon name={sortMark('createdAt') === 'asc' ? 'chevron-up' : 'chevron-down'} size={14} />
      </span>
    </button>
    <button type="button" class="admin-table__sort" onclick={() => toggleSort('updatedAt')}>
      <span>Updated</span>
      <span class="admin-table__sort-icon" class:is-active={sortMark('updatedAt') !== ''}>
        <Icon name={sortMark('updatedAt') === 'asc' ? 'chevron-up' : 'chevron-down'} size={14} />
      </span>
    </button>
    <span class="admin-table__label">Flags</span>
    <span class="admin-table__label">Actions</span>
  </div>
  <div class="admin-table__body" bind:this={scrollEl}>
    <div style={`height: ${$virtualizer.getTotalSize()}px; position: relative;`}>
      {#each $virtualizer.getVirtualItems() as row (row.key)}
        {@const era = eras[row.index]}
        {#if era}
          {@const change = changeState(era)}
          <div
            class="admin-table__row admin-table__row--eras admin-table__row--virtual"
            data-changed={change ?? undefined}
            style={`position:absolute; top:0; left:0; width:100%; transform: translateY(${row.start}px);`}
          >
            <label class="admin-table__check">
              <input
                type="checkbox"
                checked={selectedIds.includes(era.id)}
                onchange={(e) => onToggle?.(era.id, e.currentTarget.checked)}
                aria-label={'Select ' + era.title}
              />
            </label>
            <div class="admin-table__cell admin-table__cell--title" title={era.title}>
              {#if change}<Badge
                  intent={change === 'new' ? 'success' : 'warning'}
                  variant="soft"
                  size="sm"
                >
                  {change === 'new' ? 'New' : 'Edited'}
                </Badge>{/if}
              {#if editingId === era.id}
                <input
                  class="admin-table__inline-input"
                  bind:value={editingTitle}
                  onblur={() => commitRename(era)}
                  onkeydown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      commitRename(era);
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
                  onclick={() => startRename(era)}
                >
                  {era.title}
                </button>
              {/if}
            </div>
            <div class="admin-table__cell">{fmtDate(era.start)}</div>
            <div class="admin-table__cell">{fmtDate(era.end)}</div>
            <div class="admin-table__cell admin-table__cell--desc" title={era.description ?? ''}>
              {era.description ?? ''}
            </div>
            <div class="admin-table__cell admin-table__cell--secondary" title={era.createdAt}>
              {fmtDateTime(era.createdAt)}
            </div>
            <div class="admin-table__cell admin-table__cell--secondary" title={era.updatedAt}>
              {fmtDateTime(era.updatedAt)}
            </div>
            <div class="admin-table__cell admin-table__cell--flags">
              <IconButton
                label="Toggle important"
                size="sm"
                variant="ghost"
                pressed={!!era.important}
                class={era.important ? 'admin-flag-btn is-on is-important' : 'admin-flag-btn'}
                onclick={() => onToggleImportant?.(era.id)}
              >
                <Icon name="star" size={16} />
              </IconButton>
              <IconButton
                label="Toggle bookmark"
                size="sm"
                variant="ghost"
                pressed={!!era.bookmarked}
                class={era.bookmarked ? 'admin-flag-btn is-on is-bookmark' : 'admin-flag-btn'}
                onclick={() => onToggleBookmarked?.(era.id)}
              >
                <Icon name="bookmark" size={16} />
              </IconButton>
            </div>
            <div class="admin-table__cell admin-table__cell--actions">
              <!-- eslint-disable svelte/no-navigation-without-resolve -->
              {#if editHref}
                <a class="admin-icon-link" href={editHref(era.id)} title="Edit" aria-label="Edit">
                  <Icon name="edit" size={16} />
                </a>
              {:else}
                <IconButton label="Edit" size="sm" variant="ghost" onclick={() => onEdit(era)}>
                  <Icon name="edit" size={16} />
                </IconButton>
              {/if}
              <IconButton
                label="Duplicate"
                size="sm"
                variant="ghost"
                onclick={() => onDuplicate?.(era)}
              >
                <Icon name="copy" size={16} />
              </IconButton>
              {#if era.url}
                <a
                  class="admin-icon-link"
                  href={era.url}
                  target="_blank"
                  rel="noreferrer"
                  title="Open link"
                  aria-label="Open link"
                >
                  <Icon name="link" size={16} />
                </a>
              {/if}
              <!-- eslint-enable svelte/no-navigation-without-resolve -->
              <IconButton
                label="Delete"
                size="sm"
                variant="ghost"
                class="admin-icon-danger"
                onclick={() => onDelete(era.id)}
              >
                <Icon name="trash" size={16} />
              </IconButton>
            </div>
          </div>
        {/if}
      {/each}
    </div>
    {#if eras.length === 0}
      <p class="admin-table__empty">
        {totalCount > 0 ? 'No eras match your filters.' : 'No eras yet. Create one to get started.'}
      </p>
    {/if}
  </div>
</div>

<style lang="scss">
  @layer components {
    .admin-table-wrap {
      border: 0;
      border-radius: 0;
      overflow: hidden;
      background: transparent;
    }
    .admin-table__head {
      background: color-mix(in srgb, var(--bg-subtle) 70%, transparent);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 2;
    }
    .admin-table__row {
      display: grid;
      gap: var(--space-2);
      align-items: center;
      padding: 10px 16px;
      border-bottom: 1px solid var(--border);
      min-height: 48px;
      font-size: var(--text-sm);
    }
    .admin-table__row:last-child {
      border-bottom: 0;
    }
    .admin-table__row--eras {
      grid-template-columns:
        40px minmax(160px, var(--col-title, 240px)) minmax(110px, 0.7fr) minmax(110px, 0.7fr)
        minmax(160px, var(--col-desc, 280px)) minmax(110px, 0.7fr) minmax(110px, 0.7fr) minmax(
          84px,
          0.5fr
        )
        minmax(190px, 1fr);
    }
    .admin-table__head-cell {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      min-width: 0;
      position: relative;
      padding-right: 10px;
      color: var(--text-muted);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .admin-table__resize {
      width: 8px;
      height: 20px;
      cursor: col-resize;
      border-right: 1px solid var(--border);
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

    .admin-table__cell--flags {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .admin-table__cell--actions {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: nowrap;
    }
    :global(.ui-icon-btn.admin-flag-btn.is-important) {
      color: var(--amber-11);
      background: var(--amber-a3);
      border-color: transparent;
    }
    :global(.ui-icon-btn.admin-flag-btn.is-bookmark) {
      color: var(--color-primary-text);
      background: var(--color-primary-soft-bg);
      border-color: transparent;
    }
    :global(.admin-icon-danger:hover) {
      color: var(--color-danger-text);
      background: var(--color-danger-soft-bg);
    }
    .admin-icon-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;
      color: var(--text-muted);
      text-decoration: none;
      flex: 0 0 auto;
    }
    .admin-icon-link:hover {
      background: var(--bg-subtle);
      color: var(--text);
      border-color: var(--border);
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
