<script lang="ts">
  interface Props {
    rangeStart: string;
    rangeEnd: string;
    onFit: () => void;
  }
  let { rangeStart, rangeEnd, onFit }: Props = $props();
</script>

<div class="timeline-breadcrumbs" aria-label="Timeline context">
  <button type="button" class="timeline-breadcrumbs__link" onclick={onFit}>All time</button>
  <span class="timeline-breadcrumbs__sep">/</span>
  <span class="timeline-breadcrumbs__current">{rangeStart} – {rangeEnd}</span>
</div>

<style lang="scss">
  @layer components {
    .timeline-breadcrumbs {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 16px;
      border-top: 1px solid var(--border);
      background: var(--bg-elevated);
      font-size: 12px;
      color: var(--text-muted);
    }
    .timeline-breadcrumbs__link {
      border: 0;
      background: none;
      padding: 0;
      font: inherit;
      color: var(--text-muted);
      cursor: pointer;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .timeline-breadcrumbs__link:hover {
      color: var(--text);
    }
    .timeline-breadcrumbs__sep {
      color: var(--text-faint);
    }
    .timeline-breadcrumbs__current {
      color: var(--text);
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
