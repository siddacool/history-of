<script lang="ts">
  import { parseTimelineData } from '#lib/events';
  import type { EraEvent, PointEvent, TimelineData } from '#lib/events';
  import DateTimeField from '#lib/admin/components/DateTimeField/DateTimeField.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  // svelte-ignore state_referenced_locally
  const initialTimeline = data.timeline;
  let pointEvents = $state<PointEvent[]>(structuredClone(initialTimeline.pointEvents));
  let eras = $state<EraEvent[]>(structuredClone(initialTimeline.eras));
  let status = $state<{ kind: 'idle' | 'saving' | 'saved' | 'error'; message: string }>({
    kind: 'idle',
    message: '',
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

  async function save(): Promise<void> {
    status = { kind: 'saving', message: 'Saving…' };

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
      const response = await fetch('/__admin/timeline', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) {
        throw new Error(result.error ?? `Save failed (${response.status})`);
      }

      status = { kind: 'saved', message: 'Saved to src/lib/events/data/timeline.json' };
    } catch (err) {
      status = {
        kind: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Save failed. Make sure you are running local dev (pnpm dev).',
      };
    }
  }
</script>

<svelte:head>
  <title>Timeline Admin</title>
</svelte:head>

<main class="admin-page">
  <header class="admin-page__header">
    <p class="admin-page__eyebrow">Local only</p>
    <h1 class="admin-page__title">Timeline admin</h1>
    <p class="admin-page__subtitle">
      Edit events and eras, then save directly to <code>src/lib/events/data/timeline.json</code>.
    </p>
    <div class="admin-page__actions">
      <button
        type="button"
        class="admin-page__button"
        onclick={save}
        disabled={status.kind === 'saving'}
      >
        {status.kind === 'saving' ? 'Saving…' : 'Save timeline'}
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
              <DateTimeField label="Date (ISO)" bind:value={point.date} />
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
              <DateTimeField label="Start (ISO)" bind:value={era.start} />
            </div>
            <div class="admin-field admin-field--full">
              <DateTimeField label="End (ISO)" bind:value={era.end} />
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
