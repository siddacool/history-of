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
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      box-shadow: 0 2px 8px var(--shadow-color);
      overflow: hidden;
    }
    .ui-button-group :global(.ui-btn) {
      border: 0;
      border-radius: 0;
      box-shadow: none;
      background: transparent;
    }
    .ui-button-group :global(.ui-btn + .ui-btn),
    .ui-button-group :global(.ui-btn + .ui-icon-btn),
    .ui-button-group :global(.ui-icon-btn + .ui-btn),
    .ui-button-group :global(.ui-icon-btn + .ui-icon-btn) {
      border-left: 1px solid var(--border);
    }
    .ui-button-group :global(.ui-btn:hover) {
      background: var(--bg-muted);
    }
  }
</style>
