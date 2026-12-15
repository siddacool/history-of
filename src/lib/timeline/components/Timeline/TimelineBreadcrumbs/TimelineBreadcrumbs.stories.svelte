<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import TimelineBreadcrumbs from './TimelineBreadcrumbs.svelte';
  const { Story } = defineMeta({
    title: 'Timeline/TimelineBreadcrumbs',
    component: TimelineBreadcrumbs,
    tags: ['autodocs'],
    args: { rangeStart: '1900', rangeEnd: '2000', onFit: () => {} },
  });
</script>

<Story name="Default" />
