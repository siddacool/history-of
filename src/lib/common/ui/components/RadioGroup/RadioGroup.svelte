<script lang="ts">
  import { RadioGroup as BitsRadioGroup } from 'bits-ui';

  interface Option {
    value: string;
    label: string;
    disabled?: boolean;
  }

  interface Props {
    value?: string;
    options: Option[];
    name?: string;
    ariaLabel?: string;
    orientation?: 'vertical' | 'horizontal';
    onValueChange?: (value: string) => void;
  }

  let {
    value = $bindable(''),
    options,
    name,
    ariaLabel,
    orientation = 'vertical',
    onValueChange,
  }: Props = $props();
</script>

<BitsRadioGroup.Root
  bind:value
  {name}
  aria-label={ariaLabel}
  class={`ui-radio-group ui-radio-group--${orientation}`}
  onValueChange={(v) => onValueChange?.(v)}
>
  {#each options as opt (opt.value)}
    <label class="ui-radio" class:ui-radio--disabled={opt.disabled}>
      <BitsRadioGroup.Item value={opt.value} disabled={opt.disabled} class="ui-radio__item">
        {#snippet children({ checked })}
          <span class="ui-radio__dot" data-state={checked ? 'checked' : 'unchecked'}>
            {#if checked}<span class="ui-radio__dot-inner"></span>{/if}
          </span>
        {/snippet}
      </BitsRadioGroup.Item>
      <span class="ui-radio__label">{opt.label}</span>
    </label>
  {/each}
</BitsRadioGroup.Root>

<style lang="scss">
  @layer components {
    :global(.ui-radio-group) {
      display: flex;
      gap: var(--space-1) var(--space-2);
    }
    :global(.ui-radio-group--vertical) {
      flex-direction: column;
      align-items: flex-start;
    }
    :global(.ui-radio-group--horizontal) {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
    }
    .ui-radio {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      cursor: pointer;
    }
    .ui-radio--disabled {
      opacity: 0.5;
      cursor: default;
    }
    :global(.ui-radio__item) {
      padding: 0;
      border: 0;
      background: transparent;
      display: inline-flex;
      cursor: inherit;
      flex: none;
    }
    .ui-radio__dot {
      width: 18px;
      height: 18px;
      border-radius: var(--radius-full);
      border: var(--border-w) solid var(--border-strong);
      background: var(--bg-elevated);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition:
        border-color var(--duration-fast) var(--ease-standard),
        background var(--duration-fast) var(--ease-standard);
    }
    .ui-radio__dot[data-state='checked'] {
      border-color: var(--color-primary-solid);
    }
    .ui-radio__dot-inner {
      width: 8px;
      height: 8px;
      border-radius: var(--radius-full);
      background: var(--color-primary-solid);
    }
    :global(.ui-radio__item:focus-visible) .ui-radio__dot {
      outline: var(--focus-ring-width) solid var(--focus-ring-color);
      outline-offset: var(--focus-ring-offset);
    }
    .ui-radio__label {
      font-size: var(--text-sm);
      color: var(--text);
    }
  }
</style>
