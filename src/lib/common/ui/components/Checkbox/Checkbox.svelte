<script lang="ts">
  import { Checkbox as BitsCheckbox } from 'bits-ui';
  import Icon from '../icons/Icon.svelte';

  interface Props {
    checked?: boolean;
    label?: string;
    ariaLabel?: string;
    disabled?: boolean;
    id?: string;
    onCheckedChange?: (checked: boolean) => void;
  }

  let {
    checked = $bindable(false),
    label,
    ariaLabel,
    disabled = false,
    id,
    onCheckedChange,
  }: Props = $props();
</script>

<label class="ui-checkbox" class:ui-checkbox--disabled={disabled}>
  <BitsCheckbox.Root
    {id}
    bind:checked
    {disabled}
    class="ui-checkbox__root"
    aria-label={ariaLabel ?? label}
    onCheckedChange={(v) => onCheckedChange?.(v === true)}
  >
    {#snippet children({ checked: isChecked })}
      <span class="ui-checkbox__box" data-state={isChecked ? 'checked' : 'unchecked'}>
        {#if isChecked}
          <Icon name="check" size={12} />
        {/if}
      </span>
    {/snippet}
  </BitsCheckbox.Root>
  {#if label}
    <span class="ui-checkbox__label">{label}</span>
  {/if}
</label>

<style lang="scss">
  @layer components {
    .ui-checkbox {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      cursor: pointer;
      min-width: 0;
    }
    .ui-checkbox--disabled {
      opacity: 0.5;
      cursor: default;
    }
    :global(.ui-checkbox__root) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      border: 0;
      background: transparent;
      cursor: inherit;
      flex: none;
    }
    .ui-checkbox__box {
      width: 18px;
      height: 18px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: var(--border-w) solid var(--border-strong);
      border-radius: 4px;
      background: var(--bg-elevated);
      color: var(--color-primary-solid-fg);
      transition:
        background var(--duration-fast) var(--ease-standard),
        border-color var(--duration-fast) var(--ease-standard);
    }
    .ui-checkbox__box[data-state='checked'] {
      background: var(--color-primary-solid);
      border-color: var(--color-primary-solid);
    }
    :global(.ui-checkbox__root:focus-visible) .ui-checkbox__box {
      outline: var(--focus-ring-width) solid var(--focus-ring-color);
      outline-offset: var(--focus-ring-offset);
    }
    .ui-checkbox__label {
      font-size: var(--text-sm);
      color: var(--text);
      line-height: var(--leading-normal);
    }
  }
</style>
