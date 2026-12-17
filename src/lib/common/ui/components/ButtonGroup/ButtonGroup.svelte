<script lang="ts">
  import type { Snippet } from 'svelte';
  interface Props {
    class?: string;
    children?: Snippet;
  }
  let { class: className = '', children }: Props = $props();
</script>

<div class={`ui-button-group ${className}`.trim()} role="group">
  {@render children?.()}
</div>

<style lang="scss">
  @layer components {
    .ui-button-group {
      display: inline-flex;
      background: var(--bg-elevated);
      border: var(--border-w) solid var(--border-strong);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-1);
      overflow: hidden;
    }
    .ui-button-group :global(.ui-btn) {
      border: 0;
      border-radius: 0;
      box-shadow: none;
      background: transparent;
    }
    .ui-button-group :global(.ui-btn + .ui-btn) {
      border-left: var(--border-w) solid var(--border);
    }
    .ui-button-group :global(.ui-btn:hover:not(:disabled)) {
      background: var(--bg-ui-hover);
    }
  }
</style>
