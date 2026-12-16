<script lang="ts">
  import { onMount } from 'svelte';
  import { readTimeline } from '#lib/events';
  import { Timeline } from '#lib/timeline';
  import { pushToast } from '#lib/common/logic/toast/toast.ts';
  import SettingsModal from '#lib/common/components/SettingsModal/SettingsModal.svelte';
  import type { TimelineData } from '#lib/events';
  import { isViewportState, type TimelineViewportApi, type ViewportState } from '#lib/timeline';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  // svelte-ignore state_referenced_locally
  let timeline = $state<TimelineData>(data.timeline);
  // svelte-ignore state_referenced_locally
  let sourceLabel = $state(data.sourceLabel);
  let loadError = $state('');
  let settingsOpen = $state(false);
  let timelineApi = $state<TimelineViewportApi | null>(null);
  let pendingViewport: ViewportState | null = null;
  let urlTimer: ReturnType<typeof setTimeout> | undefined;

  function encodeViewportState(state: ViewportState): string {
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    return b64.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/g, '');
  }
  function decodeViewportState(raw: string): ViewportState | null {
    try {
      const b64 = raw.replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
      const json = decodeURIComponent(escape(atob(b64 + pad)));
      const parsed: unknown = JSON.parse(json);
      return isViewportState(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  function handleViewportChange(state: ViewportState): void {
    if (typeof window === 'undefined') return;
    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => {
      const url = new URL(window.location.href);
      url.searchParams.set('v', encodeViewportState(state));
      window.history.replaceState({}, '', url);
    }, 250);
  }

  const totalCount = $derived(timeline.pointEvents.length + timeline.eras.length);
  const hasActiveSearch = $derived(false);

  onMount(async () => {
    try {
      const raw = new URL(window.location.href).searchParams.get('v');
      if (raw) pendingViewport = decodeViewportState(raw);
      // search is no longer used as a page-level filter
    } catch {
      /* ignore */
    }
    try {
      const remote = await readTimeline(fetch);
      if (remote) {
        timeline = remote.timeline;
        sourceLabel = remote.sourceLabel;
      }
    } catch (err) {
      loadError = err instanceof Error ? err.message : 'Failed to load timeline data.';
      pushToast(loadError, 'error', 5000);
    }
    if (pendingViewport && timelineApi) {
      // wait a tick for layout
      setTimeout(() => {
        if (pendingViewport && timelineApi)
          (timelineApi as TimelineViewportApi).setViewportState(pendingViewport);
      }, 0);
    }
  });
</script>

<svelte:head>
  <title>History of</title>
  <meta name="description" content="A visual timeline of historical events and eras." />
</svelte:head>

<main class="home-page">
  <Timeline
    pointEvents={timeline.pointEvents}
    eras={timeline.eras}
    onSettings={() => (settingsOpen = true)}
    bind:api={timelineApi}
    onViewportChange={handleViewportChange}
  />
</main>

<SettingsModal
  bind:open={settingsOpen}
  {sourceLabel}
  {totalCount}
  pointCount={timeline.pointEvents.length}
  eraCount={timeline.eras.length}
  filteredCount={totalCount}
  hasFilter={hasActiveSearch}
/>

<style lang="scss">
  @layer components {
    .home-page {
      height: 100dvh;
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: var(--timeline-bg, var(--bg));
      position: relative;
    }
  }
</style>
