<script lang="ts">
  import { formatIsoToDisplayDateTime } from '#lib/events';
  import type { EraEvent, PointEvent } from '#lib/events';

  export interface TimelineDetailsProps {
    selectedPoint: PointEvent | null;
    selectedEra: EraEvent | null;
    onClose: () => void;
  }

  let { selectedPoint, selectedEra, onClose }: TimelineDetailsProps = $props();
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
            {formatIsoToDisplayDateTime(selectedEra.start)} → {formatIsoToDisplayDateTime(
              selectedEra.end,
            )}
          </p>
        {/if}
      </div>
      <button
        type="button"
        class="timeline-details__close"
        onclick={onClose}
        aria-label="Close details"
      >
        ×
      </button>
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
      border: 1px solid #d8cfbf;
      border-radius: 10px;
      background: rgba(255, 250, 242, 0.96);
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
      color: #7a6f62;
    }

    .timeline-details__title {
      margin: 0;
      font-size: 22px;
      line-height: 1.2;
      color: #2f2a25;
    }

    .timeline-details__meta {
      margin: 8px 0 0;
      font-size: 13px;
      color: #6b6258;
    }

    .timeline-details__body {
      margin: 10px 0 0;
      font-size: 14px;
      line-height: 1.5;
      color: #4f473f;
      white-space: pre-wrap;
    }

    .timeline-details__empty {
      margin: 10px 0 0;
      font-size: 14px;
      color: #7a6f62;
    }

    .timeline-details__close {
      border: 1px solid #d8cfbf;
      background: #fffaf2;
      color: #4f473f;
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
