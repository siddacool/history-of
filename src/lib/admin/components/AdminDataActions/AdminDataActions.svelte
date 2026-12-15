<script lang="ts">
  import Button from "#lib/common/ui/components/Button/Button.svelte";
  import Icon from "#lib/common/ui/components/icons/Icon.svelte";
  interface Props {
    onExportJson: () => void;
    onExportCsv: () => void;
    onImportFile: (file: File) => void;
  }
  let { onExportJson, onExportCsv, onImportFile }: Props = $props();
  let fileInput = $state<HTMLInputElement | null>(null);
</script>

<div class="admin-data-actions">
  <Button size="sm" onclick={onExportJson}><Icon name="download" size={15}/>Export JSON</Button>
  <Button size="sm" onclick={onExportCsv}><Icon name="download" size={15}/>Export CSV</Button>
  <Button size="sm" onclick={() => fileInput?.click()}>Import JSON</Button>
  <input bind:this={fileInput} type="file" accept="application/json,.json" class="admin-data-actions__file" onchange={(e) => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (file) onImportFile(file);
    input.value = '';
  }} />
</div>

<style lang="scss">
  @layer components {
    .admin-data-actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .admin-page__button { border: 1px solid var(--border-strong); border-radius: 8px; background: var(--bg-muted); color: var(--text); padding: 10px 14px; font: inherit; font-size: 13px; cursor: pointer; }
    .admin-data-actions__file { display: none; }
  }
</style>
