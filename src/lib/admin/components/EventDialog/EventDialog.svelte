<script module lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';
  import { isoToTimestampMs, isValidIsoDateTime } from '#lib/events';

  export type EventKind = 'point' | 'era';

  export interface EventDialogProps {
    open: boolean;
    kind: EventKind;
    editing: PointEvent | EraEvent | null;
    onClose: () => void;
    onSave: (value: PointEvent | EraEvent) => void;
  }
</script>

<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import { Dialog } from 'bits-ui';
  import DateTimeField from '#lib/admin/components/DateTimeField/DateTimeField.svelte';

  let { open, kind, editing, onClose, onSave }: EventDialogProps = $props();

  type FormState = {
    title: string;
    description: string;
    url: string;
    tags: string;
    important: boolean;
    bookmarked: boolean;
    date: string;
    start: string;
    end: string;
    color: string;
    connections: string;
  };

  function emptyForm(): FormState {
    return {
      title: '',
      description: '',
      url: '',
      tags: '',
      important: false,
      bookmarked: false,
      date: '',
      start: '',
      end: '',
      color: '',
      connections: '',
    };
  }

  function formFromEditing(currentKind: EventKind, value: PointEvent | EraEvent | null): FormState {
    if (!value) return emptyForm();
    if (currentKind === 'point') {
      const p = value as PointEvent;
      return {
        title: p.title,
        description: p.description ?? '',
        url: p.url ?? '',
        tags: (p.tags ?? []).join(', '),
        important: !!p.important,
        bookmarked: !!p.bookmarked,
        date: p.date,
        start: '',
        end: '',
        color: '',
        connections: (p.connections ?? []).map((c) => `${c.relation}:${c.targetId}`).join('\n'),
      };
    }
    const e = value as EraEvent;
    return {
      title: e.title,
      description: e.description ?? '',
      url: e.url ?? '',
      tags: (e.tags ?? []).join(', '),
      important: !!e.important,
      bookmarked: !!e.bookmarked,
      color: e.color ?? '',
      start: e.start,
      end: e.end,
      date: '',
      connections: (e.connections ?? []).map((c) => `${c.relation}:${c.targetId}`).join('\n'),
    };
  }

  let form = $state<FormState>(emptyForm());
  let error = $state('');

  $effect(() => {
    if (open) {
      form = formFromEditing(kind, editing);
      error = '';
    }
  });

  function handleOpenChange(next: boolean): void {
    if (!next) onClose();
  }

  function submit(event: SubmitEvent): void {
    event.preventDefault();
    error = '';

    const title = form.title.trim();
    if (!title) {
      error = 'Title is required.';
      return;
    }

    const now = new Date().toISOString();
    const tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
    const connections = form.connections.split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line) => {
      const [relRaw, ...rest] = line.split(':');
      const relation = (relRaw || '').trim() as 'before' | 'after' | 'related';
      const targetId = rest.join(':').trim();
      return { relation, targetId };
    }).filter((c) => c.targetId && (c.relation === 'before' || c.relation === 'after' || c.relation === 'related'));

    const base = {
      id: editing?.id ?? '',
      title,
      description: form.description.trim() || undefined,
      url: form.url.trim() || undefined,
      tags: tags.length ? tags : undefined,
      important: form.important || undefined,
      connections: connections.length ? connections : undefined,
      createdAt: editing?.createdAt ?? now,
      updatedAt: now,
    };

    if (kind === 'point') {
      if (!form.date) {
        error = 'Date is required.';
        return;
      }
      if (!isValidIsoDateTime(form.date)) {
        error = 'Date must be valid.';
        return;
      }
      onSave({
        ...base,
        bookmarked: form.bookmarked || undefined,
        date: form.date,
      } satisfies PointEvent);
      return;
    }

    if (!form.start || !form.end) {
      error = 'Start and end dates are required.';
      return;
    }
    if (!isValidIsoDateTime(form.start) || !isValidIsoDateTime(form.end)) {
      error = 'Start and end dates must be valid.';
      return;
    }
    if (isoToTimestampMs(form.start) > isoToTimestampMs(form.end)) {
      error = 'Start date must be before or equal to end date.';
      return;
    }

    onSave({
      ...base,
      bookmarked: form.bookmarked || undefined,
      color: form.color.trim() || undefined,
      start: form.start,
      end: form.end,
    } satisfies EraEvent);
  }
</script>

<Dialog.Root {open} onOpenChange={handleOpenChange}>
  <Dialog.Portal>
    <Dialog.Overlay class="event-dialog__overlay" />
    <Dialog.Content class="event-dialog">
      <div class="event-dialog__header">
        <Dialog.Title class="event-dialog__title">
          {editing
            ? kind === 'point'
              ? 'Edit event'
              : 'Edit era'
            : kind === 'point'
              ? 'Create event'
              : 'Create era'}
        </Dialog.Title>
        <Dialog.Close class="event-dialog__close" aria-label="Close">×</Dialog.Close>
      </div>

      <form class="event-dialog__form" onsubmit={submit}>
        <label class="event-dialog__field">
          <span>Title</span>
          <input type="text" bind:value={form.title} required />
        </label>

        {#if kind === 'point'}
          <div class="event-dialog__field">
            <DateTimeField label="Date" bind:value={form.date} />
          </div>
        {:else}
          <div class="event-dialog__field">
            <DateTimeField label="Start date" bind:value={form.start} />
          </div>
          <div class="event-dialog__field">
            <DateTimeField label="End date" bind:value={form.end} />
          </div>
          <label class="event-dialog__field">
            <span>Color (optional)</span>
            <input type="text" bind:value={form.color} placeholder="#d8cbb8 or css color" />
          </label>
        {/if}

        <label class="event-dialog__field">
          <span>Description</span>
          <textarea rows="4" bind:value={form.description}></textarea>
        </label>

        <label class="event-dialog__field">
          <span>Link (optional)</span>
          <input type="url" bind:value={form.url} placeholder="https://..." />
        </label>

        <label class="event-dialog__field">
          <span>Tags (comma separated)</span>
          <input type="text" bind:value={form.tags} placeholder="science, war, europe" />
        </label>

        <div class="event-dialog__flags">
          <label class="event-dialog__flag">
            <input type="checkbox" bind:checked={form.important} /> Important
          </label>
          <label class="event-dialog__flag">
            <input type="checkbox" bind:checked={form.bookmarked} /> Bookmark
          </label>
        </div>

        {#if error}
          <p class="event-dialog__error">{error}</p>
        {/if}

        <div class="event-dialog__actions">
          <Button variant="ghost" onclick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">{editing ? 'Save changes' : 'Create'}</Button>
        </div>
      </form>
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style lang="scss">
  @layer components {
    :global(.event-dialog__overlay) {
      position: fixed;
      inset: 0;
      background: var(--overlay);
      backdrop-filter: blur(2px);
      z-index: 40;
    }

    :global(.event-dialog) {
      position: fixed;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: min(720px, calc(100vw - 32px));
      max-height: calc(100dvh - 32px);
      overflow: auto;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px;
      z-index: 41;
      box-shadow: 0 20px 60px var(--shadow-color-strong);
    }

    .event-dialog__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 16px;
    }

    :global(.event-dialog__title) {
      margin: 0;
      font-size: 24px;
      color: var(--text);
      font-weight: 600;
    }

    :global(.event-dialog__close) {
      border: 1px solid var(--border-strong);
      background: var(--bg-muted);
      color: var(--text);
      width: 32px;
      height: 32px;
      border-radius: 8px;
      cursor: pointer;
      font: inherit;
      line-height: 1;
    }

    .event-dialog__form {
      display: grid;
      gap: 14px;
    }

    .event-dialog__field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 14px;
      color: var(--text-muted);
    }

    .event-dialog__field input,
    .event-dialog__field textarea {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      background: var(--bg-elevated);
      color: var(--text);
      font: inherit;
    }

    .event-dialog__error {
      margin: 0;
      color: var(--danger-text);
      font-size: 14px;
    }

    .event-dialog__actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 4px;
    }
  }
</style>
