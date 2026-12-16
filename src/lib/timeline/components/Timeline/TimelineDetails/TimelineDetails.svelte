<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import { formatIsoToDisplayDateTime } from '#lib/events';
  import type { EraEvent, PointEvent } from '#lib/events';

  export interface TimelineDetailsProps {
    selectedPoint: PointEvent | null;
    selectedEra: EraEvent | null;
    pointEvents?: PointEvent[];
    eras?: EraEvent[];
    onClose: () => void;
    onFitSelection?: () => void;
    onCompare?: () => void;
    compareActive?: boolean;
    onShare?: () => void;
    onPrev?: () => void;
    onNext?: () => void;
    canPrev?: boolean;
    canNext?: boolean;
    onOpenConnection?: (ref: { kind: 'point' | 'era'; id: string }) => void;
    onBack?: () => void;
    backLabel?: string;
  }

  let {
    selectedPoint,
    selectedEra,
    pointEvents = [],
    eras = [],
    onClose,
    onFitSelection,
    onCompare,
    compareActive = false,
    onShare,
    onPrev,
    onNext,
    canPrev = false,
    canNext = false,
    onOpenConnection,
    onBack,
    backLabel,
  }: TimelineDetailsProps = $props();

  function yearsAgoLabel(iso: string): string {
    const year = Number(iso.slice(0, 4));
    if (!Number.isFinite(year)) return '';
    const nowYear = new Date().getFullYear();
    const diff = nowYear - year;
    if (diff === 0) return 'this year';
    if (diff > 0) return `${diff} year${diff === 1 ? '' : 's'} ago`;
    const ahead = Math.abs(diff);
    return `in ${ahead} year${ahead === 1 ? '' : 's'}`;
  }

  let bodyEl = $state<HTMLDivElement | null>(null);
  let titleEl = $state<HTMLHeadingElement | null>(null);
  let titleHidden = $state(false);

  $effect(() => {
    const root = bodyEl;
    const target = titleEl;
    if (!root || !target) return;
    titleHidden = false;
    const obs = new IntersectionObserver(
      ([entry]) => {
        titleHidden = !entry.isIntersecting;
      },
      { root, threshold: 0, rootMargin: '-4px 0px 0px 0px' },
    );
    obs.observe(target);
    return () => obs.disconnect();
  });

  const connections = $derived.by(() => {
    const src = selectedPoint ?? selectedEra;
    const list = src?.connections ?? [];
    return list.map((c) => {
      const p = pointEvents.find((x) => x.id === c.targetId);
      if (p) return { ...c, kind: 'point' as const, title: p.title, date: p.date };
      const e = eras.find((x) => x.id === c.targetId);
      if (e) return { ...c, kind: 'era' as const, title: e.title, date: e.start };
      return { ...c, kind: 'point' as const, title: c.targetId, date: '' };
    });
  });
</script>

{#if selectedPoint || selectedEra}
  <button
    type="button"
    class="timeline-details__backdrop"
    aria-label="Close details"
    onclick={onClose}
  ></button>
  <aside class="timeline-details" aria-label="Selected details">
    <header class="timeline-details__header">
      <div class="timeline-details__header-left">
        {#if titleHidden}
          <span
            class={`timeline-details__dot ${selectedEra ? 'is-era' : 'is-event'}`}
            aria-hidden="true"
          ></span>
          <p class="timeline-details__header-title">
            {selectedPoint?.title ?? selectedEra?.title ?? ''}
          </p>
        {:else}
          <span
            class={`timeline-details__chip ${selectedEra ? 'timeline-details__chip--era' : 'timeline-details__chip--event'}`}
          >
            {selectedEra ? 'Era' : 'Event'}
          </span>
        {/if}
      </div>
      <div class="timeline-details__nav">
        {#if onPrev}
          <IconButton label="Previous" variant="ghost" onclick={onPrev} disabled={!canPrev}>
            <Icon name="chevron-left" />
          </IconButton>
        {/if}
        {#if onNext}
          <IconButton label="Next" variant="ghost" onclick={onNext} disabled={!canNext}>
            <Icon name="chevron-right" />
          </IconButton>
        {/if}
        <IconButton label="Close details" variant="ghost" onclick={onClose}>
          <Icon role="close" />
        </IconButton>
      </div>
    </header>

    <div class="timeline-details__body-scroll" bind:this={bodyEl}>
      <div class="timeline-details__heading">
        {#if onBack}
          <button
            type="button"
            class="timeline-details__back"
            onclick={onBack}
            aria-label={backLabel ? `Back to ${backLabel}` : 'Back'}
          >
            <Icon name="chevron-left" size={14} />
            <span class="timeline-details__back-text">
              Back{backLabel ? ` to ${backLabel}` : ''}
            </span>
          </button>
        {/if}
        {#if selectedPoint}
          <h2 class="timeline-details__title" bind:this={titleEl}>{selectedPoint.title}</h2>
          <p class="timeline-details__meta">
            {formatIsoToDisplayDateTime(selectedPoint.date)}
            <span class="timeline-details__meta-rel">({yearsAgoLabel(selectedPoint.date)})</span>
          </p>
        {:else if selectedEra}
          <h2 class="timeline-details__title" bind:this={titleEl}>{selectedEra.title}</h2>
          <p class="timeline-details__meta">
            {formatIsoToDisplayDateTime(selectedEra.start)} &rarr; {formatIsoToDisplayDateTime(
              selectedEra.end,
            )}
          </p>
        {/if}
      </div>

      {#if selectedPoint?.description}
        <p class="timeline-details__body">{selectedPoint.description}</p>
      {:else if selectedEra?.description}
        <p class="timeline-details__body">{selectedEra.description}</p>
      {:else}
        <p class="timeline-details__empty">No description yet.</p>
      {/if}

      {#if selectedPoint?.url}
        <!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
        <a class="timeline-details__link" href={selectedPoint.url} target="_blank" rel="noreferrer">
          Open link
        </a>
      {/if}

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
    </div>

    <footer class="timeline-details__footer">
      {#if onFitSelection}
        <Button size="sm" variant="ghost" onclick={onFitSelection}>
          <Icon role="fit" size={15} />Fit
        </Button>
      {/if}
      {#if onCompare && (selectedPoint || selectedEra)}
        <Button
          size="sm"
          variant={compareActive ? 'default' : 'ghost'}
          pressed={compareActive}
          onclick={onCompare}
        >
          <Icon name="check" size={15} />{compareActive ? 'Comparing' : 'Compare'}
        </Button>
      {/if}
      {#if onShare}
        <Button size="sm" variant="ghost" onclick={onShare}>
          <Icon role="share" size={15} />Share
        </Button>
      {/if}
    </footer>
  </aside>
{/if}

<style lang="scss">
  @layer components {
    .timeline-details__backdrop {
      display: none;
    }
    .timeline-details {
      position: absolute;
      inset-inline-start: 50%;
      inset-block-end: 16px;
      transform: translateX(-50%);
      width: min(750px, calc(100% - 32px));
      height: min(420px, calc(100% - 96px));
      border: 1px solid var(--border);
      border-radius: 12px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      box-shadow: 0 10px 32px var(--shadow-color);
      z-index: 20;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      backdrop-filter: blur(8px);
    }
    .timeline-details__header {
      flex: 0 0 auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 14px 16px;
      border-bottom: 1px solid var(--border-subtle);
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      min-height: 56px;
    }
    .timeline-details__header-left {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      flex: 1 1 auto;
    }
    .timeline-details__dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      flex: none;
      background: var(--timeline-event-color);
    }
    .timeline-details__dot.is-era {
      border-radius: 2px;
      background: var(--timeline-era-color);
    }
    .timeline-details__header-title {
      margin: 0;
      font-size: 13px;
      font-weight: 600;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      min-width: 0;
    }
    .timeline-details__nav {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      flex: none;
    }
    .timeline-details__body-scroll {
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      padding: 16px;
      display: grid;
      gap: 10px;
      align-content: start;
    }
    .timeline-details__heading {
      display: grid;
      gap: 6px;
      min-width: 0;
    }
    .timeline-details__chip {
      display: inline-flex;
      width: fit-content;
      font-size: 12px;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 999px;
      flex: none;
    }
    .timeline-details__chip--event {
      background: color-mix(in srgb, var(--tomato-9, #e54d2e) 14%, var(--bg-muted));
      color: var(--tomato-11, #d13415);
      border: 1px solid color-mix(in srgb, var(--tomato-9, #e54d2e) 24%, transparent);
    }
    .timeline-details__chip--era {
      background: color-mix(in srgb, #2ea043 14%, var(--bg-muted));
      color: #1f7a34;
      border: 1px solid color-mix(in srgb, #2ea043 24%, transparent);
    }
    :global([data-theme='dark']) .timeline-details__chip--era {
      color: #7ee787;
    }
    .timeline-details__title {
      margin: 0;
      font-size: 24px;
      line-height: 1.15;
      color: var(--text);
      text-wrap: pretty;
    }
    .timeline-details__meta {
      margin: 0;
      font-size: 14px;
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
    }
    .timeline-details__meta-rel {
      color: var(--text-faint);
    }
    .timeline-details__body {
      margin: 0;
      font-size: 15px;
      line-height: 1.6;
      color: var(--text);
      white-space: pre-wrap;
    }
    .timeline-details__empty {
      margin: 0;
      font-size: 14px;
      color: var(--text-faint);
    }
    .timeline-details__link {
      font-size: 13px;
      color: var(--focus);
      text-decoration: underline;
      text-underline-offset: 2px;
      width: fit-content;
    }
    .timeline-details__connections {
      display: grid;
      gap: 8px;
      margin-top: 6px;
    }
    .timeline-details__section-label {
      margin: 0;
      font-size: 11px;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .timeline-details__connections-list {
      display: grid;
      gap: 6px;
    }
    .timeline-details__connection {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      width: 100%;
      padding: 10px 10px;
      border: 1px solid var(--border-subtle);
      border-radius: 10px;
      background: transparent;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .timeline-details__connection:hover {
      background: var(--bg-ui-hover);
    }
    .timeline-details__conn-arrow {
      width: 18px;
      flex: none;
      color: var(--text-muted);
      font-size: 14px;
      line-height: 1.4;
    }
    .timeline-details__conn-arrow.is-before {
      color: var(--amber-11, #ad5700);
    }
    .timeline-details__conn-arrow.is-after {
      color: var(--accent-text);
    }
    .timeline-details__conn-main {
      display: grid;
      gap: 2px;
      min-width: 0;
    }
    .timeline-details__conn-title {
      font-size: 14px;
      font-weight: 600;
      color: var(--text);
    }
    .timeline-details__conn-date {
      font-size: 12px;
      color: var(--text-muted);
    }
    .timeline-details__footer {
      flex: 0 0 auto;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
      padding: 12px 16px;
      border-top: 1px solid var(--border-subtle);
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
    }

    @media (max-width: 800px) {
      .timeline-details__backdrop {
        display: block;
        position: absolute;
        inset: 0;
        border: 0;
        background: rgba(47, 42, 37, 0.2);
        z-index: 19;
      }
      .timeline-details {
        inset-inline-start: 50%;
        inset-block-end: 12px;
        transform: translateX(-50%);
        width: min(750px, calc(100% - 24px));
        height: min(56dvh, 440px);
        max-inline-size: none;
        z-index: 20;
      }
    }
  }
</style>
