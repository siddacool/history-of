<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Select from '#lib/common/ui/components/Select/Select.svelte';
  interface Props {
    search?: string;
    activeTab: 'points' | 'eras';
    selectedCount?: number;
    canUndo?: boolean;
    canRedo?: boolean;
    filterImportant?: boolean;
    filterBookmarked?: boolean;
    filterHasLink?: boolean;
    filterHasTags?: boolean;
    filterUnsavedOnly?: boolean;
    sortKey?: string;
    sortDir?: 'asc' | 'desc';
    onCreatePoint: () => void;
    onCreateEra: () => void;
    onDeleteSelected?: () => void;
    onClearSelection?: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
    onSortKeyChange?: (v: string) => void;
    onSortDirChange?: (v: string) => void;
  }
  let {
    search = $bindable(''),
    activeTab,
    selectedCount = 0,
    canUndo = false,
    canRedo = false,
    filterImportant = $bindable(false),
    filterBookmarked = $bindable(false),
    filterHasLink = $bindable(false),
    filterHasTags = $bindable(false),
    filterUnsavedOnly = $bindable(false),
    sortKey = 'createdAt',
    sortDir = 'desc',
    onCreatePoint,
    onCreateEra,
    onDeleteSelected,
    onClearSelection,
    onUndo,
    onRedo,
    onSortKeyChange,
    onSortDirChange,
  }: Props = $props();

  const pointSortOptions = [
    { value: 'createdAt', label: 'Created' },
    { value: 'updatedAt', label: 'Updated' },
    { value: 'date', label: 'Date' },
    { value: 'title', label: 'Title' },
  ];
  const eraSortOptions = [
    { value: 'createdAt', label: 'Created' },
    { value: 'updatedAt', label: 'Updated' },
    { value: 'start', label: 'Start' },
    { value: 'end', label: 'End' },
    { value: 'title', label: 'Title' },
  ];
</script>

<div class="admin-toolbar">
  <div class="admin-toolbar__left">
    <label class="admin-toolbar__search">
      <span>Search</span>
      <div class="admin-toolbar__search-wrap">
        <input
          type="search"
          bind:value={search}
          placeholder="Search title, description, date, tag..."
          class="admin-toolbar__search-input"
        />
        {#if search}
          <IconButton label="Clear search" size="sm" variant="ghost" onclick={() => (search = '')}>
            <Icon name="close" size={14} />
          </IconButton>
        {/if}
      </div>
    </label>
    <div class="admin-toolbar__filters" aria-label="Filters">
      <div class="admin-toolbar__sort">
        <span class="admin-toolbar__sort-label">Sort</span>
        <Select
          value={sortKey}
          options={activeTab === 'points' ? pointSortOptions : eraSortOptions}
          ariaLabel="Sort by"
          onValueChange={(v) => onSortKeyChange?.(v)}
        />
        <Select
          value={sortDir}
          options={[
            { value: 'desc', label: 'Desc' },
            { value: 'asc', label: 'Asc' },
          ]}
          ariaLabel="Sort direction"
          onValueChange={(v) => onSortDirChange?.(v as 'asc' | 'desc')}
        />
      </div>
      <label class="admin-filter">
        <input type="checkbox" bind:checked={filterImportant} /> Important
      </label>
      <label class="admin-filter">
        <input type="checkbox" bind:checked={filterBookmarked} /> Bookmarked
      </label>
      <label class="admin-filter">
        <input type="checkbox" bind:checked={filterHasLink} /> Has link
      </label>
      <label class="admin-filter">
        <input type="checkbox" bind:checked={filterHasTags} /> Has tags
      </label>
      <label class="admin-filter">
        <input type="checkbox" bind:checked={filterUnsavedOnly} /> Unsaved only
      </label>
    </div>
  </div>
  <div class="admin-toolbar__actions">
    <Button size="sm" onclick={onUndo} disabled={!canUndo}>
      <Icon name="undo" size={15} />Undo
    </Button>
    <Button size="sm" onclick={onRedo} disabled={!canRedo}>
      <Icon name="redo" size={15} />Redo
    </Button>
    {#if selectedCount > 0}
      <span class="admin-toolbar__selected">{selectedCount} selected</span>
      <Button size="sm" variant="danger" onclick={onDeleteSelected}>
        <Icon name="trash" size={15} />Delete selected
      </Button>
      <Button size="sm" variant="ghost" onclick={onClearSelection}>Clear</Button>
    {/if}
    {#if activeTab === 'points'}
      <Button size="sm" variant="primary" onclick={onCreatePoint}>
        <Icon name="plus" size={15} />Create event
      </Button>
    {:else}
      <Button size="sm" variant="primary" onclick={onCreateEra}>
        <Icon name="plus" size={15} />Create era
      </Button>
    {/if}
  </div>
</div>

<style lang="scss">
  @layer components {
    .admin-toolbar {
      display: flex;
      gap: 12px;
      align-items: end;
      justify-content: space-between;
      flex-wrap: wrap;
      margin: 12px 0 16px;
    }
    .admin-toolbar__left {
      display: grid;
      gap: 10px;
      min-width: 0;
    }
    .admin-toolbar__search {
      display: grid;
      gap: 4px;
      font-size: 13px;
      color: var(--text-muted);
      min-inline-size: min(320px, 100%);
    }
    .admin-toolbar__search-wrap {
      display: flex;
      align-items: center;
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      background: var(--bg-elevated);
      padding-right: 6px;
    }
    .admin-toolbar__search-input {
      flex: 1;
      min-width: 0;
      border: 0;
      padding: 10px 12px;
      font: inherit;
      font-size: 14px;
      color: var(--text);
      background: transparent;
      outline: none;
    }
    .admin-toolbar__search-input::-webkit-search-cancel-button,
    .admin-toolbar__search-input::-webkit-search-decoration {
      -webkit-appearance: none;
      appearance: none;
      display: none;
    }
    .admin-toolbar__filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 12px;
      align-items: center;
    }
    .admin-filter {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      color: var(--text-muted);
      cursor: pointer;
    }
    .admin-filter input {
      margin: 0;
    }
    .admin-toolbar__actions {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
    }
    .admin-toolbar__selected {
      font-size: 12px;
      color: var(--text-muted);
    }
  }
</style>
