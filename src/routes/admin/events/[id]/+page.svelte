<script lang="ts">
  import AdminPanel from '#lib/admin/components/AdminPanel/AdminPanel.svelte';
  import type { PageProps } from './$types';
  let { data, params }: PageProps = $props();
</script>

<svelte:head><title>Edit Event - Admin</title></svelte:head>
<AdminPanel
  initialTimeline={data.timeline}
  sourceMode={data.sourceMode}
  sourceLabel={data.sourceLabel}
  isDev={data.isDev}
  activeTab="points"
  initialEditId={params.id}
/>
