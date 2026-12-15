<script lang="ts">
  import { formatIsoToDisplayDateTime } from '#lib/events';
  import type { EraEvent, PointEvent } from '#lib/events';
  import { bookmarkStore } from '#lib/ui/bookmarks/bookmarks.svelte.ts';

  export interface TimelineDetailsProps {
    selectedPoint: PointEvent | null;
    selectedEra: EraEvent | null;
    onClose: () => void;
    onFitSelection?: () => void;
    onFocusEra?: () => void;
    focusedEraActive?: boolean;
    onCompare?: () => void;
    compareActive?: boolean;
  }

  let { selectedPoint, selectedEra, onClose, onFitSelection, onFocusEra, focusedEraActive = false, onCompare, compareActive = false }: TimelineDetailsProps = $props();
</script>

{#if selectedPoint || selectedEra}
  <button
    type="button"
    class="timeline-details__backdrop"
    aria-label="Close details"
    onclick={onClose}
  ></button>
  <aside class="timeline-details" aria-label="Selected details">
    <div class="timeline-details__header">
      <div>
        {#if selectedPoint}
          <p class="timeline-details__kind">Point event</p>
          <h2 class="timeline-details__title">{selectedPoint.title}</h2>
          <p class="timeline-details__meta">{formatIsoToDisplayDateTime(selectedPoint.date)}</p>
        {:else if selectedEra}
          <p class="timeline-details__kind">Era</p>
          <h2 class="timeline-details__title">{selectedEra.title}</h2>
          <p class="timeline-details__meta">
            {formatIsoToDisplayDateTime(selectedEra.start)} → {formatIsoToDisplayDateTime(selectedEra.end)}
          </p>
        {/if}
      </div>
      <div class="timeline-details__actions">
        {#if onFitSelection}
          <button type="button" class="timeline-details__action" onclick={onFitSelection}>Fit</button>
        {/if}
        {#if onFocusEra && selectedEra}
          <button type="button" class="timeline-details__action" onclick={onFocusEra}>{focusedEraActive ? 'Unfocus' : 'Focus era'}</button>
        {/if}
        {#if selectedPoint || selectedEra}
          {@const id = selectedPoint?.id ?? selectedEra?.id ?? ''}
          <button type="button" class="timeline-details__action" aria-pressed={bookmarkStore.has(id)} onclick={() => bookmarkStore.toggle(id)}>{bookmarkStore.has(id) ? 'Bookmarked' : 'Bookmark'}</button>
        {/if}
        {#if onCompare && (selectedPoint || selectedEra)}
          <button type="button" class="timeline-details__action" aria-pressed={compareActive} onclick={onCompare}>{compareActive ? 'Comparing' : 'Compare'}</button>
        {/if}
        <button type="button" class="timeline-details__close" onclick={onClose} aria-label="Close details">×</button>
      </div>
    </div>

    {#if selectedPoint?.description}
      <p class="timeline-details__body">{selectedPoint.description}</p>
    {:else if selectedEra?.description}
      <p class="timeline-details__body">{selectedEra.description}</p>
    {:else}
      <p class="timeline-details__empty">No description yet.</p>
    {/if}
  </aside>
{/if}

<style lang="scss">
  @layer components {
    .timeline-details__backdrop {
      display: none;
    }

    .timeline-details {
      position: absolute;
      inset-inline-start: 16px;
      inset-block-end: 56px;
      max-inline-size: min(420px, calc(100vi - 32px));
      padding: 16px 18px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      box-shadow: 0 8px 24px rgba(47, 42, 37, 0.08);
      z-index: 3;
      text-wrap: pretty;
    }

    .timeline-details__header {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: flex-start;
    }

    .timeline-details__kind {
      margin: 0 0 6px;
      font-size: 11px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-faint);
    }

    .timeline-details__title {
      margin: 0;
      font-size: 22px;
      line-height: 1.2;
      color: var(--text);
    }

    .timeline-details__meta {
      margin: 8px 0 0;
      font-size: 13px;
      color: var(--text-muted);
    }

    .timeline-details__body {
      margin: 10px 0 0;
      font-size: 14px;
      line-height: 1.5;
      color: var(--text-muted);
      white-space: pre-wrap;
    }

    .timeline-details__empty {
      margin: 10px 0 0;
      font-size: 14px;
      color: var(--text-faint);
    }

    .timeline-details__actions { display: inline-flex; gap: 8px; align-items: center; }
    .timeline-details__action { border: 1px solid var(--border-strong); background: var(--bg-muted); color: var(--text); border-radius: 8px; padding: 6px 10px; font: inherit; font-size: 12px; cursor: pointer; }
    .timeline-details__close {
      border: 1px solid var(--border);
      background: var(--bg-elevated);
      color: var(--text-muted);
      width: 32px;
      height: 32px;
      border-radius: 8px;
      font: inherit;
      cursor: pointer;
      flex: 0 0 auto;
    }

    @media (max-width: 800px) {
      .timeline-details__backdrop {
        display: block;
        position: absolute;
        inset: 0;
        border: 0;
        background: rgba(47, 42, 37, 0.2);
        z-index: 3;
      }

      .timeline-details {
        inset-inline: 12px;
        inset-block-end: calc(64px + env(safe-area-inset-bottom, 0px));
        max-inline-size: none;
        z-index: 4;
      }
    }
  }
</style>
