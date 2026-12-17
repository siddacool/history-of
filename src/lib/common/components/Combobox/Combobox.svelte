<script lang="ts">
  import { Combobox } from 'bits-ui';

  export interface ComboboxItem {
    value: string;
    label: string;
    description?: string;
  }

  interface Props {
    value?: string;
    items: ComboboxItem[];
    placeholder?: string;
    ariaLabel?: string;
    onSelect?: (value: string) => void;
  }

  let {
    value = $bindable(''),
    items,
    placeholder = 'Search...',
    ariaLabel = 'Search',
    onSelect,
  }: Props = $props();

  let searchValue = $state('');

  const filtered = $derived.by(() => {
    const q = searchValue.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.description ?? ''}`.toLowerCase().includes(q),
    );
  });
</script>

<Combobox.Root
  type="single"
  bind:value
  onOpenChange={(open) => {
    if (!open) searchValue = '';
  }}
  onValueChange={(v) => {
    if (v) onSelect?.(v);
  }}
>
  <div class="ui-combobox">
    <Combobox.Input
      class="ui-combobox__input"
      {placeholder}
      aria-label={ariaLabel}
      oninput={(e) => (searchValue = e.currentTarget.value)}
    />
    <Combobox.Trigger class="ui-combobox__trigger" aria-label="Open options">â–¾</Combobox.Trigger>
  </div>
  <Combobox.Portal>
    <Combobox.Content class="ui-combobox__content" sideOffset={6}>
      {#if filtered.length === 0}
        <div class="ui-combobox__empty">No matches</div>
      {:else}
        {#each filtered as item (item.value)}
          <Combobox.Item class="ui-combobox__item" value={item.value} label={item.label}>
            <span class="ui-combobox__item-label">{item.label}</span>
            {#if item.description}
              <span class="ui-combobox__item-desc">{item.description}</span>
            {/if}
          </Combobox.Item>
        {/each}
      {/if}
    </Combobox.Content>
  </Combobox.Portal>
</Combobox.Root>

<style lang="scss">
  @layer components {
    .ui-combobox {
      display: flex;
      align-items: center;
      border: 1px solid #b9ac99;
      border-radius: var(--radius-md);
      background: rgba(255, 250, 242, 0.96);
      overflow: hidden;
    }
    :global(.ui-combobox__input) {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: none;
      background: transparent;
      padding: 10px 12px;
      font: inherit;
      font-size: var(--text-sm);
      color: var(--text);
    }
    :global(.ui-combobox__trigger) {
      border: 0;
      border-inline-start: 1px solid #d8cfbf;
      background: transparent;
      padding: 0 10px;
      align-self: stretch;
      cursor: pointer;
      color: var(--text-muted);
    }
    :global(.ui-combobox__content) {
      z-index: var(--z-dropdown);
      background: #fffdf9;
      border: 1px solid #d8cfbf;
      border-radius: var(--radius-md);
      padding: 4px;
      box-shadow: 0 10px 24px rgba(47, 42, 37, 0.12);
      max-height: 280px;
      overflow: auto;
      min-width: var(--bits-combobox-anchor-width);
    }
    :global(.ui-combobox__item) {
      display: grid;
      gap: 2px;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: var(--text-sm);
    }
    :global(.ui-combobox__item[data-highlighted]) {
      background: var(--bg-muted);
    }
    .ui-combobox__item-label {
      color: var(--text);
    }
    .ui-combobox__item-desc {
      color: var(--text-faint);
      font-size: var(--text-xs);
    }
    .ui-combobox__empty {
      padding: 10px;
      font-size: var(--text-sm);
      color: var(--text-faint);
    }
  }
</style>
