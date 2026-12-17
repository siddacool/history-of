<script lang="ts">
  import type { Snippet } from 'svelte';

  type Intent = 'neutral' | 'primary' | 'danger' | 'warning' | 'success' | 'info';

  interface Props {
    intent?: Intent;
    title?: string;
    class?: string;
    children?: Snippet;
  }

  let { intent = 'neutral', title, class: className = '', children }: Props = $props();
</script>

<div
  class={`ui-alert ui-alert--${intent} ${className}`.trim()}
  role={intent === 'danger' ? 'alert' : 'status'}
>
  {#if title}<p class="ui-alert__title">{title}</p>{/if}
  {#if children}
    <div class="ui-alert__body">{@render children()}</div>
  {/if}
</div>

<style lang="scss">
  @layer components {
    .ui-alert {
      display: grid;
      gap: var(--space-05);
      padding: var(--space-1-5) var(--space-2);
      border-radius: var(--radius-md);
      border: var(--border-w) solid var(--_border);
      background: var(--_bg);
      color: var(--_fg);
    }
    .ui-alert__title {
      margin: 0;
      font-size: var(--text-sm);
      font-weight: var(--weight-semibold);
      color: inherit;
    }
    .ui-alert__body {
      font-size: var(--text-sm);
      line-height: var(--leading-normal);
      color: inherit;
    }
    .ui-alert--neutral {
      --_bg: var(--color-neutral-surface-bg);
      --_border: var(--color-neutral-surface-border);
      --_fg: var(--color-neutral-text);
    }
    .ui-alert--primary {
      --_bg: var(--color-primary-surface-bg);
      --_border: var(--color-primary-surface-border);
      --_fg: var(--color-primary-text);
    }
    .ui-alert--danger {
      --_bg: var(--color-danger-surface-bg);
      --_border: var(--color-danger-surface-border);
      --_fg: var(--color-danger-text);
    }
    .ui-alert--warning {
      --_bg: var(--color-warning-surface-bg);
      --_border: var(--color-warning-surface-border);
      --_fg: var(--color-warning-text);
    }
    .ui-alert--success {
      --_bg: var(--color-success-surface-bg);
      --_border: var(--color-success-surface-border);
      --_fg: var(--color-success-text);
    }
    .ui-alert--info {
      --_bg: var(--color-info-surface-bg);
      --_border: var(--color-info-surface-border);
      --_fg: var(--color-info-text);
    }
  }
</style>
