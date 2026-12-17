<script lang="ts">
  import type { Snippet } from 'svelte';
  interface Props {
    class?: string;
    children?: Snippet;
  }
  let { class: className = '', children }: Props = $props();
</script>

<thead class={`ui-table__head ${className}`.trim()}>{@render children?.()}</thead>
