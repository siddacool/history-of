<script module lang="ts">
  import type { EraEvent, PointEvent, TimelineData } from '#lib/events';

  export interface AdminPanelProps {
    initialTimeline: TimelineData;
    sourceMode: 'local' | 'remote' | 'github';
    sourceLabel: string;
    isDev: boolean;
    activeTab: 'points' | 'eras';
    initialEditId?: string | null;
    initialEditNew?: boolean;
  }
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import { get } from 'svelte/store';
  import { Dialog } from 'bits-ui';
  import { createVirtualizer } from '@tanstack/svelte-virtual';
  import { beforeNavigate, goto } from '$app/navigation';

  const browser = typeof window !== 'undefined';
  import {
    TIMELINE_SCHEMA_VERSION,
    isValidIsoDateTime,
    isoToTimestampMs,
    checkGithubToken,
    clearStoredAdminToken,
    getStoredAdminToken,
    parseTimelineData,
    readTimeline,
    saveTimeline,
    storeAdminToken,
  } from '#lib/events';
  import EventDialog from '#lib/admin/components/EventDialog/EventDialog.svelte';
  import AdminToolbar from '#lib/admin/components/AdminToolbar/AdminToolbar.svelte';
  import AdminTabs from '#lib/admin/components/AdminTabs/AdminTabs.svelte';
  import AdminPointsTable from '#lib/admin/components/AdminPointsTable/AdminPointsTable.svelte';
  import AdminErasTable from '#lib/admin/components/AdminErasTable/AdminErasTable.svelte';
  import AdminDataActions from '#lib/admin/components/AdminDataActions/AdminDataActions.svelte';
  import { pushToast } from '#lib/common/logic/toast/toast.ts';

  import Modal from '#lib/common/ui/components/Modal/Modal.svelte';
  import ThemeControl from '#lib/common/components/ThemeControl/ThemeControl.svelte';
  import MotionControl from '#lib/common/components/MotionControl/MotionControl.svelte';
  import { SvelteSet } from 'svelte/reactivity';

  type EventKind = 'point' | 'era';

  let {
    initialTimeline,
    sourceMode,
    sourceLabel: initialSourceLabel,
    isDev,
    activeTab,
    initialEditId = null,
    initialEditNew = false,
  }: AdminPanelProps = $props();

  const appBase = import.meta.env.BASE_URL.replace(/\/$/, '');

  type StatusKind = 'idle' | 'saving' | 'saved' | 'error' | 'loading';
  type TokenStatusKind = 'idle' | 'checking' | 'ok' | 'error';

  // svelte-ignore state_referenced_locally
  let pointEvents = $state<PointEvent[]>(
    structuredClone($state.snapshot(initialTimeline.pointEvents)),
  );
  // svelte-ignore state_referenced_locally
  let eras = $state<EraEvent[]>(structuredClone($state.snapshot(initialTimeline.eras)));
  // svelte-ignore state_referenced_locally
  let savedPointEvents = $state<PointEvent[]>(
    structuredClone($state.snapshot(initialTimeline.pointEvents)),
  );
  // svelte-ignore state_referenced_locally
  let savedEras = $state<EraEvent[]>(structuredClone($state.snapshot(initialTimeline.eras)));
  let statusKind = $state<StatusKind>('idle');
  let lastSavedAt = $state<string | null>(null);
  let importFileName = $state('');
  let importPreview = $state<TimelineData | null>(null);
  let importMode = $state<'replace' | 'merge'>('replace');
  // svelte-ignore state_referenced_locally
  let sourceLabel = $state(initialSourceLabel);
  let githubToken = $state('');
  let tokenModalOpen = $state(false);
  let tokenStatusKind = $state<TokenStatusKind>('idle');
  let settingsOpen = $state(false);
  let search = $state('');
  let filterImportant = $state(false);
  let filterBookmarked = $state(false);
  let filterHasLink = $state(false);
  let filterHasTags = $state(false);
  let filterUnsavedOnly = $state(false);
  let sortKey = $state<string>('createdAt');
  let sortDir = $state<'asc' | 'desc'>('desc');
  const DRAFT_KEY = 'history-of.admin.draft.v1';
  // draft restored flag omitted
  let selectedPointIds = $state<string[]>([]);
  let selectedEraIds = $state<string[]>([]);
  type HistoryEntry = { pointEvents: PointEvent[]; eras: EraEvent[] };
  let undoStack: HistoryEntry[] = [];
  let redoStack: HistoryEntry[] = [];
  let canUndo = $state(false);
  let canRedo = $state(false);

  function syncHistoryFlags(): void {
    canUndo = undoStack.length > 0;
    canRedo = redoStack.length > 0;
  }
  function pushHistory(): void {
    undoStack.push({
      pointEvents: structuredClone($state.snapshot(pointEvents)),
      eras: structuredClone($state.snapshot(eras)),
    });
    if (undoStack.length > 50) undoStack.shift();
    redoStack = [];
    syncHistoryFlags();
  }
  function undo(): void {
    const prev = undoStack.pop();
    if (!prev) return;
    redoStack.push({
      pointEvents: structuredClone($state.snapshot(pointEvents)),
      eras: structuredClone($state.snapshot(eras)),
    });
    pointEvents = structuredClone(prev.pointEvents);
    eras = structuredClone(prev.eras);
    syncHistoryFlags();
  }
  function redo(): void {
    const next = redoStack.pop();
    if (!next) return;
    undoStack.push({
      pointEvents: structuredClone($state.snapshot(pointEvents)),
      eras: structuredClone($state.snapshot(eras)),
    });
    pointEvents = structuredClone(next.pointEvents);
    eras = structuredClone(next.eras);
    syncHistoryFlags();
  }

  let dialogOpen = $state(false);
  let dialogKind = $state<EventKind>('point');
  let editing = $state<PointEvent | EraEvent | null>(null);
  let editorFocusField = $state<string | null>(null);

  let pointsScrollEl = $state<HTMLDivElement | null>(null);
  let erasScrollEl = $state<HTMLDivElement | null>(null);

  function snapshot(items: unknown): string {
    return JSON.stringify(items);
  }

  function makePointMap(items: PointEvent[]): Map<string, string> {
    return new Map(items.map((p) => [p.id, snapshot(p)]));
  }

  function makeEraMap(items: EraEvent[]): Map<string, string> {
    return new Map(items.map((e) => [e.id, snapshot(e)]));
  }

  const savedPointMap = $derived(makePointMap(savedPointEvents));
  const savedEraMap = $derived(makeEraMap(savedEras));

  function pointChangeState(point: PointEvent): 'new' | 'edited' | null {
    const prev = savedPointMap.get(point.id);
    if (!prev) return 'new';
    return prev !== snapshot(point) ? 'edited' : null;
  }

  function eraChangeState(era: EraEvent): 'new' | 'edited' | null {
    const prev = savedEraMap.get(era.id);
    if (!prev) return 'new';
    return prev !== snapshot(era) ? 'edited' : null;
  }

  const pointChanges = $derived.by(() => {
    let count = 0;
    for (const p of pointEvents) if (pointChangeState(p)) count += 1;
    for (const p of savedPointEvents) if (!pointEvents.some((x) => x.id === p.id)) count += 1;
    return count;
  });

  const eraChanges = $derived.by(() => {
    let count = 0;
    for (const e of eras) if (eraChangeState(e)) count += 1;
    for (const e of savedEras) if (!eras.some((x) => x.id === e.id)) count += 1;
    return count;
  });

  const totalChanges = $derived(pointChanges + eraChanges);

  const validationIssues = $derived.by(() => {
    const issues: string[] = [];
    const pointIds = new SvelteSet<string>();
    for (const p of pointEvents) {
      if (pointIds.has(p.id)) issues.push(`Duplicate event id: ${p.id}`);
      pointIds.add(p.id);
      if (!p.title.trim()) issues.push(`Event missing title (${p.id})`);
      if (!isValidIsoDateTime(p.date)) issues.push(`Invalid event date: ${p.title || p.id}`);
    }
    const eraIds = new SvelteSet<string>();
    for (const e of eras) {
      if (eraIds.has(e.id)) issues.push(`Duplicate era id: ${e.id}`);
      eraIds.add(e.id);
      if (!e.title.trim()) issues.push(`Era missing title (${e.id})`);
      if (!isValidIsoDateTime(e.start) || !isValidIsoDateTime(e.end))
        issues.push(`Invalid era dates: ${e.title || e.id}`);
      else if (isoToTimestampMs(e.start) > isoToTimestampMs(e.end))
        issues.push(`Era start is after end: ${e.title || e.id}`);
    }
    return issues.slice(0, 8);
  });

  function saveDraft(): void {
    if (!browser) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ pointEvents, eras, savedAt: new Date().toISOString() }),
      );
    } catch {
      // ignore local draft persistence errors
    }
  }
  function loadDraft(): TimelineData | null {
    if (!browser) return null;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as unknown;
      const data = parseTimelineData(parsed);
      return data;
    } catch {
      return null;
    }
  }
  function clearDraft(): void {
    if (!browser) return;
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
  }

  function handleGlobalKeydown(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      void save();
    }
    if (e.key === 'Escape' && dialogOpen) {
      closeDialog();
    }
  }

  onMount(() => {
    if (!browser) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (totalChanges > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);

    void (async () => {
      if (!isDev) return;
      githubToken = getStoredAdminToken();
      if (githubToken) {
        tokenStatusKind = 'idle';
      }
      if (sourceMode !== 'local') {
        statusKind = 'loading';
        try {
          const remote = await readTimeline(fetch);
          if (remote) {
            pointEvents = structuredClone($state.snapshot(remote.timeline.pointEvents));
            eras = structuredClone($state.snapshot(remote.timeline.eras));
            savedPointEvents = structuredClone($state.snapshot(remote.timeline.pointEvents));
            savedEras = structuredClone($state.snapshot(remote.timeline.eras));
            sourceLabel = remote.sourceLabel;
          }
          statusKind = 'idle';
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to load timeline data.';
          statusKind = 'error';
          pushToast(message, 'error', 5000);
        }
      }

      const draft = loadDraft();
      if (draft) {
        const same =
          JSON.stringify(draft.pointEvents) === JSON.stringify(pointEvents) &&
          JSON.stringify(draft.eras) === JSON.stringify(eras);
        if (!same) {
          pointEvents = structuredClone(draft.pointEvents);
          eras = structuredClone(draft.eras);
          pushToast('Restored local admin draft (unsaved changes).', 'success', 3500);
        } else {
          clearDraft();
        }
      }
    })();

    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  });

  let lastRouteEditorKey = '';
  $effect(() => {
    const kind: EventKind = activeTab === 'points' ? 'point' : 'era';
    const id = initialEditId;
    const isNew = initialEditNew;
    const key = `${kind}:${isNew ? '__new__' : (id ?? '')}`;

    if (!isNew && !id) {
      lastRouteEditorKey = key;
      pendingFocusField = null;
      if (dialogOpen) closeEditorState();
      return;
    }

    if (isNew) {
      lastRouteEditorKey = key;
      if (!(dialogOpen && dialogKind === kind && editing === null)) {
        openCreateEditor(kind);
      }
      return;
    }

    const found =
      kind === 'point' ? pointEvents.find((p) => p.id === id) : eras.find((e) => e.id === id);
    if (found) {
      if (lastRouteEditorKey === key && dialogOpen && dialogKind === kind && editing?.id === id) {
        return;
      }
      lastRouteEditorKey = key;
      const focus = pendingFocusField;
      pendingFocusField = null;
      openEditEditor(kind, found, focus);
    } else if (statusKind !== 'loading') {
      lastRouteEditorKey = key;
      closeEditorState();
    }
  });

  $effect(() => {
    if (!browser || statusKind === 'loading') return;
    // track data for autosave
    const p = pointEvents;
    const e = eras;
    if (totalChanges > 0) {
      saveDraft();
    } else {
      clearDraft();
    }
    void p;
    void e;
  });

  function normalize(s: string): string {
    return s.toLowerCase().trim();
  }

  function compareValues(
    a: string | undefined,
    b: string | undefined,
    dir: 'asc' | 'desc',
  ): number {
    const av = a ?? '';
    const bv = b ?? '';
    const base = av.localeCompare(bv);
    return dir === 'asc' ? base : -base;
  }

  const filteredPoints = $derived.by(() => {
    const q = normalize(search);
    const items = pointEvents.filter((p) => {
      if (filterImportant && !p.important) return false;
      if (filterBookmarked && !p.bookmarked) return false;
      if (filterHasLink && !p.url) return false;
      if (filterHasTags && !(p.tags ?? []).length) return false;
      if (filterUnsavedOnly && !pointChangeState(p)) return false;
      if (!q) return true;
      return (
        normalize(p.title).includes(q) ||
        normalize(p.description ?? '').includes(q) ||
        normalize(p.date).includes(q) ||
        (p.tags ?? []).some((t) => normalize(t).includes(q))
      );
    });
    return [...items].sort((a, b) => {
      if (sortKey === 'date') return compareValues(a.date, b.date, sortDir);
      if (sortKey === 'title') return compareValues(a.title, b.title, sortDir);
      if (sortKey === 'updatedAt') return compareValues(a.updatedAt, b.updatedAt, sortDir);
      return compareValues(a.createdAt, b.createdAt, sortDir);
    });
  });

  const filteredEras = $derived.by(() => {
    const q = normalize(search);
    const items = eras.filter((e) => {
      if (filterImportant && !e.important) return false;
      if (filterBookmarked && !e.bookmarked) return false;
      if (filterHasLink && !e.url) return false;
      if (filterHasTags && !(e.tags ?? []).length) return false;
      if (filterUnsavedOnly && !eraChangeState(e)) return false;
      if (!q) return true;
      return (
        normalize(e.title).includes(q) ||
        normalize(e.description ?? '').includes(q) ||
        normalize(e.start).includes(q) ||
        normalize(e.end).includes(q) ||
        (e.tags ?? []).some((t) => normalize(t).includes(q))
      );
    });
    return [...items].sort((a, b) => {
      if (sortKey === 'start') return compareValues(a.start, b.start, sortDir);
      if (sortKey === 'end') return compareValues(a.end, b.end, sortDir);
      if (sortKey === 'title') return compareValues(a.title, b.title, sortDir);
      if (sortKey === 'updatedAt') return compareValues(a.updatedAt, b.updatedAt, sortDir);
      return compareValues(a.createdAt, b.createdAt, sortDir);
    });
  });

  const pointsVirtualizer = createVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: 0,
    getScrollElement: () => pointsScrollEl,
    estimateSize: () => 56,
    overscan: 8,
  });

  const erasVirtualizer = createVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: 0,
    getScrollElement: () => erasScrollEl,
    estimateSize: () => 56,
    overscan: 8,
  });

  $effect(() => {
    const count = filteredPoints.length;
    const el = pointsScrollEl;
    get(pointsVirtualizer).setOptions({
      count,
      getScrollElement: () => el,
      estimateSize: () => 56,
      overscan: 8,
    });
  });

  $effect(() => {
    const count = filteredEras.length;
    const el = erasScrollEl;
    get(erasVirtualizer).setOptions({
      count,
      getScrollElement: () => el,
      estimateSize: () => 56,
      overscan: 8,
    });
  });

  function toggleSort(key: string): void {
    if (sortKey === key) {
      sortDir = sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      sortKey = key;
      sortDir = key === 'title' ? 'asc' : 'desc';
    }
  }

  function sortMark(key: string): string {
    if (sortKey !== key) return '';
    return sortDir === 'asc' ? ' â†‘' : ' â†“';
  }

  function makeId(prefix: 'point' | 'era'): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now()}`;
  }

  function listPath(kind: EventKind): string {
    return `${appBase}/admin/${kind === 'point' ? 'events' : 'eras'}`;
  }
  function newPath(kind: EventKind): string {
    return `${listPath(kind)}/new`;
  }
  function editPath(kind: EventKind, id: string): string {
    return `${listPath(kind)}/${encodeURIComponent(id)}`;
  }

  let skipUnsavedGuard = false;
  beforeNavigate(({ cancel, willUnload, to }) => {
    if (skipUnsavedGuard) return;
    if (totalChanges <= 0) return;
    if (willUnload) return;
    // Admin layout keeps state mounted across admin routes.
    if (to?.url.pathname.startsWith(`${appBase}/admin`)) return;
    if (!confirm('You have unsaved changes. Leave this page?')) {
      cancel();
    }
  });

  async function navTo(path: string, options?: { skipGuard?: boolean }): Promise<void> {
    if (options?.skipGuard) skipUnsavedGuard = true;
    try {
      // eslint-disable-next-line svelte/no-navigation-without-resolve -- internal admin path
      await goto(path);
    } finally {
      skipUnsavedGuard = false;
    }
  }

  function openCreateEditor(kind: EventKind): void {
    dialogKind = kind;
    editing = null;
    editorFocusField = null;
    dialogOpen = true;
  }

  function openEditEditor(
    kind: EventKind,
    item: PointEvent | EraEvent,
    focusField: string | null = null,
  ): void {
    dialogKind = kind;
    editing = item;
    editorFocusField = focusField;
    dialogOpen = true;
  }

  function closeEditorState(): void {
    dialogOpen = false;
    editing = null;
    editorFocusField = null;
  }

  function closeDialog(): void {
    const target = listPath(dialogKind);
    void navTo(target);
  }

  function navigateToCreate(kind: EventKind): void {
    void navTo(newPath(kind));
  }

  let pendingFocusField: string | null = null;

  function navigateToEdit(kind: EventKind, id: string, focusField: string | null = null): void {
    pendingFocusField = focusField;
    void navTo(editPath(kind, id));
  }

  function handleSave(value: PointEvent | EraEvent): void {
    pushHistory();
    const wasNew = !editing;
    if (dialogKind === 'point') {
      const point = value as PointEvent;
      const next = { ...point, id: point.id || makeId('point') };
      const idx = pointEvents.findIndex((p) => p.id === next.id);
      if (idx >= 0) pointEvents[idx] = next;
      else pointEvents.push(next);
      if (wasNew) {
        void navTo(editPath('point', next.id), { skipGuard: true });
        return;
      }
    } else {
      const era = value as EraEvent;
      const next = { ...era, id: era.id || makeId('era') };
      const idx = eras.findIndex((e) => e.id === next.id);
      if (idx >= 0) eras[idx] = next;
      else eras.push(next);
      if (wasNew) {
        void navTo(editPath('era', next.id), { skipGuard: true });
        return;
      }
    }
    closeDialog();
  }

  function removePoint(id: string): void {
    if (!confirm('Delete this event?')) return;
    pushHistory();
    pointEvents = pointEvents.filter((p) => p.id !== id);
    selectedPointIds = selectedPointIds.filter((x) => x !== id);
  }

  function removeEra(id: string): void {
    if (!confirm('Delete this era?')) return;
    pushHistory();
    eras = eras.filter((e) => e.id !== id);
    selectedEraIds = selectedEraIds.filter((x) => x !== id);
  }

  function renamePoint(id: string, title: string): void {
    pushHistory();
    pointEvents = pointEvents.map((p) =>
      p.id === id ? { ...p, title, updatedAt: new Date().toISOString() } : p,
    );
  }
  function renameEra(id: string, title: string): void {
    pushHistory();
    eras = eras.map((e) =>
      e.id === id ? { ...e, title, updatedAt: new Date().toISOString() } : e,
    );
  }

  function togglePointImportant(id: string): void {
    pushHistory();
    pointEvents = pointEvents.map((p) =>
      p.id === id ? { ...p, important: !p.important, updatedAt: new Date().toISOString() } : p,
    );
  }
  function togglePointBookmarked(id: string): void {
    pushHistory();
    pointEvents = pointEvents.map((p) =>
      p.id === id ? { ...p, bookmarked: !p.bookmarked, updatedAt: new Date().toISOString() } : p,
    );
  }
  function toggleEraImportant(id: string): void {
    pushHistory();
    eras = eras.map((e) =>
      e.id === id ? { ...e, important: !e.important, updatedAt: new Date().toISOString() } : e,
    );
  }
  function toggleEraBookmarked(id: string): void {
    pushHistory();
    eras = eras.map((e) =>
      e.id === id ? { ...e, bookmarked: !e.bookmarked, updatedAt: new Date().toISOString() } : e,
    );
  }

  function duplicatePoint(point: PointEvent): void {
    pushHistory();
    const now = new Date().toISOString();
    const copy: PointEvent = {
      ...point,
      id: makeId('point'),
      title: point.title + ' (copy)',
      createdAt: now,
      updatedAt: now,
    };
    pointEvents = [copy, ...pointEvents];
    navigateToEdit('point', copy.id);
  }
  function duplicateEra(era: EraEvent): void {
    pushHistory();
    const now = new Date().toISOString();
    const copy: EraEvent = {
      ...era,
      id: makeId('era'),
      title: era.title + ' (copy)',
      createdAt: now,
      updatedAt: now,
    };
    eras = [copy, ...eras];
    navigateToEdit('era', copy.id);
  }

  function togglePointSelected(id: string, checked: boolean): void {
    selectedPointIds = checked
      ? [...new Set([...selectedPointIds, id])]
      : selectedPointIds.filter((x) => x !== id);
  }
  function toggleEraSelected(id: string, checked: boolean): void {
    selectedEraIds = checked
      ? [...new Set([...selectedEraIds, id])]
      : selectedEraIds.filter((x) => x !== id);
  }
  function toggleAllPoints(checked: boolean): void {
    selectedPointIds = checked ? filteredPoints.map((p) => p.id) : [];
  }
  function toggleAllEras(checked: boolean): void {
    selectedEraIds = checked ? filteredEras.map((e) => e.id) : [];
  }
  function deleteSelectedPoints(): void {
    if (selectedPointIds.length === 0) return;
    if (!confirm(`Delete ${selectedPointIds.length} selected event(s)?`)) return;
    pushHistory();
    const sel = new Set(selectedPointIds);
    pointEvents = pointEvents.filter((p) => !sel.has(p.id));
    selectedPointIds = [];
  }
  function deleteSelectedEras(): void {
    if (selectedEraIds.length === 0) return;
    if (!confirm(`Delete ${selectedEraIds.length} selected era(s)?`)) return;
    pushHistory();
    const sel = new Set(selectedEraIds);
    eras = eras.filter((e) => !sel.has(e.id));
    selectedEraIds = [];
  }

  function saveToken(): void {
    storeAdminToken(githubToken);
    tokenStatusKind = 'idle';
    statusKind = 'saved';
    pushToast('GitHub token saved on this device.', 'success');
  }

  function removeToken(): void {
    githubToken = '';
    clearStoredAdminToken();
    tokenStatusKind = 'idle';
    statusKind = 'idle';
    pushToast('GitHub token removed from this device.', 'info');
  }

  async function runTokenCheck(): Promise<void> {
    tokenStatusKind = 'checking';
    const result = await checkGithubToken(githubToken, fetch);
    tokenStatusKind = result.ok ? 'ok' : 'error';
    pushToast(result.message, result.ok ? 'success' : 'error');
  }

  async function save(): Promise<void> {
    if (validationIssues.length > 0) {
      statusKind = 'error';
      pushToast(validationIssues[0], 'error', 5000);
      return;
    }
    statusKind = 'saving';
    const payload: TimelineData = {
      pointEvents: $state.snapshot(pointEvents),
      eras: $state.snapshot(eras),
    };

    try {
      parseTimelineData(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Validation failed';
      statusKind = 'error';
      pushToast(message, 'error', 5000);
      return;
    }

    try {
      const result = await saveTimeline(payload, { githubToken, fetchFn: fetch });
      savedPointEvents = structuredClone($state.snapshot(pointEvents));
      savedEras = structuredClone($state.snapshot(eras));
      statusKind = 'saved';
      pushToast(result.message, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed.';
      statusKind = 'error';
      pushToast(message, 'error', 5000);
    }
  }

  function fmtDate(iso: string | undefined): string {
    if (!iso) return '';
    return iso.slice(0, 10);
  }

  function fmtDateTime(iso: string | undefined): string {
    if (!iso) return '';
    return iso.replace('T', ' ').slice(0, 19);
  }

  function focusValidationIssue(issue: string): void {
    const pointMatch = issue.match(/^pointEvents\[(\d+)\]/);
    const eraMatch = issue.match(/^eras\[(\d+)\]/);
    const fieldMatch = issue.match(/\.([a-zA-Z]+):/);
    const focusField = fieldMatch?.[1] ?? null;
    if (pointMatch) {
      const idx = Number(pointMatch[1]);
      const item = pointEvents[idx];
      if (item) {
        if (activeTab !== 'points') {
          pushToast('Validation issue is in Events tab. Switch to Events to edit it.', 'info');
          return;
        }
        selectedPointIds = [item.id];
        selectedEraIds = [];
        navigateToEdit('point', item.id, focusField);
      }
      return;
    }
    if (eraMatch) {
      const idx = Number(eraMatch[1]);
      const item = eras[idx];
      if (item) {
        if (activeTab !== 'eras') {
          pushToast('Validation issue is in Eras tab. Switch to Eras to edit it.', 'info');
          return;
        }
        selectedEraIds = [item.id];
        selectedPointIds = [];
        navigateToEdit('era', item.id, focusField);
      }
    }
  }

  function downloadBlob(name: string, blob: Blob): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportJson(): void {
    const payload: TimelineData = {
      schemaVersion: TIMELINE_SCHEMA_VERSION,
      pointEvents: $state.snapshot(pointEvents),
      eras: $state.snapshot(eras),
    };
    downloadBlob(
      'timeline.json',
      new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json' }),
    );
    pushToast('Exported timeline JSON.', 'success');
  }

  function csvEscape(value: string): string {
    const v = value ?? '';
    return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }

  function exportCsv(): void {
    const rows = [
      [
        'kind',
        'id',
        'title',
        'date',
        'start',
        'end',
        'description',
        'color',
        'url',
        'tags',
        'createdAt',
        'updatedAt',
      ],
      ...pointEvents.map((p) => [
        'point',
        p.id,
        p.title,
        p.date,
        '',
        '',
        p.description ?? '',
        '',
        p.url ?? '',
        (p.tags ?? []).join('|'),
        p.createdAt,
        p.updatedAt,
      ]),
      ...eras.map((e) => [
        'era',
        e.id,
        e.title,
        '',
        e.start,
        e.end,
        e.description ?? '',
        e.color ?? '',
        e.url ?? '',
        (e.tags ?? []).join('|'),
        e.createdAt,
        e.updatedAt,
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => csvEscape(String(c ?? ''))).join(',')).join('\n');
    downloadBlob('timeline.csv', new Blob([csv + '\n'], { type: 'text/csv;charset=utf-8' }));
    pushToast('Exported timeline CSV.', 'success');
  }

  async function importJsonFile(file: File): Promise<void> {
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const data = parseTimelineData(parsed);
      importPreview = data;
      importFileName = file.name;
      importMode = 'replace';
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Import failed.';
      pushToast(message, 'error', 5000);
    }
  }

  function applyImport(): void {
    if (!importPreview) return;
    pushHistory();
    if (importMode === 'replace') {
      pointEvents = structuredClone(importPreview.pointEvents);
      eras = structuredClone(importPreview.eras);
      pushToast('Imported timeline JSON (replaced).', 'success');
    } else {
      const existingPointIds = new Set(pointEvents.map((p) => p.id));
      const existingEraIds = new Set(eras.map((e) => e.id));
      const newPoints = importPreview.pointEvents.filter((p) => !existingPointIds.has(p.id));
      const newEras = importPreview.eras.filter((e) => !existingEraIds.has(e.id));
      pointEvents = [...pointEvents, ...newPoints];
      eras = [...eras, ...newEras];
      pushToast(`Merged ${newPoints.length} new events and ${newEras.length} new eras.`, 'success');
    }
    importPreview = null;
  }
</script>

<svelte:window onkeydown={handleGlobalKeydown} />

{#if !isDev}
  <main class="admin-page">
    <header class="admin-page__header">
      <p class="admin-page__eyebrow">Unavailable</p>
      <h1 class="admin-page__title">Admin is local-only</h1>
      <p class="admin-page__subtitle">
        This admin panel is available only when running locally with <code>pnpm dev</code>.
      </p>
    </header>
  </main>
{:else}
  <div class="admin-shell">
    <header class="admin-topbar">
      <div class="admin-topbar__inner">
        <div class="admin-topbar__left">
          <span class="admin-topbar__brand">Admin</span>
          <span class="admin-topbar__sep">/</span>
          <span class="admin-topbar__section">{activeTab === 'points' ? 'Events' : 'Eras'}</span>
          {#if totalChanges > 0}
            <span class="admin-topbar__pending">{totalChanges} unsaved</span>
          {:else if lastSavedAt}
            <span class="admin-topbar__saved">Saved {fmtDateTime(lastSavedAt)}</span>
          {/if}
        </div>
        <div class="admin-topbar__right">
          {#if sourceMode === 'github'}
            <button
              type="button"
              class="admin-page__button admin-page__button--secondary"
              onclick={() => (tokenModalOpen = true)}
            >
              Connection
            </button>
          {/if}
          <button
            type="button"
            class="admin-page__button"
            onclick={save}
            disabled={statusKind === 'saving' || statusKind === 'loading'}
          >
            {totalChanges > 0 ? `Save timeline (${totalChanges})` : 'Save timeline'}
          </button>
        </div>
      </div>
    </header>

    <div class="admin-shell__body">
      <aside class="admin-sidebar" aria-label="Admin sections">
        <p class="admin-sidebar__label">Workspace</p>
        <!-- eslint-disable svelte/no-navigation-without-resolve -->
        <a
          class="admin-sidebar__link"
          class:is-active={activeTab === 'points'}
          href="{appBase}/admin/events"
        >
          Events
        </a>
        <a
          class="admin-sidebar__link"
          class:is-active={activeTab === 'eras'}
          href="{appBase}/admin/eras"
        >
          Eras
        </a>
        <!-- eslint-enable svelte/no-navigation-without-resolve -->
        <p class="admin-sidebar__label">Data</p>
        <button type="button" class="admin-sidebar__link" onclick={exportJson}>Export JSON</button>
        <button type="button" class="admin-sidebar__link" onclick={exportCsv}>Export CSV</button>
        <label class="admin-sidebar__link admin-sidebar__link--file">
          Import JSON<input
            type="file"
            accept="application/json,.json"
            onchange={(e) => {
              const f = e.currentTarget.files?.[0];
              if (f) void importJsonFile(f);
              e.currentTarget.value = '';
            }}
          />
        </label>
        {#if sourceMode === 'github'}
          <button type="button" class="admin-sidebar__link" onclick={() => (tokenModalOpen = true)}>
            Connection
          </button>
        {/if}
        {#if sourceMode !== 'github'}{/if}
      </aside>

      <main class="admin-page">
        {#if dialogOpen}
          <div class="admin-editor-page">
            <div class="admin-editor-page__crumb">
              <button type="button" class="admin-editor-page__back" onclick={closeDialog}>
                ← {dialogKind === 'point' ? 'Events' : 'Eras'}
              </button>
              <span class="admin-editor-page__sep">/</span>
              <span class="admin-editor-page__current">
                {editing
                  ? dialogKind === 'point'
                    ? 'Edit event'
                    : 'Edit era'
                  : dialogKind === 'point'
                    ? 'New event'
                    : 'New era'}
              </span>
              <code class="admin-editor-page__route">
                {appBase}/admin/{dialogKind === 'point' ? 'events' : 'eras'}/{editing
                  ? `${editing.id}/edit`
                  : 'new'}
              </code>
            </div>

            <EventDialog
              open={dialogOpen}
              kind={dialogKind}
              {editing}
              inline={true}
              focusField={editorFocusField}
              onClose={closeDialog}
              onSave={handleSave}
            />
          </div>
        {:else}
          <div class="admin-page__meta">
            <div class="admin-stats" aria-label="Stats">
              <div class="admin-stat">
                <span class="admin-stat__value">{pointEvents.length}</span><span
                  class="admin-stat__label"
                >
                  Events
                </span>
              </div>
              <div class="admin-stat">
                <span class="admin-stat__value">{eras.length}</span><span class="admin-stat__label">
                  Eras
                </span>
              </div>
              <div class="admin-stat">
                <span class="admin-stat__value">
                  {pointEvents.filter((p) => p.important).length +
                    eras.filter((e) => e.important).length}
                </span><span class="admin-stat__label">Important</span>
              </div>
              <div class="admin-stat">
                <span class="admin-stat__value">
                  {pointEvents.filter((p) => p.bookmarked).length +
                    eras.filter((e) => e.bookmarked).length}
                </span><span class="admin-stat__label">Bookmarked</span>
              </div>
              <div class="admin-stat">
                <span class="admin-stat__value">{totalChanges}</span><span
                  class="admin-stat__label"
                >
                  Unsaved
                </span>
              </div>
            </div>
            <div class="admin-page__meta-row">
              <p class="admin-page__source" title={sourceLabel}>Source: {sourceLabel}</p>
              <AdminDataActions
                onExportJson={exportJson}
                onExportCsv={exportCsv}
                onImportFile={importJsonFile}
              />
            </div>
            {#if validationIssues.length > 0}
              <div class="admin-page__issues" role="alert">
                <strong>Validation issues:</strong>
                <ul>
                  {#each validationIssues as issue, i (i)}
                    <li>
                      <button
                        type="button"
                        class="admin-page__issue-btn"
                        onclick={() => focusValidationIssue(issue)}
                      >
                        {issue}
                      </button>
                    </li>
                  {/each}
                </ul>
              </div>
            {/if}
          </div>

          <AdminTabs
            {appBase}
            {activeTab}
            pointCount={pointEvents.length}
            eraCount={eras.length}
            {pointChanges}
            {eraChanges}
          />

          <AdminToolbar
            bind:search
            {activeTab}
            selectedCount={activeTab === 'points' ? selectedPointIds.length : selectedEraIds.length}
            {canUndo}
            {canRedo}
            bind:filterImportant
            bind:filterBookmarked
            bind:filterHasLink
            bind:filterHasTags
            bind:filterUnsavedOnly
            {sortKey}
            {sortDir}
            onSortKeyChange={(v) => (sortKey = v)}
            onSortDirChange={(v) => (sortDir = v as 'asc' | 'desc')}
            onCreatePoint={() => navigateToCreate('point')}
            onCreateEra={() => navigateToCreate('era')}
            onDeleteSelected={activeTab === 'points' ? deleteSelectedPoints : deleteSelectedEras}
            onClearSelection={() => {
              if (activeTab === 'points') selectedPointIds = [];
              else selectedEraIds = [];
            }}
            onUndo={undo}
            onRedo={redo}
          />

          <div class="admin-workspace">
            <div class="admin-workspace__list">
              {#if activeTab === 'points'}
                <AdminPointsTable
                  points={filteredPoints}
                  virtualizer={pointsVirtualizer}
                  bind:scrollEl={pointsScrollEl}
                  selectedIds={selectedPointIds}
                  {sortMark}
                  {toggleSort}
                  changeState={pointChangeState}
                  {fmtDate}
                  {fmtDateTime}
                  onEdit={(point) => navigateToEdit('point', point.id)}
                  onDelete={removePoint}
                  onToggle={togglePointSelected}
                  onToggleAll={toggleAllPoints}
                  onRename={renamePoint}
                  onToggleImportant={togglePointImportant}
                  onToggleBookmarked={togglePointBookmarked}
                  onDuplicate={duplicatePoint}
                  totalCount={pointEvents.length}
                  editHref={(id) => appBase + '/admin/events/' + id}
                />
              {:else}
                <AdminErasTable
                  eras={filteredEras}
                  virtualizer={erasVirtualizer}
                  bind:scrollEl={erasScrollEl}
                  selectedIds={selectedEraIds}
                  {sortMark}
                  {toggleSort}
                  changeState={eraChangeState}
                  {fmtDate}
                  {fmtDateTime}
                  onEdit={(era) => navigateToEdit('era', era.id)}
                  onDelete={removeEra}
                  onToggle={toggleEraSelected}
                  onToggleAll={toggleAllEras}
                  onRename={renameEra}
                  onToggleImportant={toggleEraImportant}
                  onToggleBookmarked={toggleEraBookmarked}
                  onDuplicate={duplicateEra}
                  totalCount={eras.length}
                  editHref={(id) => appBase + '/admin/eras/' + id}
                />
              {/if}
            </div>
          </div>
        {/if}
      </main>
    </div>
  </div>

  <Modal bind:open={settingsOpen} title="Settings">
    <div class="admin-settings">
      <div class="admin-settings__section">
        <h3 class="admin-settings__title">Theme</h3>
        <p class="admin-settings__text">Choose system, light, or dark appearance.</p>
        <ThemeControl />
      </div>
      <div class="admin-settings__section">
        <h3 class="admin-settings__title">Motion</h3>
        <p class="admin-settings__text">Reduce motion if animations feel uncomfortable.</p>
        <MotionControl />
      </div>
    </div>
  </Modal>

  <Dialog.Root bind:open={tokenModalOpen}>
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
            bind:value={githubToken}
            type="password"
            autocomplete="off"
            placeholder="github_pat_..."
          />
        </label>
        <div class="admin-token__actions">
          <button
            type="button"
            class="admin-page__button"
            onclick={runTokenCheck}
            disabled={tokenStatusKind === 'checking'}
          >
            Check token
          </button>
          <button
            type="button"
            class="admin-page__button admin-page__button--secondary"
            onclick={saveToken}
          >
            Save token
          </button>
          <button
            type="button"
            class="admin-page__button admin-page__button--secondary"
            onclick={removeToken}
          >
            Remove token
          </button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
  <Dialog.Root
    open={!!importPreview}
    onOpenChange={(o) => {
      if (!o) importPreview = null;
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
                      .join(', ') + (importPreview.pointEvents.length > 5 ? ', …' : '')
                  : '—'}
              </p>
              <p>
                <strong>Eras:</strong>
                {importPreview.eras.length
                  ? importPreview.eras
                      .slice(0, 5)
                      .map((e) => e.title)
                      .join(', ') + (importPreview.eras.length > 5 ? ', …' : '')
                  : '—'}
              </p>
            </div>
            <div class="admin-import-preview__modes">
              <label class="admin-import-preview__mode">
                <input
                  type="radio"
                  name="importMode"
                  value="replace"
                  checked={importMode === 'replace'}
                  onchange={() => (importMode = 'replace')}
                /> Replace current data
              </label>
              <label class="admin-import-preview__mode">
                <input
                  type="radio"
                  name="importMode"
                  value="merge"
                  checked={importMode === 'merge'}
                  onchange={() => (importMode = 'merge')}
                /> Merge (add new IDs only)
              </label>
            </div>
          </div>
        {/if}
        <div class="admin-modal__actions">
          <button
            type="button"
            class="admin-page__button admin-page__button--secondary"
            onclick={() => (importPreview = null)}
          >
            Cancel
          </button>
          <button type="button" class="admin-page__button" onclick={applyImport}>
            {importMode === 'merge' ? 'Merge import' : 'Replace & import'}
          </button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
{/if}

<style lang="scss">
  @layer components {
    .admin-shell {
      min-height: 100dvh;
      background: var(--bg-subtle);
    }

    .admin-topbar {
      position: sticky;
      top: 0;
      z-index: var(--z-sticky);
      background: color-mix(in srgb, var(--bg-subtle) 94%, transparent);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }

    .admin-topbar__inner {
      max-width: 1400px;
      margin: 0 auto;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      flex-wrap: wrap;
    }

    .admin-topbar__left {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      min-width: 0;
    }

    .admin-topbar__brand {
      font-size: var(--text-lg);
      font-weight: 700;
      color: var(--text);
      letter-spacing: 0.01em;
    }

    .admin-topbar__sep {
      color: var(--text-faint);
    }
    .admin-topbar__section {
      font-size: var(--text-md);
      color: var(--text-muted);
    }

    .admin-topbar__saved {
      font-size: var(--text-xs);
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
    }
    .admin-topbar__pending {
      font-size: var(--text-xs);
      font-weight: 600;
      color: var(--accent-text);
      background: var(--accent-bg);
      border: 1px solid var(--accent-border);
      border-radius: var(--radius-full);
      padding: 2px 10px;
    }

    .admin-topbar__right {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      flex-wrap: wrap;
    }

    .admin-page {
      max-width: 1400px;
      margin: 0 auto;
      padding: 16px 24px 40px;
    }

    .admin-page__meta {
      margin-bottom: 10px;
    }

    .admin-page__eyebrow {
      margin: 0 0 4px;
      font-size: var(--text-2xs);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--text-faint);
    }

    .admin-page__title {
      margin: 0;
      font-size: 30px;
      color: var(--text);
    }

    .admin-page__subtitle {
      margin: 8px 0 0;
      color: var(--text-muted);
    }

    .admin-page__meta-row {
      display: flex;
      gap: var(--space-1-5);
      align-items: flex-start;
      justify-content: space-between;
      flex-wrap: wrap;
    }
    .admin-page__source {
      margin: 0;
      font-size: var(--text-xs);
      color: var(--text-faint);
      overflow-wrap: anywhere;
    }

    .admin-page__button {
      padding: 9px 14px;
      border: 1px solid var(--accent-solid);
      border-radius: var(--radius-md);
      background: var(--accent-solid);
      color: var(--accent-solid-text);
      font: inherit;
      font-size: var(--text-md);
      cursor: pointer;
    }

    .admin-page__button:disabled {
      opacity: 0.7;
      cursor: default;
    }

    .admin-page__button--secondary {
      background: var(--bg-muted);
      border-color: var(--border-hover);
      color: var(--text);
    }
    .admin-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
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
      margin-top: 4px;
    }

    :global(.event-dialog--token) {
      max-width: 560px;
    }
  }

  .admin-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
    align-items: start;
  }
  .admin-workspace__list {
    min-width: 0;
  }

  .admin-editor-page {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    min-width: 0;
  }
  .admin-editor-page__crumb {
    display: flex;
    align-items: center;
    gap: var(--space-1);
    flex-wrap: wrap;
    color: var(--color-text-muted);
    font-size: var(--text-sm);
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

  .admin-stats {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: var(--space-1);
  }
  .admin-stat {
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--bg-elevated);
    padding: var(--space-1-5);
    display: grid;
    gap: 4px;
  }
  .admin-stat__value {
    font-size: var(--text-xl);
    font-weight: 700;
    color: var(--text);
    font-variant-numeric: tabular-nums;
  }
  .admin-stat__label {
    font-size: var(--text-xs);
    color: var(--text-muted);
  }
  @media (max-width: 800px) {
    .admin-stats {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .admin-subnav {
    display: flex;
    gap: 4px;
    align-items: center;
    padding: 8px 24px;
    border-bottom: 1px solid var(--border);
    background: var(--bg-subtle);
    overflow-x: auto;
  }
  .admin-sidebar__link {
    display: inline-flex;
    align-items: center;
    padding: 8px 10px;
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--text-muted);
    font: inherit;
    font-size: var(--text-sm);
    text-decoration: none;
    cursor: pointer;
    white-space: nowrap;
  }
  .admin-sidebar__link:hover {
    background: var(--bg-ui-hover);
    color: var(--text);
  }
  .admin-sidebar__link.is-active {
    background: var(--bg-ui);
    color: var(--text);
    font-weight: 600;
  }
  .admin-subnav__sep {
    width: 1px;
    height: 18px;
    background: var(--border);
    margin: 0 4px;
    flex: none;
  }
  .admin-sidebar__link--file input {
    display: none;
  }

  .admin-import-preview {
    display: grid;
    gap: var(--space-1-5);
  }
  .admin-import-preview__stats {
    display: flex;
    gap: var(--space-2);
    font-size: var(--text-md);
    color: var(--text);
  }
  .admin-import-preview__names {
    display: grid;
    gap: 6px;
    font-size: var(--text-sm);
    color: var(--text-muted);
  }
  .admin-import-preview__names p {
    margin: 0;
  }
  .admin-import-preview__modes {
    display: grid;
    gap: var(--space-1);
  }
  .admin-import-preview__mode {
    display: flex;
    gap: var(--space-1);
    align-items: center;
    font-size: var(--text-sm);
    color: var(--text);
  }

  .admin-shell__body {
    display: grid;
    grid-template-columns: 180px minmax(0, 1fr);
    gap: var(--space-2);
    align-items: start;
    padding: 16px 24px 24px;
  }
  .admin-shell__body > .admin-page {
    padding: 0;
    max-width: none;
  }
  .admin-sidebar {
    position: sticky;
    top: 16px;
    display: grid;
    gap: 4px;
    padding: var(--space-1-5);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background: var(--bg-elevated);
  }
  .admin-sidebar__label {
    margin: 8px 8px 4px;
    font-size: var(--text-2xs);
    font-weight: 700;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .admin-sidebar__label:first-child {
    margin-top: 4px;
  }
  .admin-sidebar__link {
    display: flex;
    align-items: center;
    width: 100%;
    padding: 8px 10px;
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    color: var(--text-muted);
    font: inherit;
    font-size: var(--text-sm);
    text-decoration: none;
    cursor: pointer;
    text-align: left;
  }
  .admin-sidebar__link:hover {
    background: var(--bg-ui-hover);
    color: var(--text);
  }
  .admin-sidebar__link.is-active {
    background: var(--bg-ui);
    color: var(--text);
    font-weight: 600;
  }
  .admin-sidebar__link--file input {
    display: none;
  }
  @media (max-width: 900px) {
    .admin-shell__body {
      grid-template-columns: 1fr;
      padding: 12px 16px 20px;
    }
    .admin-sidebar {
      position: static;
      grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    }
  }
</style>
