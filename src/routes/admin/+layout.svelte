<script lang="ts">
  import { page } from '$app/state';
  import AdminPanel from '#lib/admin/components/AdminPanel/AdminPanel.svelte';
  import type { LayoutProps } from './$types';

  let { data, children }: LayoutProps = $props();

  const activeSection = $derived.by(() => {
    if (page.url.pathname.includes('/admin/settings')) return 'settings';
    if (page.url.pathname.includes('/admin/eras')) return 'eras';
    return 'events';
  });

  const activeTab = $derived.by(() => {
    return activeSection === 'eras' ? 'eras' : 'points';
  });

  const isNew = $derived.by(() => page.url.pathname.endsWith('/new'));
  const editId = $derived.by(() => {
    if (isNew) return null;
    return page.params.id ?? null;
  });
</script>

<svelte:head>
  <title>
    {activeSection === 'settings'
      ? 'Settings - Admin'
      : activeTab === 'eras'
        ? isNew
          ? 'New Era - Admin'
          : editId
            ? 'Edit Era - Admin'
            : 'Eras - Admin'
        : isNew
          ? 'New Event - Admin'
          : editId
            ? 'Edit Event - Admin'
            : 'Events - Admin'}
  </title>
</svelte:head>

<AdminPanel
  initialTimeline={data.timeline}
  sourceMode={data.sourceMode}
  sourceLabel={data.sourceLabel}
  isDev={data.isDev}
  {activeTab}
  {activeSection}
  initialEditId={editId}
  initialEditNew={isNew}
/>

{@render children()}
