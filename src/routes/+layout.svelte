<script lang="ts">
  import { asset } from '$app/paths';
  import '#lib/common/styles/app.scss';
  import type { LayoutProps } from './$types';

  let { children }: LayoutProps = $props();
</script>

<svelte:head>
  <link rel="icon" href={asset('/favicon.svg')} />
</svelte:head>

{@render children()}
