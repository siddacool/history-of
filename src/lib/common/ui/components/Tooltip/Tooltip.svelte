<script lang="ts">
  import { Tooltip as BitsTooltip } from 'bits-ui';
  import type { Snippet } from 'svelte';

  interface Props {
    text: string;
    side?: 'top' | 'bottom' | 'left' | 'right';
    delayDuration?: number;
    children: Snippet;
  }
  let { text, side = 'top', delayDuration = 300, children }: Props = $props();
</script>

<BitsTooltip.Provider>
  <BitsTooltip.Root {delayDuration}>
    <BitsTooltip.Trigger>
      {#snippet child({ props })}
        <span {...props} class="ui-tooltip__trigger-wrap">{@render children()}</span>
      {/snippet}
    </BitsTooltip.Trigger>
    <BitsTooltip.Portal>
      <BitsTooltip.Content {side} sideOffset={8} class="ui-tooltip__content">
        {text}
      </BitsTooltip.Content>
    </BitsTooltip.Portal>
  </BitsTooltip.Root>
</BitsTooltip.Provider>

<style lang="scss">
  @layer components {
    .ui-tooltip__trigger-wrap {
      display: inline-flex;
    }
    :global(.ui-tooltip__content) {
      z-index: var(--z-tooltip);
      background: var(--text);
      color: var(--bg);
      font-size: var(--text-xs);
      font-weight: var(--weight-medium);
      padding: 6px 9px;
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-2);
      max-width: 260px;
    }
  }
</style>
