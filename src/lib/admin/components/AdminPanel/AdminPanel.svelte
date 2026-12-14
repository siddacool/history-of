<script module lang="ts">
  import type { EraEvent, PointEvent, TimelineData } from '#lib/events';

  export interface AdminPanelProps {
    initialTimeline: TimelineData;
    sourceMode: 'local' | 'remote' | 'github';
    sourceLabel: string;
    isDev: boolean;
    activeTab: 'points' | 'eras';
  }
</script>

<script lang="ts">
  import { onMount } from 'svelte';
  import { get } from 'svelte/store';
  import { createVirtualizer } from '@tanstack/svelte-virtual';
  import {
    clearStoredAdminToken,
    getStoredAdminToken,
    parseTimelineData,
    readTimeline,
    saveTimeline,
    storeAdminToken,
  } from '#lib/events';
  import EventDialog, { type EventKind } from '#lib/admin/components/EventDialog/EventDialog.svelte';

  let { initialTimeline, sourceMode, sourceLabel: initialSourceLabel, isDev, activeTab }: AdminPanelProps = $props();

  const appBase = import.meta.env.BASE_URL.replace(/\/$/, '');

  type Status = { kind: 'idle' | 'saving' | 'saved' | 'error' | 'loading'; message: string };

  // svelte-ignore state_referenced_locally
  let pointEvents = $state<PointEvent[]>(structuredClone(initialTimeline.pointEvents));
  // svelte-ignore state_referenced_locally
  let eras = $state<EraEvent[]>(structuredClone(initialTimeline.eras));
  let status = $state<Status>({ kind: 'idle', message: '' });
  // svelte-ignore state_referenced_locally
  let sourceLabel = $state(initialSourceLabel);
  let githubToken = $state('');
  let search = $state('');
  let sortKey = $state<string>('createdAt');
  let sortDir = $state<'asc' | 'desc'>('desc');

  let dialogOpen = $state(false);
  let dialogKind = $state<EventKind>('point');
  let editing = $state<PointEvent | EraEvent | null>(null);

  let pointsScrollEl = $state<HTMLDivElement | null>(null);
  let erasScrollEl = $state<HTMLDivElement | null>(null);

  onMount(async () => {
    if (!isDev) return;
    githubToken = getStoredAdminToken();
    if (sourceMode === 'local') return;

    status = { kind: 'loading', message: 'Loading timeline from configured source…' };
    try {
      const remote = await readTimeline(fetch);
      if (remote) {
        pointEvents = structuredClone(remote.timeline.pointEvents);
        eras = structuredClone(remote.timeline.eras);
        sourceLabel = remote.sourceLabel;
      }
      status = { kind: 'idle', message: '' };
    } catch (err) {
      status = { kind: 'error', message: err instanceof Error ? err.message : 'Failed to load timeline data.' };
    }
  });

  function normalize(s: string): string {
    return s.toLowerCase().trim();
  }

  function compareValues(a: string | undefined, b: string | undefined, dir: 'asc' | 'desc'): number {
    const av = a ?? '';
    const bv = b ?? '';
    const base = av.localeCompare(bv);
    return dir === 'asc' ? base : -base;
  }

  const filteredPoints = $derived.by(() => {
    const q = normalize(search);
    const items = pointEvents.filter((p) => {
      if (!q) return true;
      return normalize(p.title).includes(q) || normalize(p.description ?? '').includes(q) || normalize(p.date).includes(q);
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
      if (!q) return true;
      return normalize(e.title).includes(q) || normalize(e.description ?? '').includes(q) || normalize(e.start).includes(q) || normalize(e.end).includes(q);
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
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  }

  function makeId(prefix: 'point' | 'era'): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now()}`;
  }

  function openCreate(kind: EventKind): void {
    dialogKind = kind;
    editing = null;
    dialogOpen = true;
  }

  function openEdit(kind: EventKind, item: PointEvent | EraEvent): void {
    dialogKind = kind;
    editing = item;
    dialogOpen = true;
  }

  function closeDialog(): void {
    dialogOpen = false;
    editing = null;
  }

  function handleSave(value: PointEvent | EraEvent): void {
    if (dialogKind === 'point') {
      const point = value as PointEvent;
      const next = { ...point, id: point.id || makeId('point') };
      const idx = pointEvents.findIndex((p) => p.id === next.id);
      if (idx >= 0) pointEvents[idx] = next;
      else pointEvents.push(next);
    } else {
      const era = value as EraEvent;
      const next = { ...era, id: era.id || makeId('era') };
      const idx = eras.findIndex((e) => e.id === next.id);
      if (idx >= 0) eras[idx] = next;
      else eras.push(next);
    }
    closeDialog();
  }

  function removePoint(id: string): void {
    if (!confirm('Delete this event?')) return;
    pointEvents = pointEvents.filter((p) => p.id !== id);
  }

  function removeEra(id: string): void {
    if (!confirm('Delete this era?')) return;
    eras = eras.filter((e) => e.id !== id);
  }

  function saveToken(): void {
    storeAdminToken(githubToken);
    status = { kind: 'saved', message: 'GitHub token saved on this device (localStorage).' };
  }

  function removeToken(): void {
    githubToken = '';
    clearStoredAdminToken();
    status = { kind: 'idle', message: 'GitHub token removed from this device.' };
  }

  async function save(): Promise<void> {
    status = { kind: 'saving', message: 'Saving…' };
    const payload: TimelineData = {
      pointEvents: $state.snapshot(pointEvents),
      eras: $state.snapshot(eras),
    };

    try {
      parseTimelineData(payload);
    } catch (err) {
      status = { kind: 'error', message: err instanceof Error ? err.message : 'Validation failed' };
      return;
    }

    try {
      const result = await saveTimeline(payload, { githubToken, fetchFn: fetch });
      status = { kind: 'saved', message: result.message };
    } catch (err) {
      status = { kind: 'error', message: err instanceof Error ? err.message : 'Save failed.' };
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
</script>

{#if !isDev}
  <main class="admin-page">
    <header class="admin-page__header">
      <p class="admin-page__eyebrow">Unavailable</p>
      <h1 class="admin-page__title">Admin is local-only</h1>
      <p class="admin-page__subtitle">This admin panel is available only when running locally with <code>pnpm dev</code>.</p>
    </header>
  </main>
{:else}
  <main class="admin-page">
    <header class="admin-page__header">
      <div>
        <p class="admin-page__eyebrow">{sourceMode === 'local' ? 'Local dev' : 'Online admin'}</p>
        <h1 class="admin-page__title">Timeline admin</h1>
        <p class="admin-page__subtitle">
          {sourceMode === 'github'
            ? 'Edit events and eras, then save to the configured GitHub repository.'
            : 'Edit events and eras, then save to the local timeline JSON file.'}
        </p>
        <p class="admin-page__source">Source: {sourceLabel}</p>
      </div>

      {#if sourceMode === 'github'}
        <div class="admin-token">
          <label class="admin-field admin-token__field">
            <span>GitHub token (stored on this device)</span>
            <input bind:value={githubToken} type="password" autocomplete="off" placeholder="github_pat_..." />
          </label>
          <div class="admin-token__actions">
            <button type="button" class="admin-page__button admin-page__button--secondary" onclick={saveToken}>Save token</button>
            <button type="button" class="admin-page__button admin-page__button--secondary" onclick={removeToken}>Remove token</button>
          </div>
        </div>
      {/if}

      <div class="admin-page__actions">
        <button type="button" class="admin-page__button" onclick={save} disabled={status.kind === 'saving' || status.kind === 'loading'}>
          {status.kind === 'saving' ? 'Saving…' : 'Save timeline'}
        </button>
        {#if status.message}
          <p class={`admin-page__status admin-page__status--${status.kind}`}>{status.message}</p>
        {/if}
      </div>
    </header>

    <div class="admin-tabs">
      <div class="admin-tabs__list" aria-label="Timeline data">
        <a
          href={`${appBase}/admin/events`}
          class="admin-tabs__trigger"
          data-active={activeTab === 'points' ? 'true' : undefined}
        >
          Events ({pointEvents.length})
        </a>
        <a
          href={`${appBase}/admin/eras`}
          class="admin-tabs__trigger"
          data-active={activeTab === 'eras' ? 'true' : undefined}
        >
          Eras ({eras.length})
        </a>
      </div>

      <div class="admin-toolbar">
        <label class="admin-toolbar__search">
          <span>Search</span>
          <input type="search" bind:value={search} placeholder="Search title, description, date…" />
        </label>
        {#if activeTab === 'points'}
          <button type="button" class="admin-page__button" onclick={() => openCreate('point')}>Create event</button>
        {:else}
          <button type="button" class="admin-page__button" onclick={() => openCreate('era')}>Create era</button>
        {/if}
      </div>

      {#if activeTab === 'points'}
        <div class="admin-table-wrap">
          <div class="admin-table__head admin-table__row admin-table__row--points">
            <button type="button" class="admin-table__sort" onclick={() => toggleSort('title')}>Title{sortMark('title')}</button>
            <button type="button" class="admin-table__sort" onclick={() => toggleSort('date')}>Date{sortMark('date')}</button>
            <span class="admin-table__label">Description</span>
            <button type="button" class="admin-table__sort" onclick={() => toggleSort('createdAt')}>Created{sortMark('createdAt')}</button>
            <button type="button" class="admin-table__sort" onclick={() => toggleSort('updatedAt')}>Updated{sortMark('updatedAt')}</button>
            <span class="admin-table__label">Actions</span>
          </div>
          <div class="admin-table__body" bind:this={pointsScrollEl}>
            <div style={`height: ${$pointsVirtualizer.getTotalSize()}px; position: relative;`}>
              {#each $pointsVirtualizer.getVirtualItems() as row (row.key)}
                {@const point = filteredPoints[row.index]}
                {#if point}
                  <div class="admin-table__row admin-table__row--points admin-table__row--virtual" style={`position:absolute; top:0; left:0; width:100%; transform: translateY(${row.start}px);`}>
                    <div class="admin-table__cell admin-table__cell--title" title={point.title}>{point.title}</div>
                    <div class="admin-table__cell">{fmtDate(point.date)}</div>
                    <div class="admin-table__cell admin-table__cell--desc" title={point.description ?? ''}>{point.description ?? ''}</div>
                    <div class="admin-table__cell" title={point.createdAt}>{fmtDateTime(point.createdAt)}</div>
                    <div class="admin-table__cell" title={point.updatedAt}>{fmtDateTime(point.updatedAt)}</div>
                    <div class="admin-table__cell admin-table__cell--actions">
                      <button type="button" class="admin-table__action" onclick={() => openEdit('point', point)}>Edit</button>
                      <button type="button" class="admin-table__action admin-table__action--danger" onclick={() => removePoint(point.id)}>Delete</button>
                    </div>
                  </div>
                {/if}
              {/each}
            </div>
            {#if filteredPoints.length === 0}
              <p class="admin-table__empty">No events found.</p>
            {/if}
          </div>
        </div>
      {:else}
        <div class="admin-table-wrap">
          <div class="admin-table__head admin-table__row admin-table__row--eras">
            <button type="button" class="admin-table__sort" onclick={() => toggleSort('title')}>Title{sortMark('title')}</button>
            <button type="button" class="admin-table__sort" onclick={() => toggleSort('start')}>Start{sortMark('start')}</button>
            <button type="button" class="admin-table__sort" onclick={() => toggleSort('end')}>End{sortMark('end')}</button>
            <span class="admin-table__label">Description</span>
            <button type="button" class="admin-table__sort" onclick={() => toggleSort('createdAt')}>Created{sortMark('createdAt')}</button>
            <button type="button" class="admin-table__sort" onclick={() => toggleSort('updatedAt')}>Updated{sortMark('updatedAt')}</button>
            <span class="admin-table__label">Actions</span>
          </div>
          <div class="admin-table__body" bind:this={erasScrollEl}>
            <div style={`height: ${$erasVirtualizer.getTotalSize()}px; position: relative;`}>
              {#each $erasVirtualizer.getVirtualItems() as row (row.key)}
                {@const era = filteredEras[row.index]}
                {#if era}
                  <div class="admin-table__row admin-table__row--eras admin-table__row--virtual" style={`position:absolute; top:0; left:0; width:100%; transform: translateY(${row.start}px);`}>
                    <div class="admin-table__cell admin-table__cell--title" title={era.title}>{era.title}</div>
                    <div class="admin-table__cell">{fmtDate(era.start)}</div>
                    <div class="admin-table__cell">{fmtDate(era.end)}</div>
                    <div class="admin-table__cell admin-table__cell--desc" title={era.description ?? ''}>{era.description ?? ''}</div>
                    <div class="admin-table__cell" title={era.createdAt}>{fmtDateTime(era.createdAt)}</div>
                    <div class="admin-table__cell" title={era.updatedAt}>{fmtDateTime(era.updatedAt)}</div>
                    <div class="admin-table__cell admin-table__cell--actions">
                      <button type="button" class="admin-table__action" onclick={() => openEdit('era', era)}>Edit</button>
                      <button type="button" class="admin-table__action admin-table__action--danger" onclick={() => removeEra(era.id)}>Delete</button>
                    </div>
                  </div>
                {/if}
              {/each}
            </div>
            {#if filteredEras.length === 0}
              <p class="admin-table__empty">No eras found.</p>
            {/if}
          </div>
        </div>
      {/if}
    </div>
  </main>

  <EventDialog open={dialogOpen} kind={dialogKind} {editing} onClose={closeDialog} onSave={handleSave} />
{/if}

<style lang="scss">
  @layer components {
    .admin-page {
      max-width: 1400px;
      margin: 0 auto;
      padding: 32px 24px 64px;
    }

    .admin-page__header {
      margin-bottom: 24px;
      display: grid;
      gap: 12px;
    }

    .admin-page__eyebrow {
      margin: 0 0 6px;
      font-size: 12px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #7a6f62;
    }

    .admin-page__title {
      margin: 0;
      font-size: 36px;
      color: #2f2a25;
    }

    .admin-page__subtitle {
      margin: 8px 0 0;
      color: #5f564d;
    }

    .admin-page__source {
      margin: 8px 0 0;
      font-size: 13px;
      color: #7a6f62;
      overflow-wrap: anywhere;
    }

    .admin-token {
      padding: 14px;
      border: 1px solid #d8cfbf;
      border-radius: 10px;
      background: #f8f4ec;
      display: grid;
      gap: 10px;
      max-width: 720px;
    }

    .admin-token__field {
      min-width: 0;
    }

    .admin-token__actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .admin-page__actions {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
    }

    .admin-page__button {
      padding: 10px 16px;
      border: 1px solid #8a5a3a;
      border-radius: 8px;
      background: #8a5a3a;
      color: #fffaf3;
      font: inherit;
      cursor: pointer;
    }

    .admin-page__button:disabled {
      opacity: 0.7;
      cursor: default;
    }

    .admin-page__button--secondary {
      background: #efe6d7;
      border-color: #cfc2ad;
      color: #3f372f;
    }

    .admin-page__status {
      margin: 0;
      font-size: 14px;
    }
    .admin-page__status--saved { color: #2f6a43; }
    .admin-page__status--error { color: #8a2f2f; }
    .admin-page__status--saving,
    .admin-page__status--loading,
    .admin-page__status--idle { color: #5f564d; }

    .admin-tabs {
      display: grid;
      gap: 14px;
    }

    .admin-tabs__list {
      display: inline-flex;
      gap: 8px;
      border-bottom: 1px solid #d8cfbf;
      padding-bottom: 8px;
    }

    .admin-tabs__trigger {
      padding: 10px 14px;
      border: 1px solid transparent;
      border-radius: 8px;
      background: transparent;
      color: #5f564d;
      font: inherit;
      cursor: pointer;
      text-decoration: none;
    }

    .admin-tabs__trigger[data-active='true'] {
      background: #efe6d7;
      border-color: #d8cfbf;
      color: #2f2a25;
      font-weight: 600;
    }

    .admin-toolbar {
      display: flex;
      gap: 16px;
      align-items: flex-end;
      justify-content: space-between;
      flex-wrap: wrap;
    }

    .admin-toolbar__search {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 14px;
      color: #4d453d;
      min-width: min(420px, 100%);
    }

    .admin-toolbar__search input {
      padding: 10px 12px;
      border: 1px solid #cfc2ad;
      border-radius: 8px;
      background: #fff;
      color: #2f2a25;
      font: inherit;
    }

    .admin-table-wrap {
      border: 1px solid #d8cfbf;
      border-radius: 12px;
      background: #fffdf9;
      overflow: hidden;
    }

    .admin-table__head {
      background: #f3ece1;
      border-bottom: 1px solid #d8cfbf;
      position: sticky;
      top: 0;
      z-index: 1;
    }

    .admin-table__body {
      height: min(60vh, 640px);
      overflow: auto;
      position: relative;
    }

    .admin-table__row {
      display: grid;
      gap: 12px;
      align-items: center;
      padding: 10px 14px;
      border-bottom: 1px solid #ebe3d6;
      min-height: 56px;
    }

    .admin-table__row--points {
      grid-template-columns: minmax(160px, 1.4fr) 120px minmax(180px, 1.8fr) 170px 170px 140px;
    }

    .admin-table__row--eras {
      grid-template-columns: minmax(160px, 1.2fr) 120px 120px minmax(160px, 1.5fr) 170px 170px 140px;
    }

    .admin-table__row--virtual {
      background: #fffdf9;
    }

    .admin-table__sort,
    .admin-table__label {
      font: inherit;
      font-size: 13px;
      color: #4d453d;
      font-weight: 600;
      text-align: left;
      padding: 0;
      border: 0;
      background: transparent;
    }

    .admin-table__sort {
      cursor: pointer;
    }

    .admin-table__cell {
      font-size: 14px;
      color: #3f372f;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .admin-table__cell--title {
      font-weight: 500;
      color: #2f2a25;
    }

    .admin-table__cell--desc {
      color: #5f564d;
    }

    .admin-table__cell--actions {
      display: flex;
      gap: 8px;
      overflow: visible;
    }

    .admin-table__action {
      padding: 6px 10px;
      border: 1px solid #cfc2ad;
      border-radius: 6px;
      background: #efe6d7;
      color: #3f372f;
      font: inherit;
      font-size: 12px;
      cursor: pointer;
    }

    .admin-table__action--danger {
      background: #f8efec;
      border-color: #d8b9b2;
      color: #8a2f2f;
    }

    .admin-table__empty {
      padding: 20px 14px;
      margin: 0;
      color: #6f665b;
    }

    .admin-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      font-size: 14px;
      color: #4d453d;
    }

    .admin-field input {
      padding: 10px 12px;
      border: 1px solid #cfc2ad;
      border-radius: 8px;
      background: #fff;
      color: #2f2a25;
      font: inherit;
    }
  }
</style>


