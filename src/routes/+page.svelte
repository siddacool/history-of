<script lang="ts">
  import { onMount } from 'svelte';
  import { readTimeline } from '#lib/events';
  import { Timeline } from '#lib/timeline';
  import { toastStore } from '#lib/ui/toast/toast.svelte.ts';
  import type { TimelineData } from '#lib/events';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  // svelte-ignore state_referenced_locally
  let timeline = $state<TimelineData>(data.timeline);
  // svelte-ignore state_referenced_locally
  let sourceLabel = $state(data.sourceLabel);
  let loadError = $state('');
  let search = $state('');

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

  const matchCount = $derived(filteredTimeline.pointEvents.length + filteredTimeline.eras.length);
  const totalCount = $derived(timeline.pointEvents.length + timeline.eras.length);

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
  <header class="home-page__header">
    <div class="home-page__header-row">
      <div>
        <p class="home-page__eyebrow">History of</p>
        <h1 class="home-page__title">World timeline</h1>
        <p class="home-page__subtitle">A canvas timeline of events and eras.</p>
      </div>
      <div class="home-page__header-right">
        <label class="home-page__search">
          <span class="home-page__search-label">Search</span>
          <input
            type="search"
            bind:value={search}
            placeholder="Search events or eras..."
            class="home-page__search-input"
          />
        </label>
        <p class="home-page__source" title={sourceLabel}>
          {#if loadError}
            {`Data load error: ${loadError}`}
          {:else if search.trim()}
            {`Showing ${matchCount} of ${totalCount} · ${sourceLabel}`}
          {:else}
            {`Source: ${sourceLabel}`}
          {/if}
        </p>
      </div>
    </div>
  </header>

  <Timeline pointEvents={filteredTimeline.pointEvents} eras={filteredTimeline.eras} />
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
      flex-wrap: wrap;
    }

    .home-page__header-right {
      display: grid;
      gap: 8px;
      justify-items: end;
      margin-left: auto;
    }

    .home-page__search {
      display: grid;
      gap: 4px;
      min-width: min(320px, 80vw);
    }

    .home-page__search-label {
      font-size: 11px;
      color: #7a6f62;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .home-page__search-input {
      padding: 9px 12px;
      border: 1px solid #cfc2ad;
      border-radius: 8px;
      background: #fffaf2;
      color: #2f2a25;
      font: inherit;
      font-size: 14px;
      min-width: 0;
    }

    .home-page__source {
      margin: 0;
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
