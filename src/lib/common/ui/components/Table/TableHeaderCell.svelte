<script lang="ts">
  import type { Snippet } from 'svelte';
  interface Props {
    class?: string;
    children?: Snippet;
    scope?: 'col' | 'row';
  }
  let { class: className = '', children, scope = 'col' }: Props = $props();
</script>

<th class={`ui-table__th ${className}`.trim()} {scope}>{@render children?.()}</th>
