<script lang="ts">
  import { Tabs as BitsTabs } from 'bits-ui';
  import type { Snippet } from 'svelte';

  export interface TabItem {
    value: string;
    label: string;
  }
  interface Props {
    value?: string;
    items: TabItem[];
    ariaLabel: string;
    onValueChange?: (value: string) => void;
    class?: string;
  }
  let {
    value = $bindable(''),
    items,
    ariaLabel,
    onValueChange,
    class: className = '',
  }: Props = $props();
</script>

<BitsTabs.Root
  bind:value
  onValueChange={(v) => onValueChange?.(v)}
  class={`ui-tabs ${className}`.trim()}
>
  <BitsTabs.List class="ui-tabs__list" aria-label={ariaLabel}>
    {#each items as item (item.value)}
      <BitsTabs.Trigger value={item.value} class="ui-tabs__trigger">{item.label}</BitsTabs.Trigger>
    {/each}
  </BitsTabs.List>
</BitsTabs.Root>

<style lang="scss">
  @layer components {
    :global(.ui-tabs__list) {
      display: inline-flex;
      gap: var(--space-2);
      border-bottom: var(--border-w) solid var(--border);
    }
    :global(.ui-tabs__trigger) {
      padding: 10px 2px;
      border: 0;
      border-bottom: 2px solid transparent;
      background: transparent;
      color: var(--text-muted);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: var(--weight-medium);
      cursor: pointer;
    }
    :global(.ui-tabs__trigger[data-state='active']) {
      color: var(--text);
      border-bottom-color: var(--color-primary-solid);
    }
    :global(.ui-tabs__trigger:focus-visible) {
      outline: var(--focus-ring-width) solid var(--focus-ring-color);
      outline-offset: 2px;
    }
  }
</style>
