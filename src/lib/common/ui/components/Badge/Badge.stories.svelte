<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import Badge from './Badge.svelte';

  const { Story } = defineMeta({ title: 'UI/Badge', component: Badge, tags: ['autodocs'] });
  const intents = ['neutral', 'primary', 'danger', 'warning', 'success', 'info'] as const;
  const variants = ['solid', 'soft', 'surface', 'outline'] as const;
</script>

<Story name="Matrix">
  {#snippet template()}
    <div style="display:grid; gap:10px; padding:16px; background:var(--bg);">
      {#each intents as intent (intent)}
        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          <span style="width:70px; font-size:12px; color:var(--text-muted);">{intent}</span>
          {#each variants as variant (variant)}
            <Badge {intent} {variant}>{variant}</Badge>
          {/each}
        </div>
      {/each}
    </div>
  {/snippet}
</Story>
