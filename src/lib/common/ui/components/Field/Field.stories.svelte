<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Field from './Field.svelte';
  import Input from '../Input/Input.svelte';

  const { Story } = defineMeta({
    title: 'UI/Field',
    component: Field,
    tags: ['autodocs'],
  });
</script>

<Story name="Default">
  {#snippet template()}
    <div style="display:grid; gap:16px; max-width:320px; padding:16px; background:var(--bg);">
      <Field label="Title" for="f-title" required>
        <Input id="f-title" placeholder="Event title" />
      </Field>
      <Field label="Date" for="f-date" description="ISO format">
        <Input id="f-date" placeholder="2026-01-01" />
      </Field>
      <Field label="Email" for="f-email" error="Invalid email">
        <Input id="f-email" value="bad" invalid={true} />
      </Field>
    </div>
  {/snippet}
</Story>
