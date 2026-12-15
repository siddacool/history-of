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
  import { Dialog } from 'bits-ui';
  import { createVirtualizer } from '@tanstack/svelte-virtual';

  const browser = typeof window !== 'undefined';
  import {
    checkGithubToken,
    clearStoredAdminToken,
    getStoredAdminToken,
    parseTimelineData,
    readTimeline,
    saveTimeline,
    storeAdminToken,
  } from '#lib/events';
  import EventDialog from '#lib/admin/components/EventDialog/EventDialog.svelte';
  import { toastStore } from '#lib/ui/toast/toast.svelte.ts';
  import DensityControl from '#lib/ui/components/DensityControl/DensityControl.svelte';

  type EventKind = 'point' | 'era';

  let {
    initialTimeline,
    sourceMode,
    sourceLabel: initialSourceLabel,
    isDev,
    activeTab,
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
  // svelte-ignore state_referenced_locally
  let sourceLabel = $state(initialSourceLabel);
  let githubToken = $state('');
  let tokenModalOpen = $state(false);
  let tokenStatusKind = $state<TokenStatusKind>('idle');
  let search = $state('');
  let sortKey = $state<string>('createdAt');
  let sortDir = $state<'asc' | 'desc'>('desc');

  let dialogOpen = $state(false);
  let dialogKind = $state<EventKind>('point');
  let editing = $state<PointEvent | EraEvent | null>(null);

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

  onMount(async () => {
    if (!browser || !isDev) return;
    githubToken = getStoredAdminToken();
    if (githubToken) {
      tokenStatusKind = 'idle';
    }
    if (sourceMode === 'local') return;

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
      toastStore.push(message, 'error', 5000);
    }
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
      if (!q) return true;
      return (
        normalize(p.title).includes(q) ||
        normalize(p.description ?? '').includes(q) ||
        normalize(p.date).includes(q)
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
      if (!q) return true;
      return (
        normalize(e.title).includes(q) ||
        normalize(e.description ?? '').includes(q) ||
        normalize(e.start).includes(q) ||
        normalize(e.end).includes(q)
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
    tokenStatusKind = 'idle';
    statusKind = 'saved';
    toastStore.push('GitHub token saved on this device.', 'success');
  }

  function removeToken(): void {
    githubToken = '';
    clearStoredAdminToken();
    tokenStatusKind = 'idle';
    statusKind = 'idle';
    toastStore.push('GitHub token removed from this device.', 'info');
  }

  async function runTokenCheck(): Promise<void> {
    tokenStatusKind = 'checking';
    const result = await checkGithubToken(githubToken, fetch);
    tokenStatusKind = result.ok ? 'ok' : 'error';
    toastStore.push(result.message, result.ok ? 'success' : 'error');
  }

  async function save(): Promise<void> {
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
      toastStore.push(message, 'error', 5000);
      return;
    }

    try {
      const result = await saveTimeline(payload, { githubToken, fetchFn: fetch });
      savedPointEvents = structuredClone($state.snapshot(pointEvents));
      savedEras = structuredClone($state.snapshot(eras));
      statusKind = 'saved';
      toastStore.push(result.message, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Save failed.';
      statusKind = 'error';
      toastStore.push(message, 'error', 5000);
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
          {/if}
        </div>
        <div class="admin-topbar__right">
          <DensityControl />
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

    <main class="admin-page">
      <div class="admin-page__meta">
        <p class="admin-page__source" title={sourceLabel}>Source: {sourceLabel}</p>
      </div>

      <div class="admin-tabs">
        <div class="admin-tabs__list" aria-label="Timeline data">
          <!-- eslint-disable svelte/no-navigation-without-resolve -->
          <a
            href={`${appBase}/admin/events`}
            class="admin-tabs__trigger"
            data-active={activeTab === 'points' ? 'true' : undefined}
          >
            Events <span class="admin-tabs__count">{pointEvents.length}</span>
            {#if pointChanges > 0}<span class="admin-tabs__dirty">{pointChanges}</span>{/if}
          </a>
          <a
            href={`${appBase}/admin/eras`}
            class="admin-tabs__trigger"
            data-active={activeTab === 'eras' ? 'true' : undefined}
          >
            Eras <span class="admin-tabs__count">{eras.length}</span>
            {#if eraChanges > 0}<span class="admin-tabs__dirty">{eraChanges}</span>{/if}
          </a>
          <!-- eslint-enable svelte/no-navigation-without-resolve -->
        </div>

        <div class="admin-toolbar">
          <label class="admin-toolbar__search">
            <span>Search</span>
            <input
              type="search"
              bind:value={search}
              placeholder="Search title, description, date..."
            />
          </label>
          {#if activeTab === 'points'}
            <button type="button" class="admin-page__button" onclick={() => openCreate('point')}>
              + Create event
            </button>
          {:else}
            <button type="button" class="admin-page__button" onclick={() => openCreate('era')}>
              + Create era
            </button>
          {/if}
        </div>

        {#if activeTab === 'points'}
          <div class="admin-table-wrap">
            <div class="admin-table__head admin-table__row admin-table__row--points">
              <button type="button" class="admin-table__sort" onclick={() => toggleSort('title')}>
                Title{sortMark('title')}
              </button>
              <button type="button" class="admin-table__sort" onclick={() => toggleSort('date')}>
                Date{sortMark('date')}
              </button>
              <span class="admin-table__label">Description</span>
              <button
                type="button"
                class="admin-table__sort"
                onclick={() => toggleSort('createdAt')}
              >
                Created{sortMark('createdAt')}
              </button>
              <button
                type="button"
                class="admin-table__sort"
                onclick={() => toggleSort('updatedAt')}
              >
                Updated{sortMark('updatedAt')}
              </button>
              <span class="admin-table__label">Actions</span>
            </div>
            <div class="admin-table__body" bind:this={pointsScrollEl}>
              <div style={`height: ${$pointsVirtualizer.getTotalSize()}px; position: relative;`}>
                {#each $pointsVirtualizer.getVirtualItems() as row (row.key)}
                  {@const point = filteredPoints[row.index]}
                  {#if point}
                    {@const change = pointChangeState(point)}
                    <div
                      class="admin-table__row admin-table__row--points admin-table__row--virtual"
                      data-changed={change ?? undefined}
                      style={`position:absolute; top:0; left:0; width:100%; transform: translateY(${row.start}px);`}
                    >
                      <div class="admin-table__cell admin-table__cell--title" title={point.title}>
                        {#if change}<span class="admin-table__badge" data-kind={change}>
                            {change === 'new' ? 'New' : 'Edited'}
                          </span>{/if}
                        <span class="admin-table__title-text">{point.title}</span>
                      </div>
                      <div class="admin-table__cell">{fmtDate(point.date)}</div>
                      <div
                        class="admin-table__cell admin-table__cell--desc"
                        title={point.description ?? ''}
                      >
                        {point.description ?? ''}
                      </div>
                      <div class="admin-table__cell" title={point.createdAt}>
                        {fmtDateTime(point.createdAt)}
                      </div>
                      <div class="admin-table__cell" title={point.updatedAt}>
                        {fmtDateTime(point.updatedAt)}
                      </div>
                      <div class="admin-table__cell admin-table__cell--actions">
                        <button
                          type="button"
                          class="admin-table__action"
                          onclick={() => openEdit('point', point)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          class="admin-table__action admin-table__action--danger"
                          onclick={() => removePoint(point.id)}
                        >
                          Delete
                        </button>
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
              <button type="button" class="admin-table__sort" onclick={() => toggleSort('title')}>
                Title{sortMark('title')}
              </button>
              <button type="button" class="admin-table__sort" onclick={() => toggleSort('start')}>
                Start{sortMark('start')}
              </button>
              <button type="button" class="admin-table__sort" onclick={() => toggleSort('end')}>
                End{sortMark('end')}
              </button>
              <span class="admin-table__label">Description</span>
              <button
                type="button"
                class="admin-table__sort"
                onclick={() => toggleSort('createdAt')}
              >
                Created{sortMark('createdAt')}
              </button>
              <button
                type="button"
                class="admin-table__sort"
                onclick={() => toggleSort('updatedAt')}
              >
                Updated{sortMark('updatedAt')}
              </button>
              <span class="admin-table__label">Actions</span>
            </div>
            <div class="admin-table__body" bind:this={erasScrollEl}>
              <div style={`height: ${$erasVirtualizer.getTotalSize()}px; position: relative;`}>
                {#each $erasVirtualizer.getVirtualItems() as row (row.key)}
                  {@const era = filteredEras[row.index]}
                  {#if era}
                    {@const change = eraChangeState(era)}
                    <div
                      class="admin-table__row admin-table__row--eras admin-table__row--virtual"
                      data-changed={change ?? undefined}
                      style={`position:absolute; top:0; left:0; width:100%; transform: translateY(${row.start}px);`}
                    >
                      <div class="admin-table__cell admin-table__cell--title" title={era.title}>
                        {#if change}<span class="admin-table__badge" data-kind={change}>
                            {change === 'new' ? 'New' : 'Edited'}
                          </span>{/if}
                        <span class="admin-table__title-text">{era.title}</span>
                      </div>
                      <div class="admin-table__cell">{fmtDate(era.start)}</div>
                      <div class="admin-table__cell">{fmtDate(era.end)}</div>
                      <div
                        class="admin-table__cell admin-table__cell--desc"
                        title={era.description ?? ''}
                      >
                        {era.description ?? ''}
                      </div>
                      <div class="admin-table__cell" title={era.createdAt}>
                        {fmtDateTime(era.createdAt)}
                      </div>
                      <div class="admin-table__cell" title={era.updatedAt}>
                        {fmtDateTime(era.updatedAt)}
                      </div>
                      <div class="admin-table__cell admin-table__cell--actions">
                        <button
                          type="button"
                          class="admin-table__action"
                          onclick={() => openEdit('era', era)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          class="admin-table__action admin-table__action--danger"
                          onclick={() => removeEra(era.id)}
                        >
                          Delete
                        </button>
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
  </div>

  <EventDialog
    open={dialogOpen}
    kind={dialogKind}
    {editing}
    onClose={closeDialog}
    onSave={handleSave}
  />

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
{/if}

<style lang="scss">
  @layer components {
    .admin-shell {
      min-height: 100dvh;
      background: #f6f1e8;
    }

    .admin-topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: rgba(246, 241, 232, 0.94);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid #d8cfbf;
    }

    .admin-topbar__inner {
      max-width: 1400px;
      margin: 0 auto;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .admin-topbar__left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }

    .admin-topbar__brand {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      letter-spacing: 0.01em;
    }

    .admin-topbar__sep {
      color: #b8aa98;
    }
    .admin-topbar__section {
      font-size: 14px;
      color: var(--text-muted);
    }

    .admin-topbar__pending {
      font-size: 12px;
      font-weight: 600;
      color: #8a5a3a;
      background: #f3e7d8;
      border: 1px solid #e2cdb2;
      border-radius: 999px;
      padding: 2px 10px;
    }

    .admin-topbar__right {
      display: flex;
      align-items: center;
      gap: 10px;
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
      font-size: 11px;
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

    .admin-page__source {
      margin: 0;
      font-size: 12px;
      color: var(--text-faint);
      overflow-wrap: anywhere;
    }

    .admin-page__button {
      padding: 9px 14px;
      border: 1px solid #8a5a3a;
      border-radius: 8px;
      background: #8a5a3a;
      color: #fffaf3;
      font: inherit;
      font-size: 14px;
      cursor: pointer;
    }

    .admin-page__button:disabled {
      opacity: 0.7;
      cursor: default;
    }

    .admin-page__button--secondary {
      background: var(--bg-muted);
      border-color: #cfc2ad;
      color: var(--text);
    }

    .admin-tabs {
      display: grid;
      gap: 12px;
    }

    .admin-tabs__list {
      display: inline-flex;
      gap: 8px;
      border-bottom: 1px solid #d8cfbf;
      padding-bottom: 8px;
    }

    .admin-tabs__trigger {
      padding: 9px 14px;
      border: 1px solid transparent;
      border-radius: 8px;
      background: transparent;
      color: var(--text-muted);
      font: inherit;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .admin-tabs__trigger[data-active='true'] {
      background: var(--bg-muted);
      border-color: #d8cfbf;
      color: var(--text);
      font-weight: 600;
    }

    .admin-tabs__count {
      font-size: 11px;
      background: #e6ddd0;
      color: var(--text-muted);
      padding: 1px 7px;
      border-radius: 999px;
      line-height: 1.4;
    }

    .admin-tabs__trigger[data-active='true'] .admin-tabs__count {
      background: #dccfb8;
      color: var(--text);
    }

    .admin-tabs__dirty {
      font-size: 11px;
      background: #f3e1cf;
      color: #8a5a3a;
      padding: 1px 7px;
      border-radius: 999px;
      line-height: 1.4;
      border: 1px solid #e7cfae;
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
      font-size: 13px;
      color: #4d453d;
      min-width: min(420px, 100%);
    }

    .admin-toolbar__search input {
      padding: 10px 12px;
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      background: #fff;
      color: var(--text);
      font: inherit;
    }

    .admin-table-wrap {
      border: 1px solid #d8cfbf;
      border-radius: 12px;
      background: #fffdf9;
      overflow: hidden;
      box-shadow: 0 4px 14px rgba(47, 42, 37, 0.04);
    }

    .admin-table__head {
      background: #f3ece1;
      border-bottom: 1px solid #d8cfbf;
      position: sticky;
      top: 0;
      z-index: 1;
    }

    .admin-table__body {
      height: min(68vh, 760px);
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
      grid-template-columns:
        minmax(160px, 1.2fr) 120px 120px minmax(160px, 1.5fr)
        170px 170px 140px;
    }

    .admin-table__row--virtual {
      background: #fffdf9;
    }
    .admin-table__row--virtual:hover {
      background: #fbf7f0;
    }
    .admin-table__row--virtual[data-changed] {
      background: #fff9f1;
    }
    .admin-table__row--virtual[data-changed]:hover {
      background: #fff4e7;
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
    .admin-table__sort:hover {
      color: var(--text);
    }

    .admin-table__cell {
      font-size: 14px;
      color: var(--text);
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .admin-table__cell--title {
      font-weight: 500;
      color: var(--text);
      display: flex;
      align-items: center;
      gap: 8px;
      overflow: hidden;
    }
    .admin-table__title-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      min-width: 0;
    }
    .admin-table__cell--desc {
      color: var(--text-muted);
    }
    .admin-table__cell--actions {
      display: flex;
      gap: 8px;
      overflow: visible;
    }

    .admin-table__badge {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.02em;
      padding: 2px 7px;
      border-radius: 999px;
      border: 1px solid #e2cdb2;
      background: #f3e7d8;
      color: #8a5a3a;
      flex: 0 0 auto;
    }

    .admin-table__badge[data-kind='new'] {
      background: #e8f2ea;
      border-color: #bfd8c7;
      color: #2f6a43;
    }

    .admin-table__action {
      padding: 6px 10px;
      border: 1px solid var(--border-strong);
      border-radius: 6px;
      background: var(--bg-muted);
      color: var(--text);
      font: inherit;
      font-size: 12px;
      cursor: pointer;
    }

    .admin-table__action:hover {
      background: #e8dcc8;
    }
    .admin-table__action--danger {
      background: #f8efec;
      border-color: #d8b9b2;
      color: #8a2f2f;
    }
    .admin-table__action--danger:hover {
      background: #f3e3de;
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
      border: 1px solid var(--border-strong);
      border-radius: 8px;
      background: #fff;
      color: var(--text);
      font: inherit;
    }

    .admin-token__hint {
      margin: 0;
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
    }

    .admin-token__actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 4px;
    }

    :global(.event-dialog--token) {
      max-width: 560px;
    }
  }
</style>
