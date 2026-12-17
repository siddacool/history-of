<script lang="ts">
  import Button from '../Button/Button.svelte';
  import type { Snippet } from 'svelte';

  type Intent = 'neutral' | 'primary' | 'danger' | 'warning' | 'success' | 'info';
  type Variant =
    'solid' | 'soft' | 'surface' | 'outline' | 'ghost' | 'default' | 'primary' | 'danger';

  interface Props {
    label: string;
    href?: string;
    intent?: Intent;
    variant?: Variant;
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
    pressed?: boolean;
    onclick?: (e: MouseEvent) => void;
    onpointerdown?: (e: PointerEvent) => void;
    onpointerup?: (e: PointerEvent) => void;
    onpointerleave?: (e: PointerEvent) => void;
    onpointercancel?: (e: PointerEvent) => void;
    class?: string;
    target?: string;
    rel?: string;
    children?: Snippet;
  }
  let {
    label,
    href,
    intent = 'neutral',
    variant = 'ghost',
    size = 'md',
    type = 'button',
    disabled = false,
    loading = false,
    pressed,
    onclick,
    onpointerdown,
    onpointerup,
    onpointerleave,
    onpointercancel,
    class: className = '',
    target,
    rel,
    children,
  }: Props = $props();
</script>

<Button
  {href}
  {intent}
  {variant}
  size="icon"
  {type}
  {disabled}
  {loading}
  {pressed}
  {onclick}
  {onpointerdown}
  {onpointerup}
  {onpointerleave}
  {onpointercancel}
  {target}
  {rel}
  class={`ui-icon-btn ui-icon-btn--${size} ${className}`.trim()}
  aria-label={label}
  title={label}
>
  {@render children?.()}
</Button>

<style lang="scss">
  @layer components {
    :global(.ui-icon-btn--sm) {
      --_btn-h: var(--control-h-sm);
      width: var(--control-h-sm);
      height: var(--control-h-sm);
    }
    :global(.ui-icon-btn--md) {
      --_btn-h: var(--control-h-md);
      width: var(--control-h-md);
      height: var(--control-h-md);
    }
    :global(.ui-icon-btn--lg) {
      --_btn-h: var(--control-h-lg);
      width: var(--control-h-lg);
      height: var(--control-h-lg);
    }
  }
</style>
