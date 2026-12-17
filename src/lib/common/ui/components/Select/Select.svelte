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
      gap: var(--space-1);
      min-height: var(--control-h-md);
      padding: 0 var(--control-px-md);
      border: var(--border-w) solid var(--border-strong);
      border-radius: var(--radius-md);
      background: var(--bg-elevated);
      color: var(--text);
      font: inherit;
      font-size: var(--control-text-md);
      cursor: pointer;
      min-width: 140px;
      box-shadow: var(--shadow-1);
    }
    :global(.ui-select__trigger:hover) {
      background: var(--bg-ui-hover);
      border-color: var(--border-hover);
    }
    :global(.ui-select__trigger:focus-visible) {
      outline: var(--focus-ring-width) solid var(--focus-ring-color);
      outline-offset: var(--focus-ring-offset);
    }
    :global(.ui-select__label) {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    :global(.ui-select__content) {
      z-index: var(--z-dropdown);
      border: var(--border-w) solid var(--border);
      border-radius: var(--radius-lg);
      background: var(--bg-elevated);
      box-shadow: var(--shadow-2);
      overflow: hidden;
    }
    :global(.ui-select__viewport) {
      padding: var(--space-05);
    }
    :global(.ui-select__item) {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-1);
      padding: 9px 10px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      font-size: var(--text-md);
      color: var(--text);
      outline: none;
    }
    :global(.ui-select__item[data-highlighted]) {
      background: var(--bg-ui-hover);
    }
    :global(.ui-select__item[data-state='checked']) {
      font-weight: var(--weight-semibold);
    }
  }
</style>
