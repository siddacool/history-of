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
      border: 1px solid var(--border);
      border-radius: 10px;
      flex-wrap: nowrap;
    }
    :global(.ui-segmented__trigger) {
      white-space: nowrap;
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-muted);
      background: transparent;
      border: 1px solid transparent;
      border-radius: 7px;
      min-height: 32px;
      padding: 0 12px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
    }
    :global(.ui-segmented__trigger:hover) {
      color: var(--text);
    }
    :global(.ui-segmented__trigger[data-state='active']) {
      background: var(--bg-elevated);
      color: var(--text);
      border-color: var(--focus);
      box-shadow: 0 1px 2px var(--shadow-color);
      font-weight: 600;
    }
    :global(.ui-segmented__trigger:focus-visible) {
      outline: 2px solid var(--focus);
      outline-offset: 2px;
    }
  }
</style>
