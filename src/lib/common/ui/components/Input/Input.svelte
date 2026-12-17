<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLInputAttributes, 'size' | 'value'> {
    value?: string;
    size?: 'sm' | 'md' | 'lg';
    invalid?: boolean;
    class?: string;
  }

  let {
    value = $bindable(''),
    size = 'md',
    invalid = false,
    class: className = '',
    ...rest
  }: Props = $props();
</script>

<input
  bind:value
  class={`ui-input ui-input--${size} ${className}`.trim()}
  aria-invalid={invalid || undefined}
  {...rest}
/>

<style lang="scss">
  @layer components {
    .ui-input {
      width: 100%;
      min-width: 0;
      min-height: var(--control-h-md);
      padding: 0 var(--control-px-md);
      border: var(--border-w) solid var(--border-strong);
      border-radius: var(--radius-md);
      background: var(--bg-elevated);
      color: var(--text);
      font: inherit;
      font-size: var(--control-text-md);
      transition:
        border-color var(--duration-fast) var(--ease-standard),
        box-shadow var(--duration-fast) var(--ease-standard);
    }
    .ui-input:hover:not(:disabled):not(:focus) {
      border-color: var(--border-hover);
    }
    .ui-input:focus {
      outline: var(--focus-ring-width) solid
        color-mix(in srgb, var(--focus-ring-color) 25%, transparent);
      border-color: var(--focus-ring-color);
    }
    .ui-input:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .ui-input[aria-invalid='true'] {
      border-color: var(--color-danger-outline);
    }
    .ui-input::placeholder {
      color: var(--text-faint);
    }
    .ui-input--sm {
      min-height: var(--control-h-sm);
      padding: 0 var(--control-px-sm);
      font-size: var(--control-text-sm);
      border-radius: var(--radius-sm);
    }
    .ui-input--md {
      min-height: var(--control-h-md);
      padding: 0 var(--control-px-md);
      font-size: var(--control-text-md);
    }
    .ui-input--lg {
      min-height: var(--control-h-lg);
      padding: 0 var(--control-px-lg);
      font-size: var(--control-text-lg);
    }
  }
</style>
