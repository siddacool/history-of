<script lang="ts">
  import '#lib/common/styles/app.scss';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();
</script>

<svelte:head>
  <link rel="icon" href="/favicon.svg" />
</svelte:head>

{@render children()}
