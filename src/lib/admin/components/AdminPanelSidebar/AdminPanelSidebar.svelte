<script lang="ts">
  interface Props {
    appBase: string;
    activeTab: 'points' | 'eras';
    sourceMode: 'local' | 'remote' | 'github';
    onExportJson: () => void;
    onExportCsv: () => void;
    onImportFile: (file: File) => void | Promise<void>;
    onOpenConnection: () => void;
  }

  let {
    appBase,
    activeTab,
    sourceMode,
    onExportJson,
    onExportCsv,
    onImportFile,
    onOpenConnection,
  }: Props = $props();
</script>

<aside class="admin-sidebar" aria-label="Admin sections">
  <p class="admin-sidebar__label">Workspace</p>
  <!-- eslint-disable svelte/no-navigation-without-resolve -->
  <a
    class="admin-sidebar__link"
    class:is-active={activeTab === 'points'}
    href="{appBase}/admin/events"
  >
    Events
  </a>
  <a class="admin-sidebar__link" class:is-active={activeTab === 'eras'} href="{appBase}/admin/eras">
    Eras
  </a>
  <!-- eslint-enable svelte/no-navigation-without-resolve -->
  <p class="admin-sidebar__label">Data</p>
  <button type="button" class="admin-sidebar__link" onclick={onExportJson}>Export JSON</button>
  <button type="button" class="admin-sidebar__link" onclick={onExportCsv}>Export CSV</button>
  <label class="admin-sidebar__link admin-sidebar__link--file">
    Import JSON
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
    <button type="button" class="admin-sidebar__link" onclick={onOpenConnection}>Connection</button>
  {/if}
</aside>

<style lang="scss">
  @layer components {
    .admin-sidebar {
      border-right: 1px solid var(--border);
      background: var(--bg);
      padding: 14px 10px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 0;
    }
    .admin-sidebar__label {
      margin: 10px 10px 4px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-faint);
    }
    .admin-sidebar__label:first-child {
      margin-top: 4px;
    }
    .admin-sidebar__link {
      display: block;
      width: 100%;
      text-align: left;
      padding: 8px 10px;
      border: 0;
      border-radius: var(--radius-sm);
      background: transparent;
      color: var(--text-muted);
      font: inherit;
      font-size: var(--text-sm);
      text-decoration: none;
      cursor: pointer;
    }
    .admin-sidebar__link:hover {
      background: var(--bg-subtle);
      color: var(--text);
    }
    .admin-sidebar__link.is-active {
      background: var(--color-primary-soft, #ececec);
      color: var(--text);
      font-weight: 600;
    }
    .admin-sidebar__link--file input {
      display: none;
    }
    @media (max-width: 980px) {
      .admin-sidebar {
        border-right: 0;
        border-bottom: 1px solid var(--border);
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        padding: 10px 12px;
      }
      .admin-sidebar__label {
        width: 100%;
        margin: 4px 6px;
      }
      .admin-sidebar__link {
        width: auto;
      }
    }
  }
</style>
