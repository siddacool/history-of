<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import { writable } from 'svelte/store';
  import AdminPointsTable from './AdminPointsTable.svelte';
  import { timelineDataMock } from '../../../events/mocks/timeline.mock';

  const points = timelineDataMock.pointEvents.slice(0, 3);
  const virtualizer = writable({
    getTotalSize: () => points.length * 44,
    getVirtualItems: () => points.map((_, i) => ({ key: String(i), index: i, start: i * 44 })),
  });

  const { Story } = defineMeta({
    title: 'Admin/AdminPointsTable',
    component: AdminPointsTable,
    tags: ['autodocs'],
    args: {
      points,
      virtualizer,
      sortMark: () => '' as const,
      toggleSort: () => {},
      changeState: () => null,
      fmtDate: (iso: string) => iso,
      fmtDateTime: (iso: string) => iso,
      onEdit: () => {},
      onDelete: () => {},
    },
  });
</script>

<Story name="Default" />
