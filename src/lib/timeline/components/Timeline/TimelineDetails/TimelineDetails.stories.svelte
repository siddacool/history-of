<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import TimelineDetails from './TimelineDetails.svelte';
  import { eraEventMock, pointEventMock } from '../../../../events/mocks/timeline.mock';

  const { Story } = defineMeta({
    title: 'Timeline/TimelineDetails',
    component: TimelineDetails,
    tags: ['autodocs'],
    args: {
      selectedPoint: null,
      selectedEra: null,
      onClose: () => {},
    },
  });
</script>

<Story name="Point Selected" args={{ selectedPoint: pointEventMock, selectedEra: null }} />

<Story name="Era Selected" args={{ selectedPoint: null, selectedEra: eraEventMock }} />

<Story
  name="No Description"
  args={{
    selectedPoint: {
      ...pointEventMock,
      id: 'no-description',
      title: 'Event without description',
      description: '',
    },
    selectedEra: null,
  }}
/>
