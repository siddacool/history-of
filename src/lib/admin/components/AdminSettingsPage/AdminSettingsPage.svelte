<script lang="ts">
  import Card from '#lib/common/ui/components/Card/Card.svelte';
  import ThemeControl from '#lib/common/components/ThemeControl/ThemeControl.svelte';
  import MotionControl from '#lib/common/components/MotionControl/MotionControl.svelte';
  import Button from '#lib/common/ui/components/Button/Button.svelte';

  interface Props {
    sourceLabel: string;
    sourceMode: 'local' | 'remote' | 'github';
    onExportJson: () => void;
    onExportCsv: () => void;
    onImportFile: (file: File) => void | Promise<void>;
    onOpenConnection: () => void;
  }

  let {
    sourceLabel,
    sourceMode,
    onExportJson,
    onExportCsv,
    onImportFile,
    onOpenConnection,
  }: Props = $props();
</script>

<div class="admin-settings">
  <div class="admin-settings__head">
    <h1 class="admin-settings__title">Settings</h1>
    <p class="admin-settings__sub">Workspace preferences and data actions.</p>
  </div>

  <Card class="admin-settings__card">
    <div class="admin-settings__section">
      <h2 class="admin-settings__section-title">Appearance</h2>
      <p class="admin-settings__hint">Theme and motion preferences for this device.</p>
      <div class="admin-settings__controls">
        <ThemeControl />
        <MotionControl />
      </div>
    </div>
  </Card>

  <Card class="admin-settings__card">
    <div class="admin-settings__section">
      <h2 class="admin-settings__section-title">Data</h2>
      <p class="admin-settings__hint">Global export/import for the timeline dataset.</p>
      <p class="admin-settings__source">Source: {sourceLabel}</p>
      <div class="admin-settings__actions">
        <Button variant="outline" onclick={onExportJson}>Export JSON</Button>
        <Button variant="outline" onclick={onExportCsv}>Export CSV</Button>
        <label class="admin-settings__file">
          <span class="admin-settings__file-label">Import JSON</span>
          <input
            type="file"
            accept="application/json,.json"
            onchange={(e) => {
              const f = e.currentTarget.files?.[0];
              if (f) void onImportFile(f);
              e.currentTarget.value = '';
            }}
          />
        </label>
        {#if sourceMode === 'github'}
          <Button variant="outline" onclick={onOpenConnection}>Connection</Button>
        {/if}
      </div>
    </div>
  </Card>
</div>

<style lang="scss">
  @layer components {
    .admin-settings__head {
      margin-bottom: 16px;
    }
    .admin-settings__title {
      margin: 0;
      font-size: 28px;
      color: var(--text);
    }
    .admin-settings__sub {
      margin: 6px 0 0;
      color: var(--text-muted);
      font-size: var(--text-sm);
    }
    :global(.admin-settings__card) {
      margin-bottom: 16px;
    }
    .admin-settings__section {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .admin-settings__section-title {
      margin: 0;
      font-size: var(--text-lg);
      color: var(--text);
    }
    .admin-settings__hint,
    .admin-settings__source {
      margin: 0;
      color: var(--text-muted);
      font-size: var(--text-sm);
    }
    .admin-settings__controls {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      align-items: flex-start;
    }
    .admin-settings__actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      align-items: center;
    }
    .admin-settings__file {
      position: relative;
      display: inline-flex;
    }
    .admin-settings__file-label {
      display: inline-flex;
      align-items: center;
      height: 40px;
      padding: 0 14px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      background: var(--bg-muted);
      color: var(--text);
      font-size: var(--text-sm);
      cursor: pointer;
    }
    .admin-settings__file input {
      position: absolute;
      inset: 0;
      opacity: 0;
      cursor: pointer;
    }
  }
</style>
