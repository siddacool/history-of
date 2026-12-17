<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Button from './Button.svelte';

  const { Story } = defineMeta({
    title: 'UI/Button',
    component: Button,
    tags: ['autodocs'],
  });

  const intents = ['neutral', 'primary', 'danger', 'warning', 'success', 'info'] as const;
  const variants = ['solid', 'soft', 'surface', 'outline', 'ghost'] as const;
  const sizes = ['sm', 'md', 'lg', 'xl'] as const;
</script>

<Story name="Matrix">
  {#snippet template()}
    <div style="display:grid; gap:16px; padding:16px; color:var(--text); background:var(--bg);">
      {#each intents as intent (intent)}
        <div style="display:grid; gap:8px;">
          <div
            style="font-size:12px; color:var(--text-muted); font-weight:600; text-transform:capitalize;"
          >
            {intent}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            {#each variants as variant (variant)}
              <Button {intent} {variant}>{variant}</Button>
            {/each}
            <Button {intent} variant="solid" disabled>disabled</Button>
            <Button {intent} variant="solid" loading>loading</Button>
          </div>
        </div>
      {/each}
    </div>
  {/snippet}
</Story>

<Story name="Sizes">
  {#snippet template()}
    <div
      style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; padding:16px; background:var(--bg);"
    >
      {#each sizes as size (size)}
        <Button intent="primary" variant="solid" {size}>Size {size}</Button>
      {/each}
    </div>
  {/snippet}
</Story>

<Story name="States">
  {#snippet template()}
    <div
      style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; padding:16px; background:var(--bg);"
    >
      <Button intent="primary" variant="solid">Default</Button>
      <Button intent="primary" variant="solid" disabled>Disabled</Button>
      <Button intent="primary" variant="solid" loading>Loading</Button>
      <Button intent="primary" variant="outline" pressed={true}>Pressed</Button>
      <Button intent="neutral" variant="ghost">Ghost</Button>
    </div>
  {/snippet}
</Story>
