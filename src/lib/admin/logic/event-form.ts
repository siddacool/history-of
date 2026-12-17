import { isValidIsoDateTime, isoToTimestampMs, type EraEvent, type PointEvent } from '#lib/events';

export type EventKind = 'point' | 'era';

export type EventFormState = {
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

export function emptyEventForm(): EventFormState {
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

export function eventFormFromEditing(
  currentKind: EventKind,
  value: PointEvent | EraEvent | null,
): EventFormState {
  if (!value) return emptyEventForm();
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
    date: '',
    start: e.start,
    end: e.end,
    color: e.color ?? '',
    connections: (e.connections ?? []).map((c) => `${c.relation}:${c.targetId}`).join('\n'),
  };
}

export function parseEventForm(
  kind: EventKind,
  form: EventFormState,
  editing: PointEvent | EraEvent | null,
): { value?: PointEvent | EraEvent; error?: string } {
  const title = form.title.trim();
  if (!title) return { error: 'Title is required.' };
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

  if (kind === 'point') {
    if (!form.date) return { error: 'Date is required.' };
    if (!isValidIsoDateTime(form.date)) return { error: 'Date must be valid.' };
    return {
      value: {
        ...(editing as PointEvent | null),
        title,
        date: form.date,
        description: form.description.trim() || undefined,
        url: form.url.trim() || undefined,
        tags: tags.length ? tags : undefined,
        important: form.important || undefined,
        bookmarked: form.bookmarked || undefined,
        connections: connections.length ? connections : undefined,
      } as PointEvent,
    };
  }
  if (!form.start || !form.end) return { error: 'Start and end dates are required.' };
  if (!isValidIsoDateTime(form.start) || !isValidIsoDateTime(form.end))
    return { error: 'Start and end dates must be valid.' };
  if (isoToTimestampMs(form.start) > isoToTimestampMs(form.end))
    return { error: 'Start date must be before or equal to end date.' };
  return {
    value: {
      ...(editing as EraEvent | null),
      title,
      start: form.start,
      end: form.end,
      color: form.color.trim() || undefined,
      description: form.description.trim() || undefined,
      url: form.url.trim() || undefined,
      tags: tags.length ? tags : undefined,
      important: form.important || undefined,
      bookmarked: form.bookmarked || undefined,
      connections: connections.length ? connections : undefined,
    } as EraEvent,
  };
}
