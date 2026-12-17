<script lang="ts">
  interface Props {
    value: number;
    max?: number;
    label?: string;
    intent?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
    size?: 'sm' | 'md';
    class?: string;
  }
  let {
    value,
    max = 100,
    label = 'Progress',
    intent = 'primary',
    size = 'md',
    class: className = '',
  }: Props = $props();
  const pct = $derived(Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0)));
</script>

<div
  class={`ui-progress ui-progress--${intent} ui-progress--${size} ${className}`.trim()}
  role="progressbar"
  aria-label={label}
  aria-valuenow={value}
  aria-valuemin={0}
  aria-valuemax={max}
>
  <div class="ui-progress__bar" style={`width:${pct}%`}></div>
</div>

<style lang="scss">
  @layer components {
    .ui-progress {
      width: 100%;
      height: 8px;
      background: var(--bg-ui-active);
      border-radius: var(--radius-full);
      overflow: hidden;
      --_fill: var(--color-primary-solid);
    }
    .ui-progress--sm {
      height: 4px;
    }
    .ui-progress--md {
      height: 8px;
    }
    .ui-progress__bar {
      height: 100%;
      background: var(--_fill);
      border-radius: inherit;
      transition: width var(--duration-normal) var(--ease-standard);
    }
    .ui-progress--primary {
      --_fill: var(--color-primary-solid);
    }
    .ui-progress--success {
      --_fill: var(--color-success-solid);
    }
    .ui-progress--warning {
      --_fill: var(--color-warning-solid);
    }
    .ui-progress--danger {
      --_fill: var(--color-danger-solid);
    }
    .ui-progress--neutral {
      --_fill: var(--color-neutral-solid);
    }
  }
</style>
