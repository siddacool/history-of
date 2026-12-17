<script lang="ts">
  interface Props {
    start: string;
    end: string;
    pointCount: number;
    eraCount: number;
    selectedLabel: string;
  }

  let { start, end, pointCount, eraCount, selectedLabel }: Props = $props();
</script>

<div class="hv-timeline-status" aria-label="Timeline status">
  <div class="hv-timeline-status__left">
    <span class="hv-timeline-status__range">
      <strong>{start}</strong> to <strong>{end}</strong>
    </span>
    {#if selectedLabel}
      <span class="hv-timeline-status__sep">Â·</span>
      <span class="hv-timeline-status__selected">{selectedLabel}</span>
    {/if}
  </div>
  <div class="hv-timeline-status__right">
    <span class="hv-timeline-status__counts">{pointCount} events Â· {eraCount} eras</span>
  </div>
</div>

<style lang="scss">
  @layer components {
    .hv-timeline-status {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      padding: 6px 4px;
      border: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
      backdrop-filter: none;
      font-size: var(--text-sm);
      color: var(--text-muted);
      min-height: 0;
      overflow: hidden;
    }

    .hv-timeline-status__left {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      flex: 1 1 auto;
    }

    .hv-timeline-status__range,
    .hv-timeline-status__selected {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .hv-timeline-status__range strong {
      color: var(--text);
      font-weight: 600;
    }

    .hv-timeline-status__selected {
      color: var(--text-faint);
      min-width: 0;
    }

    .hv-timeline-status__right {
      flex: 0 0 auto;
      white-space: nowrap;
      color: var(--text-muted);
    }

    .hv-timeline-status__sep {
      color: var(--text-faint);
      flex: 0 0 auto;
    }
  }
</style>
