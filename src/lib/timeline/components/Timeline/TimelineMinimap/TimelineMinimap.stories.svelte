<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import TimelineMinimap from './TimelineMinimap.svelte';

  const { Story } = defineMeta({
    title: 'Timeline/TimelineMinimap',
    component: TimelineMinimap,
    tags: ['autodocs'],
    args: {
      domainStartMs: Date.UTC(1900, 0, 1),
      domainEndMs: Date.UTC(2020, 0, 1),
      viewStartMs: Date.UTC(1950, 0, 1),
      viewEndMs: Date.UTC(1980, 0, 1),
      onChange: () => {},
    },
  });
</script>

<Story name="Default" />
