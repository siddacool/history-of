<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Checkbox from './Checkbox.svelte';

  const { Story } = defineMeta({
    title: 'UI/Checkbox',
    component: Checkbox,
    tags: ['autodocs'],
  });
</script>

<Story name="Default">
  {#snippet template()}
    <div style="display:grid; gap:10px; padding:16px; background:var(--bg);">
      <Checkbox label="Unchecked" />
      <Checkbox label="Checked" checked={true} />
      <Checkbox label="Disabled" disabled />
    </div>
  {/snippet}
</Story>
