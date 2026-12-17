<script lang="ts">
  interface Props {
    value: number;
    min?: number;
    max?: number;
    label?: string;
    intent?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
    class?: string;
  }
  let {
    value,
    min = 0,
    max = 100,
    label = 'Meter',
    intent = 'neutral',
    class: className = '',
  }: Props = $props();
  const pct = $derived.by(() => {
    const range = max - min;
    if (range <= 0) return 0;
    return Math.max(0, Math.min(100, ((value - min) / range) * 100));
  });
</script>

<div
  class={`ui-meter ui-meter--${intent} ${className}`.trim()}
  role="meter"
  aria-label={label}
  aria-valuenow={value}
  aria-valuemin={min}
  aria-valuemax={max}
>
  <div class="ui-meter__bar" style={`width:${pct}%`}></div>
</div>

<style lang="scss">
  @layer components {
    .ui-meter {
      width: 100%;
      height: 6px;
      background: var(--bg-ui-active);
      border-radius: var(--radius-full);
      overflow: hidden;
      --_fill: var(--color-neutral-solid);
    }
    .ui-meter__bar {
      height: 100%;
      background: var(--_fill);
      border-radius: inherit;
      transition: width var(--duration-normal) var(--ease-standard);
    }
    .ui-meter--primary {
      --_fill: var(--color-primary-solid);
    }
    .ui-meter--success {
      --_fill: var(--color-success-solid);
    }
    .ui-meter--warning {
      --_fill: var(--color-warning-solid);
    }
    .ui-meter--danger {
      --_fill: var(--color-danger-solid);
    }
    .ui-meter--neutral {
      --_fill: var(--color-neutral-solid);
    }
  }
</style>
