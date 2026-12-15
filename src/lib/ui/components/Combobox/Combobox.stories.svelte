<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Combobox from './Combobox.svelte';

  const items = [
    { value: 'moon-landing', label: 'Moon Landing', description: 'Point event' },
    { value: 'ww2', label: 'World War II', description: 'Era' },
    { value: 'renaissance', label: 'Renaissance', description: 'Era' },
  ];

  const { Story } = defineMeta({
    title: 'UI/Combobox',
    component: Combobox,
    tags: ['autodocs'],
    args: {
      items,
      placeholder: 'Search timeline...',
      ariaLabel: 'Search timeline',
    },
  });
</script>

<Story name="Default" />
