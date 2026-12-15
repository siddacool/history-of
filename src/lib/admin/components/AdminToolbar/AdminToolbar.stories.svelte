<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import AdminToolbar from './AdminToolbar.svelte';
  const { Story } = defineMeta({
    title: 'Admin/AdminToolbar',
    component: AdminToolbar,
    tags: ['autodocs'],
    args: { search: '', activeTab: 'points', onCreatePoint: () => {}, onCreateEra: () => {} },
  });
</script>

<Story name="Points" />
<Story name="Eras" args={{ activeTab: 'eras' }} />
