<script lang="ts">
  interface Props {
    search?: string;
    activeTab: "points" | "eras";
    onCreatePoint: () => void;
    onCreateEra: () => void;
  }
  let { search = $bindable(""), activeTab, onCreatePoint, onCreateEra }: Props = $props();
</script>

<div class="admin-toolbar">
  <label class="admin-toolbar__search">
    <span>Search</span>
    <input type="search" bind:value={search} placeholder="Search title, description, date..." />
  </label>
  {#if activeTab === "points"}
    <button type="button" class="admin-page__button" onclick={onCreatePoint}>+ Create event</button>
  {:else}
    <button type="button" class="admin-page__button" onclick={onCreateEra}>+ Create era</button>
  {/if}
</div>

<style lang="scss">
  @layer components {
    .admin-toolbar { display: flex; gap: 12px; align-items: end; justify-content: space-between; flex-wrap: wrap; margin: 12px 0 16px; }
    .admin-toolbar__search { display: grid; gap: 4px; font-size: 13px; color: var(--text-muted); min-inline-size: min(320px, 100%); }
    .admin-toolbar__search input { border: 1px solid var(--border-strong); border-radius: 8px; padding: 10px 12px; font: inherit; color: var(--text); background: var(--bg-elevated); }
    .admin-page__button { border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-muted); color: var(--text); padding: 10px 14px; font: inherit; font-size: 13px; cursor: pointer; }
  }
</style>
