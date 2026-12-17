<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import Select from '#lib/common/ui/components/Select/Select.svelte';
  import SearchInput from '#lib/common/ui/components/SearchInput/SearchInput.svelte';
  import Checkbox from '#lib/common/ui/components/Checkbox/Checkbox.svelte';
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
    <div class="admin-toolbar__search">
      <span class="admin-toolbar__label">Search</span>
      <SearchInput
        bind:value={search}
        placeholder="Search title, description, date, tag..."
        label="Search admin items"
      />
    </div>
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
      <Checkbox bind:checked={filterImportant} label="Important" />
      <Checkbox bind:checked={filterBookmarked} label="Bookmarked" />
      <Checkbox bind:checked={filterHasLink} label="Has link" />
      <Checkbox bind:checked={filterHasTags} label="Has tags" />
      <Checkbox bind:checked={filterUnsavedOnly} label="Unsaved only" />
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
      gap: var(--space-1-5);
      align-items: end;
      justify-content: space-between;
      flex-wrap: wrap;
      margin: 12px 0 16px;
    }
    .admin-toolbar__left {
      display: grid;
      gap: var(--space-1);
      min-width: 0;
    }
    .admin-toolbar__search {
      display: grid;
      gap: 4px;
      min-inline-size: min(320px, 100%);
    }
    .admin-toolbar__label,
    .admin-toolbar__sort-label {
      font-size: var(--text-xs);
      color: var(--text-muted);
    }
    .admin-toolbar__filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 12px;
      align-items: center;
    }
    .admin-toolbar__sort {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      flex-wrap: wrap;
    }
    .admin-toolbar__actions {
      display: flex;
      gap: var(--space-1);
      align-items: center;
      flex-wrap: wrap;
    }
    .admin-toolbar__selected {
      font-size: var(--text-xs);
      color: var(--text-muted);
    }
  }
</style>
