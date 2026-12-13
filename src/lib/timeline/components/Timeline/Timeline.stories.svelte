<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Timeline from './Timeline.svelte';
  import { timelineDataMock } from '../../../events/mocks/timeline.mock';

  const { Story } = defineMeta({
    title: 'Timeline/Timeline',
    component: Timeline,
    tags: ['autodocs'],
    parameters: {
      layout: 'fullscreen',
    },
    args: {
      pointEvents: timelineDataMock.pointEvents,
      eras: timelineDataMock.eras,
    },
  });
</script>

<Story name="Default" />

<Story name="Empty" args={{ pointEvents: [], eras: [] }} />

<Story name="Points Only" args={{ pointEvents: timelineDataMock.pointEvents, eras: [] }} />
