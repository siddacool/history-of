<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Timeline from './Timeline.svelte';
  import { timelineDataMock } from '../../../events/mocks/timeline.mock';
  import {
    timelineAncientFixture,
    timelineDeepTimePlaceholderFixture,
    timelineDenseOverlapFixture,
  } from '../../../events/mocks/timeline.fixtures';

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
      search: '',
    },
  });
</script>

<Story name="Default" />

<Story name="Empty" args={{ pointEvents: [], eras: [] }} />

<Story
  name="No Results (Empty Data)"
  args={{ pointEvents: [], eras: [], search: 'zzzz-no-match' }}
/>

<Story name="Points Only" args={{ pointEvents: timelineDataMock.pointEvents, eras: [] }} />

<Story name="Filtered (Search)" args={{ search: 'roman' }} />

<Story
  name="Dense Overlap"
  args={{
    pointEvents: timelineDenseOverlapFixture.pointEvents,
    eras: timelineDenseOverlapFixture.eras,
  }}
/>

<Story
  name="Ancient BCE"
  args={{
    pointEvents: timelineAncientFixture.pointEvents,
    eras: timelineAncientFixture.eras,
  }}
/>

<Story
  name="Deep Time Placeholder"
  args={{
    pointEvents: timelineDeepTimePlaceholderFixture.pointEvents,
    eras: timelineDeepTimePlaceholderFixture.eras,
  }}
/>

<Story
  name="Vertical Mobile"
  args={{ pointEvents: timelineDataMock.pointEvents, eras: timelineDataMock.eras }}
  parameters={{ viewport: { defaultViewport: 'mobile1' } }}
/>
