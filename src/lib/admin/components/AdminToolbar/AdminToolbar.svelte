<script lang="ts">
  import Button from "#lib/common/ui/components/Button/Button.svelte";
  import Icon from "#lib/common/ui/components/icons/Icon.svelte";
  import IconButton from "#lib/common/ui/components/IconButton/IconButton.svelte";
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
    <div class="admin-toolbar__search-wrap">
      <input type="search" bind:value={search} placeholder="Search title, description, date..." class="admin-toolbar__search-input" />
      {#if search}
        <IconButton label="Clear search" size="sm" variant="ghost" onclick={() => (search = "")}><Icon name="close" size={14} /></IconButton>
      {/if}
    </div>
  </label>
  <div class="admin-toolbar__actions">
    <Button size="sm" onclick={onUndo} disabled={!canUndo}><Icon name="undo" size={15}/>Undo</Button>
    <Button size="sm" onclick={onRedo} disabled={!canRedo}><Icon name="redo" size={15}/>Redo</Button>
    {#if selectedCount > 0}
      <span class="admin-toolbar__selected">{selectedCount} selected</span>
      <Button size="sm" variant="danger" onclick={onDeleteSelected}><Icon name="trash" size={15}/>Delete selected</Button>
      <Button size="sm" variant="ghost" onclick={onClearSelection}>Clear</Button>
    {/if}
    {#if activeTab === "points"}
      <Button size="sm" variant="primary" onclick={onCreatePoint}><Icon name="plus" size={15}/>Create event</Button>
    {:else}
      <Button size="sm" variant="primary" onclick={onCreateEra}><Icon name="plus" size={15}/>Create era</Button>
    {/if}
  </div>
</div>

<style lang="scss">
  @layer components {
    .admin-toolbar { display: flex; gap: 12px; align-items: end; justify-content: space-between; flex-wrap: wrap; margin: 12px 0 16px; }
    .admin-toolbar__search { display: grid; gap: 4px; font-size: 13px; color: var(--text-muted); min-inline-size: min(320px, 100%); }
    .admin-toolbar__search-wrap { display:flex; align-items:center; border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-elevated); padding-right: 6px; }
    .admin-toolbar__search-input { flex:1; min-width:0; border:0; padding: 10px 12px; font: inherit; font-size:14px; color: var(--text); background: transparent; outline:none; }
    .admin-toolbar__search-input::-webkit-search-cancel-button, .admin-toolbar__search-input::-webkit-search-decoration { -webkit-appearance:none; appearance:none; display:none; }
    .admin-toolbar__clear { border:0; background:transparent; color:var(--text-muted); display:inline-flex; align-items:center; justify-content:center; padding:4px; cursor:pointer; border-radius:6px; }
    .admin-toolbar__actions { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
    .admin-toolbar__selected { font-size: 12px; color: var(--text-muted); }
    .admin-page__button { border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-muted); color: var(--text); padding: 10px 14px; font: inherit; font-size: 13px; cursor: pointer; }
    .admin-page__button:disabled { opacity: 0.5; cursor: default; }
    .admin-page__button--danger { color: var(--danger-text); border-color: var(--danger-border); background: var(--danger-bg); }
  }
</style>
