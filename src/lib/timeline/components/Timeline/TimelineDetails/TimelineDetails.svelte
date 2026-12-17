<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import { formatIsoToDisplayDateTime } from '#lib/events';
  import type { EraEvent, PointEvent } from '#lib/events';
  import TimelineDetailsHeader from '../TimelineDetailsHeader/TimelineDetailsHeader.svelte';
  import TimelineDetailsConnections from '../TimelineDetailsConnections/TimelineDetailsConnections.svelte';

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
    <TimelineDetailsHeader
      title={selectedPoint?.title ?? selectedEra?.title ?? ''}
      isEra={!!selectedEra}
      {titleHidden}
      {canPrev}
      {canNext}
      {onPrev}
      {onNext}
      {onClose}
    />

    <div class="timeline-details__body-scroll" bind:this={bodyEl}>
      <div class="timeline-details__heading">
        {#if onBack}
          <Button
            variant="ghost"
            size="sm"
            onclick={onBack}
            aria-label={backLabel ? `Back to ${backLabel}` : 'Back'}
            class="timeline-details__back"
          >
            <Icon name="chevron-left" size={14} />
            <span class="timeline-details__back-text">
              Back{backLabel ? ` to ${backLabel}` : ''}
            </span>
          </Button>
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

      <TimelineDetailsConnections {connections} {onOpenConnection} />
    </div>
    div>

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
      inset-block-end: var(--space-2);
      transform: translateX(-50%);
      width: min(750px, calc(100% - var(--space-4)));
      height: min(420px, calc(100% - 96px));
      border: var(--border-w) solid var(--border);
      border-radius: var(--radius-lg);
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      box-shadow: var(--shadow-3);
      z-index: var(--z-sticky);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      backdrop-filter: blur(8px);
    }
    .timeline-details__body-scroll {
      flex: 1 1 auto;
      min-height: 0;
      overflow: auto;
      padding: var(--space-2);
      display: grid;
      gap: var(--space-1);
      align-content: start;
    }
    .timeline-details__heading {
      display: grid;
      gap: 6px;
      min-width: 0;
    }

    .timeline-details__title {
      margin: 0;
      font-size: var(--text-2xl);
      line-height: 1.15;
      color: var(--text);
      text-wrap: pretty;
    }
    .timeline-details__meta {
      margin: 0;
      font-size: var(--text-md);
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
    }
    .timeline-details__meta-rel {
      color: var(--text-faint);
    }
    .timeline-details__body {
      margin: 0;
      font-size: var(--text-md);
      line-height: 1.6;
      color: var(--text);
      white-space: pre-wrap;
    }
    .timeline-details__empty {
      margin: 0;
      font-size: var(--text-md);
      color: var(--text-faint);
    }
    .timeline-details__link {
      font-size: var(--text-sm);
      color: var(--focus);
      text-decoration: underline;
      text-underline-offset: 2px;
      width: fit-content;
    }
    .timeline-details__conn-arrow.is-before {
      color: var(--amber-11, #ad5700);
    }
    .timeline-details__conn-arrow.is-after {
      color: var(--accent-text);
    }
    .timeline-details__footer {
      flex: 0 0 auto;
      display: flex;
      gap: var(--space-1);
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
        z-index: var(--z-sticky);
      }
    }
  }
</style>
