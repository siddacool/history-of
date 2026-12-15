<script lang="ts">
  import { toastStore } from '#lib/ui/toast/toast.svelte.ts';
</script>

{#if toastStore.items.length > 0}
  <div class="toast-host" aria-live="polite" aria-label="Notifications">
    {#each toastStore.items as toast (toast.id)}
      <div class="toast-host__item" data-kind={toast.kind} role="status">
        <p class="toast-host__message">{toast.message}</p>
        <button
          type="button"
          class="toast-host__close"
          aria-label="Dismiss notification"
          onclick={() => toastStore.dismiss(toast.id)}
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
      top: 16px;
      right: 16px;
      z-index: 100;
      display: grid;
      gap: 10px;
      width: min(360px, calc(100vw - 32px));
      pointer-events: none;
    }

    .toast-host__item {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 14px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--bg-elevated);
      color: var(--text);
      box-shadow: 0 10px 24px var(--shadow-color);
    }

    .toast-host__item[data-kind='success'] {
      background: var(--success-bg);
      border-color: var(--success-border);
      color: var(--success-text);
    }

    .toast-host__item[data-kind='error'] {
      background: var(--danger-bg);
      border-color: var(--danger-border);
      color: var(--danger-text);
    }

    .toast-host__item[data-kind='warning'] {
      background: var(--warning-bg);
      border-color: var(--warning-border);
      color: var(--warning-text);
    }

    .toast-host__message {
      margin: 0;
      font-size: 14px;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }

    .toast-host__close {
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
      padding: 0;
      opacity: 0.7;
    }

    .toast-host__close:hover {
      opacity: 1;
    }
  }
</style>
