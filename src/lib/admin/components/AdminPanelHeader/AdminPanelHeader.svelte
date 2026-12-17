<script lang="ts">
  interface Props {
    activeTab: 'points' | 'eras';
    totalChanges: number;
    lastSavedAt: string | null;
    sourceMode: 'local' | 'remote' | 'github';
    statusKind: 'idle' | 'loading' | 'saving' | 'saved' | 'error';
    onOpenConnection: () => void;
    onSave: () => void;
  }

  let {
    activeTab,
    totalChanges,
    lastSavedAt,
    sourceMode,
    statusKind,
    onOpenConnection,
    onSave,
  }: Props = $props();

  function fmtDateTime(value: string | null | undefined): string {
    if (!value) return '-';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
</script>

<header class="admin-topbar">
  <div class="admin-topbar__inner">
    <div class="admin-topbar__left">
      <span class="admin-topbar__brand">Admin</span>
      <span class="admin-topbar__sep">/</span>
      <span class="admin-topbar__section">{activeTab === 'points' ? 'Events' : 'Eras'}</span>
      {#if totalChanges > 0}
        <span class="admin-topbar__pending">{totalChanges} unsaved</span>
      {:else if lastSavedAt}
        <span class="admin-topbar__saved">Saved {fmtDateTime(lastSavedAt)}</span>
      {/if}
    </div>
    <div class="admin-topbar__right">
      {#if sourceMode === 'github'}
        <button
          type="button"
          class="admin-page__button admin-page__button--secondary"
          onclick={onOpenConnection}
        >
          Connection
        </button>
      {/if}
      <button
        type="button"
        class="admin-page__button"
        onclick={onSave}
        disabled={statusKind === 'saving' || statusKind === 'loading'}
      >
        {totalChanges > 0 ? `Save timeline (${totalChanges})` : 'Save timeline'}
      </button>
    </div>
  </div>
</header>

<style lang="scss">
  @layer components {
    .admin-topbar {
      position: sticky;
      top: 0;
      z-index: var(--z-sticky);
      background: color-mix(in srgb, var(--bg) 92%, transparent);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }
    .admin-topbar__inner {
      max-width: 1600px;
      margin: 0 auto;
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
    }
    .admin-topbar__left {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      min-width: 0;
    }
    .admin-topbar__brand {
      font-size: var(--text-lg);
      font-weight: 700;
      color: var(--text);
      letter-spacing: 0.01em;
    }
    .admin-topbar__sep {
      color: var(--text-faint);
    }
    .admin-topbar__section {
      font-size: var(--text-md);
      color: var(--text-muted);
    }
    .admin-topbar__saved {
      font-size: var(--text-xs);
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
    }
    .admin-topbar__pending {
      font-size: var(--text-xs);
      font-weight: 600;
      color: var(--accent-text);
      background: var(--accent-bg);
      border: 1px solid var(--accent-border);
      border-radius: var(--radius-full);
      padding: 2px 10px;
    }
    .admin-topbar__right {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      flex-wrap: wrap;
    }
    .admin-page__button {
      height: 36px;
      padding: 0 14px;
      border-radius: var(--radius-md);
      border: 1px solid var(--color-primary);
      background: var(--color-primary);
      color: var(--color-primary-contrast);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
    }
    .admin-page__button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .admin-page__button--secondary {
      background: transparent;
      color: var(--text);
      border-color: var(--border);
    }
    @media (max-width: 700px) {
      .admin-topbar__inner {
        padding: 10px 12px;
        flex-wrap: wrap;
      }
    }
  }
</style>
