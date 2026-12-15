<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import TimelineStatusBar from './TimelineStatusBar.svelte';

  const { Story } = defineMeta({
    title: 'Timeline/TimelineStatusBar',
    component: TimelineStatusBar,
    tags: ['autodocs'],
    args: {
      start: '1900',
      end: '2000',
      pointCount: 12,
      eraCount: 3,
      selectedLabel: 'Click an event or era for details',
    },
  });
</script>

<Story name="Default" />
<Story name="Selected" args={{ selectedLabel: 'Selected: Moon Landing' }} />
