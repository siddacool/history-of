<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import DensityControl from './DensityControl.svelte';

  const { Story } = defineMeta({
    title: 'UI/DensityControl',
    component: DensityControl,
    tags: ['autodocs'],
  });
</script>

<Story name="Default" />
