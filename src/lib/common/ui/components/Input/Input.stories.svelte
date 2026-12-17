<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Input from './Input.svelte';

  const { Story } = defineMeta({
    title: 'UI/Input',
    component: Input,
    tags: ['autodocs'],
  });
</script>

<Story name="Default">
  {#snippet template()}
    <div style="display:grid; gap:12px; max-width:320px; padding:16px; background:var(--bg);">
      <Input placeholder="Default input" />
      <Input placeholder="Small" size="sm" />
      <Input placeholder="Large" size="lg" />
      <Input placeholder="Invalid" invalid={true} />
      <Input placeholder="Disabled" disabled />
    </div>
  {/snippet}
</Story>
