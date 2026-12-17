<script lang="ts">
  import type { Snippet } from 'svelte';
  interface Props {
    class?: string;
    children?: Snippet;
  }
  let { class: className = '', children }: Props = $props();
</script>

<div class={`ui-card ${className}`.trim()}>{@render children?.()}</div>

<style lang="scss">
  @layer components {
    .ui-card {
      background: var(--bg-elevated);
      border: var(--border-w) solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-1);
      color: var(--text);
    }
  }
</style>
