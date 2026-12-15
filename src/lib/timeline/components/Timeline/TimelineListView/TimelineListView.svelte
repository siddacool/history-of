<script lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';
  import { formatIsoToDisplayDateTime } from '#lib/events';

  interface Props {
    pointEvents: PointEvent[];
    eras: EraEvent[];
    selectedPointId: string | null;
    selectedEraId: string | null;
    onSelectPoint: (id: string) => void;
    onSelectEra: (id: string) => void;
  }

  let { pointEvents, eras, selectedPointId, selectedEraId, onSelectPoint, onSelectEra }: Props =
    $props();
</script>

<div class="timeline-list" aria-label="Timeline list view">
  {#if eras.length > 0}
    <section class="timeline-list__section">
      <h3 class="timeline-list__heading">Eras</h3>
      <ul class="timeline-list__items">
        {#each eras as era (era.id)}
          <li>
            <button
              type="button"
              class="timeline-list__item"
              aria-pressed={selectedEraId === era.id}
              onclick={() => onSelectEra(era.id)}
            >
              <span class="timeline-list__dot timeline-list__dot--era" aria-hidden="true"></span>
              <span class="timeline-list__title">{era.title}</span>
              <span class="timeline-list__meta">
                {formatIsoToDisplayDateTime(era.start)} → {formatIsoToDisplayDateTime(era.end)}
              </span>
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
            <button
              type="button"
              class="timeline-list__item"
              aria-pressed={selectedPointId === point.id}
              onclick={() => onSelectPoint(point.id)}
            >
              <span class="timeline-list__dot" aria-hidden="true"></span>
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
      padding: 12px 14px;
      display: grid;
      gap: 14px;
    }
    .timeline-list__section {
      display: grid;
      gap: 6px;
    }
    .timeline-list__heading {
      margin: 0;
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .timeline-list__items {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      gap: 2px;
    }
    .timeline-list__item {
      width: 100%;
      text-align: left;
      border: 0;
      background: transparent;
      color: var(--text);
      border-radius: 8px;
      padding: 9px 10px;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: 10px;
      font: inherit;
      cursor: pointer;
    }
    .timeline-list__item:hover {
      background: var(--bg-muted);
    }
    .timeline-list__item[aria-pressed='true'] {
      background: var(--bg-muted);
      box-shadow: inset 0 0 0 1px var(--focus);
    }
    .timeline-list__dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--timeline-event-color, var(--tomato-9));
      flex: none;
    }
    .timeline-list__dot--era {
      border-radius: 2px;
      background: #2ea043;
    }
    .timeline-list__title {
      font-size: 13px;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .timeline-list__meta {
      font-size: 12px;
      color: var(--text-muted);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .timeline-list__empty {
      margin: 0;
      font-size: 13px;
      color: var(--text-muted);
    }
  }
</style>
