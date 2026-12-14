<script lang="ts">
  import { asset } from '$app/paths';
  import '#lib/common/styles/app.scss';
  import ToastHost from '#lib/ui/components/Toast/ToastHost.svelte';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();
</script>

<svelte:head>
  <link rel="icon" href={asset('favicon.svg')} />
  <meta name="robots" content="noindex, nofollow, noarchive" />
  <meta name="googlebot" content="noindex, nofollow, noarchive" />
</svelte:head>

{@render children()}
<ToastHost />
