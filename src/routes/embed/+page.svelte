<script lang="ts">
  import Timeline from '#lib/timeline/components/Timeline/Timeline.svelte';
  import type { TimelineData } from '#lib/events';

  interface Props {
    data: { timeline: TimelineData };
  }
  let { data }: Props = $props();
</script>

<svelte:head>
  <title>Timeline Embed</title>
  <meta name="robots" content="noindex,nofollow" />
</svelte:head>

<div class="embed">
  <Timeline pointEvents={data.timeline.pointEvents} eras={data.timeline.eras} />
</div>

<style lang="scss">
  @layer components {
    .embed {
      block-size: 100vh;
      min-block-size: 400px;
      padding: 8px;
      background: var(--bg);
    }
  }
</style>
