<script lang="ts">
  import { Dialog } from 'bits-ui';
  import type { TimelineData } from '#lib/events';

  interface Props {
    open: boolean;
    importFileName: string | null;
    importPreview: TimelineData | null;
    importMode: 'replace' | 'merge';
    onClose: () => void;
    onModeChange: (mode: 'replace' | 'merge') => void;
    onApply: () => void;
  }

  let { open, importFileName, importPreview, importMode, onClose, onModeChange, onApply }: Props =
    $props();
</script>

<Dialog.Root
  {open}
  onOpenChange={(o) => {
    if (!o) onClose();
  }}
>
  <Dialog.Portal>
    <Dialog.Overlay class="admin-modal__overlay" />
    <Dialog.Content class="admin-modal">
      <div class="admin-modal__header">
        <Dialog.Title class="admin-modal__title">Import preview</Dialog.Title>
        <Dialog.Description class="admin-modal__desc">
          Validated JSON{importFileName ? ` (${importFileName})` : ''}. Choose how to apply it.
        </Dialog.Description>
      </div>
      {#if importPreview}
        <div class="admin-import-preview">
          <div class="admin-import-preview__stats">
            <div><strong>{importPreview.pointEvents.length}</strong> events</div>
            <div><strong>{importPreview.eras.length}</strong> eras</div>
          </div>
          <div class="admin-import-preview__names">
            <p>
              <strong>Events:</strong>
              {importPreview.pointEvents.length
                ? importPreview.pointEvents
                    .slice(0, 5)
                    .map((p) => p.title)
                    .join(', ') + (importPreview.pointEvents.length > 5 ? ', .' : '')
                : '-'}
            </p>
            <p>
              <strong>Eras:</strong>
              {importPreview.eras.length
                ? importPreview.eras
                    .slice(0, 5)
                    .map((e) => e.title)
                    .join(', ') + (importPreview.eras.length > 5 ? ', .' : '')
                : '-'}
            </p>
          </div>
          <div class="admin-import-preview__modes">
            <label class="admin-import-preview__mode">
              <input
                type="radio"
                name="importMode"
                value="replace"
                checked={importMode === 'replace'}
                onchange={() => onModeChange('replace')}
              />
              Replace current data
            </label>
            <label class="admin-import-preview__mode">
              <input
                type="radio"
                name="importMode"
                value="merge"
                checked={importMode === 'merge'}
                onchange={() => onModeChange('merge')}
              />
              Merge (add new IDs only)
            </label>
          </div>
        </div>
      {/if}
      <div class="admin-modal__actions">
        <button
          type="button"
          class="admin-page__button admin-page__button--secondary"
          onclick={onClose}
        >
          Cancel
        </button>
        <button type="button" class="admin-page__button" onclick={onApply}>
          {importMode === 'merge' ? 'Merge import' : 'Replace & import'}
        </button>
      </div>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style lang="scss">
  @layer components {
    :global(.admin-modal__overlay) {
      position: fixed;
      inset: 0;
      background: color-mix(in srgb, #000 35%, transparent);
      z-index: var(--z-modal);
    }
    :global(.admin-modal) {
      position: fixed;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: min(560px, calc(100vw - 32px));
      max-height: calc(100dvh - 32px);
      overflow: auto;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      padding: var(--space-2);
      z-index: calc(var(--z-modal) + 1);
      display: grid;
      gap: var(--space-2);
    }
    .admin-modal__header {
      display: grid;
      gap: 4px;
    }
    :global(.admin-modal__title) {
      margin: 0;
      font-size: var(--text-lg);
      font-weight: 700;
      color: var(--text);
    }
    :global(.admin-modal__desc) {
      margin: 0;
      font-size: var(--text-sm);
      color: var(--text-muted);
    }
    .admin-modal__actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--space-1);
      flex-wrap: wrap;
    }
    .admin-import-preview {
      display: grid;
      gap: var(--space-1-5);
    }
    .admin-import-preview__stats {
      display: flex;
      gap: var(--space-2);
      font-size: var(--text-sm);
      color: var(--text);
    }
    .admin-import-preview__names {
      font-size: var(--text-sm);
      color: var(--text-muted);
      display: grid;
      gap: 6px;
    }
    .admin-import-preview__names p {
      margin: 0;
    }
    .admin-import-preview__modes {
      display: grid;
      gap: 8px;
    }
    .admin-import-preview__mode {
      display: flex;
      gap: 8px;
      align-items: center;
      font-size: var(--text-sm);
      color: var(--text);
    }
    .admin-page__button {
      height: 36px;
      padding: 0 14px;
      border-radius: var(--radius-md);
      border: 1px solid var(--color-primary);
      background: var(--color-primary);
      color: var(--color-primary-contrast);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      cursor: pointer;
    }
    .admin-page__button--secondary {
      background: transparent;
      color: var(--text);
      border-color: var(--border);
    }
  }
</style>
