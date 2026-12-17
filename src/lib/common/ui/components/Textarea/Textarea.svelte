<script lang="ts">
  import type { HTMLTextareaAttributes } from 'svelte/elements';

  interface Props extends Omit<HTMLTextareaAttributes, 'value'> {
    value?: string;
    invalid?: boolean;
    class?: string;
  }

  let { value = $bindable(''), invalid = false, class: className = '', ...rest }: Props = $props();
</script>

<textarea
  bind:value
  class={`ui-textarea ${className}`.trim()}
  aria-invalid={invalid || undefined}
  {...rest}></textarea>

<style lang="scss">
  @layer components {
    .ui-textarea {
      width: 100%;
      min-width: 0;
      min-height: calc(var(--control-h-md) * 2);
      padding: var(--space-1) var(--control-px-md);
      border: var(--border-w) solid var(--border-strong);
      border-radius: var(--radius-md);
      background: var(--bg-elevated);
      color: var(--text);
      font: inherit;
      font-size: var(--control-text-md);
      line-height: var(--leading-normal);
      resize: vertical;
      transition:
        border-color var(--duration-fast) var(--ease-standard),
        box-shadow var(--duration-fast) var(--ease-standard);
    }
    .ui-textarea:hover:not(:disabled):not(:focus) {
      border-color: var(--border-hover);
    }
    .ui-textarea:focus {
      outline: var(--focus-ring-width) solid
        color-mix(in srgb, var(--focus-ring-color) 25%, transparent);
      border-color: var(--focus-ring-color);
    }
    .ui-textarea:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .ui-textarea[aria-invalid='true'] {
      border-color: var(--color-danger-outline);
    }
    .ui-textarea::placeholder {
      color: var(--text-faint);
    }
  }
</style>
