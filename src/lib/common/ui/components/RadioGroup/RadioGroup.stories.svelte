<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import RadioGroup from './RadioGroup.svelte';

  const { Story } = defineMeta({
    title: 'UI/RadioGroup',
    component: RadioGroup,
    tags: ['autodocs'],
  });
</script>

<Story name="Default">
  {#snippet template()}
    <div style="padding:16px; background:var(--bg);">
      <RadioGroup
        value="replace"
        ariaLabel="Import mode"
        options={[
          { value: 'replace', label: 'Replace' },
          { value: 'merge', label: 'Merge' },
          { value: 'skip', label: 'Skip (disabled)', disabled: true },
        ]}
      />
    </div>
  {/snippet}
</Story>
