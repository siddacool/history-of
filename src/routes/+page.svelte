<script lang="ts">
  import { Timeline } from '#lib/timeline';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>History of</title>
  <meta name="description" content="A visual timeline of historical events and eras." />
</svelte:head>

<main class="home-page">
  <header class="home-page__header">
    <p class="home-page__eyebrow">History of</p>
    <h1 class="home-page__title">World timeline</h1>
    <p class="home-page__subtitle">A canvas timeline of events and eras.</p>
  </header>

  <Timeline pointEvents={data.timeline.pointEvents} eras={data.timeline.eras} />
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
