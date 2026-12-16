<script lang="ts">
  import { Command, Dialog } from 'bits-ui';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';

  interface PaletteItem {
    kind: 'point' | 'era';
    id: string;
    label: string;
    meta: string;
  }

  interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: PaletteItem[];
    onSelect: (item: PaletteItem) => void;
    placeholder?: string;
    ariaLabel?: string;
    emptyText?: string;
  }

  let {
    open,
    onOpenChange,
    items,
    onSelect,
    placeholder = 'Search events and eras...',
    ariaLabel = 'Search timeline',
    emptyText = 'No matching events or eras.',
  }: Props = $props();
  let value = $state('');

  $effect(() => {
    if (open) value = '';
  });

  const eras = $derived(items.filter((i) => i.kind === 'era'));
  const points = $derived(items.filter((i) => i.kind === 'point'));

  function pick(item: PaletteItem) {
    onSelect(item);
    onOpenChange(false);
  }
</script>

<Dialog.Root {open} {onOpenChange}>
  <Dialog.Portal>
    <Dialog.Overlay class="hv-command__overlay" />
    <Dialog.Content class="hv-command__content" aria-label={ariaLabel}>
      <Command.Root class="hv-command" shouldFilter={true}>
        <div class="hv-command__input-wrap">
          <span class="hv-command__search-icon"><Icon role="search" size={16} /></span>
          <Command.Input class="hv-command__input" {placeholder} bind:value autofocus />
          <kbd class="hv-command__kbd">Esc</kbd>
        </div>
        <Command.List class="hv-command__list">
          <Command.Empty class="hv-command__empty">{emptyText}</Command.Empty>
          {#if eras.length > 0}
            <Command.Group>
              <Command.GroupHeading class="hv-command__heading">Eras</Command.GroupHeading>
              <Command.GroupItems>
                {#each eras as item (item.kind + ':' + item.id)}
                  <Command.Item
                    class="hv-command__item"
                    value={`${item.label} ${item.meta} ${item.id}`}
                    onSelect={() => pick(item)}
                  >
                    <span class="hv-command__mark is-era" aria-hidden="true"></span>
                    <span class="hv-command__main">
                      <span class="hv-command__label">{item.label}</span>
                      <span class="hv-command__meta">{item.meta}</span>
                    </span>
                    <span class="hv-command__kind">Era</span>
                  </Command.Item>
                {/each}
              </Command.GroupItems>
            </Command.Group>
          {/if}
          {#if points.length > 0}
            <Command.Group>
              <Command.GroupHeading class="hv-command__heading">Events</Command.GroupHeading>
              <Command.GroupItems>
                {#each points as item (item.kind + ':' + item.id)}
                  <Command.Item
                    class="hv-command__item"
                    value={`${item.label} ${item.meta} ${item.id}`}
                    onSelect={() => pick(item)}
                  >
                    <span class="hv-command__mark" aria-hidden="true"></span>
                    <span class="hv-command__main">
                      <span class="hv-command__label">{item.label}</span>
                      <span class="hv-command__meta">{item.meta}</span>
                    </span>
                    <span class="hv-command__kind">Event</span>
                  </Command.Item>
                {/each}
              </Command.GroupItems>
            </Command.Group>
          {/if}
        </Command.List>
      </Command.Root>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style lang="scss">
  @layer components {
    :global(.hv-command__overlay) {
      position: fixed;
      inset: 0;
      background: color-mix(in srgb, var(--bg) 35%, black 25%);
      z-index: 80;
    }
    :global(.hv-command__content) {
      position: fixed;
      left: 50%;
      top: min(12vh, 96px);
      transform: translateX(-50%);
      width: min(640px, calc(100vw - 24px));
      z-index: 81;
      border: 1px solid var(--border);
      border-radius: 14px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      box-shadow: 0 16px 48px var(--shadow-color-strong);
      overflow: hidden;
    }
    :global(.hv-command) {
      display: grid;
    }
    .hv-command__input-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 14px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .hv-command__search-icon {
      color: var(--text-muted);
      display: inline-flex;
      flex: none;
    }
    :global(.hv-command__input) {
      width: 100%;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--text);
      font: inherit;
      font-size: 14px;
      min-width: 0;
    }
    :global(.hv-command__input::placeholder) {
      color: var(--text-muted);
    }
    .hv-command__kbd {
      font: inherit;
      font-size: 11px;
      color: var(--text-muted);
      border: 1px solid var(--border);
      border-bottom-color: var(--border-strong);
      border-radius: 5px;
      padding: 1px 6px;
      background: var(--bg-ui);
      flex: none;
    }
    :global(.hv-command__list) {
      max-height: min(60vh, 420px);
      overflow: auto;
      padding: 8px;
    }
    :global(.hv-command__empty) {
      padding: 18px 12px;
      color: var(--text-muted);
      font-size: 13px;
      text-align: center;
    }
    :global(.hv-command__heading) {
      padding: 8px 10px 6px;
      font-size: 11px;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    :global(.hv-command__item) {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 9px 10px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: inherit;
      text-align: left;
      cursor: pointer;
      font: inherit;
    }
    :global(.hv-command__item[data-selected]) {
      background: var(--bg-ui-hover);
    }
    :global(.hv-command__item:active) {
      background: var(--bg-ui-active);
    }
    .hv-command__mark {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--timeline-event-color);
      flex: none;
    }
    .hv-command__mark.is-era {
      border-radius: 3px;
      background: var(--timeline-era-color);
    }
    .hv-command__main {
      min-width: 0;
      display: grid;
      gap: 2px;
      flex: 1;
    }
    .hv-command__label {
      font-size: 13px;
      font-weight: 500;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hv-command__meta {
      font-size: 11px;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hv-command__kind {
      font-size: 11px;
      color: var(--text-subtle);
      flex: none;
    }
  }
</style>
