<script lang="ts">
  import { onMount } from 'svelte';
  import { readTimeline } from '#lib/events';
  import { Timeline } from '#lib/timeline';
  import type { TimelineData } from '#lib/events';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  // svelte-ignore state_referenced_locally
  let timeline = $state<TimelineData>(data.timeline);
  // svelte-ignore state_referenced_locally
  let sourceLabel = $state(data.sourceLabel);
  let loadError = $state('');

  onMount(async () => {
    try {
      const remote = await readTimeline(fetch);
      if (remote) {
        timeline = remote.timeline;
        sourceLabel = remote.sourceLabel;
      }
    } catch (err) {
      loadError = err instanceof Error ? err.message : 'Failed to load timeline data.';
    }
  });
</script>

<svelte:head>
  <title>History of</title>
  <meta name="description" content="A visual timeline of historical events and eras." />
</svelte:head>

<main class="home-page">
  <header class="home-page__header">
    <div class="home-page__header-row">
      <div>
        <p class="home-page__eyebrow">History of</p>
        <h1 class="home-page__title">World timeline</h1>
        <p class="home-page__subtitle">A canvas timeline of events and eras.</p>
      </div>
      <p class="home-page__source" title={sourceLabel}>
        {loadError ? `Data load error: ${loadError}` : `Source: ${sourceLabel}`}
      </p>
    </div>
  </header>

  <Timeline pointEvents={timeline.pointEvents} eras={timeline.eras} />
</main>

<style lang="scss">
  @layer components {
    .home-page {
      height: 100dvh;
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .home-page__header {
      padding: 20px 56px 10px;
      border-bottom: 1px solid #d8cfbf;
      background: #f6f1e8;
      flex: 0 0 auto;
    }

    .home-page__header-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }

    .home-page__source {
      margin: 4px 0 0;
      font-size: 12px;
      color: #7a6f62;
      text-align: right;
      max-width: min(42vw, 520px);
      overflow-wrap: anywhere;
    }

    .home-page__eyebrow {
      margin: 0 0 6px;
      font-size: 12px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #7a6f62;
    }

    .home-page__title {
      margin: 0;
      font-size: clamp(28px, 4vw, 44px);
      line-height: 1.1;
      font-weight: 600;
      color: #2f2a25;
    }

    .home-page__subtitle {
      margin: 10px 0 0;
      font-size: 15px;
      color: #5f564d;
    }
  }
</style>
