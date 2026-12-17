<script lang="ts">
  import { toastStore } from '#lib/common/store/toast/toast.store.svelte.ts';
  import { dismissToast } from '#lib/common/logic/toast/toast.ts';
</script>

{#if toastStore.items.length > 0}
  <div class="toast-host" aria-live="polite" aria-atomic="false">
    {#each toastStore.items as item (item.id)}
      <div class="toast-host__item" role="status" data-kind={item.kind}>
        <p class="toast-host__message">{item.message}</p>
        <button
          type="button"
          class="toast-host__dismiss"
          onclick={() => dismissToast(item.id)}
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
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
    .toast-host__item {
      pointer-events: auto;
      display: flex;
      align-items: start;
      justify-content: space-between;
      gap: var(--space-1);
      padding: 12px 14px;
      border-radius: var(--radius-md);
      border: var(--border-w) solid var(--border);
      background: var(--bg-elevated);
      color: var(--text);
      box-shadow: var(--shadow-2);
    }
    .toast-host__item[data-kind='success'] {
      border-color: var(--success-border);
      background: var(--success-bg);
      color: var(--success-text);
    }
    .toast-host__item[data-kind='error'] {
      border-color: var(--danger-border);
      background: var(--danger-bg);
      color: var(--danger-text);
    }
    .toast-host__message {
      margin: 0;
      font-size: var(--text-sm);
      line-height: var(--leading-normal);
    }
    .toast-host__dismiss {
      border: 0;
      background: transparent;
      color: inherit;
      cursor: pointer;
      font: inherit;
      line-height: 1;
      padding: 2px;
    }
  }
</style>
