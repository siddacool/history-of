<script lang="ts">
  import type { Snippet } from 'svelte';
  interface Props {
    class?: string;
    children?: Snippet;
  }
  let { class: className = '', children }: Props = $props();
</script>

<kbd class={`ui-kbd ${className}`.trim()}>{@render children?.()}</kbd>

<style lang="scss">
  @layer components {
    .ui-kbd {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 20px;
      padding: 2px 6px;
      border-radius: 4px;
      border: var(--border-w) solid var(--border);
      border-bottom-color: var(--border-strong);
      background: var(--bg-subtle);
      color: var(--text-muted);
      font-family: var(--font-sans);
      font-size: var(--text-2xs);
      font-weight: var(--weight-medium);
      line-height: 1.2;
      box-shadow: 0 1px 0 var(--border);
    }
  }
</style>
