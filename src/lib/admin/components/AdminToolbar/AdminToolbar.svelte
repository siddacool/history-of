<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import SearchInput from '#lib/common/ui/components/SearchInput/SearchInput.svelte';
  import Checkbox from '#lib/common/ui/components/Checkbox/Checkbox.svelte';

  interface Props {
    search?: string;
    selectedCount?: number;
    canUndo?: boolean;
    canRedo?: boolean;
    filterImportant?: boolean;
    filterBookmarked?: boolean;
    filterHasLink?: boolean;
    filterHasTags?: boolean;
    filterUnsavedOnly?: boolean;
    onDeleteSelected?: () => void;
    onClearSelection?: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
  }

  let {
    search = $bindable(''),
    selectedCount = 0,
    canUndo = false,
    canRedo = false,
    filterImportant = $bindable(false),
    filterBookmarked = $bindable(false),
    filterHasLink = $bindable(false),
    filterHasTags = $bindable(false),
    filterUnsavedOnly = $bindable(false),
    onDeleteSelected,
    onClearSelection,
    onUndo,
    onRedo,
  }: Props = $props();
</script>

<div class="admin-toolbar">
  <div class="admin-toolbar__left">
    <div class="admin-toolbar__search">
      <SearchInput
        bind:value={search}
        placeholder="Search title, description, date, tag..."
        label="Search admin items"
      />
    </div>
    <div class="admin-toolbar__filters" aria-label="Filters">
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
  </div>
</div>

<style lang="scss">
  @layer components {
    .admin-toolbar {
      display: flex;
      gap: var(--space-2);
      align-items: flex-end;
      justify-content: space-between;
      flex-wrap: wrap;
      padding: 16px 16px 14px;
      border-bottom: 1px solid var(--border);
      margin: 0;
    }
    .admin-toolbar__left {
      display: flex;
      gap: var(--space-2);
      align-items: flex-end;
      flex-wrap: wrap;
      min-width: 0;
    }
    .admin-toolbar__search {
      min-inline-size: min(320px, 100%);
    }
    .admin-toolbar__filters {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 14px;
      align-items: center;
      padding-bottom: 2px;
    }
    .admin-toolbar__actions {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
      margin-left: auto;
    }
    .admin-toolbar__selected {
      font-size: var(--text-xs);
      color: var(--text-muted);
    }
  }
</style>
