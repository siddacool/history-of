<script lang="ts">
  import { Tabs as BitsTabs } from "bits-ui";
  import type { Snippet } from "svelte";

  interface TabItem {
    value: string;
    label: string;
    icon?: Snippet;
  }
  interface Props {
    value?: string;
    items: TabItem[];
    ariaLabel: string;
    onValueChange?: (value: string) => void;
    class?: string;
  }
  let { value = $bindable(""), items, ariaLabel, onValueChange, class: className = "" }: Props = $props();
</script>

<BitsTabs.Root bind:value onValueChange={(v) => onValueChange?.(v)} class={`ui-tabs ${className}`.trim()}>
  <BitsTabs.List class="ui-tabs__list" aria-label={ariaLabel}>
    {#each items as item (item.value)}
      <BitsTabs.Trigger value={item.value} class="ui-tabs__trigger">
        {#if item.icon}{@render item.icon()}{/if}
        <span>{item.label}</span>
      </BitsTabs.Trigger>
    {/each}
  </BitsTabs.List>
</BitsTabs.Root>

<style lang="scss">
  @layer components {
    :global(.ui-tabs__list) {
      display: inline-flex;
      gap: 2px;
      padding: 3px;
      background: var(--bg-muted);
      border: 1px solid var(--border);
      border-radius: 10px;
      flex-wrap: nowrap;
    }
    :global(.ui-tabs__trigger) { white-space: nowrap;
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
    :global(.ui-tabs__trigger:hover) { color: var(--text); }
    :global(.ui-tabs__trigger[data-state="active"]) {
      background: var(--bg-elevated);
      color: var(--text);
      border-color: var(--border-strong);
      box-shadow: 0 1px 2px var(--shadow-color);
      font-weight: 600;
    }
    :global(.ui-tabs__trigger:focus-visible) { outline: 2px solid var(--focus); outline-offset: 2px; }
  }
</style>
