<script lang="ts">
  interface Props {
    appBase: string;
    activeTab: 'points' | 'eras';
    pointCount: number;
    eraCount: number;
    pointChanges: number;
    eraChanges: number;
  }
  let { appBase, activeTab, pointCount, eraCount, pointChanges, eraChanges }: Props = $props();
</script>

<div class="admin-tabs">
  <div class="admin-tabs__list" aria-label="Timeline data">
    <!-- eslint-disable svelte/no-navigation-without-resolve -->
    <a
      href={`${appBase}/admin/events`}
      class="admin-tabs__trigger"
      data-active={activeTab === 'points' ? 'true' : undefined}
    >
      Events <span class="admin-tabs__count">{pointCount}</span>
      {#if pointChanges > 0}<span class="admin-tabs__dirty">{pointChanges}</span>{/if}
    </a>
    <a
      href={`${appBase}/admin/eras`}
      class="admin-tabs__trigger"
      data-active={activeTab === 'eras' ? 'true' : undefined}
    >
      Eras <span class="admin-tabs__count">{eraCount}</span>
      {#if eraChanges > 0}<span class="admin-tabs__dirty">{eraChanges}</span>{/if}
    </a>
    <!-- eslint-enable svelte/no-navigation-without-resolve -->
  </div>
</div>

<style lang="scss">
  @layer components {
    .admin-tabs__list {
      display: inline-flex;
      gap: var(--space-1);
      flex-wrap: wrap;
    }
    .admin-tabs__trigger {
      border: var(--border-w) solid var(--border-strong);
      background: var(--bg-elevated);
      color: var(--text);
      border-radius: var(--radius-full);
      padding: 10px 14px;
      font: inherit;
      font-size: var(--text-sm);
      cursor: pointer;
      text-decoration: none;
    }
    .admin-tabs__trigger[data-active='true'] {
      background: var(--bg-ui-active);
      font-weight: var(--weight-semibold);
      border-color: var(--focus-ring-color);
    }
    .admin-tabs__count,
    .admin-tabs__dirty {
      margin-inline-start: 6px;
      font-size: var(--text-xs);
      color: var(--text-muted);
    }
  }
</style>
