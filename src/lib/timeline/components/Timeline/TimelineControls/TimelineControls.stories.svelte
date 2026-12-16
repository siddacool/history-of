<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import TimelineControls from './TimelineControls.svelte';

  const noop = () => {};

  const { Story } = defineMeta({
    title: 'Timeline/TimelineControls',
    component: TimelineControls,
    tags: ['autodocs'],
    args: {
      onOpenSearch: noop,
      onFit: noop,
      onZoomIn: noop,
      onZoomOut: noop,
      onZoomStart: noop,
      onZoomStop: noop,
      onZoomClick: noop,
      onSettings: noop,
    },
  });
</script>

<Story name="Default" />
