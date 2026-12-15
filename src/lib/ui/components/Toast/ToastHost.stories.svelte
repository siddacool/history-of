<script module lang="ts">
  import { defineMeta } from '@storybook/sveltekit';
  import ToastHost from './ToastHost.svelte';
  import { toastStore } from '../../toast/toast.svelte.ts';

  const { Story } = defineMeta({
    title: 'UI/ToastHost',
    component: ToastHost,
    tags: ['autodocs'],
  });
</script>

<Story name="Demo">
  {#snippet template()}
    <div style="padding: 16px; display: flex; gap: 8px;">
      <button
        type="button"
        onclick={() =>
          toastStore.push('Saved to GitHub (siddacool/history-of-data@main)', 'success')}
      >
        Success
      </button>
      <button
        type="button"
        onclick={() => toastStore.push('timeline.json does not match ...', 'error', 5000)}
      >
        Error
      </button>
      <button type="button" onclick={() => toastStore.push('Loading timeline...', 'info')}>
        Info
      </button>
    </div>
    <ToastHost />
  {/snippet}
</Story>
