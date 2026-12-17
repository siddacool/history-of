<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Textarea from './Textarea.svelte';

  const { Story } = defineMeta({
    title: 'UI/Textarea',
    component: Textarea,
    tags: ['autodocs'],
  });
</script>

<Story name="Default">
  {#snippet template()}
    <div style="max-width:420px; padding:16px; background:var(--bg);">
      <Textarea placeholder="Write something..." rows={4} />
    </div>
  {/snippet}
</Story>
