<script lang="ts">
  import type { Snippet } from 'svelte';

  type Intent = 'neutral' | 'primary' | 'danger' | 'warning' | 'success' | 'info';
  type Variant = 'solid' | 'soft' | 'surface' | 'outline';

  interface Props {
    intent?: Intent;
    variant?: Variant;
    size?: 'sm' | 'md';
    class?: string;
    children?: Snippet;
  }

  let {
    intent = 'neutral',
    variant = 'soft',
    size = 'md',
    class: className = '',
    children,
  }: Props = $props();
</script>

<span
  class={`ui-badge ui-badge--${intent} ui-badge--${variant} ui-badge--${size} ${className}`.trim()}
>
  {@render children?.()}
</span>

<style lang="scss">
  @layer components {
    .ui-badge {
      display: inline-flex;
      align-items: center;
      gap: var(--space-05);
      padding: 0 var(--space-1);
      min-height: 22px;
      border-radius: var(--radius-full);
      font-size: var(--text-xs);
      font-weight: var(--weight-medium);
      line-height: 1;
      white-space: nowrap;
      border: var(--border-w) solid transparent;
      --_bg: var(--color-neutral-soft-bg);
      --_fg: var(--color-neutral-soft-fg);
      --_border: transparent;
      background: var(--_bg);
      color: var(--_fg);
      border-color: var(--_border);
    }
    .ui-badge--sm {
      min-height: 18px;
      padding: 0 6px;
      font-size: var(--text-2xs);
    }
    .ui-badge--md {
      min-height: 22px;
    }

    .ui-badge--neutral {
      --_solid: var(--color-neutral-solid);
      --_solid-fg: var(--color-neutral-solid-fg);
      --_soft: var(--color-neutral-soft-bg);
      --_soft-fg: var(--color-neutral-soft-fg);
      --_surface: var(--color-neutral-surface-bg);
      --_outline: var(--color-neutral-outline);
    }
    .ui-badge--primary {
      --_solid: var(--color-primary-solid);
      --_solid-fg: var(--color-primary-solid-fg);
      --_soft: var(--color-primary-soft-bg);
      --_soft-fg: var(--color-primary-soft-fg);
      --_surface: var(--color-primary-surface-bg);
      --_outline: var(--color-primary-outline);
    }
    .ui-badge--danger {
      --_solid: var(--color-danger-solid);
      --_solid-fg: var(--color-danger-solid-fg);
      --_soft: var(--color-danger-soft-bg);
      --_soft-fg: var(--color-danger-soft-fg);
      --_surface: var(--color-danger-surface-bg);
      --_outline: var(--color-danger-outline);
    }
    .ui-badge--warning {
      --_solid: var(--color-warning-solid);
      --_solid-fg: var(--color-warning-solid-fg);
      --_soft: var(--color-warning-soft-bg);
      --_soft-fg: var(--color-warning-soft-fg);
      --_surface: var(--color-warning-surface-bg);
      --_outline: var(--color-warning-outline);
    }
    .ui-badge--success {
      --_solid: var(--color-success-solid);
      --_solid-fg: var(--color-success-solid-fg);
      --_soft: var(--color-success-soft-bg);
      --_soft-fg: var(--color-success-soft-fg);
      --_surface: var(--color-success-surface-bg);
      --_outline: var(--color-success-outline);
    }
    .ui-badge--info {
      --_solid: var(--color-info-solid);
      --_solid-fg: var(--color-info-solid-fg);
      --_soft: var(--color-info-soft-bg);
      --_soft-fg: var(--color-info-soft-fg);
      --_surface: var(--color-info-surface-bg);
      --_outline: var(--color-info-outline);
    }

    .ui-badge--solid {
      --_bg: var(--_solid);
      --_fg: var(--_solid-fg);
      --_border: var(--_solid);
    }
    .ui-badge--soft {
      --_bg: var(--_soft);
      --_fg: var(--_soft-fg);
      --_border: transparent;
    }
    .ui-badge--surface {
      --_bg: var(--_surface);
      --_fg: var(--_soft-fg);
      --_border: var(--_outline);
    }
    .ui-badge--outline {
      --_bg: transparent;
      --_fg: var(--_soft-fg);
      --_border: var(--_outline);
    }
  }
</style>
