<script lang="ts">
  import { onMount } from 'svelte';
  import {
    clearStoredAdminToken,
    getStoredAdminToken,
    parseTimelineData,
    readTimeline,
    saveTimeline,
    storeAdminToken,
  } from '#lib/events';
  import type { EraEvent, PointEvent, TimelineData } from '#lib/events';
  import DateTimeField from '#lib/admin/components/DateTimeField/DateTimeField.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  // svelte-ignore state_referenced_locally
  const isDev = data.isDev;
  // svelte-ignore state_referenced_locally
  const initialTimeline = data.timeline;
  let pointEvents = $state<PointEvent[]>(structuredClone(initialTimeline.pointEvents));
  let eras = $state<EraEvent[]>(structuredClone(initialTimeline.eras));
  let status = $state<{ kind: 'idle' | 'saving' | 'saved' | 'error' | 'loading'; message: string }>({
    kind: 'idle',
    message: '',
  });
  // svelte-ignore state_referenced_locally
  let sourceLabel = $state(data.sourceLabel);
  // svelte-ignore state_referenced_locally
  const sourceMode = data.sourceMode;
  let githubToken = $state('');

  onMount(async () => {
    if (!isDev) return;
    githubToken = getStoredAdminToken();

    if (sourceMode === 'local') return;

    status = { kind: 'loading', message: 'Loading timeline from configured sourceâ€¦' };
    try {
      const remote = await readTimeline(fetch);
      if (remote) {
        pointEvents = structuredClone(remote.timeline.pointEvents);
        eras = structuredClone(remote.timeline.eras);
        sourceLabel = remote.sourceLabel;
        status = { kind: 'idle', message: '' };
      } else {
        status = { kind: 'idle', message: '' };
      }
    } catch (err) {
      status = {
        kind: 'error',
        message: err instanceof Error ? err.message : 'Failed to load timeline data.',
      };
    }
  });

  function createId(prefix: string): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `${prefix}-${crypto.randomUUID()}`;
    }
    return `${prefix}-${Date.now()}`;
  }

  function addPoint(): void {
    pointEvents.push({
      id: createId('point'),
      title: 'New event',
      description: '',
      date: '2000-01-01T00:00:00',
    });
  }

  function removePoint(index: number): void {
    pointEvents.splice(index, 1);
  }

  function addEra(): void {
    eras.push({
      id: createId('era'),
      title: 'New era',
      description: '',
      start: '2000-01-01T00:00:00',
      end: '2001-01-01T00:00:00',
    });
  }

  function removeEra(index: number): void {
    eras.splice(index, 1);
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
    status = { kind: 'saving', message: 'Savingâ€¦' };

    const payload: TimelineData = {
      pointEvents: $state.snapshot(pointEvents),
      eras: $state.snapshot(eras),
    };

    try {
      parseTimelineData(payload);
    } catch (err) {
      status = {
        kind: 'error',
        message: err instanceof Error ? err.message : 'Validation failed',
      };
      return;
    }

    try {
      const result = await saveTimeline(payload, { githubToken, fetchFn: fetch });
      status = { kind: 'saved', message: result.message };
    } catch (err) {
      status = {
        kind: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Save failed. Check your source configuration and access.',
      };
    }
  }
</script>

<svelte:head>
  <title>Timeline Admin</title>
</svelte:head>

<main class="admin-page">
  {#if !isDev}
    <header class="admin-page__header">
      <p class="admin-page__eyebrow">Unavailable</p>
      <h1 class="admin-page__title">Admin is local-only</h1>
      <p class="admin-page__subtitle">
        This admin panel is available only when running the app locally with <code>pnpm dev</code>.
      </p>
    </header>
  {:else}
  <header class="admin-page__header">
    <p class="admin-page__eyebrow">{sourceMode === 'local' ? 'Local dev' : 'Online admin'}</p>
    <h1 class="admin-page__title">Timeline admin</h1>
    <p class="admin-page__subtitle">
      {#if sourceMode === 'github'}
        Edit events and eras, then save to the configured GitHub repository.
      {:else if sourceMode === 'remote'}
        Edit events and eras. Remote mode reads from a configured URL; saving uses local dev endpoint when available.
      {:else}
        Edit events and eras, then save directly to <code>src/lib/events/data/timeline.json</code>.
      {/if}
    </p>
    <p class="admin-page__source">Source: {sourceLabel}</p>

    {#if sourceMode === 'github'}
      <div class="admin-token">
        <label class="admin-field admin-token__field">
          <span>GitHub token (stored on this device)</span>
          <input
            bind:value={githubToken}
            type="password"
            autocomplete="off"
            placeholder="github_pat_..."
          />
        </label>
        <div class="admin-token__actions">
          <button type="button" class="admin-page__button admin-page__button--secondary" onclick={saveToken}>
            Save token
          </button>
          <button type="button" class="admin-page__button admin-page__button--secondary" onclick={removeToken}>
            Remove token
          </button>
        </div>
        <p class="admin-token__hint">
          Use a fine-grained PAT with Contents read/write access to the configured repo. The token stays in this browser's localStorage.
        </p>
      </div>
    {/if}

    <div class="admin-page__actions">
      <button
        type="button"
        class="admin-page__button"
        onclick={save}
        disabled={status.kind === 'saving' || status.kind === 'loading'}
      >
        {status.kind === 'saving' ? 'Savingâ€¦' : 'Save timeline'}
      </button>
      {#if status.message}
        <p class={`admin-page__status admin-page__status--${status.kind}`}>{status.message}</p>
      {/if}
    </div>
  </header>

  <section class="admin-page__section">
    <div class="admin-page__section-header">
      <h2 class="admin-page__section-title">Point events</h2>
      <button
        type="button"
        class="admin-page__button admin-page__button--secondary"
        onclick={addPoint}
      >
        Add point
      </button>
    </div>

    <div class="admin-page__list">
      {#each pointEvents as point, index (point.id + '-' + index)}
        <article class="admin-card">
          <div class="admin-card__grid">
            <label class="admin-field">
              <span>ID</span>
              <input bind:value={point.id} type="text" />
            </label>
            <label class="admin-field">
              <span>Title</span>
              <input bind:value={point.title} type="text" />
            </label>
            <div class="admin-field admin-field--full">
              <DateTimeField label="Date" bind:value={point.date} />
            </div>
            <label class="admin-field admin-field--full">
              <span>Description</span>
              <textarea bind:value={point.description} rows="2"></textarea>
            </label>
          </div>
          <div class="admin-card__footer">
            <button
              type="button"
              class="admin-page__button admin-page__button--danger"
              onclick={() => removePoint(index)}
            >
              Remove
            </button>
          </div>
        </article>
      {/each}
    </div>
  </section>

  <section class="admin-page__section">
    <div class="admin-page__section-header">
      <h2 class="admin-page__section-title">Eras</h2>
      <button
        type="button"
        class="admin-page__button admin-page__button--secondary"
        onclick={addEra}
      >
        Add era
      </button>
    </div>

    <div class="admin-page__list">
      {#each eras as era, index (era.id + '-' + index)}
        <article class="admin-card">
          <div class="admin-card__grid">
            <label class="admin-field">
              <span>ID</span>
              <input bind:value={era.id} type="text" />
            </label>
            <label class="admin-field">
              <span>Title</span>
              <input bind:value={era.title} type="text" />
            </label>
            <div class="admin-field admin-field--full">
              <DateTimeField label="Start date" bind:value={era.start} />
            </div>
            <div class="admin-field admin-field--full">
              <DateTimeField label="End date" bind:value={era.end} />
            </div>
            <label class="admin-field admin-field--full">
              <span>Description</span>
              <textarea bind:value={era.description} rows="2"></textarea>
            </label>
          </div>
          <div class="admin-card__footer">
            <button
              type="button"
              class="admin-page__button admin-page__button--danger"
              onclick={() => removeEra(index)}
            >
              Remove
            </button>
          </div>
        </article>
      {/each}
    </div>
  </section>
  {/if}
</main>

<style lang="scss">
  @layer components {
    .admin-page {
      max-width: 1100px;
      margin: 0 auto;
      padding: 32px 24px 64px;
    }

    .admin-page__header {
      margin-bottom: 28px;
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
      margin: 10px 0 0;
      color: #5f564d;
    }

    .admin-page__source {
      margin: 10px 0 0;
      font-size: 13px;
      color: #7a6f62;
      overflow-wrap: anywhere;
    }

    .admin-token {
      margin-top: 16px;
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

    .admin-token__hint {
      margin: 0;
      font-size: 12px;
      color: #6f665b;
      line-height: 1.4;
    }

    .admin-page__actions {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-top: 18px;
      flex-wrap: wrap;
    }

    .admin-page__section {
      margin-top: 28px;
    }

    .admin-page__section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 14px;
    }

    .admin-page__section-title {
      margin: 0;
      font-size: 22px;
      color: #2f2a25;
    }

    .admin-page__list {
      display: grid;
      gap: 14px;
    }

    .admin-card {
      background: #fffaf2;
      border: 1px solid #d8cfbf;
      border-radius: 10px;
      padding: 16px;
    }

    .admin-card__grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px 16px;
    }

    .admin-card__footer {
      margin-top: 14px;
      display: flex;
      justify-content: flex-end;
    }

    .admin-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      color: #4d453d;
      font-size: 14px;
    }

    .admin-field--full {
      grid-column: 1 / -1;
    }

    .admin-field input,
    .admin-field textarea {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #cfc2ad;
      border-radius: 8px;
      background: #fffdf9;
      color: #2f2a25;
      font: inherit;
    }

    .admin-field textarea {
      resize: vertical;
    }

    .admin-page__button {
      padding: 10px 16px;
      border: 1px solid #8f7f6a;
      border-radius: 8px;
      background: #3f372f;
      color: #f7f1e8;
      font: inherit;
      cursor: pointer;
    }

    .admin-page__button:disabled {
      opacity: 0.7;
      cursor: default;
    }

    .admin-page__button--secondary {
      background: #efe6d7;
      color: #3f372f;
    }

    .admin-page__button--danger {
      background: #f7ece8;
      border-color: #c9a39a;
      color: #8a3d32;
    }

    .admin-page__status {
      margin: 0;
      font-size: 14px;
    }

    .admin-page__status--saved {
      color: #4f6a3a;
    }

    .admin-page__status--error {
      color: #8a3d32;
    }

    .admin-page__status--saving,
    .admin-page__status--loading,
    .admin-page__status--idle {
      color: #5f564d;
    }

    @media (max-width: 800px) {
      .admin-card__grid {
        grid-template-columns: 1fr;
      }
    }
  }
</style>


