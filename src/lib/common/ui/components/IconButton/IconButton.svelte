<script lang="ts">
  import Button from '../Button/Button.svelte';
  import type { Snippet } from 'svelte';

  interface Props {
    label: string;
    href?: string;
    variant?: 'default' | 'primary' | 'ghost' | 'danger';
    size?: 'sm' | 'md';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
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
    variant = 'ghost',
    size = 'md',
    type = 'button',
    disabled = false,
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
  {variant}
  size="icon"
  {type}
  {disabled}
  {pressed}
  {onclick}
  {onpointerdown}
  {onpointerup}
  {onpointerleave}
  {onpointercancel}
  {target}
  {rel}
  class={`${size === 'sm' ? 'ui-icon-btn--sm' : ''} ${className}`.trim()}
  aria-label={label}
  title={label}
>
  {@render children?.()}
</Button>

<style lang="scss">
  @layer components {
    :global(.ui-icon-btn--sm) {
      width: 34px;
      height: 34px;
      padding: 6px;
    }
  }
</style>
