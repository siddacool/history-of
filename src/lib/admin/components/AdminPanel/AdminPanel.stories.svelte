<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import { timelineDataMock } from '../../../events/mocks/timeline.mock';
  import AdminPanel from './AdminPanel.svelte';

  const { Story } = defineMeta({
    title: 'Admin/AdminPanel',
    component: AdminPanel,
    tags: ['autodocs'],
    args: {
      initialTimeline: timelineDataMock,
      sourceMode: 'local',
      sourceLabel: 'Bundled JSON (local dev)',
      isDev: true,
      activeTab: 'points',
    },
  });
</script>

<Story name="Events" />

<Story name="Eras" args={{ activeTab: 'eras' }} />

<Story
  name="Production blocked"
  args={{
    isDev: false,
  }}
/>
