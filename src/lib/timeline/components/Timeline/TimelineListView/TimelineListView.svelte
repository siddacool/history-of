<script lang="ts">
  import type { EraEvent, PointEvent } from "#lib/events";
  import { formatIsoToDisplayDateTime } from "#lib/events";

  interface Props {
    pointEvents: PointEvent[];
    eras: EraEvent[];
    selectedPointId: string | null;
    selectedEraId: string | null;
    onSelectPoint: (id: string) => void;
    onSelectEra: (id: string) => void;
  }

  let { pointEvents, eras, selectedPointId, selectedEraId, onSelectPoint, onSelectEra }: Props = $props();
</script>

<div class="timeline-list" aria-label="Timeline list view">
  {#if eras.length > 0}
    <section class="timeline-list__section">
      <h3 class="timeline-list__heading">Eras</h3>
      <ul class="timeline-list__items">
        {#each eras as era (era.id)}
          <li>
            <button type="button" class="timeline-list__item" aria-pressed={selectedEraId === era.id} onclick={() => onSelectEra(era.id)}>
              <span class="timeline-list__title">{era.title}</span>
              <span class="timeline-list__meta">{formatIsoToDisplayDateTime(era.start)} → {formatIsoToDisplayDateTime(era.end)}</span>
            </button>
          </li>
        {/each}
      </ul>
    </section>
  {/if}
  <section class="timeline-list__section">
    <h3 class="timeline-list__heading">Events</h3>
    {#if pointEvents.length === 0}
      <p class="timeline-list__empty">No events.</p>
    {:else}
      <ul class="timeline-list__items">
        {#each pointEvents as point (point.id)}
          <li>
            <button type="button" class="timeline-list__item" aria-pressed={selectedPointId === point.id} onclick={() => onSelectPoint(point.id)}>
              <span class="timeline-list__title">{point.title}</span>
              <span class="timeline-list__meta">{formatIsoToDisplayDateTime(point.date)}</span>
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
</div>

<style lang="scss">
  @layer components {
    .timeline-list {
      border-top: 1px solid var(--border);
      background: var(--bg-elevated);
      max-block-size: 220px;
      overflow: auto;
      padding: 10px 16px;
      display: grid;
      gap: 10px;
    }
    .timeline-list__section { display: grid; gap: 6px; }
    .timeline-list__heading { margin: 0; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); }
    .timeline-list__items { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
    .timeline-list__item {
      width: 100%;
      text-align: left;
      border: 1px solid var(--border);
      background: var(--bg-muted);
      color: var(--text);
      border-radius: 8px;
      padding: 8px 10px;
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font: inherit;
      cursor: pointer;
    }
    .timeline-list__item[aria-pressed='true'] { border-color: var(--focus); background: color-mix(in srgb, var(--bg-muted) 70%, var(--bg-elevated)); }
    .timeline-list__title { font-size: 13px; min-width: 0; }
    .timeline-list__meta { font-size: 12px; color: var(--text-muted); white-space: nowrap; }
    .timeline-list__empty { margin: 0; font-size: 13px; color: var(--text-muted); }
  }
</style>
