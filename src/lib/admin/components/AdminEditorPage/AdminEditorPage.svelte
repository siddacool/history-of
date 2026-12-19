<script lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';
  import EventDialog from '#lib/admin/components/EventDialog/EventDialog.svelte';

  type EventKind = 'point' | 'era';

  interface Props {
    appBase?: string;
    open: boolean;
    kind: EventKind;
    editing: PointEvent | EraEvent | null;
    focusField: string | null;
    onClose: () => void;
    onSave: (value: PointEvent | EraEvent) => void;
  }

  let { open, kind, editing, focusField, onClose, onSave }: Props = $props();
</script>

<div class="admin-editor-page">
  <EventDialog {open} {kind} {editing} inline={true} {focusField} {onClose} {onSave} />
</div>

<style lang="scss">
  @layer components {
    .admin-editor-page {
      padding: 20px;
    }
  }
</style>
