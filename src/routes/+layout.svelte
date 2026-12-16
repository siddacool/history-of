<script lang="ts">
  import { onMount } from 'svelte';
  import { asset } from '$app/paths';
  import '#lib/common/styles/app.scss';
  import ToastHost from '#lib/common/components/Toast/ToastHost.svelte';
  import { initDensity } from '#lib/common/logic/density/density.ts';
  import { initTheme } from '#lib/common/logic/theme/theme.ts';
  import { initMotion } from '#lib/common/logic/motion/motion.ts';
  import { initGrid } from '#lib/common/logic/grid/grid.ts';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();

  onMount(() => {
    initDensity();
    initTheme();
    initMotion();
    initGrid();
  });
</script>

<svelte:head>
  <link rel="icon" href={asset('favicon.svg')} />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <meta name="googlebot" content="noindex, nofollow, noarchive" />
</svelte:head>

{@render children()}
<ToastHost />
