<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Alert from './Alert.svelte';

  const { Story } = defineMeta({ title: 'UI/Alert', component: Alert, tags: ['autodocs'] });
</script>

<Story name="Intents">
  {#snippet template()}
    <div style="display:grid; gap:10px; padding:16px; background:var(--bg); max-width:520px;">
      <Alert intent="neutral" title="Neutral">A neutral notice.</Alert>
      <Alert intent="primary" title="Primary">Primary information.</Alert>
      <Alert intent="success" title="Saved">Your changes were saved.</Alert>
      <Alert intent="warning" title="Heads up">Check this before continuing.</Alert>
      <Alert intent="danger" title="Error">Something went wrong.</Alert>
      <Alert intent="info" title="Info">Just so you know.</Alert>
    </div>
  {/snippet}
</Story>
