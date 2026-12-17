<script lang="ts">
  import { DropdownMenu as DM } from 'bits-ui';
  import type { Snippet } from 'svelte';

  export interface MenuItem {
    value: string;
    label: string;
    disabled?: boolean;
    danger?: boolean;
  }
  interface Props {
    trigger: Snippet;
    items: MenuItem[];
    onSelect?: (value: string) => void;
  }
  let { trigger, items, onSelect }: Props = $props();
</script>

<DM.Root>
  <DM.Trigger>
    {#snippet child({ props })}
      <span {...props} class="ui-menu__trigger">{@render trigger()}</span>
    {/snippet}
  </DM.Trigger>
  <DM.Portal>
    <DM.Content sideOffset={6} class="ui-menu__content">
      {#each items as item (item.value)}
        <DM.Item
          class={`ui-menu__item ${item.danger ? 'ui-menu__item--danger' : ''}`}
          disabled={item.disabled}
          onSelect={() => onSelect?.(item.value)}
        >
          {item.label}
        </DM.Item>
      {/each}
    </DM.Content>
  </DM.Portal>
</DM.Root>

<style lang="scss">
  @layer components {
    .ui-menu__trigger {
      display: inline-flex;
    }
    :global(.ui-menu__content) {
      z-index: var(--z-dropdown);
      min-width: 180px;
      padding: var(--space-05);
      border-radius: var(--radius-md);
      border: var(--border-w) solid var(--border);
      background: var(--bg-elevated);
      box-shadow: var(--shadow-2);
    }
    :global(.ui-menu__item) {
      display: flex;
      align-items: center;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      font-size: var(--text-sm);
      color: var(--text);
      cursor: pointer;
      outline: none;
    }
    :global(.ui-menu__item[data-highlighted]) {
      background: var(--bg-ui-hover);
    }
    :global(.ui-menu__item[data-disabled]) {
      opacity: 0.5;
      pointer-events: none;
    }
    :global(.ui-menu__item--danger) {
      color: var(--color-danger-text);
    }
  }
</style>
