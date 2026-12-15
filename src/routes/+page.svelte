<script lang="ts">
  import { onMount } from 'svelte';
  import { readTimeline } from '#lib/events';
  import { Timeline } from '#lib/timeline';
  import { toastStore } from '#lib/ui/toast/toast.svelte.ts';
  import DensityControl from '#lib/ui/components/DensityControl/DensityControl.svelte';
  import MotionControl from '#lib/ui/components/MotionControl/MotionControl.svelte';
  import ThemeControl from '#lib/ui/components/ThemeControl/ThemeControl.svelte';
  import Modal from '#lib/ui/components/Modal/Modal.svelte';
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
      const b64 = raw.replace(/-/g,'+').replace(/_/g,'/');
      const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
      const json = decodeURIComponent(escape(atob(b64 + pad)));
      const parsed = JSON.parse(json);
      return isViewportState(parsed) ? parsed : null;
    } catch { return null; }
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
    } catch {}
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
      setTimeout(() => { if (pendingViewport && timelineApi) timelineApi.setViewportState(pendingViewport); }, 0);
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
      <button type="button" class="home-page__clear-search" onclick={clearSearch}>
        Clear search
      </button>
    </div>
  {/if}
</main>

<Modal bind:open={settingsOpen} title="Settings">
  <div class="settings-section">
    <h3 class="settings-section__title">Theme</h3>
    <p class="settings-section__text">Choose system, light, or dark appearance.</p>
    <ThemeControl />
  </div>

  <div class="settings-section">
    <h3 class="settings-section__title">Display</h3>
    <p class="settings-section__text">
      Adjust UI size. Comfortable is useful on larger or distant screens.
    </p>
    <DensityControl />
  </div>

  <div class="settings-section">
    <h3 class="settings-section__title">Motion</h3>
    <p class="settings-section__text">Reduce motion if animations feel uncomfortable.</p>
    <MotionControl />
  </div>

  <div class="settings-section">
    <h3 class="settings-section__title">About</h3>
    <p class="info-dialog__text">A visual timeline of historical events and eras.</p>
    <dl class="info-dialog__meta">
      <div>
        <dt>Source</dt>
        <dd>{sourceLabel}</dd>
      </div>
      <div>
        <dt>Items</dt>
        <dd>
          {totalCount} total ({timeline.pointEvents.length} events, {timeline.eras.length} eras)
        </dd>
      </div>
      {#if search.trim()}
        <div>
          <dt>Filter</dt>
          <dd>Showing {matchCount} of {totalCount}</dd>
        </div>
      {/if}
      {#if loadError}
        <div>
          <dt>Status</dt>
          <dd class="info-dialog__error">{loadError}</dd>
        </div>
      {/if}
    </dl>
  </div>
</Modal>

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

    .home-page__clear-search {
      margin-top: 4px;
      border: 1px solid var(--border-strong);
      background: var(--bg-muted);
      color: var(--text);
      border-radius: 8px;
      padding: 8px 12px;
      font: inherit;
      font-size: 13px;
      cursor: pointer;
    }



    .info-dialog__text {
      margin: 0;
      color: var(--text-muted);
      line-height: 1.5;
    }

    .info-dialog__meta {
      margin: 16px 0 0;
      display: grid;
      gap: 10px;
    }

    .info-dialog__meta div {
      display: grid;
      gap: 2px;
    }

    .info-dialog__meta dt {
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .info-dialog__meta dd {
      margin: 0;
      font-size: 14px;
      color: var(--text);
      overflow-wrap: anywhere;
    }

    .info-dialog__error {
      color: var(--danger-text);
    }

    .settings-section {
      display: grid;
      gap: 10px;
      padding-top: 14px;
      margin-top: 14px;
      border-top: 1px solid var(--border);
    }

    .settings-section__title {
      margin: 0;
      font-size: 13px;
      font-weight: 700;
      color: var(--text);
      letter-spacing: 0.02em;
    }

    .settings-section__text {
      margin: 0;
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
    }
  }
</style>
