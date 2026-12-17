<script lang="ts">
  import type { Snippet } from 'svelte';
  interface Props {
    open?: boolean;
    side?: 'right' | 'left';
    class?: string;
    children?: Snippet;
  }
  let { open = true, side = 'right', class: className = '', children }: Props = $props();
</script>

{#if open}
  <aside class={`ui-side-panel ui-side-panel--${side} ${className}`.trim()}>
    {@render children?.()}
  </aside>
{/if}

<style lang="scss">
  @layer components {
    :global(.ui-side-panel) {
      min-block-size: 0;
      overflow: auto;
      padding: var(--space-2);
      background: var(--bg-elevated);
      display: grid;
      gap: var(--space-1);
      align-content: start;
    }
    :global(.ui-side-panel--right) {
      border-inline-start: var(--border-w) solid var(--border);
    }
    :global(.ui-side-panel--left) {
      border-inline-end: var(--border-w) solid var(--border);
    }
    @container (max-width: 900px) {
      :global(.ui-side-panel--right),
      :global(.ui-side-panel--left) {
        border-inline: 0;
        border-top: var(--border-w) solid var(--border);
        max-block-size: min(38vh, 280px);
      }
    }
  }
</style>
