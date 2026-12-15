<script module lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';
  import type { ViewportState } from '../../core';

  export interface TimelineViewportApi {
    getViewportState: () => ViewportState;
    setViewportState: (state: ViewportState) => void;
    fit: () => void;
  }

  export interface TimelineProps {
    pointEvents: PointEvent[];
    eras: EraEvent[];
    search?: string;
    title?: string;
    onSettings?: () => void;
    onViewportChange?: (state: ViewportState) => void;
    api?: TimelineViewportApi | null;
  }
</script>

<script lang="ts">
  import { scaleUtc } from 'd3-scale';
  import { select } from 'd3-selection';
  import {
    zoom,
    zoomIdentity,
    type D3ZoomEvent,
    type ZoomBehavior,
    type ZoomTransform,
  } from 'd3-zoom';
  import { densityStore } from '#lib/ui/density/density.svelte.ts';
  import { DEFAULT_TIMELINE_THEME, renderTimeline } from '../../canvas';
  import {
    PADDING_X,
    VERTICAL_BOTTOM,
    VERTICAL_TOP,
    clampViewportToDomain,
    createViewportState,
    formatRangeLabel,
    getLayout,
    getPaddedDomain,
    getRangeForLayout,
    hitTestTimeline,
    isVerticalMode,
  } from '../../core';
  import TimelineDetails from './TimelineDetails/TimelineDetails.svelte';

  let {
    pointEvents,
    eras,
    search = $bindable(''),
    title = '',
    onSettings,
    onViewportChange,
    api = $bindable(null),
  }: TimelineProps = $props();

  let container: HTMLDivElement | undefined = $state();
  let canvas: HTMLCanvasElement | undefined = $state();
  let width = $state(1200);
  let height = $state(600);
  let transform: ZoomTransform = $state(zoomIdentity);
  let zoomBehavior: ZoomBehavior<HTMLCanvasElement, unknown> | undefined;
  let selectedPointId = $state<string | null>(null);
  let selectedEraId = $state<string | null>(null);
  let lastScaleDomainMin = 0;
  let lastScaleDomainMax = 1;
  let lastRangeMin = 0;
  let lastRangeMax = 1;

  function getBaseScale() {
    const padded = getPaddedDomain(pointEvents, eras);
    const vertical = isVerticalMode(width);
    const range = getRangeForLayout(width, height, vertical);
    return scaleUtc()
      .domain([new Date(padded.minMs), new Date(padded.maxMs)])
      .range(range);
  }

  function resize(): void {
    const el = container ?? canvas;
    if (!el || !canvas) return;
    const rect = el.getBoundingClientRect();
    const nextW = Math.max(320, Math.floor(rect.width));
    // subtract status bar height when present
    const statusH =
      el.querySelector('.hv-timeline__statusbar')?.getBoundingClientRect().height ?? 0;
    const nextH = Math.max(320, Math.floor(rect.height - statusH));
    if (nextW === width && nextH === height) return;
    width = nextW;
    height = nextH;
  }

  function draw(): void {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const ui = densityStore.scale;
    const layout = getLayout(width, height);
    const vertical = layout.vertical;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const base = getBaseScale();
    const z = vertical ? transform.rescaleY(base) : transform.rescaleX(base);
    const [d0, d1] = z.domain();
    const domainMinMs = d0.getTime();
    const domainMaxMs = d1.getTime();
    lastScaleDomainMin = domainMinMs;
    lastScaleDomainMax = domainMaxMs;
    lastRangeMin = vertical ? VERTICAL_TOP : PADDING_X;
    lastRangeMax = vertical
      ? Math.max(VERTICAL_TOP + 1, height - VERTICAL_BOTTOM)
      : Math.max(PADDING_X + 1, width - PADDING_X);

    renderTimeline({
      ctx,
      width,
      height,
      layout,
      pointEvents,
      eras,
      domainMinMs,
      domainMaxMs,
      rangeMin: lastRangeMin,
      rangeMax: lastRangeMax,
      uiScale: ui,
      theme: DEFAULT_TIMELINE_THEME,
      selectedPointId,
      selectedEraId,
      timeToPixel: (ms: number) => z(new Date(ms)),
    });
  }

  $effect(() => {
    const target = container ?? canvas;
    if (!target) return;
    resize();
    const observer = new ResizeObserver(() => {
      resize();
    });
    observer.observe(target);
    return () => {
      observer.disconnect();
    };
  });

  $effect(() => {
    if (!canvas) return;
    const selection = select(canvas);
    zoomBehavior = zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([0.1, 80000])
      .on('zoom', (event: D3ZoomEvent<HTMLCanvasElement, unknown>) => {
        transform = event.transform;
      });
    selection.call(zoomBehavior);
    return () => {
      selection.on('.zoom', null);
    };
  });

  let lastVertical = false;
  $effect(() => {
    const vertical = isVerticalMode(width);
    if (vertical !== lastVertical) {
      lastVertical = vertical;
      if (canvas && zoomBehavior) {
        zoomBehavior.transform(select(canvas), zoomIdentity);
        transform = zoomIdentity;
      }
      resize();
    }
  });

  $effect(() => {
    // redraw when these change
    void width;
    void height;
    void transform;
    void pointEvents;
    void eras;
    draw();
  });

  function zoomIn(): void {
    if (!canvas || !zoomBehavior) return;
    zoomBehavior.scaleBy(select(canvas), 1.3);
  }

  function zoomOut(): void {
    if (!canvas || !zoomBehavior) return;
    zoomBehavior.scaleBy(select(canvas), 1 / 1.3);
  }

  let zoomTimer: ReturnType<typeof setInterval> | undefined;
  let suppressNextClick = false;
  let searchInput = $state<HTMLInputElement | null>(null);

  function handleWindowKeydown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const typing =
      !!target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable ||
        target.closest('[role="dialog"], [aria-modal="true"]') !== null);

    const dialogOpen = !!document.querySelector(
      '[role="dialog"][data-state="open"], [data-dialog-content][data-state="open"]',
    );

    if (typing) {
      if (event.key === 'Escape' && target === searchInput) {
        searchInput?.blur();
      }
      return;
    }

    if (dialogOpen) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (event.key === '+' || event.key === '=') {
      event.preventDefault();
      zoomIn();
    } else if (event.key === '-' || event.key === '_') {
      event.preventDefault();
      zoomOut();
    } else if (event.key === '0' || event.key.toLowerCase() === 'f') {
      event.preventDefault();
      fit();
    } else if (event.key === '/') {
      event.preventDefault();
      searchInput?.focus();
    } else if (event.key === 'Escape') {
      if (selectedPointId || selectedEraId) {
        event.preventDefault();
        closeDetails();
      }
    }
  }

  function startZoom(direction: 'in' | 'out'): void {
    stopZoom();
    suppressNextClick = true;
    const step = () => (direction === 'in' ? zoomIn() : zoomOut());
    step();
    zoomTimer = setInterval(step, 160);
  }

  function stopZoom(): void {
    if (zoomTimer) {
      clearInterval(zoomTimer);
      zoomTimer = undefined;
    }
    // keep suppressNextClick for the following click event; reset after a tick as fallback
    setTimeout(() => {
      suppressNextClick = false;
    }, 0);
  }

  function handleZoomClick(direction: 'in' | 'out'): void {
    if (suppressNextClick) {
      suppressNextClick = false;
      return;
    }
    if (direction === 'in') zoomIn();
    else zoomOut();
  }

  function fit(): void {
    if (!canvas || !zoomBehavior) return;
    zoomBehavior.transform(select(canvas), zoomIdentity);
  }

  function getViewportState(): ViewportState {
    const base = getBaseScale();
    const vertical = isVerticalMode(width);
    const z = vertical ? transform.rescaleY(base) : transform.rescaleX(base);
    const [d0, d1] = z.domain();
    return createViewportState({
      startMs: d0.getTime(),
      endMs: d1.getTime(),
      selectedPointId,
      selectedEraId,
      search,
    });
  }

  function setViewportState(state: ViewportState): void {
    if (!canvas || !zoomBehavior) return;
    const base = getBaseScale();
    const full = base.domain();
    const fullMin = full[0].getTime();
    const fullMax = full[1].getTime();
    const next = clampViewportToDomain(state, fullMin, fullMax);
    const span = Math.max(next.endMs - next.startMs, 1);
    const fullSpan = Math.max(fullMax - fullMin, 1);
    const k = fullSpan / span;
    const vertical = isVerticalMode(width);

    if (vertical) {
      const y0 = base(new Date(next.startMs));
      const ty = VERTICAL_TOP - y0 * k;
      zoomBehavior.transform(select(canvas), zoomIdentity.translate(0, ty).scale(k));
    } else {
      const x0 = base(new Date(next.startMs));
      const tx = PADDING_X - x0 * k;
      zoomBehavior.transform(select(canvas), zoomIdentity.translate(tx, 0).scale(k));
    }

    selectedPointId = next.selectedPointId;
    selectedEraId = next.selectedEraId;
    search = next.search;
  }

  $effect(() => {
    api = { getViewportState, setViewportState, fit };
  });

  $effect(() => {
    // emit when viewport-relevant state changes
    onViewportChange?.(getViewportState());
  });

  function handleCanvasClick(event: MouseEvent): void {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const layout = getLayout(width, height);

    const hit = hitTestTimeline({
      x,
      y,
      layout,
      pointEvents,
      eras,
      domainMinMs: lastScaleDomainMin,
      domainMaxMs: lastScaleDomainMax,
      rangeMin: lastRangeMin,
      rangeMax: lastRangeMax,
    });

    if (hit?.kind === 'point') {
      selectedPointId = hit.id;
      selectedEraId = null;
      return;
    }
    if (hit?.kind === 'era') {
      selectedEraId = hit.id;
      selectedPointId = null;
      return;
    }

    selectedPointId = null;
    selectedEraId = null;
  }

  const selectedPoint = $derived(pointEvents.find((point) => point.id === selectedPointId) ?? null);
  const selectedEra = $derived(eras.find((era) => era.id === selectedEraId) ?? null);

  function closeDetails(): void {
    selectedPointId = null;
    selectedEraId = null;
  }

  const visibleRange = $derived.by(() => {
    // depend on transform/width/data
    void transform;
    void width;
    const base = getBaseScale();
    const z = transform.rescaleX(base);
    const [d0, d1] = z.domain();
    return {
      start: formatRangeLabel(d0.getTime()),
      end: formatRangeLabel(d1.getTime()),
      pointCount: pointEvents.length,
      eraCount: eras.length,
    };
  });
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="hv-timeline" bind:this={container}>
  <div class="hv-timeline__controls">
    <div class="hv-timeline__controls-left"></div>
    <div class="hv-timeline__controls-center">
      <label class="hv-timeline__search" aria-label="Search timeline">
        <svg
          class="hv-timeline__search-icon"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path
            d="M16 16l4.2 4.2"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
        <input
          bind:this={searchInput}
          type="search"
          bind:value={search}
          placeholder="Search..."
          class="hv-timeline__search-input"
        />
      </label>
      {#if onSettings}
        <button
          type="button"
          class="hv-timeline__control hv-timeline__control--settings hv-timeline__control--mobile-only"
          onclick={onSettings}
          aria-label="Settings"
          title="Settings"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </button>
      {/if}
    </div>
    <div class="hv-timeline__controls-right">
      <button
        type="button"
        class="hv-timeline__control hv-timeline__control--desktop-only"
        aria-label="Zoom out"
        title="Zoom out"
        onclick={() => handleZoomClick('out')}
        onpointerdown={() => startZoom('out')}
        onpointerup={stopZoom}
        onpointerleave={stopZoom}
        onpointercancel={stopZoom}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path
            d="M16 16l4.2 4.2M8 11h6"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
      </button>
      <button
        type="button"
        class="hv-timeline__control hv-timeline__control--desktop-only"
        aria-label="Zoom in"
        title="Zoom in"
        onclick={() => handleZoomClick('in')}
        onpointerdown={() => startZoom('in')}
        onpointerup={stopZoom}
        onpointerleave={stopZoom}
        onpointercancel={stopZoom}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path
            d="M16 16l4.2 4.2M11 8v6M8 11h6"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
      </button>
      <button
        type="button"
        class="hv-timeline__control hv-timeline__control--desktop-only"
        onclick={fit}
        aria-label="Fit to view"
        title="Fit to view"
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4M8 12h8"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
      {#if onSettings}
        <button
          type="button"
          class="hv-timeline__control hv-timeline__control--desktop-only"
          onclick={onSettings}
          aria-label="Settings"
          title="Settings"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </button>
      {/if}
    </div>
  </div>

  <button
    type="button"
    class="hv-timeline__control hv-timeline__fit-float"
    onclick={fit}
    aria-label="Fit to view"
    title="Fit to view"
  >
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4M8 12h8"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
  <canvas
    bind:this={canvas}
    class="hv-timeline__canvas"
    aria-label="History timeline"
    onclick={handleCanvasClick}
  ></canvas>

  <TimelineDetails {selectedPoint} {selectedEra} onClose={closeDetails} />

  <div class="hv-timeline__statusbar" aria-label="Timeline status">
    <div class="hv-timeline__status-left">
      <span class="hv-timeline__status-item">
        <strong>{visibleRange.start}</strong> to <strong>{visibleRange.end}</strong>
      </span>
      <span class="hv-timeline__status-sep">·</span>
      <span class="hv-timeline__status-item">{visibleRange.pointCount} events</span>
      <span class="hv-timeline__status-sep">·</span>
      <span class="hv-timeline__status-item">{visibleRange.eraCount} eras</span>
      <span class="hv-timeline__status-sep">·</span>
      <span class="hv-timeline__status-item hv-timeline__status-item--muted">
        {selectedPoint
          ? `Selected: ${selectedPoint.title}`
          : selectedEra
            ? `Selected: ${selectedEra.title}`
            : 'Click an event or era for details'}
      </span>
    </div>
    {#if title}
      <div class="hv-timeline__status-title" {title}>{title}</div>
    {/if}
  </div>
</div>

<style lang="scss">
  @layer components {
    .hv-timeline {
      width: 100%;
      flex: 1 1 auto;
      min-height: 0;
      background: #f6f1e8;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      container-type: inline-size;
    }

    .hv-timeline__controls {
      position: absolute;
      top: 12px;
      left: 16px;
      right: 16px;
      display: grid;
      grid-template-columns: 1fr minmax(240px, 420px) 1fr;
      align-items: start;
      gap: 12px;
      z-index: 2;
    }

    .hv-timeline__controls-left {
      min-width: 0;
    }

    .hv-timeline__controls-center {
      display: flex;
      justify-content: center;
      min-width: 0;
    }

    .hv-timeline__controls-right {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      min-width: 0;
    }

    .hv-timeline__search {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: var(--control-size, 38px);
      padding: 0 12px;
      border: 1px solid #b9ac99;
      border-radius: 10px;
      background: rgba(255, 250, 242, 0.96);
      color: #5f564d;
      box-shadow: 0 2px 8px rgba(47, 42, 37, 0.06);
      width: 100%;
      min-width: 0;
    }

    .hv-timeline__search-icon {
      flex: 0 0 auto;
      color: #7a6f62;
    }

    .hv-timeline__search-input {
      border: 0;
      outline: none;
      background: transparent;
      color: #2f2a25;
      font: inherit;
      font-size: 13px;
      min-width: 0;
      width: 100%;
      padding: 0;
    }

    .hv-timeline__search-input::placeholder {
      color: #8a8075;
    }

    .hv-timeline__control.hv-timeline__fit-float {
      display: none;
    }

    .hv-timeline__control.hv-timeline__control--mobile-only {
      display: none;
    }

    @container (max-width: 700px) {
      .hv-timeline__controls {
        left: 12px;
        right: 12px;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }

      .hv-timeline__controls-left {
        display: none;
      }

      .hv-timeline__controls-center {
        order: 1;
        width: 100%;
        flex: 0 0 100%;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .hv-timeline__search {
        flex: 1 1 auto;
      }

      .hv-timeline__controls-right {
        display: none;
      }

      .hv-timeline__control.hv-timeline__control--desktop-only {
        display: none;
      }

      .hv-timeline__control.hv-timeline__control--mobile-only {
        display: inline-flex;
      }

      .hv-timeline__control.hv-timeline__fit-float {
        display: inline-flex;
        position: absolute;
        right: 12px;
        bottom: calc(12px + env(safe-area-inset-bottom, 0px));
        z-index: 3;
      }
    }

    .hv-timeline__control {
      width: var(--control-size, 38px);
      height: var(--control-size, 38px);
      padding: 0;
      border: 1px solid #b9ac99;
      border-radius: 10px;
      background: rgba(255, 250, 242, 0.96);
      color: #3f372f;
      font: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(47, 42, 37, 0.06);
    }

    .hv-timeline__control:hover {
      background: #fff;
    }

    .hv-timeline__canvas {
      display: block;
      width: 100%;
      flex: 1 1 auto;
      min-height: 0;
      touch-action: none;
      cursor: grab;
    }

    .hv-timeline__canvas:active {
      cursor: grabbing;
    }

    .hv-timeline__statusbar {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 10px 16px;
      border-top: 1px solid #d8cfbf;
      background: #f1ebe1;
      font-size: 13px;
      color: #5f564d;
      min-height: 40px;
      overflow: hidden;
    }

    .hv-timeline__status-left {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
    }

    .hv-timeline__status-title {
      font-size: 13px;
      font-weight: 600;
      color: #5f564d;
      white-space: nowrap;
      flex: 0 0 auto;
    }

    @container (max-width: 700px) {
      .hv-timeline__status-title {
        display: none;
      }
    }

    .hv-timeline__status-item strong {
      color: #3f372f;
      font-weight: 600;
    }

    .hv-timeline__status-sep {
      color: #b8aa98;
    }

    .hv-timeline__status-item--muted {
      color: #7a6f62;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
</style>
