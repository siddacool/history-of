<script lang="ts">
  import { toastStore } from '#lib/common/store/toast/toast.store.svelte.ts';
  import { dismissToast } from '#lib/common/logic/toast/toast.ts';
  import Toast from '#lib/common/ui/components/Toast/Toast.svelte';
</script>

{#if toastStore.items.length > 0}
  <div class="toast-host" aria-live="polite" aria-atomic="false">
    {#each toastStore.items as item (item.id)}
      <Toast message={item.message} kind={item.kind} onDismiss={() => dismissToast(item.id)} />
    {/each}
  </div>
{/if}

<style lang="scss">
  @layer components {
    .toast-host {
      position: fixed;
      top: var(--space-2);
      right: var(--space-2);
      z-index: var(--z-toast);
      display: grid;
      gap: var(--space-1);
      width: min(360px, calc(100vw - 32px));
      pointer-events: none;
    }
  }
</style>
