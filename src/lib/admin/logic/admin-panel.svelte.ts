import { SvelteDate, SvelteSet } from 'svelte/reactivity';
import {
  TIMELINE_SCHEMA_VERSION,
  checkGithubToken,
  clearStoredAdminToken,
  getStoredAdminToken,
  parseTimelineData,
  readTimeline,
  saveTimeline,
  storeAdminToken,
  isValidIsoDateTime,
  isoToTimestampMs,
  type EraEvent,
  type PointEvent,
  type TimelineData,
} from '#lib/events';
import { pushToast } from '#lib/common/logic/toast/toast.ts';
import { clearAdminDraft, loadAdminDraft, saveAdminDraft } from '#lib/admin/logic/admin-draft.ts';
import {
  buildTimelineCsv,
  buildTimelineExport,
  downloadBlob,
  mergeImportedTimeline,
} from '#lib/admin/logic/admin-io.ts';
import { AdminHistory, type HistoryEntry } from '#lib/admin/logic/admin-history.ts';
import { toggleAllIds, toggleSelectedId } from '#lib/admin/logic/admin-selection.ts';
import {
  compareValues,
  eraChangeState as getEraChangeState,
  makeEraMap,
  makeId,
  makePointMap,
  normalize,
  pointChangeState as getPointChangeState,
  type EventKind,
} from '#lib/admin/logic/admin-utils.ts';

type StatusKind = 'idle' | 'saving' | 'saved' | 'error' | 'loading';
type TokenStatusKind = 'idle' | 'checking' | 'ok' | 'error';

export class AdminPanelController {
  pointEvents = $state<PointEvent[]>([]);
  eras = $state<EraEvent[]>([]);
  savedPointEvents = $state<PointEvent[]>([]);
  savedEras = $state<EraEvent[]>([]);
  statusKind = $state<StatusKind>('idle');
  lastSavedAt = $state<string | null>(null);
  importFileName = $state('');
  importPreview = $state<TimelineData | null>(null);
  importMode = $state<'replace' | 'merge'>('replace');
  sourceLabel = $state('');
  githubToken = $state('');
  tokenModalOpen = $state(false);
  tokenStatusKind = $state<TokenStatusKind>('idle');
  settingsOpen = $state(false);
  search = $state('');
  filterImportant = $state(false);
  filterBookmarked = $state(false);
  filterHasLink = $state(false);
  filterHasTags = $state(false);
  filterUnsavedOnly = $state(false);
  sortKey = $state<string>('createdAt');
  sortDir = $state<'asc' | 'desc'>('desc');
  selectedPointIds = $state<string[]>([]);
  selectedEraIds = $state<string[]>([]);
  canUndo = $state(false);
  canRedo = $state(false);

  history = new AdminHistory();
  sourceMode: 'local' | 'remote' | 'github';
  isDev: boolean;

  constructor(args: {
    initialTimeline: TimelineData;
    sourceMode: 'local' | 'remote' | 'github';
    sourceLabel: string;
    isDev: boolean;
  }) {
    this.pointEvents = structuredClone(args.initialTimeline.pointEvents);
    this.eras = structuredClone(args.initialTimeline.eras);
    this.savedPointEvents = structuredClone(args.initialTimeline.pointEvents);
    this.savedEras = structuredClone(args.initialTimeline.eras);
    this.sourceLabel = args.sourceLabel;
    this.sourceMode = args.sourceMode;
    this.isDev = args.isDev;
  }

  get savedPointMap() {
    return makePointMap(this.savedPointEvents);
  }
  get savedEraMap() {
    return makeEraMap(this.savedEras);
  }

  pointChangeState = (point: PointEvent): 'new' | 'edited' | null => {
    return getPointChangeState(point, this.savedPointMap);
  };
  eraChangeState = (era: EraEvent): 'new' | 'edited' | null => {
    return getEraChangeState(era, this.savedEraMap);
  };

  get pointChanges(): number {
    let count = 0;
    for (const p of this.pointEvents) if (this.pointChangeState(p)) count += 1;
    return count;
  }
  get eraChanges(): number {
    let count = 0;
    for (const e of this.eras) if (this.eraChangeState(e)) count += 1;
    return count;
  }
  get totalChanges(): number {
    return this.pointChanges + this.eraChanges;
  }

  get validationIssues(): string[] {
    const issues: string[] = [];
    const pointIds = new SvelteSet<string>();
    for (let i = 0; i < this.pointEvents.length; i++) {
      const p = this.pointEvents[i];
      if (!p.id) issues.push(`pointEvents[${i}]: missing id`);
      else if (pointIds.has(p.id)) issues.push(`pointEvents[${i}]: duplicate id "${p.id}"`);
      else pointIds.add(p.id);
      if (!p.title?.trim()) issues.push(`pointEvents[${i}]: missing title`);
      if (!isValidIsoDateTime(p.date)) issues.push(`pointEvents[${i}].date: invalid (${p.date})`);
    }
    const eraIds = new SvelteSet<string>();
    for (let i = 0; i < this.eras.length; i++) {
      const e = this.eras[i];
      if (!e.id) issues.push(`eras[${i}]: missing id`);
      else if (eraIds.has(e.id)) issues.push(`eras[${i}]: duplicate id "${e.id}"`);
      else eraIds.add(e.id);
      if (!e.title?.trim()) issues.push(`eras[${i}]: missing title`);
      if (!isValidIsoDateTime(e.start)) issues.push(`eras[${i}].start: invalid (${e.start})`);
      if (!isValidIsoDateTime(e.end)) issues.push(`eras[${i}].end: invalid (${e.end})`);
      const s = isoToTimestampMs(e.start);
      const en = isoToTimestampMs(e.end);
      if (s !== undefined && en !== undefined && s > en)
        issues.push(`eras[${i}]: start is after end`);
    }
    return issues;
  }

  get filteredPoints(): PointEvent[] {
    const q = normalize(this.search);
    const items = this.pointEvents.filter((p) => {
      if (this.filterImportant && !p.important) return false;
      if (this.filterBookmarked && !p.bookmarked) return false;
      if (this.filterHasLink && !p.url) return false;
      if (this.filterHasTags && !(p.tags ?? []).length) return false;
      if (this.filterUnsavedOnly && !this.pointChangeState(p)) return false;
      if (!q) return true;
      const hay = [p.id, p.title, p.description ?? '', p.url ?? '', p.date, ...(p.tags ?? [])]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
    const dir = this.sortDir;
    const key = this.sortKey;
    return [...items].sort((a, b) => {
      if (key === 'date') return compareValues(a.date, b.date, dir);
      if (key === 'title')
        return compareValues(a.title?.toLowerCase(), b.title?.toLowerCase(), dir);
      if (key === 'updatedAt') return compareValues(a.updatedAt, b.updatedAt, dir);
      return compareValues(a.createdAt, b.createdAt, dir);
    });
  }

  get filteredEras(): EraEvent[] {
    const q = normalize(this.search);
    const items = this.eras.filter((e) => {
      if (this.filterImportant && !e.important) return false;
      if (this.filterBookmarked && !e.bookmarked) return false;
      if (this.filterHasLink && !e.url) return false;
      if (this.filterHasTags && !(e.tags ?? []).length) return false;
      if (this.filterUnsavedOnly && !this.eraChangeState(e)) return false;
      if (!q) return true;
      const hay = [
        e.id,
        e.title,
        e.description ?? '',
        e.url ?? '',
        e.start,
        e.end,
        ...(e.tags ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
    const dir = this.sortDir;
    const key = this.sortKey;
    return [...items].sort((a, b) => {
      if (key === 'date') return compareValues(a.start, b.start, dir);
      if (key === 'title')
        return compareValues(a.title?.toLowerCase(), b.title?.toLowerCase(), dir);
      if (key === 'updatedAt') return compareValues(a.updatedAt, b.updatedAt, dir);
      return compareValues(a.createdAt, b.createdAt, dir);
    });
  }

  syncHistoryFlags(): void {
    this.canUndo = this.history.canUndo;
    this.canRedo = this.history.canRedo;
  }
  snapshotHistory(): HistoryEntry {
    return {
      pointEvents: structuredClone($state.snapshot(this.pointEvents)),
      eras: structuredClone($state.snapshot(this.eras)),
    };
  }
  pushHistory(): void {
    this.history.push(this.snapshotHistory());
    this.syncHistoryFlags();
  }
  undo(): void {
    const prev = this.history.undo(this.snapshotHistory());
    if (!prev) return;
    this.pointEvents = structuredClone(prev.pointEvents);
    this.eras = structuredClone(prev.eras);
    this.syncHistoryFlags();
  }
  redo(): void {
    const next = this.history.redo(this.snapshotHistory());
    if (!next) return;
    this.pointEvents = structuredClone(next.pointEvents);
    this.eras = structuredClone(next.eras);
    this.syncHistoryFlags();
  }

  toggleSort = (key: string): void => {
    if (this.sortKey === key) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    else {
      this.sortKey = key;
      this.sortDir = key === 'title' ? 'asc' : 'desc';
    }
  };
  sortMark = (key: string): string => {
    if (this.sortKey !== key) return '';
    return this.sortDir === 'asc' ? ' ↑' : ' ↓';
  };

  removePoint = (id: string): void => {
    if (!confirm('Delete this event?')) return;
    this.pushHistory();
    this.pointEvents = this.pointEvents.filter((p) => p.id !== id);
    this.selectedPointIds = this.selectedPointIds.filter((x) => x !== id);
  };
  removeEra = (id: string): void => {
    if (!confirm('Delete this era?')) return;
    this.pushHistory();
    this.eras = this.eras.filter((e) => e.id !== id);
    this.selectedEraIds = this.selectedEraIds.filter((x) => x !== id);
  };
  renamePoint = (id: string, title: string): void => {
    this.pushHistory();
    this.pointEvents = this.pointEvents.map((p) =>
      p.id === id ? { ...p, title, updatedAt: new SvelteDate().toISOString() } : p,
    );
  };
  renameEra = (id: string, title: string): void => {
    this.pushHistory();
    this.eras = this.eras.map((e) =>
      e.id === id ? { ...e, title, updatedAt: new SvelteDate().toISOString() } : e,
    );
  };
  togglePointImportant = (id: string): void => {
    this.pushHistory();
    this.pointEvents = this.pointEvents.map((p) =>
      p.id === id
        ? { ...p, important: !p.important, updatedAt: new SvelteDate().toISOString() }
        : p,
    );
  };
  togglePointBookmarked = (id: string): void => {
    this.pushHistory();
    this.pointEvents = this.pointEvents.map((p) =>
      p.id === id
        ? { ...p, bookmarked: !p.bookmarked, updatedAt: new SvelteDate().toISOString() }
        : p,
    );
  };
  toggleEraImportant = (id: string): void => {
    this.pushHistory();
    this.eras = this.eras.map((e) =>
      e.id === id
        ? { ...e, important: !e.important, updatedAt: new SvelteDate().toISOString() }
        : e,
    );
  };
  toggleEraBookmarked = (id: string): void => {
    this.pushHistory();
    this.eras = this.eras.map((e) =>
      e.id === id
        ? { ...e, bookmarked: !e.bookmarked, updatedAt: new SvelteDate().toISOString() }
        : e,
    );
  };

  duplicatePoint = (point: PointEvent): PointEvent => {
    this.pushHistory();
    const now = new SvelteDate().toISOString();
    const copy: PointEvent = {
      ...point,
      id: makeId('point'),
      title: point.title + ' (copy)',
      createdAt: now,
      updatedAt: now,
    };
    this.pointEvents = [copy, ...this.pointEvents];
    return copy;
  };
  duplicateEra = (era: EraEvent): EraEvent => {
    this.pushHistory();
    const now = new SvelteDate().toISOString();
    const copy: EraEvent = {
      ...era,
      id: makeId('era'),
      title: era.title + ' (copy)',
      createdAt: now,
      updatedAt: now,
    };
    this.eras = [copy, ...this.eras];
    return copy;
  };

  togglePointSelected = (id: string, checked: boolean): void => {
    this.selectedPointIds = toggleSelectedId(this.selectedPointIds, id, checked);
  };
  toggleEraSelected = (id: string, checked: boolean): void => {
    this.selectedEraIds = toggleSelectedId(this.selectedEraIds, id, checked);
  };
  toggleAllPoints = (checked: boolean): void => {
    this.selectedPointIds = toggleAllIds(
      this.filteredPoints.map((p) => p.id),
      checked,
    );
  };
  toggleAllEras = (checked: boolean): void => {
    this.selectedEraIds = toggleAllIds(
      this.filteredEras.map((e) => e.id),
      checked,
    );
  };
  deleteSelectedPoints = (): void => {
    if (this.selectedPointIds.length === 0) return;
    if (!confirm(`Delete ${this.selectedPointIds.length} selected event(s)?`)) return;
    this.pushHistory();
    const sel = new SvelteSet(this.selectedPointIds);
    this.pointEvents = this.pointEvents.filter((p) => !sel.has(p.id));
    this.selectedPointIds = [];
  };
  deleteSelectedEras = (): void => {
    if (this.selectedEraIds.length === 0) return;
    if (!confirm(`Delete ${this.selectedEraIds.length} selected era(s)?`)) return;
    this.pushHistory();
    const sel = new SvelteSet(this.selectedEraIds);
    this.eras = this.eras.filter((e) => !sel.has(e.id));
    this.selectedEraIds = [];
  };

  saveToken = (): void => {
    storeAdminToken(this.githubToken);
    this.tokenStatusKind = 'idle';
    this.statusKind = 'saved';
    pushToast('GitHub token saved on this device.', 'success');
  };
  removeToken = (): void => {
    this.githubToken = '';
    clearStoredAdminToken();
    this.tokenStatusKind = 'idle';
    this.statusKind = 'idle';
    pushToast('GitHub token removed from this device.', 'info');
  };
  runTokenCheck = async (): Promise<void> => {
    this.tokenStatusKind = 'checking';
    const result = await checkGithubToken(this.githubToken, fetch);
    this.tokenStatusKind = result.ok ? 'ok' : 'error';
    pushToast(result.message, result.ok ? 'success' : 'error');
  };

  save = async (): Promise<void> => {
    if (this.validationIssues.length > 0) {
      this.statusKind = 'error';
      pushToast(this.validationIssues[0], 'error', 5000);
      return;
    }
    this.statusKind = 'saving';
    const payload: TimelineData = {
      schemaVersion: TIMELINE_SCHEMA_VERSION,
      pointEvents: $state.snapshot(this.pointEvents),
      eras: $state.snapshot(this.eras),
    };
    try {
      parseTimelineData(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Validation failed';
      this.statusKind = 'error';
      pushToast(message, 'error', 5000);
      return;
    }
    try {
      const result = await saveTimeline(payload, { githubToken: this.githubToken, fetchFn: fetch });
      this.savedPointEvents = structuredClone($state.snapshot(this.pointEvents));
      this.savedEras = structuredClone($state.snapshot(this.eras));
      this.statusKind = 'saved';
      this.lastSavedAt = new SvelteDate().toISOString();
      clearAdminDraft();
      pushToast(result.message, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed.';
      this.statusKind = 'error';
      pushToast(message, 'error', 5000);
    }
  };

  exportJson = (): void => {
    const payload: TimelineData = {
      schemaVersion: TIMELINE_SCHEMA_VERSION,
      pointEvents: $state.snapshot(this.pointEvents),
      eras: $state.snapshot(this.eras),
    };
    downloadBlob('timeline.json', buildTimelineExport(payload));
    pushToast('Exported timeline JSON.', 'success');
  };
  exportCsv = (): void => {
    const csv = buildTimelineCsv(this.pointEvents, this.eras);
    downloadBlob('timeline.csv', new Blob([csv + '\n'], { type: 'text/csv;charset=utf-8' }));
    pushToast('Exported timeline CSV.', 'success');
  };

  importJsonFile = async (file: File): Promise<void> => {
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const data = parseTimelineData(parsed);
      this.importPreview = data;
      this.importFileName = file.name;
      this.importMode = 'replace';
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Import failed.';
      pushToast(message, 'error', 5000);
    }
  };
  applyImport = (): void => {
    if (!this.importPreview) return;
    this.pushHistory();
    if (this.importMode === 'replace') {
      this.pointEvents = structuredClone(this.importPreview.pointEvents);
      this.eras = structuredClone(this.importPreview.eras);
      pushToast('Imported timeline JSON (replaced).', 'success');
    } else {
      const merged = mergeImportedTimeline(this.pointEvents, this.eras, this.importPreview);
      this.pointEvents = merged.pointEvents;
      this.eras = merged.eras;
      pushToast(
        `Merged ${merged.addedPoints} new events and ${merged.addedEras} new eras.`,
        'success',
      );
    }
    this.importPreview = null;
  };

  saveDraftIfNeeded(): void {
    if (this.totalChanges > 0) saveAdminDraft(this.pointEvents, this.eras);
    else clearAdminDraft();
  }
  restoreDraftIfAny(): void {
    const draft = loadAdminDraft();
    if (!draft) return;
    const same =
      JSON.stringify(draft.pointEvents) === JSON.stringify(this.pointEvents) &&
      JSON.stringify(draft.eras) === JSON.stringify(this.eras);
    if (!same) {
      this.pointEvents = structuredClone(draft.pointEvents);
      this.eras = structuredClone(draft.eras);
      pushToast('Restored local admin draft (unsaved changes).', 'success', 3500);
    } else {
      clearAdminDraft();
    }
  }

  async initLoad(fetchFn: typeof fetch): Promise<void> {
    if (!this.isDev) return;
    this.githubToken = getStoredAdminToken();
    if (this.githubToken) this.tokenStatusKind = 'idle';
    if (this.sourceMode !== 'local') {
      this.statusKind = 'loading';
      try {
        const remote = await readTimeline(fetchFn);
        if (remote) {
          this.pointEvents = structuredClone($state.snapshot(remote.timeline.pointEvents));
          this.eras = structuredClone($state.snapshot(remote.timeline.eras));
          this.savedPointEvents = structuredClone($state.snapshot(remote.timeline.pointEvents));
          this.savedEras = structuredClone($state.snapshot(remote.timeline.eras));
          this.sourceLabel = remote.sourceLabel;
        }
        this.statusKind = 'idle';
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load timeline data.';
        this.statusKind = 'error';
        pushToast(message, 'error', 5000);
      }
    }
    this.restoreDraftIfAny();
  }

  handleSaveItem(kind: EventKind, value: PointEvent | EraEvent): { id: string; wasNew: boolean } {
    this.pushHistory();
    if (kind === 'point') {
      const point = value as PointEvent;
      const next = { ...point, id: point.id || makeId('point') };
      const idx = this.pointEvents.findIndex((p) => p.id === next.id);
      const wasNew = idx < 0;
      if (idx >= 0) this.pointEvents[idx] = next;
      else this.pointEvents.push(next);
      return { id: next.id, wasNew };
    } else {
      const era = value as EraEvent;
      const next = { ...era, id: era.id || makeId('era') };
      const idx = this.eras.findIndex((e) => e.id === next.id);
      const wasNew = idx < 0;
      if (idx >= 0) this.eras[idx] = next;
      else this.eras.push(next);
      return { id: next.id, wasNew };
    }
  }
}
