<script lang="ts">
  /* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-redundant-type-constituents */
  import { onMount } from 'svelte';
  import { readTimeline } from '#lib/events';
  import { Timeline } from '#lib/timeline';
  import { toastStore } from '#lib/ui/toast/toast.svelte.ts';
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import SettingsModal from '#lib/ui/components/SettingsModal/SettingsModal.svelte';
  import type { TimelineData } from '#lib/events';
  import { isViewportState, type TimelineViewportApi, type ViewportState } from '#lib/timeline';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  // svelte-ignore state_referenced_locally
  let timeline = $state<TimelineData>(data.timeline);
  // svelte-ignore state_referenced_locally
  let sourceLabel = $state(data.sourceLabel);
  let loadError = $state('');
  let search = $state('');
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

  const filteredTimeline = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return timeline;
    return {
      pointEvents: timeline.pointEvents.filter((p) => {
        return p.title.toLowerCase().includes(q) || (p.description ?? '').toLowerCase().includes(q);
      }),
      eras: timeline.eras.filter((e) => {
        return e.title.toLowerCase().includes(q) || (e.description ?? '').toLowerCase().includes(q);
      }),
    };
  });

  const totalCount = $derived(timeline.pointEvents.length + timeline.eras.length);
  const matchCount = $derived(filteredTimeline.pointEvents.length + filteredTimeline.eras.length);
  const hasActiveSearch = $derived(search.trim().length > 0);
  const isNoResults = $derived(
    hasActiveSearch &&
      filteredTimeline.pointEvents.length === 0 &&
      filteredTimeline.eras.length === 0,
  );

  function clearSearch(): void {
    search = '';
  }

  onMount(async () => {
    try {
      const raw = new URL(window.location.href).searchParams.get('v');
      if (raw) pendingViewport = decodeViewportState(raw);
      if (pendingViewport?.search) search = pendingViewport.search;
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
      toastStore.push(loadError, 'error', 5000);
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
    pointEvents={filteredTimeline.pointEvents}
    eras={filteredTimeline.eras}
    bind:search
    onSettings={() => (settingsOpen = true)}
    bind:api={timelineApi}
    onViewportChange={handleViewportChange}
  />
  {#if isNoResults}
    <div class="home-page__no-results" role="status" aria-live="polite">
      <p class="home-page__no-results-title">No matching events or eras</p>
      <p class="home-page__no-results-text">Try a different search term.</p>
      <Button variant="primary" onclick={clearSearch}>Clear search</Button>
    </div>
  {/if}
</main>

<SettingsModal
  bind:open={settingsOpen}
  {sourceLabel}
  {totalCount}
  pointCount={timeline.pointEvents.length}
  eraCount={timeline.eras.length}
  filteredCount={matchCount}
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

    .home-page__no-results {
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      z-index: 2;
      display: grid;
      gap: 8px;
      justify-items: center;
      text-align: center;
      padding: 20px 24px;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      box-shadow: 0 8px 24px rgba(47, 42, 37, 0.08);
      max-width: min(420px, calc(100vw - 32px));
    }

    .home-page__no-results-title {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: var(--text);
    }

    .home-page__no-results-text {
      margin: 0;
      font-size: 13px;
      color: var(--text-muted);
    }
  }
</style>
