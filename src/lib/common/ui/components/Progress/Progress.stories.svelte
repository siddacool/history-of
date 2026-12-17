<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Progress from './Progress.svelte';
  import Meter from '../Meter/Meter.svelte';

  const { Story } = defineMeta({ title: 'UI/Progress', component: Progress, tags: ['autodocs'] });
</script>

<Story name="Progress">
  {#snippet template()}
    <div style="display:grid; gap:12px; padding:16px; max-width:320px; background:var(--bg);">
      <Progress value={25} label="25%" />
      <Progress value={60} intent="success" label="60%" />
      <Progress value={80} intent="warning" label="80%" />
      <Progress value={40} intent="danger" label="40%" size="sm" />
    </div>
  {/snippet}
</Story>

<Story name="Meter">
  {#snippet template()}
    <div style="display:grid; gap:12px; padding:16px; max-width:320px; background:var(--bg);">
      <Meter value={30} max={100} label="Low" intent="primary" />
      <Meter value={70} max={100} label="Mid" intent="warning" />
      <Meter value={95} max={100} label="High" intent="danger" />
    </div>
  {/snippet}
</Story>
