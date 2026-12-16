<script lang="ts">
  import AdminPanel from '#lib/admin/components/AdminPanel/AdminPanel.svelte';
  import type { PageProps } from './$types';
  let { data }: PageProps = $props();
</script>

<svelte:head><title>New Event - Admin</title></svelte:head>
<AdminPanel
  initialTimeline={data.timeline}
  sourceMode={data.sourceMode}
  sourceLabel={data.sourceLabel}
  isDev={data.isDev}
  activeTab="points"
  initialEditNew={true}
/>
