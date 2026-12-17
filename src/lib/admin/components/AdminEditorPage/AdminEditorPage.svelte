<script lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';
  import EventDialog from '#lib/admin/components/EventDialog/EventDialog.svelte';

  type EventKind = 'point' | 'era';

  interface Props {
    appBase: string;
    open: boolean;
    kind: EventKind;
    editing: PointEvent | EraEvent | null;
    focusField: string | null;
    onClose: () => void;
    onSave: (value: PointEvent | EraEvent) => void;
  }

  let { appBase, open, kind, editing, focusField, onClose, onSave }: Props = $props();
</script>

<div class="admin-editor-page">
  <div class="admin-editor-page__crumb">
    <button type="button" class="admin-editor-page__back" onclick={onClose}>
      ← {kind === 'point' ? 'Events' : 'Eras'}
    </button>
    <span class="admin-editor-page__sep">/</span>
    <span class="admin-editor-page__current">
      {editing
        ? kind === 'point'
          ? 'Edit event'
          : 'Edit era'
        : kind === 'point'
          ? 'New event'
          : 'New era'}
    </span>
    <code class="admin-editor-page__route">
      {appBase}/admin/{kind === 'point' ? 'events' : 'eras'}/{editing
        ? `${editing.id}/edit`
        : 'new'}
    </code>
  </div>

  <EventDialog {open} {kind} {editing} inline={true} {focusField} {onClose} {onSave} />
</div>

<style lang="scss">
  @layer components {
    .admin-editor-page {
      display: grid;
      gap: 16px;
    }
    .admin-editor-page__crumb {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: var(--text-sm);
      color: var(--text-muted);
      margin-bottom: 4px;
      flex-wrap: wrap;
    }
    .admin-editor-page__back {
      border: 0;
      background: none;
      padding: 0;
      color: var(--color-accent, var(--color-primary));
      font: inherit;
      cursor: pointer;
      text-decoration: none;
    }
    .admin-editor-page__back:hover {
      text-decoration: underline;
    }
    .admin-editor-page__sep {
      opacity: 0.6;
    }
    .admin-editor-page__current {
      color: var(--color-text);
      font-weight: 600;
    }
    .admin-editor-page__route {
      margin-left: auto;
      font-size: var(--text-xs);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      background: var(--color-surface-2);
      padding: 2px 8px;
      border-radius: var(--radius-sm);
      color: var(--color-text-muted);
    }
    @media (max-width: 700px) {
      .admin-editor-page__route {
        margin-left: 0;
        width: 100%;
      }
    }
  }
</style>
