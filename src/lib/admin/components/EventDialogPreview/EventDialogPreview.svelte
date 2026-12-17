<script lang="ts">
  import Badge from '#lib/common/ui/components/Badge/Badge.svelte';

  interface Props {
    kind: 'point' | 'era';
    title: string;
    date: string;
    start: string;
    end: string;
    description: string;
    tags: string;
    url: string;
    important: boolean;
    bookmarked: boolean;
  }

  let { kind, title, date, start, end, description, tags, url, important, bookmarked }: Props =
    $props();
</script>

<div class="event-preview">
  <p class="event-preview__eyebrow">Live preview</p>
  <div class="event-preview__card">
    <div class="event-preview__badges">
      <Badge intent="neutral" variant="surface" size="sm">
        {kind === 'point' ? 'Event' : 'Era'}
      </Badge>
      {#if important}<Badge intent="primary" variant="soft" size="sm">Important</Badge>{/if}
      {#if bookmarked}<Badge intent="neutral" variant="soft" size="sm">Bookmarked</Badge>{/if}
    </div>
    <h3 class="event-preview__title">
      {title.trim() || (kind === 'point' ? 'Untitled event' : 'Untitled era')}
    </h3>
    <p class="event-preview__meta">
      {#if kind === 'point'}{date || 'No date'}{:else}{start || 'No start'} → {end || 'No end'}{/if}
    </p>
    {#if description.trim()}
      <p class="event-preview__desc">{description.trim()}</p>
    {:else}
      <p class="event-preview__desc is-empty">Description will appear here.</p>
    {/if}
    {#if tags.trim()}
      <div class="event-preview__tags">
        {#each tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean) as tag (tag)}
          <span class="event-preview__tag">{tag}</span>
        {/each}
      </div>
    {/if}
    {#if url.trim()}<p class="event-preview__link">{url.trim()}</p>{/if}
  </div>
</div>

<style lang="scss">
  @layer components {
    .event-preview__eyebrow {
      margin: 0 0 8px;
      font-size: var(--text-2xs);
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .event-preview__card {
      border: 1px solid var(--border);
      border-radius: var(--radius-lg);
      background: var(--bg);
      padding: 14px;
      display: grid;
      gap: 10px;
    }
    .event-preview__badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .event-preview__title {
      margin: 0;
      font-size: var(--text-lg);
      color: var(--text);
      line-height: 1.3;
    }
    .event-preview__meta {
      margin: 0;
      font-size: var(--text-sm);
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
    }
    .event-preview__desc {
      margin: 0;
      font-size: var(--text-sm);
      color: var(--text);
      white-space: pre-wrap;
    }
    .event-preview__desc.is-empty {
      color: var(--text-faint);
    }
    .event-preview__tags {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .event-preview__tag {
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 999px;
      background: var(--bg-subtle);
      border: 1px solid var(--border);
      color: var(--text-muted);
    }
    .event-preview__link {
      margin: 0;
      font-size: var(--text-xs);
      color: var(--color-primary);
      word-break: break-all;
    }
  }
</style>
