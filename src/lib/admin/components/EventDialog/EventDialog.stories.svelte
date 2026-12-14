<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import EventDialog from './EventDialog.svelte';

  const { Story } = defineMeta({
    title: 'Admin/EventDialog',
    component: EventDialog,
    tags: ['autodocs'],
    args: {
      open: true,
      kind: 'point',
      editing: null,
      onClose: () => {},
      onSave: () => {},
    },
  });
</script>

<Story name="Create Point" />

<Story
  name="Edit Era"
  args={{
    kind: 'era',
    editing: {
      id: 'era-1',
      title: 'Roman Empire',
      description: 'Imperial Rome',
      start: '-0026-01-16T00:00:00',
      end: '0476-09-04T00:00:00',
      createdAt: '2026-12-14T00:00:00',
      updatedAt: '2026-12-14T00:00:00',
    },
  }}
/>
