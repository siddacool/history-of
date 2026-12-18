<script lang="ts">
  import type { CompareColKey } from '../../../logic/compare-panel';

  interface Props {
    colDefs: { key: CompareColKey; label: string }[];
    visibleCols: Record<CompareColKey, boolean>;
    onToggle: (key: CompareColKey) => void;
  }

  let { colDefs, visibleCols, onToggle }: Props = $props();
</script>

<div class="compare-panel__toolbar">
  <div class="compare-panel__cols" aria-label="Show columns">
    {#each colDefs as col (col.key)}
      <button
        type="button"
        class="compare-panel__col-toggle"
        class:is-on={visibleCols[col.key]}
        aria-pressed={visibleCols[col.key]}
        onclick={() => onToggle(col.key)}
      >
        {col.label}
      </button>
    {/each}
  </div>
</div>

<style lang="scss">
  @layer components {
    .compare-panel__toolbar {
      padding: 8px 16px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .compare-panel__cols {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .compare-panel__col-toggle {
      border: 1px solid var(--border);
      background: var(--bg-subtle);
      color: var(--text-muted);
      border-radius: 999px;
      padding: 4px 10px;
      font: inherit;
      font-size: var(--text-xs);
      cursor: pointer;
    }
    .compare-panel__col-toggle.is-on {
      background: var(--color-primary-soft-bg);
      color: var(--color-primary-soft-fg);
      border-color: var(--color-primary-outline);
    }
  }
</style>
