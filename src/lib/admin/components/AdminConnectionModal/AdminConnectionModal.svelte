<script module lang="ts">
  export type TokenStatusKind = 'idle' | 'checking' | 'ok' | 'error';

  export interface AdminConnectionModalProps {
    open: boolean;
    token: string;
    tokenStatusKind: TokenStatusKind;
    onClose: () => void;
    onTokenChange: (value: string) => void;
    onCheck: () => void;
    onSave: () => void;
    onRemove: () => void;
  }
</script>

<script lang="ts">
  import { Dialog } from 'bits-ui';

  let {
    open,
    token,
    tokenStatusKind,
    onClose,
    onTokenChange,
    onCheck,
    onSave,
    onRemove,
  }: AdminConnectionModalProps = $props();
</script>

<Dialog.Root
  {open}
  onOpenChange={(v) => {
    if (!v) onClose();
  }}
>
  <Dialog.Portal>
    <Dialog.Overlay class="event-dialog__overlay" />
    <Dialog.Content class="event-dialog event-dialog--token">
      <div class="event-dialog__header">
        <Dialog.Title class="event-dialog__title">GitHub connection</Dialog.Title>
        <Dialog.Close class="event-dialog__close" aria-label="Close">x</Dialog.Close>
      </div>
      <p class="admin-token__hint">
        Token is stored only in this browser's localStorage. It needs Contents: Read and write
        access to the configured data repo.
      </p>
      <label class="admin-field">
        <span>Personal access token</span>
        <input
          value={token}
          oninput={(e) => onTokenChange(e.currentTarget.value)}
          type="password"
          autocomplete="off"
          placeholder="github_pat_..."
        />
      </label>
      <div class="admin-token__actions">
        <button
          type="button"
          class="admin-page__button"
          onclick={onCheck}
          disabled={tokenStatusKind === 'checking'}
        >
          Check token
        </button>
        <button
          type="button"
          class="admin-page__button admin-page__button--secondary"
          onclick={onSave}
        >
          Save token
        </button>
        <button
          type="button"
          class="admin-page__button admin-page__button--secondary"
          onclick={onRemove}
        >
          Remove token
        </button>
      </div>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style lang="scss">
  @layer components {
    .admin-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 12px;
    }
    .admin-field span {
      font-size: var(--text-md);
      color: var(--text-muted);
    }
    .admin-field input {
      padding: 10px 12px;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-md);
      background: var(--bg-elevated);
      color: var(--text);
      font: inherit;
    }
    .admin-token__hint {
      margin: 0;
      font-size: var(--text-sm);
      color: var(--text-muted);
      line-height: 1.5;
    }
    .admin-token__actions {
      display: flex;
      gap: var(--space-1);
      flex-wrap: wrap;
      margin-top: 12px;
    }
    :global(.event-dialog--token) {
      max-width: 560px;
    }
  }
</style>
