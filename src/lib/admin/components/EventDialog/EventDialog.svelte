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
    inline?: boolean;
    focusField?: string | null;
  }
</script>

<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import Input from '#lib/common/ui/components/Input/Input.svelte';
  import Textarea from '#lib/common/ui/components/Textarea/Textarea.svelte';
  import Checkbox from '#lib/common/ui/components/Checkbox/Checkbox.svelte';
  import { Dialog } from 'bits-ui';
  import DateTimeField from '#lib/admin/components/DateTimeField/DateTimeField.svelte';
  import EventDialogPreview from '#lib/admin/components/EventDialogPreview/EventDialogPreview.svelte';

  let {
    open,
    kind,
    editing,
    onClose,
    onSave,
    inline = false,
    focusField = null,
  }: EventDialogProps = $props();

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
  let formEl = $state<HTMLFormElement | null>(null);

  $effect(() => {
    if (!open || !focusField || !formEl) return;
    const key = focusField.toLowerCase();
    // try to focus by label text
    const labels = Array.from(formEl.querySelectorAll('label'));
    for (const label of labels) {
      const span = label.querySelector('span');
      if (span && span.textContent?.toLowerCase().includes(key)) {
        const control = label.querySelector('input,textarea,select') as HTMLElement | null;
        control?.focus();
        return;
      }
    }
  });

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
    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const connections = form.connections
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [relRaw, ...rest] = line.split(':');
        const relation = (relRaw || '').trim() as 'before' | 'after' | 'related';
        const targetId = rest.join(':').trim();
        return { relation, targetId };
      })
      .filter(
        (c) =>
          c.targetId &&
          (c.relation === 'before' || c.relation === 'after' || c.relation === 'related'),
      );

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

{#snippet editorForm()}
  <div class="event-dialog__header">
    {#if inline}
      <h2 class="event-dialog__title">
        {editing
          ? kind === 'point'
            ? 'Edit event'
            : 'Edit era'
          : kind === 'point'
            ? 'Add event'
            : 'Add era'}
      </h2>
      <p class="event-dialog__desc">
        {kind === 'point'
          ? 'Point events need a title and a valid date.'
          : 'Eras need a title, valid start/end dates, and start before end.'}
      </p>
    {:else}
      <Dialog.Title class="event-dialog__title">
        {editing
          ? kind === 'point'
            ? 'Edit event'
            : 'Edit era'
          : kind === 'point'
            ? 'Add event'
            : 'Add era'}
      </Dialog.Title>
      <Dialog.Description class="event-dialog__desc">
        {kind === 'point'
          ? 'Point events need a title and a valid date.'
          : 'Eras need a title, valid start/end dates, and start before end.'}
      </Dialog.Description>
    {/if}
  </div>

  <form class="event-dialog__form" onsubmit={submit} bind:this={formEl}>
    <label class="event-dialog__field">
      <span>Title</span>
      <Input type="text" bind:value={form.title} required />
    </label>

    {#if kind === 'point'}
      <DateTimeField label="Date" bind:value={form.date} />
    {:else}
      <DateTimeField label="Start" bind:value={form.start} />
      <DateTimeField label="End" bind:value={form.end} />
      <label class="event-dialog__field">
        <span>Color (optional)</span>
        <Input type="text" bind:value={form.color} placeholder="#22d3ee" />
      </label>
    {/if}

    <label class="event-dialog__field event-dialog__field--full">
      <span>Description</span>
      <Textarea rows={4} bind:value={form.description} />
    </label>

    <label class="event-dialog__field">
      <span>Link (optional)</span>
      <Input type="url" bind:value={form.url} placeholder="https://..." />
    </label>

    <label class="event-dialog__field">
      <span>Tags (comma separated)</span>
      <Input type="text" bind:value={form.tags} placeholder="science, war, europe" />
    </label>
    <label class="event-dialog__field event-dialog__field--full">
      <span>Connections (one per line: before:id / after:id / related:id)</span>
      <Textarea rows={3} bind:value={form.connections} placeholder="before:point-123" />
    </label>

    <div class="event-dialog__flags">
      <Checkbox bind:checked={form.important} label="Important" />
      <Checkbox bind:checked={form.bookmarked} label="Bookmark" />
    </div>

    {#if error}
      <p class="event-dialog__error">{error}</p>
    {/if}

    <div class="event-dialog__actions">
      <Button variant="ghost" onclick={onClose}>Cancel</Button>
      <Button type="submit" variant="primary">{editing ? 'Save changes' : 'Create'}</Button>
    </div>
  </form>
{/snippet}

{#snippet livePreview()}
  <EventDialogPreview
    {kind}
    title={form.title}
    date={form.date}
    start={form.start}
    end={form.end}
    description={form.description}
    tags={form.tags}
    url={form.url}
    important={form.important}
    bookmarked={form.bookmarked}
  />
{/snippet}

{#snippet editorBody()}
  {#if inline}
    <div class="event-dialog__split">
      <div class="event-dialog__main">{@render editorForm()}</div>
      <div class="event-dialog__side">{@render livePreview()}</div>
    </div>
  {:else}
    {@render editorForm()}
  {/if}{/snippet}

{#if inline}
  {#if open}
    <div class="event-dialog event-dialog--inline">
      {@render editorBody()}
    </div>
  {/if}
{:else}
  <Dialog.Root {open} onOpenChange={handleOpenChange}>
    <Dialog.Portal>
      <Dialog.Overlay class="event-dialog__overlay" />
      <Dialog.Content class="event-dialog">
        {@render editorBody()}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
{/if}

<style lang="scss">
  @layer components {
    :global(.event-dialog__overlay) {
      position: fixed;
      inset: 0;
      background: var(--overlay);
      backdrop-filter: blur(2px);
      z-index: var(--z-modal);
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
      gap: var(--space-2);
      margin-bottom: 16px;
    }

    :global(.event-dialog__title) {
      margin: 0;
      font-size: var(--text-2xl);
      color: var(--text);
      font-weight: 600;
    }

    :global(.event-dialog__close) {
      border: 1px solid var(--border-strong);
      background: var(--bg-muted);
      color: var(--text);
      width: 32px;
      height: 32px;
      border-radius: var(--radius-md);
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
      font-size: var(--text-md);
      color: var(--text-muted);
    }

    .event-dialog__field :global(.ui-input),
    .event-dialog__field :global(.ui-textarea) {
      width: 100%;
    }

    .event-dialog__error {
      margin: 0;
      color: var(--danger-text);
      font-size: var(--text-md);
    }

    .event-dialog__actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--space-1);
      margin-top: 4px;
    }
  }

  :global(.event-dialog.event-dialog--inline) {
    position: static;
    inset: auto;
    transform: none;
    width: 100%;
    max-width: none;
    max-height: none;
    overflow: visible;
    border-radius: var(--radius-lg);
    box-shadow: none;
    z-index: 1;
  }

  .event-dialog__split {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(260px, 0.9fr);
    gap: 20px;
    align-items: start;
  }
  .event-dialog__main {
    min-width: 0;
  }
  .event-dialog__side {
    min-width: 0;
    position: sticky;
    top: 12px;
  }
  @media (max-width: 900px) {
    .event-dialog__split {
      grid-template-columns: 1fr;
    }
    .event-dialog__side {
      position: static;
    }
  }
</style>
