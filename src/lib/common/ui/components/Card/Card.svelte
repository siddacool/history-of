<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { HTMLAttributes } from 'svelte/elements';

  interface Props extends HTMLAttributes<HTMLElement> {
    as?: 'div' | 'section' | 'aside' | 'article';
    class?: string;
    children?: Snippet;
  }

  let { as = 'div', class: className = '', children, ...rest }: Props = $props();
</script>

<svelte:element this={as} class={`ui-card ${className}`.trim()} {...rest}>
  {@render children?.()}
</svelte:element>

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
