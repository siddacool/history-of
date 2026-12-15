<script lang="ts">
  import { onMount } from 'svelte';
  import { Dialog } from 'bits-ui';
  import { readTimeline } from '#lib/events';
  import { Timeline } from '#lib/timeline';
  import { toastStore } from '#lib/ui/toast/toast.svelte.ts';
  import DensityControl from '#lib/ui/components/DensityControl/DensityControl.svelte';
  import type { TimelineData } from '#lib/events';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  // svelte-ignore state_referenced_locally
  let timeline = $state<TimelineData>(data.timeline);
  // svelte-ignore state_referenced_locally
  let sourceLabel = $state(data.sourceLabel);
  let loadError = $state('');
  let search = $state('');
  let settingsOpen = $state(false);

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

  onMount(async () => {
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
    title="History of"
    onSettings={() => (settingsOpen = true)}
  />
</main>

<Dialog.Root bind:open={settingsOpen}>
  <Dialog.Portal>
    <Dialog.Overlay class="info-dialog__overlay" />
    <Dialog.Content class="info-dialog">
      <div class="info-dialog__header">
        <Dialog.Title class="info-dialog__title">Settings</Dialog.Title>
        <Dialog.Close class="info-dialog__close" aria-label="Close">×</Dialog.Close>
      </div>

      <div class="settings-section">
        <h3 class="settings-section__title">Display</h3>
        <p class="settings-section__text">
          Adjust UI size. Comfortable is useful on larger or distant screens.
        </p>
        <DensityControl />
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
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style lang="scss">
  @layer components {
    .home-page {
      height: 100dvh;
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      background: #f6f1e8;
    }

    :global(.info-dialog__overlay) {
      position: fixed;
      inset: 0;
      background: rgba(47, 42, 37, 0.28);
      z-index: 40;
    }

    :global(.info-dialog) {
      position: fixed;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: min(560px, calc(100vw - 32px));
      max-height: calc(100dvh - 32px);
      overflow: auto;
      background: #fffdf9;
      border: 1px solid #d8cfbf;
      border-radius: 14px;
      padding: 20px;
      z-index: 41;
      box-shadow: 0 20px 60px rgba(47, 42, 37, 0.18);
    }

    .info-dialog__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 10px;
    }

    :global(.info-dialog__title) {
      margin: 0;
      font-size: 26px;
      color: #2f2a25;
      font-weight: 600;
    }

    :global(.info-dialog__close) {
      border: 1px solid #cfc2ad;
      background: #efe6d7;
      color: #3f372f;
      width: 32px;
      height: 32px;
      border-radius: 8px;
      cursor: pointer;
      font: inherit;
      line-height: 1;
      flex: 0 0 auto;
    }

    .info-dialog__text {
      margin: 0;
      color: #5f564d;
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
      color: #7a6f62;
    }

    .info-dialog__meta dd {
      margin: 0;
      font-size: 14px;
      color: #3f372f;
      overflow-wrap: anywhere;
    }

    .info-dialog__error {
      color: #8a2f2f;
    }

    .settings-section {
      display: grid;
      gap: 10px;
      padding-top: 14px;
      margin-top: 14px;
      border-top: 1px solid #e6ddd0;
    }

    .settings-section__title {
      margin: 0;
      font-size: 13px;
      font-weight: 700;
      color: #3f372f;
      letter-spacing: 0.02em;
    }

    .settings-section__text {
      margin: 0;
      font-size: 13px;
      color: #6b6258;
      line-height: 1.5;
    }
  }
</style>
