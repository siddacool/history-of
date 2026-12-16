<script lang="ts">
  import { page } from '$app/state';
  import AdminPanel from '#lib/admin/components/AdminPanel/AdminPanel.svelte';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();

  const activeTab = $derived.by(() => {
    return page.url.pathname.includes('/admin/eras') ? 'eras' : 'points';
  });

  const isNew = $derived.by(() => page.url.pathname.endsWith('/new'));
  const editId = $derived.by(() => {
    if (isNew) return null;
    return page.params.id ?? null;
  });
</script>

<svelte:head>
  <title
    >{activeTab === 'eras'
      ? isNew
        ? 'New Era - Admin'
        : editId
          ? 'Edit Era - Admin'
          : 'Timeline Admin - Eras'
      : isNew
        ? 'New Event - Admin'
        : editId
          ? 'Edit Event - Admin'
          : 'Timeline Admin - Events'}</title
  >
</svelte:head>

<AdminPanel
  initialTimeline={data.timeline}
  sourceMode={data.sourceMode}
  sourceLabel={data.sourceLabel}
  isDev={data.isDev}
  {activeTab}
  initialEditId={editId}
  initialEditNew={isNew}
/>

{@render children()}
