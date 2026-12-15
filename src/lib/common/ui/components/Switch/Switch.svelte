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
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      background: var(--bg-ui-active);
      position: relative;
      cursor: pointer;
      padding: 0;
      flex: none;
      transition:
        background 150ms ease,
        border-color 150ms ease;
    }
    :global(.ui-switch[data-state='checked']) {
      background: var(--accent);
      border-color: var(--accent);
    }
    :global(.ui-switch:focus-visible) {
      outline: 2px solid var(--focus);
      outline-offset: 2px;
    }
    :global(.ui-switch:disabled) {
      opacity: 0.5;
      cursor: default;
    }
    :global(.ui-switch__thumb) {
      display: block;
      width: 20px;
      height: 20px;
      border-radius: 999px;
      background: var(--bg-elevated);
      box-shadow: 0 1px 2px var(--shadow-color);
      transition:
        transform 150ms ease,
        background 150ms ease;
      transform: translateX(2px);
    }
    :global(.ui-switch[data-state='checked'] .ui-switch__thumb) {
      transform: translateX(20px);
      background: white;
    }
  }
</style>
