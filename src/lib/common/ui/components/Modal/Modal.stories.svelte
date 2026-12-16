<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Modal from './Modal.svelte';

  const { Story } = defineMeta({
    title: 'UI/Modal',
    component: Modal,
    tags: ['autodocs'],
    args: {
      open: true,
      title: 'Settings',
      description: 'Example modal content.',
    },
  });
</script>

<Story name="Default">
  {#snippet template(args)}
    <Modal {...args}>
      <p style="margin:0; color:var(--text-muted);">Modal body content goes here.</p>
    </Modal>
  {/snippet}
</Story>
