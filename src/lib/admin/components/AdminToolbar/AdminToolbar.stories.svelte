<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import AdminToolbar from './AdminToolbar.svelte';
  const { Story } = defineMeta({
    title: 'Admin/AdminToolbar',
    component: AdminToolbar,
    tags: ['autodocs'],
    args: {
      search: '',
      selectedCount: 0,
      canUndo: false,
      canRedo: false,
      filterImportant: false,
      filterBookmarked: false,
      filterHasLink: false,
      filterHasTags: false,
      filterUnsavedOnly: false,
    },
  });
</script>

<Story name="Default" />
<Story name="WithSelection" args={{ selectedCount: 2, canUndo: true, canRedo: true }} />
