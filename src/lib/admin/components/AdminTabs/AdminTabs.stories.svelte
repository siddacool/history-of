<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import AdminTabs from './AdminTabs.svelte';
  const { Story } = defineMeta({
    title: 'Admin/AdminTabs',
    component: AdminTabs,
    tags: ['autodocs'],
    args: {
      appBase: '',
      activeTab: 'points',
      pointCount: 12,
      eraCount: 3,
      pointChanges: 0,
      eraChanges: 0,
    },
  });
</script>

<Story name="Points" />
<Story name="Eras" args={{ activeTab: 'eras', pointChanges: 2 }} />
