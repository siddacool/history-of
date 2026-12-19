<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import { writable } from 'svelte/store';
  import AdminErasTable from './AdminErasTable.svelte';
  import { timelineDataMock } from '../../../events/mocks/timeline.mock';

  const eras = timelineDataMock.eras.slice(0, 2);
  const virtualizer = writable({
    getTotalSize: () => eras.length * 44,
    getVirtualItems: () => eras.map((_, i) => ({ key: String(i), index: i, start: i * 44 })),
  });

  const { Story } = defineMeta({
    title: 'Admin/AdminErasTable',
    component: AdminErasTable,
    tags: ['autodocs'],
    args: {
      eras,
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
