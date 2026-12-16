<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import ThemeControl from './ThemeControl.svelte';

  const { Story } = defineMeta({
    title: 'UI/ThemeControl',
    component: ThemeControl,
    tags: ['autodocs'],
  });
</script>

<Story name="Default" />
