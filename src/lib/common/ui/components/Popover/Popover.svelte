<script lang="ts">
  import { Popover as BitsPopover } from 'bits-ui';
  import type { Snippet } from 'svelte';

  interface Props {
    open?: boolean;
    trigger: Snippet;
    children?: Snippet;
    side?: 'top' | 'bottom' | 'left' | 'right';
  }
  let { open = $bindable(false), trigger, children, side = 'bottom' }: Props = $props();
</script>

<BitsPopover.Root bind:open>
  <BitsPopover.Trigger>
    {#snippet child({ props })}
      <span {...props} class="ui-popover__trigger">{@render trigger()}</span>
    {/snippet}
  </BitsPopover.Trigger>
  <BitsPopover.Portal>
    <BitsPopover.Content {side} sideOffset={8} class="ui-popover__content">
      {@render children?.()}
    </BitsPopover.Content>
  </BitsPopover.Portal>
</BitsPopover.Root>

<style lang="scss">
  @layer components {
    .ui-popover__trigger {
      display: inline-flex;
    }
    :global(.ui-popover__content) {
      z-index: var(--z-dropdown);
      min-width: 180px;
      padding: var(--space-1);
      border-radius: var(--radius-md);
      border: var(--border-w) solid var(--border);
      background: var(--bg-elevated);
      box-shadow: var(--shadow-2);
      color: var(--text);
    }
  }
</style>
