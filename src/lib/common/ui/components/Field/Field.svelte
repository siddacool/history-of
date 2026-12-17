<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    label?: string;
    description?: string;
    error?: string;
    required?: boolean;
    for?: string;
    class?: string;
    children?: Snippet;
  }

  let {
    label,
    description,
    error,
    required = false,
    for: forId,
    class: className = '',
    children,
  }: Props = $props();
</script>

<div class={`ui-field ${className}`.trim()}>
  {#if label}
    <label class="ui-field__label" for={forId}>
      <span>{label}</span>
      {#if required}<span class="ui-field__required" aria-hidden="true">*</span>{/if}
    </label>
  {/if}
  {@render children?.()}
  {#if description && !error}
    <p class="ui-field__description">{description}</p>
  {/if}
  {#if error}
    <p class="ui-field__error" role="alert">{error}</p>
  {/if}
</div>

<style lang="scss">
  @layer components {
    .ui-field {
      display: grid;
      gap: var(--space-05);
      min-width: 0;
    }
    .ui-field__label {
      display: inline-flex;
      gap: 4px;
      align-items: center;
      font-size: var(--text-sm);
      font-weight: var(--weight-medium);
      color: var(--text);
    }
    .ui-field__required {
      color: var(--color-danger-text);
    }
    .ui-field__description {
      margin: 0;
      font-size: var(--text-xs);
      color: var(--text-muted);
      line-height: var(--leading-normal);
    }
    .ui-field__error {
      margin: 0;
      font-size: var(--text-xs);
      color: var(--color-danger-text);
      line-height: var(--leading-normal);
    }
  }
</style>
