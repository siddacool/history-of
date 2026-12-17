<script lang="ts">
  import type { Snippet } from 'svelte';
  interface Props {
    class?: string;
    children?: Snippet;
  }
  let { class: className = '', children }: Props = $props();
</script>

<div class={`ui-table-wrap ${className}`.trim()}>
  <table class="ui-table">{@render children?.()}</table>
</div>

<style lang="scss">
  @layer components {
    .ui-table-wrap {
      width: 100%;
      overflow: auto;
      border: var(--border-w) solid var(--border);
      border-radius: var(--radius-lg);
      background: var(--bg-elevated);
    }
    .ui-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-size: var(--text-sm);
    }
    .ui-table :global(th),
    .ui-table :global(td) {
      padding: 10px 12px;
      text-align: left;
      border-bottom: var(--border-w) solid var(--border-subtle);
      vertical-align: middle;
    }
    .ui-table :global(th) {
      font-size: var(--text-xs);
      font-weight: var(--weight-semibold);
      color: var(--text-muted);
      background: var(--bg-subtle);
      position: sticky;
      top: 0;
      z-index: 1;
    }
    .ui-table :global(tbody tr:hover) {
      background: var(--bg-ui-hover);
    }
    .ui-table :global(tbody tr:last-child td) {
      border-bottom: 0;
    }
  }
</style>
