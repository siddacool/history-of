<script lang="ts">
  import { onMount } from 'svelte';
  import { asset } from '$app/paths';
  import '#lib/common/styles/app.scss';
  import ToastHost from '#lib/ui/components/Toast/ToastHost.svelte';
  import { densityStore } from '#lib/ui/density/density.svelte.ts';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();

  onMount(() => {
    densityStore.init();
  });
</script>

<svelte:head>
  <link rel="icon" href={asset('favicon.svg')} />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <meta name="googlebot" content="noindex, nofollow, noarchive" />
</svelte:head>

{@render children()}
<ToastHost />
