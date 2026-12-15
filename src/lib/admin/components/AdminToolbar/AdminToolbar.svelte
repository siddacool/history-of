<script lang="ts">
  interface Props {
    search?: string;
    activeTab: "points" | "eras";
    selectedCount?: number;
    canUndo?: boolean;
    canRedo?: boolean;
    onCreatePoint: () => void;
    onCreateEra: () => void;
    onDeleteSelected?: () => void;
    onClearSelection?: () => void;
    onUndo?: () => void;
    onRedo?: () => void;
  }
  let { search = $bindable(""), activeTab, selectedCount = 0, canUndo = false, canRedo = false, onCreatePoint, onCreateEra, onDeleteSelected, onClearSelection, onUndo, onRedo }: Props = $props();
</script>

<div class="admin-toolbar">
  <label class="admin-toolbar__search">
    <span>Search</span>
    <input type="search" bind:value={search} placeholder="Search title, description, date..." />
  </label>
  <div class="admin-toolbar__actions">
    <button type="button" class="admin-page__button" onclick={onUndo} disabled={!canUndo}>Undo</button>
    <button type="button" class="admin-page__button" onclick={onRedo} disabled={!canRedo}>Redo</button>
    {#if selectedCount > 0}
      <span class="admin-toolbar__selected">{selectedCount} selected</span>
      <button type="button" class="admin-page__button admin-page__button--danger" onclick={onDeleteSelected}>Delete selected</button>
      <button type="button" class="admin-page__button" onclick={onClearSelection}>Clear</button>
    {/if}
    {#if activeTab === "points"}
      <button type="button" class="admin-page__button" onclick={onCreatePoint}>+ Create event</button>
    {:else}
      <button type="button" class="admin-page__button" onclick={onCreateEra}>+ Create era</button>
    {/if}
  </div>
</div>

<style lang="scss">
  @layer components {
    .admin-toolbar { display: flex; gap: 12px; align-items: end; justify-content: space-between; flex-wrap: wrap; margin: 12px 0 16px; }
    .admin-toolbar__search { display: grid; gap: 4px; font-size: 13px; color: var(--text-muted); min-inline-size: min(320px, 100%); }
    .admin-toolbar__search input { border: 1px solid var(--border-strong); border-radius: 8px; padding: 10px 12px; font: inherit; color: var(--text); background: var(--bg-elevated); }
    .admin-toolbar__actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .admin-toolbar__selected { font-size: 12px; color: var(--text-muted); }
    .admin-page__button { border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-muted); color: var(--text); padding: 10px 14px; font: inherit; font-size: 13px; cursor: pointer; }
    .admin-page__button:disabled { opacity: 0.5; cursor: default; }
    .admin-page__button--danger { color: var(--danger-text); border-color: var(--danger-border); background: var(--danger-bg); }
  }
</style>
