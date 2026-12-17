<script lang="ts">
  import { Separator as BitsSeparator } from 'bits-ui';
  interface Props {
    orientation?: 'horizontal' | 'vertical';
    decorative?: boolean;
    class?: string;
  }
  let { orientation = 'horizontal', decorative = true, class: className = '' }: Props = $props();
</script>

<BitsSeparator.Root
  {orientation}
  {decorative}
  class={`ui-separator ui-separator--${orientation} ${className}`.trim()}
/>

<style lang="scss">
  @layer components {
    :global(.ui-separator--horizontal) {
      width: 100%;
      height: var(--border-w);
      background: var(--border);
      flex: none;
    }
    :global(.ui-separator--vertical) {
      width: var(--border-w);
      align-self: stretch;
      background: var(--border);
      flex: none;
    }
  }
</style>
