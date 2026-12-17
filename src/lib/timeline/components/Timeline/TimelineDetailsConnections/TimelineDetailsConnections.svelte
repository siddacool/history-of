<script lang="ts">
  import { formatIsoToDisplayDateTime } from '#lib/events';

  interface ConnectionItem {
    kind: 'point' | 'era';
    targetId: string;
    relation: 'before' | 'after' | 'related';
    title: string;
    date?: string;
  }

  interface Props {
    connections: ConnectionItem[];
    onOpenConnection?: (ref: { kind: 'point' | 'era'; id: string }) => void;
  }

  let { connections, onOpenConnection }: Props = $props();
</script>

{#if connections.length > 0}
  <div class="timeline-details__connections">
    <p class="timeline-details__section-label">Connections</p>
    <div class="timeline-details__connections-list">
      {#each connections as c (c.targetId + ':' + c.relation)}
        <button
          type="button"
          class="timeline-details__connection"
          onclick={() => onOpenConnection?.({ kind: c.kind, id: c.targetId })}
        >
          <span
            class={`timeline-details__conn-arrow ${c.relation === 'before' ? 'is-before' : c.relation === 'after' ? 'is-after' : ''}`}
            aria-hidden="true"
          >
            {c.relation === 'before' ? '←' : c.relation === 'after' ? '→' : '↔'}
          </span>
          <span class="timeline-details__conn-main">
            <span class="timeline-details__conn-title">{c.title}</span>
            {#if c.date}<span class="timeline-details__conn-date">
                {formatIsoToDisplayDateTime(c.date)}
              </span>{/if}
          </span>
        </button>
      {/each}
    </div>
  </div>
{/if}

<style lang="scss">
  @layer components {
    .timeline-details__section-label {
      margin: 0;
      font-size: var(--text-2xs);
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .timeline-details__connections {
      display: grid;
      gap: 8px;
    }
    .timeline-details__connections-list {
      display: grid;
      gap: 6px;
    }
    .timeline-details__connection {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      width: 100%;
      text-align: left;
      border: 1px solid var(--border-subtle);
      background: var(--bg-subtle);
      border-radius: var(--radius-md);
      padding: 8px 10px;
      font: inherit;
      color: var(--text);
      cursor: pointer;
    }
    .timeline-details__connection:hover {
      background: var(--bg);
      border-color: var(--border);
    }
    .timeline-details__conn-arrow {
      font-size: 14px;
      line-height: 1.2;
      color: var(--text-muted);
    }
    .timeline-details__conn-arrow.is-before,
    .timeline-details__conn-arrow.is-after {
      color: var(--color-primary);
    }
    .timeline-details__conn-main {
      min-width: 0;
      display: grid;
      gap: 2px;
    }
    .timeline-details__conn-title {
      font-size: var(--text-sm);
      font-weight: 500;
    }
    .timeline-details__conn-date {
      font-size: var(--text-xs);
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
    }
  }
</style>
