<script lang="ts">
  interface Props {
    eventsCount: number;
    erasCount: number;
    importantCount: number;
    bookmarkedCount: number;
    unsavedCount: number;
  }

  let { eventsCount, erasCount, importantCount, bookmarkedCount, unsavedCount }: Props = $props();
</script>

<div class="admin-stats" aria-label="Stats">
  <div class="admin-stat">
    <span class="admin-stat__value">{eventsCount}</span>
    <span class="admin-stat__label">Events</span>
  </div>
  <div class="admin-stat">
    <span class="admin-stat__value">{erasCount}</span>
    <span class="admin-stat__label">Eras</span>
  </div>
  <div class="admin-stat">
    <span class="admin-stat__value">{importantCount}</span>
    <span class="admin-stat__label">Important</span>
  </div>
  <div class="admin-stat">
    <span class="admin-stat__value">{bookmarkedCount}</span>
    <span class="admin-stat__label">Bookmarked</span>
  </div>
  <div class="admin-stat">
    <span class="admin-stat__value">{unsavedCount}</span>
    <span class="admin-stat__label">Unsaved</span>
  </div>
</div>

<style lang="scss">
  @layer components {
    .admin-stats {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: var(--space-1);
    }
    .admin-stat {
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      background: var(--bg-elevated);
      padding: var(--space-1-5);
      display: grid;
      gap: 4px;
    }
    .admin-stat__value {
      font-size: var(--text-xl);
      font-weight: 700;
      color: var(--text);
      font-variant-numeric: tabular-nums;
    }
    .admin-stat__label {
      font-size: var(--text-xs);
      color: var(--text-muted);
    }
    @media (max-width: 800px) {
      .admin-stats {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  }
</style>
