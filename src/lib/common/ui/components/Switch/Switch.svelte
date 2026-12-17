<script lang="ts">
  import { Switch as BitsSwitch } from 'bits-ui';

  interface Props {
    checked?: boolean;
    label: string;
    disabled?: boolean;
    onCheckedChange?: (checked: boolean) => void;
  }
  let { checked = $bindable(false), label, disabled = false, onCheckedChange }: Props = $props();
</script>

<BitsSwitch.Root
  bind:checked
  {disabled}
  aria-label={label}
  class="ui-switch"
  onCheckedChange={(v) => onCheckedChange?.(v)}
>
  <BitsSwitch.Thumb class="ui-switch__thumb" />
</BitsSwitch.Root>

<style lang="scss">
  @layer components {
    :global(.ui-switch) {
      width: 44px;
      height: 26px;
      border-radius: var(--radius-full);
      border: var(--border-w) solid var(--border-strong);
      background: var(--bg-ui-active);
      position: relative;
      cursor: pointer;
      padding: 0;
      flex: none;
      transition:
        background var(--duration-normal) var(--ease-standard),
        border-color var(--duration-normal) var(--ease-standard);
    }
    :global(.ui-switch[data-state='checked']) {
      background: var(--color-primary-solid);
      border-color: var(--color-primary-solid);
    }
    :global(.ui-switch:focus-visible) {
      outline: var(--focus-ring-width) solid var(--focus-ring-color);
      outline-offset: var(--focus-ring-offset);
    }
    :global(.ui-switch:disabled) {
      opacity: 0.5;
      cursor: default;
    }
    :global(.ui-switch__thumb) {
      display: block;
      width: 20px;
      height: 20px;
      border-radius: var(--radius-full);
      background: var(--bg-elevated);
      box-shadow: var(--shadow-1);
      transition:
        transform var(--duration-normal) var(--ease-standard),
        background var(--duration-normal) var(--ease-standard);
      transform: translateX(2px);
    }
    :global(.ui-switch[data-state='checked'] .ui-switch__thumb) {
      transform: translateX(20px);
      background: var(--color-primary-solid-fg);
    }
  }
</style>
