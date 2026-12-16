<script lang="ts">
  import { Button as BitsButton } from 'bits-ui';
  import type { Snippet } from 'svelte';

  interface Props {
    href?: string;
    variant?: 'default' | 'primary' | 'ghost' | 'danger';
    size?: 'sm' | 'md' | 'icon';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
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
    variant = 'default',
    size = 'md',
    type = 'button',
    disabled = false,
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
  const cls = $derived(`ui-btn ui-btn--${variant} ui-btn--${size} ${className}`.trim());
</script>

{#if href}
  <BitsButton.Root
    {href}
    {disabled}
    {onclick}
    {onpointerdown}
    {onpointerup}
    {onpointerleave}
    {onpointercancel}
    {title}
    aria-label={ariaLabel}
    aria-pressed={pressed}
    {target}
    {rel}
    class={cls}
    {...rest}
  >
    {@render children?.()}
  </BitsButton.Root>
{:else}
  <BitsButton.Root
    {type}
    {disabled}
    {onclick}
    {onpointerdown}
    {onpointerup}
    {onpointerleave}
    {onpointercancel}
    {title}
    aria-label={ariaLabel}
    aria-pressed={pressed}
    class={cls}
    {...rest}
  >
    {@render children?.()}
  </BitsButton.Root>
{/if}

<style lang="scss">
  @layer components {
    :global(.ui-btn) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      background: var(--bg-elevated);
      color: var(--text);
      font: inherit;
      font-weight: 500;
      cursor: pointer;
      text-decoration: none;
      white-space: nowrap;
      transition:
        background 120ms ease,
        border-color 120ms ease,
        color 120ms ease;
    }
    :global(.ui-btn:hover:not(:disabled)) {
      background: var(--bg-ui-hover);
      border-color: var(--border-hover);
    }
    :global(.ui-btn:active:not(:disabled)) {
      background: var(--bg-ui-active);
    }
    :global(.ui-btn:focus-visible) {
      outline: 2px solid var(--focus);
      outline-offset: 2px;
    }
    :global(.ui-btn:disabled) {
      opacity: 0.5;
      cursor: default;
    }
    :global(.ui-btn--md) {
      padding: 10px 16px;
      font-size: 14px;
      min-height: 42px;
    }
    :global(.ui-btn--sm) {
      padding: 8px 12px;
      font-size: 13px;
      min-height: 36px;
    }
    :global(.ui-btn--icon) {
      padding: 8px;
      width: 42px;
      height: 42px;
    }
    :global(.ui-btn--primary) {
      background: var(--accent);
      border-color: var(--accent);
      color: white;
    }
    :global(.ui-btn--primary:hover:not(:disabled)) {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
    }
    :global(.ui-btn--primary:active:not(:disabled)) {
      background: var(--accent-hover);
    }
    :global(.ui-btn--ghost) {
      background: transparent;
      border-color: transparent;
      box-shadow: none;
    }
    :global(.ui-btn--ghost:hover:not(:disabled)) {
      background: var(--bg-ui-hover);
      border-color: transparent;
    }
    :global(.ui-btn--ghost:active:not(:disabled)) {
      background: var(--bg-ui-active);
    }
    :global(.ui-btn--danger) {
      color: var(--danger-text);
      border-color: var(--danger-border);
      background: var(--danger-bg);
    }
    :global(.ui-btn[aria-pressed='true']) {
      background: var(--bg-ui-active);
      border-color: var(--border-strong);
      color: var(--text);
    }
    :global(.ui-btn--primary[aria-pressed='true']) {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
      color: white;
    }
  }
</style>
