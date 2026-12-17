<script lang="ts">
  interface Props {
    width?: string;
    height?: string;
    radius?: string;
    class?: string;
  }
  let {
    width = '100%',
    height = '16px',
    radius = 'var(--radius-sm)',
    class: className = '',
  }: Props = $props();
</script>

<div
  class={`ui-skeleton ${className}`.trim()}
  style={`width:${width};height:${height};border-radius:${radius};`}
  aria-hidden="true"
></div>

<style lang="scss">
  @layer components {
    .ui-skeleton {
      background: linear-gradient(
        90deg,
        var(--bg-ui) 25%,
        var(--bg-ui-hover) 37%,
        var(--bg-ui) 63%
      );
      background-size: 400% 100%;
      animation: ui-skeleton 1.2s ease-in-out infinite;
    }
    @keyframes ui-skeleton {
      0% {
        background-position: 100% 0;
      }
      100% {
        background-position: 0 0;
      }
    }
  }
</style>
