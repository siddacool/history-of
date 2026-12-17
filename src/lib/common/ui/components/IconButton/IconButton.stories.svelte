<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import IconButton from './IconButton.svelte';
  import Icon from '../icons/Icon.svelte';

  const { Story } = defineMeta({
    title: 'UI/IconButton',
    component: IconButton,
    tags: ['autodocs'],
  });
</script>

<Story name="Variants">
  {#snippet template()}
    <div
      style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; padding:16px; background:var(--bg);"
    >
      <IconButton label="Settings" intent="neutral" variant="ghost">
        <Icon name="settings" size={18} />
      </IconButton>
      <IconButton label="Search" intent="neutral" variant="surface">
        <Icon name="search" size={18} />
      </IconButton>
      <IconButton label="Primary" intent="primary" variant="solid">
        <Icon name="check" size={18} />
      </IconButton>
      <IconButton label="Danger" intent="danger" variant="soft">
        <Icon name="trash" size={18} />
      </IconButton>
      <IconButton label="Loading" intent="primary" variant="solid" loading>
        <Icon name="check" size={18} />
      </IconButton>
      <IconButton label="Disabled" intent="neutral" variant="surface" disabled>
        <Icon name="close" size={18} />
      </IconButton>
    </div>
  {/snippet}
</Story>
