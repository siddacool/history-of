<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import DateTimeField from './DateTimeField.svelte';

  const { Story } = defineMeta({
    title: 'Admin/DateTimeField',
    component: DateTimeField,
    tags: ['autodocs'],
    args: {
      label: 'Date (ISO)',
      value: '1969-07-20T20:17:00',
    },
  });
</script>

<Story name="Modern Date" />

<Story name="Ancient BCE" args={{ label: 'Start (ISO)', value: '-0332-10-01T00:00:00' }} />

<Story name="Empty" args={{ label: 'End (ISO)', value: '' }} />
