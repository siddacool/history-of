<script lang="ts">
  import { Select as BitsSelect } from 'bits-ui';
  import Icon from '../icons/Icon.svelte';

  interface Option {
    value: string;
    label: string;
  }
  interface Props {
    value: string;
    options: Option[];
    placeholder?: string;
    ariaLabel?: string;
    onValueChange?: (value: string) => void;
  }
  let {
    value = $bindable(''),
    options,
    placeholder = 'Select...',
    ariaLabel,
    onValueChange,
  }: Props = $props();
  const selectedLabel = $derived(options.find((o) => o.value === value)?.label ?? placeholder);
</script>

<BitsSelect.Root
  type="single"
  {value}
  onValueChange={(v) => {
    value = v;
    onValueChange?.(v);
  }}
  items={options}
>
  <BitsSelect.Trigger class="ui-select__trigger" aria-label={ariaLabel}>
    <span class="ui-select__label">{selectedLabel}</span>
    <Icon role="chevronDown" size={14} />
  </BitsSelect.Trigger>
  <BitsSelect.Portal>
    <BitsSelect.Content class="ui-select__content" sideOffset={6}>
      <BitsSelect.Viewport class="ui-select__viewport">
        {#each options as opt (opt.value)}
          <BitsSelect.Item value={opt.value} label={opt.label} class="ui-select__item">
            {#snippet children({ selected })}
              <span>{opt.label}</span>
              {#if selected}<Icon role="check" size={14} />{/if}
            {/snippet}
          </BitsSelect.Item>
        {/each}
      </BitsSelect.Viewport>
    </BitsSelect.Content>
  </BitsSelect.Portal>
</BitsSelect.Root>

<style lang="scss">
  @layer components {
    :global(.ui-select__trigger) {
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      min-height: 38px;
      padding: 0 12px;
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      background: var(--bg-elevated);
      color: var(--text);
      font: inherit;
      font-size: 14px;
      cursor: pointer;
      min-width: 140px;
      box-shadow: 0 1px 2px var(--shadow-color);
    }
    :global(.ui-select__trigger:hover) {
      background: var(--bg-muted);
      border-color: var(--border-hover, var(--border-strong));
    }
    :global(.ui-select__trigger:focus-visible) {
      outline: 2px solid var(--focus);
      outline-offset: 2px;
    }
    :global(.ui-select__label) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    :global(.ui-select__content) {
      z-index: 80;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--bg-elevated);
      box-shadow: 0 10px 28px var(--shadow-color);
      overflow: hidden;
    }
    :global(.ui-select__viewport) {
      padding: 6px;
    }
    :global(.ui-select__item) {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 10px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 14px;
      color: var(--text);
      outline: none;
    }
    :global(.ui-select__item[data-highlighted]) {
      background: var(--bg-muted);
    }
    :global(.ui-select__item[data-state='checked']) {
      font-weight: 600;
    }
  }
</style>
