<script lang="ts">
  interface Props {
    size?: 'sm' | 'md' | 'lg';
    label?: string;
    class?: string;
  }
  let { size = 'md', label = 'Loading', class: className = '' }: Props = $props();
</script>

<span class={`ui-spinner ui-spinner--${size} ${className}`.trim()} role="status" aria-label={label}
></span>

<style lang="scss">
  @layer components {
    .ui-spinner {
      display: inline-block;
      width: 20px;
      height: 20px;
      border: 2px solid var(--border-strong);
      border-top-color: var(--color-primary-solid);
      border-radius: var(--radius-full);
      animation: ui-spin 700ms linear infinite;
      flex: none;
    }
    .ui-spinner--sm {
      width: 14px;
      height: 14px;
    }
    .ui-spinner--md {
      width: 20px;
      height: 20px;
    }
    .ui-spinner--lg {
      width: 28px;
      height: 28px;
      border-width: 3px;
    }
    @keyframes ui-spin {
      to {
        transform: rotate(360deg);
      }
    }
  }
</style>
