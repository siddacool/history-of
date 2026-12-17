<script lang="ts">
  interface Props {
    message: string;
    kind?: 'info' | 'success' | 'error';
    onDismiss?: () => void;
  }
  let { message, kind = 'info', onDismiss }: Props = $props();
</script>

<div class="ui-toast" role="status" data-kind={kind}>
  <p class="ui-toast__message">{message}</p>
  {#if onDismiss}
    <button type="button" class="ui-toast__dismiss" onclick={onDismiss} aria-label="Dismiss">
      x
    </button>
  {/if}
</div>

<style lang="scss">
  @layer components {
    .ui-toast {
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
    .ui-toast[data-kind='success'] {
      border-color: var(--success-border);
      background: var(--success-bg);
      color: var(--success-text);
    }
    .ui-toast[data-kind='error'] {
      border-color: var(--danger-border);
      background: var(--danger-bg);
      color: var(--danger-text);
    }
    .ui-toast__message {
      margin: 0;
      font-size: var(--text-sm);
      line-height: var(--leading-normal);
    }
    .ui-toast__dismiss {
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
