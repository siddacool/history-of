<script lang="ts">
  import { Command, Dialog } from 'bits-ui';
  import { SvelteMap } from 'svelte/reactivity';
  import Icon from '../icons/Icon.svelte';
  import Kbd from '../Kbd/Kbd.svelte';

  export interface CommandPaletteItem {
    kind: string;
    id: string;
    label: string;
    meta?: string;
    group?: string;
  }

  interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: CommandPaletteItem[];
    onSelect: (item: CommandPaletteItem) => void;
    placeholder?: string;
    ariaLabel?: string;
    emptyText?: string;
  }

  let {
    open,
    onOpenChange,
    items,
    onSelect,
    placeholder = 'Search...',
    ariaLabel = 'Command palette',
    emptyText = 'No results.',
  }: Props = $props();
  let value = $state('');

  $effect(() => {
    if (open) value = '';
  });

  const groups = $derived.by(() => {
    const map = new SvelteMap<string, CommandPaletteItem[]>();
    for (const item of items) {
      const g = item.group ?? 'Items';
      const arr = map.get(g) ?? [];
      arr.push(item);
      map.set(g, arr);
    }
    return Array.from(map.entries()).map(([name, list]) => ({ name, list }));
  });

  function pick(item: CommandPaletteItem) {
    onSelect(item);
    onOpenChange(false);
  }
</script>

<Dialog.Root {open} {onOpenChange}>
  <Dialog.Portal>
    <Dialog.Overlay class="ui-command__overlay" />
    <Dialog.Content class="ui-command__content" aria-label={ariaLabel}>
      <Command.Root class="ui-command" shouldFilter={true}>
        <div class="ui-command__input-wrap">
          <span class="ui-command__search-icon"><Icon role="search" size={16} /></span>
          <Command.Input class="ui-command__input" {placeholder} bind:value autofocus />
          <Kbd>Esc</Kbd>
        </div>
        <Command.List class="ui-command__list">
          <Command.Empty class="ui-command__empty">{emptyText}</Command.Empty>
          {#each groups as group (group.name)}
            <Command.Group>
              <Command.GroupHeading class="ui-command__heading">{group.name}</Command.GroupHeading>
              <Command.GroupItems>
                {#each group.list as item (item.kind + ':' + item.id)}
                  <Command.Item
                    class="ui-command__item"
                    value={`${item.label} ${item.meta ?? ''} ${item.id}`}
                    onSelect={() => pick(item)}
                  >
                    <span
                      class={`ui-command__mark ${item.kind === 'era' ? 'is-era' : ''}`}
                      aria-hidden="true"
                    ></span>
                    <span class="ui-command__main">
                      <span class="ui-command__label">{item.label}</span>
                      {#if item.meta}<span class="ui-command__meta">{item.meta}</span>{/if}
                    </span>
                    <span class="ui-command__kind">
                      {item.kind === 'era' ? 'Era' : item.kind === 'point' ? 'Event' : item.kind}
                    </span>
                  </Command.Item>
                {/each}
              </Command.GroupItems>
            </Command.Group>
          {/each}
        </Command.List>
      </Command.Root>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style lang="scss">
  @layer components {
    :global(.ui-command__overlay) {
      position: fixed;
      inset: 0;
      background: var(--overlay);
      backdrop-filter: blur(2px);
      z-index: var(--z-overlay);
    }
    :global(.ui-command__content) {
      position: fixed;
      left: 50%;
      top: min(12vh, 96px);
      transform: translateX(-50%);
      width: min(720px, calc(100vw - 24px));
      z-index: var(--z-modal);
      padding: 0;
      border: 0;
      background: transparent;
    }
    :global(.ui-command) {
      background: var(--bg-elevated);
      border: var(--border-w) solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-3);
      overflow: hidden;
    }
    .ui-command__input-wrap {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      padding: var(--space-1-5) 14px;
      border-bottom: var(--border-w) solid var(--border-subtle);
    }
    .ui-command__search-icon {
      color: var(--text-muted);
      display: flex;
    }
    :global(.ui-command__input) {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--text);
      font: inherit;
      font-size: var(--text-md);
    }
    :global(.ui-command__input::placeholder) {
      color: var(--text-muted);
    }
    :global(.ui-command__list) {
      max-height: min(60vh, 420px);
      overflow: auto;
      padding: 8px;
    }
    :global(.ui-command__empty) {
      padding: 18px 12px;
      color: var(--text-muted);
      font-size: var(--text-sm);
      text-align: center;
    }
    :global(.ui-command__heading) {
      padding: 8px 10px 6px;
      font-size: var(--text-2xs);
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    :global(.ui-command__item) {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 10px;
      border-radius: var(--radius-md);
      cursor: pointer;
      outline: none;
    }
    :global(.ui-command__item[data-selected]) {
      background: var(--bg-ui);
    }
    .ui-command__mark {
      width: 8px;
      height: 8px;
      border-radius: var(--radius-full);
      background: var(--timeline-point);
      flex: none;
    }
    .ui-command__mark.is-era {
      border-radius: 2px;
      background: var(--timeline-era-color);
    }
    .ui-command__main {
      min-width: 0;
      display: grid;
      gap: 2px;
      flex: 1;
    }
    .ui-command__label {
      font-size: var(--text-md);
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ui-command__meta {
      font-size: var(--text-xs);
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ui-command__kind {
      font-size: var(--text-2xs);
      color: var(--text-muted);
      border: var(--border-w) solid var(--border);
      border-radius: var(--radius-full);
      padding: 2px 8px;
      flex: none;
    }
  }
</style>
