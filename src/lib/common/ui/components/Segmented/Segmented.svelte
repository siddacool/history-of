<script lang="ts">
  import { Tabs as BitsTabs } from 'bits-ui';
  import type { Snippet } from 'svelte';

  export interface SegmentedItem {
    value: string;
    label: string;
  }

  interface Props {
    value?: string;
    items: SegmentedItem[];
    ariaLabel: string;
    onValueChange?: (value: string) => void;
    /** Custom content for each option. Receives the item. Defaults to text label. */
    item?: Snippet<[SegmentedItem]>;
    class?: string;
  }

  let {
    value = $bindable(''),
    items,
    ariaLabel,
    onValueChange,
    item,
    class: className = '',
  }: Props = $props();
</script>

<BitsTabs.Root
  bind:value
  onValueChange={(v) => onValueChange?.(v)}
  class={`ui-segmented ${className}`.trim()}
>
  <BitsTabs.List class="ui-segmented__list" aria-label={ariaLabel}>
    {#each items as it (it.value)}
      <BitsTabs.Trigger value={it.value} class="ui-segmented__trigger">
        {#if item}
          {@render item(it)}
        {:else}
          <span>{it.label}</span>
        {/if}
      </BitsTabs.Trigger>
    {/each}
  </BitsTabs.List>
</BitsTabs.Root>

<style lang="scss">
  @layer components {
    :global(.ui-segmented__list) {
      display: inline-flex;
      gap: 2px;
      padding: 3px;
      background: var(--bg-muted);
      border: var(--border-w) solid var(--border);
      border-radius: var(--radius-md);
      flex-wrap: nowrap;
    }
    :global(.ui-segmented__trigger) {
      white-space: nowrap;
      font: inherit;
      font-size: var(--text-sm);
      font-weight: var(--weight-medium);
      color: var(--text-muted);
      background: transparent;
      border: var(--border-w) solid transparent;
      border-radius: var(--radius-sm);
      min-height: 32px;
      padding: 0 var(--control-px-sm);
      display: inline-flex;
      align-items: center;
      gap: var(--space-05);
      cursor: pointer;
    }
    :global(.ui-segmented__trigger:hover) {
      color: var(--text);
    }
    :global(.ui-segmented__trigger[data-state='active']) {
      background: var(--bg-elevated);
      color: var(--text);
      border-color: var(--focus-ring-color);
      box-shadow: var(--shadow-1);
      font-weight: var(--weight-semibold);
    }
    :global(.ui-segmented__trigger:focus-visible) {
      outline: var(--focus-ring-width) solid var(--focus-ring-color);
      outline-offset: var(--focus-ring-offset);
    }
  }
</style>
