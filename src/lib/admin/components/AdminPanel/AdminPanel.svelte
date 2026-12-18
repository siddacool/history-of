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
  import AdminConnectionModal from '#lib/admin/components/AdminConnectionModal/AdminConnectionModal.svelte';
  import { createVirtualizer } from '@tanstack/svelte-virtual';
  import { beforeNavigate, goto } from '$app/navigation';

  const browser = typeof window !== 'undefined';
  import {
    TIMELINE_SCHEMA_VERSION,
    checkGithubToken,
    clearStoredAdminToken,
    getStoredAdminToken,
    parseTimelineData,
    readTimeline,
    saveTimeline,
    storeAdminToken,
  } from '#lib/events';
  import AdminToolbar from '#lib/admin/components/AdminToolbar/AdminToolbar.svelte';
  import AdminTabs from '#lib/admin/components/AdminTabs/AdminTabs.svelte';
  import AdminDataActions from '#lib/admin/components/AdminDataActions/AdminDataActions.svelte';
  import AdminImportModal from '#lib/admin/components/AdminImportModal/AdminImportModal.svelte';
  import AdminPanelStats from '#lib/admin/components/AdminPanelStats/AdminPanelStats.svelte';
  import AdminPanelSidebar from '#lib/admin/components/AdminPanelSidebar/AdminPanelSidebar.svelte';
  import AdminPanelHeader from '#lib/admin/components/AdminPanelHeader/AdminPanelHeader.svelte';
  import AdminEditorPage from '#lib/admin/components/AdminEditorPage/AdminEditorPage.svelte';
  import AdminIssuesList from '#lib/admin/components/AdminIssuesList/AdminIssuesList.svelte';
  import AdminTablesSection from '#lib/admin/components/AdminTablesSection/AdminTablesSection.svelte';
  import { pushToast } from '#lib/common/logic/toast/toast.ts';

  import AdminSettingsModal from '#lib/admin/components/AdminSettingsModal/AdminSettingsModal.svelte';
  import {
    buildValidationIssues,
    editPath as buildEditPath,
    eraChangeState as getEraChangeState,
    filterAndSortEras,
    filterAndSortPoints,
    listPath as buildListPath,
    makeEraMap,
    makeId,
    makePointMap,
    newPath as buildNewPath,
    normalize,
    pointChangeState as getPointChangeState,
    type EventKind,
  } from '#lib/admin/logic/admin-utils.ts';
  import { clearAdminDraft, loadAdminDraft, saveAdminDraft } from '#lib/admin/logic/admin-draft.ts';
  import {
    buildTimelineCsv,
    buildTimelineExport,
    downloadBlob,
    fmtDate,
    fmtDateTime,
    mergeImportedTimeline,
  } from '#lib/admin/logic/admin-io.ts';
  import { toggleAllIds, toggleSelectedId } from '#lib/admin/logic/admin-selection.ts';
  import { AdminHistory, type HistoryEntry } from '#lib/admin/logic/admin-history.ts';
  import { AdminPanelController } from '#lib/admin/logic/admin-panel.svelte.ts';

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

  // svelte-ignore state_referenced_locally
  const c = new AdminPanelController({
    initialTimeline,
    sourceMode,
    sourceLabel: initialSourceLabel,
    isDev,
  });

  type StatusKind = 'idle' | 'saving' | 'saved' | 'error' | 'loading';
  type TokenStatusKind = 'idle' | 'checking' | 'ok' | 'error';

  const undo = () => c.undo();
  const redo = () => c.redo();
  const pushHistory = () => c.pushHistory();

  let dialogOpen = $state(false);
  let dialogKind = $state<EventKind>('point');
  let editing = $state<PointEvent | EraEvent | null>(null);
  let editorFocusField = $state<string | null>(null);

  let pointsScrollEl = $state<HTMLDivElement | null>(null);
  let erasScrollEl = $state<HTMLDivElement | null>(null);

  const pointChangeState = (point: PointEvent) => c.pointChangeState(point);
  const eraChangeState = (era: EraEvent) => c.eraChangeState(era);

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
      if (c.totalChanges > 0) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);

    void (async () => {
      if (!isDev) return;
      c.githubToken = getStoredAdminToken();
      if (c.githubToken) {
        c.tokenStatusKind = 'idle';
      }
      if (sourceMode !== 'local') {
        c.statusKind = 'loading';
        try {
          const remote = await readTimeline(fetch);
          if (remote) {
            c.pointEvents = structuredClone($state.snapshot(remote.timeline.pointEvents));
            c.eras = structuredClone($state.snapshot(remote.timeline.eras));
            c.savedPointEvents = structuredClone($state.snapshot(remote.timeline.pointEvents));
            c.savedEras = structuredClone($state.snapshot(remote.timeline.eras));
            c.sourceLabel = remote.sourceLabel;
          }
          c.statusKind = 'idle';
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to load timeline data.';
          c.statusKind = 'error';
          pushToast(message, 'error', 5000);
        }
      }

      const draft = loadAdminDraft();
      if (draft) {
        const same =
          JSON.stringify(draft.pointEvents) === JSON.stringify(c.pointEvents) &&
          JSON.stringify(draft.eras) === JSON.stringify(c.eras);
        if (!same) {
          c.pointEvents = structuredClone(draft.pointEvents);
          c.eras = structuredClone(draft.eras);
          pushToast('Restored local admin draft (unsaved changes).', 'success', 3500);
        } else {
          clearAdminDraft();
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
      kind === 'point' ? c.pointEvents.find((p) => p.id === id) : c.eras.find((e) => e.id === id);
    if (found) {
      if (lastRouteEditorKey === key && dialogOpen && dialogKind === kind && editing?.id === id) {
        return;
      }
      lastRouteEditorKey = key;
      const focus = pendingFocusField;
      pendingFocusField = null;
      openEditEditor(kind, found, focus);
    } else if (c.statusKind !== 'loading') {
      lastRouteEditorKey = key;
      closeEditorState();
    }
  });

  $effect(() => {
    if (!browser || c.statusKind === 'loading') return;
    // track data for autosave
    const p = c.pointEvents;
    const e = c.eras;
    if (c.totalChanges > 0) {
      saveAdminDraft(c.pointEvents, c.eras);
    } else {
      clearAdminDraft();
    }
    void p;
    void e;
  });

  const filterState = $derived({
    search: c.search,
    filterImportant: c.filterImportant,
    filterBookmarked: c.filterBookmarked,
    filterHasLink: c.filterHasLink,
    filterHasTags: c.filterHasTags,
    filterUnsavedOnly: c.filterUnsavedOnly,
    sortKey: c.sortKey,
    sortDir: c.sortDir,
  });

  const filteredPoints = $derived.by(() =>
    filterAndSortPoints({
      pointEvents: c.pointEvents,
      filters: filterState,
      isUnsaved: (p) => !!pointChangeState(p),
    }),
  );

  const filteredEras = $derived.by(() =>
    filterAndSortEras({
      eras: c.eras,
      filters: filterState,
      isUnsaved: (e) => !!eraChangeState(e),
    }),
  );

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
    if (c.sortKey === key) {
      c.sortDir = c.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      c.sortKey = key;
      c.sortDir = key === 'title' ? 'asc' : 'desc';
    }
  }

  function sortMark(key: string): string {
    if (c.sortKey !== key) return '';
    return c.sortDir === 'asc' ? ' â†‘' : ' â†“';
  }

  function listPath(kind: EventKind): string {
    return buildListPath(appBase, kind);
  }
  function newPath(kind: EventKind): string {
    return buildNewPath(appBase, kind);
  }
  function editPath(kind: EventKind, id: string): string {
    return buildEditPath(appBase, kind, id);
  }

  let skipUnsavedGuard = false;
  beforeNavigate(({ cancel, willUnload, to }) => {
    if (skipUnsavedGuard) return;
    if (c.totalChanges <= 0) return;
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
      const idx = c.pointEvents.findIndex((p) => p.id === next.id);
      if (idx >= 0) c.pointEvents[idx] = next;
      else c.pointEvents.push(next);
      if (wasNew) {
        void navTo(editPath('point', next.id), { skipGuard: true });
        return;
      }
    } else {
      const era = value as EraEvent;
      const next = { ...era, id: era.id || makeId('era') };
      const idx = c.eras.findIndex((e) => e.id === next.id);
      if (idx >= 0) c.eras[idx] = next;
      else c.eras.push(next);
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
    c.pointEvents = c.pointEvents.filter((p) => p.id !== id);
    c.selectedPointIds = c.selectedPointIds.filter((x) => x !== id);
  }

  function removeEra(id: string): void {
    if (!confirm('Delete this era?')) return;
    pushHistory();
    c.eras = c.eras.filter((e) => e.id !== id);
    c.selectedEraIds = c.selectedEraIds.filter((x) => x !== id);
  }

  function renamePoint(id: string, title: string): void {
    pushHistory();
    c.pointEvents = c.pointEvents.map((p) =>
      p.id === id ? { ...p, title, updatedAt: new Date().toISOString() } : p,
    );
  }
  function renameEra(id: string, title: string): void {
    pushHistory();
    c.eras = c.eras.map((e) =>
      e.id === id ? { ...e, title, updatedAt: new Date().toISOString() } : e,
    );
  }

  function togglePointImportant(id: string): void {
    pushHistory();
    c.pointEvents = c.pointEvents.map((p) =>
      p.id === id ? { ...p, important: !p.important, updatedAt: new Date().toISOString() } : p,
    );
  }
  function togglePointBookmarked(id: string): void {
    pushHistory();
    c.pointEvents = c.pointEvents.map((p) =>
      p.id === id ? { ...p, bookmarked: !p.bookmarked, updatedAt: new Date().toISOString() } : p,
    );
  }
  function toggleEraImportant(id: string): void {
    pushHistory();
    c.eras = c.eras.map((e) =>
      e.id === id ? { ...e, important: !e.important, updatedAt: new Date().toISOString() } : e,
    );
  }
  function toggleEraBookmarked(id: string): void {
    pushHistory();
    c.eras = c.eras.map((e) =>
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
    c.pointEvents = [copy, ...c.pointEvents];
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
    c.eras = [copy, ...c.eras];
    navigateToEdit('era', copy.id);
  }

  function togglePointSelected(id: string, checked: boolean): void {
    c.selectedPointIds = toggleSelectedId(c.selectedPointIds, id, checked);
  }
  function toggleEraSelected(id: string, checked: boolean): void {
    c.selectedEraIds = toggleSelectedId(c.selectedEraIds, id, checked);
  }
  function toggleAllPoints(checked: boolean): void {
    c.selectedPointIds = toggleAllIds(
      filteredPoints.map((p) => p.id),
      checked,
    );
  }
  function toggleAllEras(checked: boolean): void {
    c.selectedEraIds = toggleAllIds(
      filteredEras.map((e) => e.id),
      checked,
    );
  }
  function deleteSelectedPoints(): void {
    if (c.selectedPointIds.length === 0) return;
    if (!confirm(`Delete ${c.selectedPointIds.length} selected event(s)?`)) return;
    pushHistory();
    const sel = new Set(c.selectedPointIds);
    c.pointEvents = c.pointEvents.filter((p) => !sel.has(p.id));
    c.selectedPointIds = [];
  }
  function deleteSelectedEras(): void {
    if (c.selectedEraIds.length === 0) return;
    if (!confirm(`Delete ${c.selectedEraIds.length} selected era(s)?`)) return;
    pushHistory();
    const sel = new Set(c.selectedEraIds);
    c.eras = c.eras.filter((e) => !sel.has(e.id));
    c.selectedEraIds = [];
  }

  const saveToken = () => c.saveToken();
  const removeToken = () => c.removeToken();
  const runTokenCheck = () => c.runTokenCheck();
  const save = () => c.save();

  // fmtDate/fmtDateTime imported from admin-io.ts

  function focusValidationIssue(issue: string): void {
    const pointMatch = issue.match(/^pointEvents\[(\d+)\]/);
    const eraMatch = issue.match(/^eras\[(\d+)\]/);
    const fieldMatch = issue.match(/\.([a-zA-Z]+):/);
    const focusField = fieldMatch?.[1] ?? null;
    if (pointMatch) {
      const idx = Number(pointMatch[1]);
      const item = c.pointEvents[idx];
      if (item) {
        if (activeTab !== 'points') {
          pushToast('Validation issue is in Events tab. Switch to Events to edit it.', 'info');
          return;
        }
        c.selectedPointIds = [item.id];
        c.selectedEraIds = [];
        navigateToEdit('point', item.id, focusField);
      }
      return;
    }
    if (eraMatch) {
      const idx = Number(eraMatch[1]);
      const item = c.eras[idx];
      if (item) {
        if (activeTab !== 'eras') {
          pushToast('Validation issue is in Eras tab. Switch to Eras to edit it.', 'info');
          return;
        }
        c.selectedEraIds = [item.id];
        c.selectedPointIds = [];
        navigateToEdit('era', item.id, focusField);
      }
    }
  }

  function exportJson(): void {
    const payload: TimelineData = {
      schemaVersion: TIMELINE_SCHEMA_VERSION,
      pointEvents: $state.snapshot(c.pointEvents),
      eras: $state.snapshot(c.eras),
    };
    downloadBlob('timeline.json', buildTimelineExport(payload));
    pushToast('Exported timeline JSON.', 'success');
  }

  function exportCsv(): void {
    const csv = buildTimelineCsv(c.pointEvents, c.eras);
    downloadBlob('timeline.csv', new Blob([csv + '\n'], { type: 'text/csv;charset=utf-8' }));
    pushToast('Exported timeline CSV.', 'success');
  }

  async function importJsonFile(file: File): Promise<void> {
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const data = parseTimelineData(parsed);
      c.importPreview = data;
      c.importFileName = file.name;
      c.importMode = 'replace';
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Import failed.';
      pushToast(message, 'error', 5000);
    }
  }

  function applyImport(): void {
    if (!c.importPreview) return;
    pushHistory();
    if (c.importMode === 'replace') {
      c.pointEvents = structuredClone(c.importPreview.pointEvents);
      c.eras = structuredClone(c.importPreview.eras);
      pushToast('Imported timeline JSON (replaced).', 'success');
    } else {
      const merged = mergeImportedTimeline(c.pointEvents, c.eras, c.importPreview);
      c.pointEvents = merged.pointEvents;
      c.eras = merged.eras;
      pushToast(
        `Merged ${merged.addedPoints} new events and ${merged.addedEras} new c.eras.`,
        'success',
      );
    }
    c.importPreview = null;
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
    <AdminPanelHeader
      {activeTab}
      totalChanges={c.totalChanges}
      lastSavedAt={c.lastSavedAt}
      {sourceMode}
      statusKind={c.statusKind}
      onOpenConnection={() => (c.tokenModalOpen = true)}
      onSave={save}
    />

    <div class="admin-shell__body">
      <AdminPanelSidebar
        {appBase}
        {activeTab}
        {sourceMode}
        onExportJson={exportJson}
        onExportCsv={exportCsv}
        onImportFile={importJsonFile}
        onOpenConnection={() => (c.tokenModalOpen = true)}
      />

      <main class="admin-page">
        {#if dialogOpen}
          <AdminEditorPage
            {appBase}
            open={dialogOpen}
            kind={dialogKind}
            {editing}
            focusField={editorFocusField}
            onClose={closeDialog}
            onSave={handleSave}
          />
        {:else}
          <div class="admin-page__meta">
            <AdminPanelStats
              eventsCount={c.pointEvents.length}
              erasCount={c.eras.length}
              importantCount={c.pointEvents.filter((p) => p.important).length +
                c.eras.filter((e) => e.important).length}
              bookmarkedCount={c.pointEvents.filter((p) => p.bookmarked).length +
                c.eras.filter((e) => e.bookmarked).length}
              unsavedCount={c.totalChanges}
            />
            <div class="admin-page__meta-row">
              <p class="admin-page__source" title={c.sourceLabel}>Source: {c.sourceLabel}</p>
              <AdminDataActions
                onExportJson={exportJson}
                onExportCsv={exportCsv}
                onImportFile={importJsonFile}
              />
            </div>
            <AdminIssuesList issues={c.validationIssues} onFocusIssue={focusValidationIssue} />
          </div>

          <AdminTabs
            {appBase}
            {activeTab}
            pointCount={c.pointEvents.length}
            eraCount={c.eras.length}
            pointChanges={c.pointChanges}
            eraChanges={c.eraChanges}
          />

          <AdminToolbar
            bind:search={c.search}
            {activeTab}
            selectedCount={activeTab === 'points'
              ? c.selectedPointIds.length
              : c.selectedEraIds.length}
            canUndo={c.canUndo}
            canRedo={c.canRedo}
            bind:filterImportant={c.filterImportant}
            bind:filterBookmarked={c.filterBookmarked}
            bind:filterHasLink={c.filterHasLink}
            bind:filterHasTags={c.filterHasTags}
            bind:filterUnsavedOnly={c.filterUnsavedOnly}
            sortKey={c.sortKey}
            sortDir={c.sortDir}
            onSortKeyChange={(v) => (c.sortKey = v)}
            onSortDirChange={(v) => (c.sortDir = v as 'asc' | 'desc')}
            onCreatePoint={() => navigateToCreate('point')}
            onCreateEra={() => navigateToCreate('era')}
            onDeleteSelected={activeTab === 'points' ? deleteSelectedPoints : deleteSelectedEras}
            onClearSelection={() => {
              if (activeTab === 'points') c.selectedPointIds = [];
              else c.selectedEraIds = [];
            }}
            onUndo={undo}
            onRedo={redo}
          />

          <AdminTablesSection
            {activeTab}
            {filteredPoints}
            {filteredEras}
            pointEvents={c.pointEvents}
            eras={c.eras}
            {pointsVirtualizer}
            {erasVirtualizer}
            bind:pointsScrollEl
            bind:erasScrollEl
            selectedPointIds={c.selectedPointIds}
            selectedEraIds={c.selectedEraIds}
            {sortMark}
            {toggleSort}
            changeStatePoint={pointChangeState}
            changeStateEra={eraChangeState}
            {fmtDate}
            {fmtDateTime}
            onEditPoint={(id) => navigateToEdit('point', id)}
            onEditEra={(id) => navigateToEdit('era', id)}
            onDeletePoint={removePoint}
            onDeleteEra={removeEra}
            onTogglePoint={togglePointSelected}
            onToggleEra={toggleEraSelected}
            onToggleAllPoints={toggleAllPoints}
            onToggleAllEras={toggleAllEras}
            onRenamePoint={renamePoint}
            onRenameEra={renameEra}
            onTogglePointImportant={togglePointImportant}
            onToggleEraImportant={toggleEraImportant}
            onTogglePointBookmarked={togglePointBookmarked}
            onToggleEraBookmarked={toggleEraBookmarked}
            onDuplicatePoint={duplicatePoint}
            onDuplicateEra={duplicateEra}
            {appBase}
          />
        {/if}
      </main>
    </div>
  </div>

  <AdminSettingsModal bind:open={c.settingsOpen} />

  <AdminConnectionModal
    open={c.tokenModalOpen}
    token={c.githubToken}
    tokenStatusKind={c.tokenStatusKind}
    onClose={() => (c.tokenModalOpen = false)}
    onTokenChange={(value) => (c.githubToken = value)}
    onCheck={runTokenCheck}
    onSave={saveToken}
    onRemove={removeToken}
  />
  <AdminImportModal
    open={!!c.importPreview}
    importFileName={c.importFileName}
    importPreview={c.importPreview}
    importMode={c.importMode}
    onClose={() => (c.importPreview = null)}
    onModeChange={(mode) => (c.importMode = mode)}
    onApply={applyImport}
  />
{/if}

<style lang="scss">
  @layer components {
    .admin-shell {
      min-height: 100dvh;
      background: var(--bg-subtle);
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
  @media (max-width: 700px) {
  }
  @media (max-width: 800px) {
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
  @media (max-width: 900px) {
    .admin-shell__body {
      grid-template-columns: 1fr;
      padding: 12px 16px 20px;
    }
  }
</style>
