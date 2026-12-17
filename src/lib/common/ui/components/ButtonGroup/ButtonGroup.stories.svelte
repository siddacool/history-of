<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import ButtonGroup from './ButtonGroup.svelte';
  import Button from '../Button/Button.svelte';
  import IconButton from '../IconButton/IconButton.svelte';
  import Icon from '../icons/Icon.svelte';

  const { Story } = defineMeta({
    title: 'UI/ButtonGroup',
    component: ButtonGroup,
    tags: ['autodocs'],
  });
</script>

<Story name="Default">
  {#snippet template()}
    <div style="padding:16px; background:var(--bg);">
      <ButtonGroup>
        <Button variant="ghost">Left</Button>
        <Button variant="ghost">Middle</Button>
        <Button variant="ghost">Right</Button>
      </ButtonGroup>
    </div>
  {/snippet}
</Story>

<Story name="Icon buttons">
  {#snippet template()}
    <div style="padding:16px; background:var(--bg);">
      <ButtonGroup>
        <IconButton label="Zoom out" variant="ghost"><Icon name="minus" size={18} /></IconButton>
        <IconButton label="Zoom in" variant="ghost"><Icon name="plus" size={18} /></IconButton>
        <IconButton label="Fit" variant="ghost"><Icon name="fit" size={18} /></IconButton>
      </ButtonGroup>
    </div>
  {/snippet}
</Story>
