<script lang="ts">
  import { Button as BitsButton } from 'bits-ui';
  import type { Snippet } from 'svelte';

  type Intent = 'neutral' | 'primary' | 'danger' | 'warning' | 'success' | 'info';
  type Variant = 'solid' | 'soft' | 'surface' | 'outline' | 'ghost';
  type LegacyVariant = 'default' | 'primary' | 'danger';
  type Size = 'sm' | 'md' | 'lg' | 'xl' | 'icon';

  interface Props {
    href?: string;
    intent?: Intent;
    variant?: Variant | LegacyVariant;
    size?: Size;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
    pressed?: boolean;
    class?: string;
    onclick?: (e: MouseEvent) => void;
    onpointerdown?: (e: PointerEvent) => void;
    onpointerup?: (e: PointerEvent) => void;
    onpointerleave?: (e: PointerEvent) => void;
    onpointercancel?: (e: PointerEvent) => void;
    title?: string;
    'aria-label'?: string;
    target?: string;
    rel?: string;
    children?: Snippet;
    [key: string]: unknown;
  }

  let {
    href,
    intent = 'neutral',
    variant = 'surface',
    size = 'md',
    type = 'button',
    disabled = false,
    loading = false,
    pressed,
    class: className = '',
    onclick,
    onpointerdown,
    onpointerup,
    onpointerleave,
    onpointercancel,
    title,
    'aria-label': ariaLabel,
    target,
    rel,
    children,
    ...rest
  }: Props = $props();

  const normalized = $derived.by(() => {
    // Backward-compat mapping for legacy variant values
    const v: string = variant;
    if (v === 'default') return { intent, variant: 'surface' as Variant };
    if (v === 'primary') return { intent: 'primary' as Intent, variant: 'solid' as Variant };
    if (v === 'danger') return { intent: 'danger' as Intent, variant: 'soft' as Variant };
    if (v === 'ghost') return { intent, variant: 'ghost' as Variant };
    return { intent, variant: v as Variant };
  });

  const cls = $derived(
    `ui-btn ui-btn--intent-${normalized.intent} ui-btn--${normalized.variant} ui-btn--${size} ${className}`.trim(),
  );
  const isDisabled = $derived(disabled || loading);
</script>

{#snippet content()}
  {#if loading}
    <span class="ui-btn__spinner" aria-hidden="true"></span>
  {/if}
  <span class="ui-btn__content" class:ui-btn__content--loading={loading}>
    {@render children?.()}
  </span>
{/snippet}

{#if href}
  <BitsButton.Root
    {href}
    disabled={isDisabled}
    {onclick}
    {onpointerdown}
    {onpointerup}
    {onpointerleave}
    {onpointercancel}
    {title}
    aria-label={ariaLabel}
    aria-pressed={pressed}
    aria-busy={loading || undefined}
    {target}
    {rel}
    class={cls}
    {...rest}
  >
    {@render content()}
  </BitsButton.Root>
{:else}
  <BitsButton.Root
    {type}
    disabled={isDisabled}
    {onclick}
    {onpointerdown}
    {onpointerup}
    {onpointerleave}
    {onpointercancel}
    {title}
    aria-label={ariaLabel}
    aria-pressed={pressed}
    aria-busy={loading || undefined}
    class={cls}
    {...rest}
  >
    {@render content()}
  </BitsButton.Root>
{/if}

<style lang="scss">
  @layer components {
    :global(.ui-btn) {
      --_btn-h: var(--control-h-md);
      --_btn-px: var(--control-px-md);
      --_btn-gap: var(--control-gap-md);
      --_btn-fs: var(--control-text-md);
      --_btn-radius: var(--control-radius-md);
      --_btn-bg: var(--bg-elevated);
      --_btn-bg-hover: var(--bg-ui-hover);
      --_btn-bg-active: var(--bg-ui-active);
      --_btn-fg: var(--text);
      --_btn-border: var(--border-strong);
      --_btn-border-hover: var(--border-hover);

      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--_btn-gap);
      min-height: var(--_btn-h);
      padding: 0 var(--_btn-px);
      border: var(--border-w) solid var(--_btn-border);
      border-radius: var(--_btn-radius);
      background: var(--_btn-bg);
      color: var(--_btn-fg);
      font: inherit;
      font-size: var(--_btn-fs);
      font-weight: var(--weight-medium);
      line-height: 1;
      cursor: pointer;
      text-decoration: none;
      white-space: nowrap;
      transition:
        background var(--duration-fast) var(--ease-standard),
        border-color var(--duration-fast) var(--ease-standard),
        color var(--duration-fast) var(--ease-standard),
        box-shadow var(--duration-fast) var(--ease-standard);
      user-select: none;
    }
    :global(.ui-btn:hover:not(:disabled)) {
      background: var(--_btn-bg-hover);
      border-color: var(--_btn-border-hover);
    }
    :global(.ui-btn:active:not(:disabled)) {
      background: var(--_btn-bg-active);
    }
    :global(.ui-btn:focus-visible) {
      outline: var(--focus-ring-width) solid var(--focus-ring-color);
      outline-offset: var(--focus-ring-offset);
    }
    :global(.ui-btn:disabled) {
      opacity: 0.5;
      cursor: default;
    }

    /* Sizes */
    :global(.ui-btn--sm) {
      --_btn-h: var(--control-h-sm);
      --_btn-px: var(--control-px-sm);
      --_btn-gap: var(--control-gap-sm);
      --_btn-fs: var(--control-text-sm);
      --_btn-radius: var(--control-radius-sm);
    }
    :global(.ui-btn--md) {
      --_btn-h: var(--control-h-md);
      --_btn-px: var(--control-px-md);
      --_btn-gap: var(--control-gap-md);
      --_btn-fs: var(--control-text-md);
      --_btn-radius: var(--control-radius-md);
    }
    :global(.ui-btn--lg) {
      --_btn-h: var(--control-h-lg);
      --_btn-px: var(--control-px-lg);
      --_btn-gap: var(--control-gap-lg);
      --_btn-fs: var(--control-text-lg);
      --_btn-radius: var(--control-radius-lg);
    }
    :global(.ui-btn--xl) {
      --_btn-h: var(--control-h-xl);
      --_btn-px: var(--control-px-xl);
      --_btn-gap: var(--control-gap-xl);
      --_btn-fs: var(--control-text-xl);
      --_btn-radius: var(--control-radius-xl);
    }
    :global(.ui-btn--icon) {
      --_btn-h: var(--control-h-md);
      width: var(--_btn-h);
      padding: 0;
    }
    :global(.ui-btn--icon.ui-btn--sm) {
      --_btn-h: var(--control-h-sm);
      width: var(--_btn-h);
    }
    :global(.ui-btn--icon.ui-btn--lg) {
      --_btn-h: var(--control-h-lg);
      width: var(--_btn-h);
    }

    /* Intent color mappings */
    :global(.ui-btn--intent-neutral) {
      --_solid-bg: var(--color-neutral-solid);
      --_solid-bg-hover: var(--color-neutral-solid-hover);
      --_solid-fg: var(--color-neutral-solid-fg);
      --_soft-bg: var(--color-neutral-soft-bg);
      --_soft-bg-hover: var(--color-neutral-soft-bg-hover);
      --_soft-fg: var(--color-neutral-soft-fg);
      --_surface-bg: var(--color-neutral-surface-bg);
      --_surface-border: var(--color-neutral-surface-border);
      --_outline: var(--color-neutral-outline);
      --_ghost-hover: var(--color-neutral-ghost-hover);
      --_text: var(--color-neutral-text);
    }
    :global(.ui-btn--intent-primary) {
      --_solid-bg: var(--color-primary-solid);
      --_solid-bg-hover: var(--color-primary-solid-hover);
      --_solid-fg: var(--color-primary-solid-fg);
      --_soft-bg: var(--color-primary-soft-bg);
      --_soft-bg-hover: var(--color-primary-soft-bg-hover);
      --_soft-fg: var(--color-primary-soft-fg);
      --_surface-bg: var(--color-primary-surface-bg);
      --_surface-border: var(--color-primary-surface-border);
      --_outline: var(--color-primary-outline);
      --_ghost-hover: var(--color-primary-ghost-hover);
      --_text: var(--color-primary-text);
    }
    :global(.ui-btn--intent-danger) {
      --_solid-bg: var(--color-danger-solid);
      --_solid-bg-hover: var(--color-danger-solid-hover);
      --_solid-fg: var(--color-danger-solid-fg);
      --_soft-bg: var(--color-danger-soft-bg);
      --_soft-bg-hover: var(--color-danger-soft-bg-hover);
      --_soft-fg: var(--color-danger-soft-fg);
      --_surface-bg: var(--color-danger-surface-bg);
      --_surface-border: var(--color-danger-surface-border);
      --_outline: var(--color-danger-outline);
      --_ghost-hover: var(--color-danger-ghost-hover);
      --_text: var(--color-danger-text);
    }
    :global(.ui-btn--intent-warning) {
      --_solid-bg: var(--color-warning-solid);
      --_solid-bg-hover: var(--color-warning-solid-hover);
      --_solid-fg: var(--color-warning-solid-fg);
      --_soft-bg: var(--color-warning-soft-bg);
      --_soft-bg-hover: var(--color-warning-soft-bg-hover);
      --_soft-fg: var(--color-warning-soft-fg);
      --_surface-bg: var(--color-warning-surface-bg);
      --_surface-border: var(--color-warning-surface-border);
      --_outline: var(--color-warning-outline);
      --_ghost-hover: var(--color-warning-ghost-hover);
      --_text: var(--color-warning-text);
    }
    :global(.ui-btn--intent-success) {
      --_solid-bg: var(--color-success-solid);
      --_solid-bg-hover: var(--color-success-solid-hover);
      --_solid-fg: var(--color-success-solid-fg);
      --_soft-bg: var(--color-success-soft-bg);
      --_soft-bg-hover: var(--color-success-soft-bg-hover);
      --_soft-fg: var(--color-success-soft-fg);
      --_surface-bg: var(--color-success-surface-bg);
      --_surface-border: var(--color-success-surface-border);
      --_outline: var(--color-success-outline);
      --_ghost-hover: var(--color-success-ghost-hover);
      --_text: var(--color-success-text);
    }
    :global(.ui-btn--intent-info) {
      --_solid-bg: var(--color-info-solid);
      --_solid-bg-hover: var(--color-info-solid-hover);
      --_solid-fg: var(--color-info-solid-fg);
      --_soft-bg: var(--color-info-soft-bg);
      --_soft-bg-hover: var(--color-info-soft-bg-hover);
      --_soft-fg: var(--color-info-soft-fg);
      --_surface-bg: var(--color-info-surface-bg);
      --_surface-border: var(--color-info-surface-border);
      --_outline: var(--color-info-outline);
      --_ghost-hover: var(--color-info-ghost-hover);
      --_text: var(--color-info-text);
    }

    /* Variants */
    :global(.ui-btn--solid) {
      --_btn-bg: var(--_solid-bg);
      --_btn-bg-hover: var(--_solid-bg-hover);
      --_btn-bg-active: var(--_solid-bg-hover);
      --_btn-fg: var(--_solid-fg);
      --_btn-border: var(--_solid-bg);
      --_btn-border-hover: var(--_solid-bg-hover);
    }
    :global(.ui-btn--soft) {
      --_btn-bg: var(--_soft-bg);
      --_btn-bg-hover: var(--_soft-bg-hover);
      --_btn-bg-active: var(--_soft-bg-hover);
      --_btn-fg: var(--_soft-fg);
      --_btn-border: transparent;
      --_btn-border-hover: transparent;
    }
    :global(.ui-btn--surface) {
      --_btn-bg: var(--_surface-bg);
      --_btn-bg-hover: var(--_soft-bg);
      --_btn-bg-active: var(--_soft-bg-hover);
      --_btn-fg: var(--_text);
      --_btn-border: var(--_surface-border);
      --_btn-border-hover: var(--_outline);
    }
    :global(.ui-btn--outline) {
      --_btn-bg: transparent;
      --_btn-bg-hover: var(--_ghost-hover);
      --_btn-bg-active: var(--_soft-bg);
      --_btn-fg: var(--_text);
      --_btn-border: var(--_outline);
      --_btn-border-hover: var(--_outline);
    }
    :global(.ui-btn--ghost) {
      --_btn-bg: transparent;
      --_btn-bg-hover: var(--_ghost-hover);
      --_btn-bg-active: var(--_soft-bg);
      --_btn-fg: var(--_text);
      --_btn-border: transparent;
      --_btn-border-hover: transparent;
    }

    /* Pressed state */
    :global(.ui-btn[aria-pressed='true']) {
      box-shadow: inset 0 0 0 1px var(--_outline);
    }
    :global(.ui-btn--solid[aria-pressed='true']) {
      background: var(--_solid-bg-hover);
    }
    :global(.ui-btn--ghost[aria-pressed='true']),
    :global(.ui-btn--outline[aria-pressed='true']),
    :global(.ui-btn--soft[aria-pressed='true']),
    :global(.ui-btn--surface[aria-pressed='true']) {
      background: var(--_soft-bg);
      color: var(--_soft-fg);
    }

    .ui-btn__content {
      display: inline-flex;
      align-items: center;
      gap: inherit;
    }
    .ui-btn__content--loading {
      opacity: 0.7;
    }
    .ui-btn__spinner {
      width: 1em;
      height: 1em;
      border: 2px solid currentColor;
      border-right-color: transparent;
      border-radius: var(--radius-full);
      animation: ui-btn-spin 600ms linear infinite;
      flex: none;
    }
    @keyframes ui-btn-spin {
      to {
        transform: rotate(360deg);
      }
    }
  }
</style>
