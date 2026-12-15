<script module lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';
  import { isoToTimestampMs, formatIsoToDisplayDateTime } from '#lib/events';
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
  import { DEFAULT_TIMELINE_THEME, readTimelineThemeFromCss, renderTimeline } from '../../canvas';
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
  import TimelineControls from './TimelineControls/TimelineControls.svelte';
  import TimelineStatusBar from './TimelineStatusBar/TimelineStatusBar.svelte';
  import TimelineListView from './TimelineListView/TimelineListView.svelte';
  import TimelineOverview from './TimelineOverview/TimelineOverview.svelte';
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import TimelineBreadcrumbs from './TimelineBreadcrumbs/TimelineBreadcrumbs.svelte';

  let {
    pointEvents,
    eras,
    search = $bindable(''),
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

    const theme = container ? readTimelineThemeFromCss(container) : DEFAULT_TIMELINE_THEME;

    renderTimeline({
      ctx,
      width,
      height,
      layout,
      pointEvents: displayPointEvents,
      eras: displayEras,
      domainMinMs,
      domainMaxMs,
      rangeMin: lastRangeMin,
      rangeMax: lastRangeMax,
      uiScale: ui,
      theme,
      selectedPointId,
      selectedEraId,
      zoomK: transform.k,
      focusedEraId,
      comparePointId,
      compareEraId,
      selectionPulse,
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
    void themeVersion;
    draw();
  });

  $effect(() => {
    // selection pulse animation
    if (!selectedPointId && !selectedEraId) { selectionPulse = 0; return; }
    const reduce = typeof window !== 'undefined' && (document.documentElement.dataset.motion === 'reduce' || (document.documentElement.dataset.motion !== 'full' && window.matchMedia('(prefers-reduced-motion: reduce)').matches));
    if (reduce) { selectionPulse = 0; return; }
    let raf = 0;
    const tick = (t: number) => { selectionPulse = (Math.sin(t / 350) + 1) / 2; draw(); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); selectionPulse = 0; };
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
  let themeVersion = $state(0);
  let showListView = $state(false);
  let hoverTip = $state<{ x: number; y: number; title: string; meta: string } | null>(null);
  let focusedEraId = $state<string | null>(null);
  let comparePointId = $state<string | null>(null);
  let compareEraId = $state<string | null>(null);
  let selectionPulse = 0;

  $effect(() => {
    if (typeof document === 'undefined') return;
    const obs = new MutationObserver(() => { themeVersion += 1; });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  });

  function selectNavigable(offset: number): void {
    if (navigableItems.length === 0) return;
    const currentIndex = navigableItems.findIndex((item) =>
      item.kind === 'point' ? item.id === selectedPointId : item.id === selectedEraId
    );
    const nextIndex = currentIndex === -1
      ? (offset > 0 ? 0 : navigableItems.length - 1)
      : Math.max(0, Math.min(navigableItems.length - 1, currentIndex + offset));
    const next = navigableItems[nextIndex];
    if (!next) return;
    selectedPointId = next.kind === 'point' ? next.id : null;
    selectedEraId = next.kind === 'era' ? next.id : null;
  }

  function handleCanvasKeydown(event: KeyboardEvent): void {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const vertical = isVerticalMode(width);
    if (event.key === 'ArrowRight' || (!vertical && event.key === 'ArrowDown')) {
      event.preventDefault();
      selectNavigable(1);
    } else if (event.key === 'ArrowLeft' || (!vertical && event.key === 'ArrowUp')) {
      event.preventDefault();
      selectNavigable(-1);
    } else if (vertical && event.key === 'ArrowDown') {
      event.preventDefault();
      selectNavigable(1);
    } else if (vertical && event.key === 'ArrowUp') {
      event.preventDefault();
      selectNavigable(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      const first = navigableItems[0];
      selectedPointId = first?.kind === 'point' ? first.id : null;
      selectedEraId = first?.kind === 'era' ? first.id : null;
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = navigableItems[navigableItems.length - 1];
      selectedPointId = last?.kind === 'point' ? last.id : null;
      selectedEraId = last?.kind === 'era' ? last.id : null;
    } else if (event.key === 'Escape') {
      selectedPointId = null;
      selectedEraId = null;
    }
  }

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

  function prefersReducedMotionNow(): boolean {
    if (typeof window === 'undefined') return false;
    const pref = document.documentElement.dataset.motion;
    if (pref === 'reduce') return true;
    if (pref === 'full') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function animateTransformTo(target: ZoomTransform): void {
    if (!canvas || !zoomBehavior) return;
    if (prefersReducedMotionNow()) {
      zoomBehavior.transform(select(canvas), target);
      return;
    }
    const start = transform;
    const startT = performance.now();
    const dur = 220;
    const step = (now: number) => {
      const t = Math.min(1, (now - startT) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      const k = start.k + (target.k - start.k) * e;
      const x = start.x + (target.x - start.x) * e;
      const y = start.y + (target.y - start.y) * e;
      const next = zoomIdentity.translate(x, y).scale(k);
      zoomBehavior!.transform(select(canvas!), next);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function fit(): void {
    if (!canvas || !zoomBehavior) return;
    animateTransformTo(zoomIdentity);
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
      animateTransformTo(zoomIdentity.translate(0, ty).scale(k));
    } else {
      const x0 = base(new Date(next.startMs));
      const tx = PADDING_X - x0 * k;
      animateTransformTo(zoomIdentity.translate(tx, 0).scale(k));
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

  $effect(() => {
    // auto-select first search match
    const q = search.trim();
    if (!q) return;
    const pointMatch = selectedPointId && displayPointEvents.some((p) => p.id === selectedPointId);
    const eraMatch = selectedEraId && displayEras.some((e) => e.id === selectedEraId);
    if (pointMatch || eraMatch) return;
    if (displayPointEvents[0]) { selectedPointId = displayPointEvents[0].id; selectedEraId = null; }
    else if (displayEras[0]) { selectedEraId = displayEras[0].id; selectedPointId = null; }
  });

  function handlePointerMove(event: MouseEvent): void {
    if (!canvas) return;
    const layout = getLayout(width, height);
    const base = getBaseScale();
    const z = transform.rescaleX(base);
    const [r0, r1] = z.range();
    const hit = hitTestTimeline({
      x: event.offsetX,
      y: event.offsetY,
      layout,
      pointEvents: displayPointEvents,
      eras: displayEras,
      domainMinMs: z.invert(r0).getTime(),
      domainMaxMs: z.invert(r1).getTime(),
      rangeMin: r0,
      rangeMax: r1,
    });
    if (hit?.kind === 'point') {
      const p = displayPointEvents.find((x) => x.id === hit.id);
      if (p) hoverTip = { x: event.offsetX, y: event.offsetY, title: p.title, meta: formatIsoToDisplayDateTime(p.date) };
      else hoverTip = null;
    } else if (hit?.kind === 'era') {
      const e = displayEras.find((x) => x.id === hit.id);
      if (e) hoverTip = { x: event.offsetX, y: event.offsetY, title: e.title, meta: `${formatIsoToDisplayDateTime(e.start)} → ${formatIsoToDisplayDateTime(e.end)}` };
      else hoverTip = null;
    } else {
      hoverTip = null;
    }
  }

  function handlePointerLeave(): void {
    hoverTip = null;
  }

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
      pointEvents: displayPointEvents,
      eras: displayEras,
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

  const displayPointEvents = $derived(pointEvents);
  const displayEras = $derived(eras);
  const selectedPoint = $derived(displayPointEvents.find((point) => point.id === selectedPointId) ?? null);
  const selectedEra = $derived(displayEras.find((era) => era.id === selectedEraId) ?? null);
  const navigableItems = $derived([
    ...displayPointEvents.map((p) => ({ kind: 'point' as const, id: p.id, ms: isoToTimestampMs(p.date), label: p.title })),
    ...displayEras.map((e) => ({ kind: 'era' as const, id: e.id, ms: isoToTimestampMs(e.start), label: e.title })),
  ].sort((a, b) => a.ms - b.ms));
  const searchSuggestions = $derived.by(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [] as Array<{ kind: 'point' | 'era'; id: string; label: string; meta: string }>;
    const items: Array<{ kind: 'point' | 'era'; id: string; label: string; meta: string }> = [];
    for (const p of displayPointEvents) {
      const hay = `${p.title} ${p.description ?? ''}`.toLowerCase();
      if (hay.includes(q)) items.push({ kind: 'point', id: p.id, label: p.title, meta: formatIsoToDisplayDateTime(p.date) });
      if (items.length >= 6) return items;
    }
    for (const e of displayEras) {
      const hay = `${e.title} ${e.description ?? ''}`.toLowerCase();
      if (hay.includes(q)) items.push({ kind: 'era', id: e.id, label: e.title, meta: `${formatIsoToDisplayDateTime(e.start)} → ${formatIsoToDisplayDateTime(e.end)}` });
      if (items.length >= 6) return items;
    }
    return items;
  });

  const selectionAnnouncement = $derived(
    selectedPoint ? `Selected event: ${selectedPoint.title}` : selectedEra ? `Selected era: ${selectedEra.title}` : 'No selection'
  );

  function jumpToDate(): void {
    const raw = window.prompt('Jump to year/date (examples: 1969, 1969-07-20, -0500)');
    if (!raw) return;
    const v = raw.trim();
    let ms: number | null = null;
    const yearMatch = v.match(/^(-?\d{1,6})(?:-(\d{2}))?(?:-(\d{2}))?$/);
    if (yearMatch) {
      const year = Number(yearMatch[1]);
      const month = Number(yearMatch[2] ?? '01');
      const day = Number(yearMatch[3] ?? '01');
      if (year >= 1 && year <= 9999) {
        ms = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
      } else {
        // simple astronomical-year approximation for deep time / BCE
        ms = Date.UTC(1970, 0, 1) + Math.round((year - 1970) * 365.2425 * 86400000) + (month - 1) * 30 * 86400000 + (day - 1) * 86400000;
      }
    } else {
      const t = Date.parse(v);
      if (!Number.isNaN(t)) ms = t;
    }
    if (ms == null || !Number.isFinite(ms)) return;
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
    const current = getViewportState();
    const half = Math.max((current.endMs - current.startMs) / 2, domainSpan / 200);
    setViewportState(createViewportState({ startMs: ms - half, endMs: ms + half, selectedPointId, selectedEraId, search }));
  }

  function toggleCompare(): void {
    if (selectedPoint) {
      comparePointId = comparePointId === selectedPoint.id ? null : selectedPoint.id;
      compareEraId = null;
      return;
    }
    if (selectedEra) {
      compareEraId = compareEraId === selectedEra.id ? null : selectedEra.id;
      comparePointId = null;
    }
  }

  function exportPng(): void {
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'timeline.png';
    a.click();
  }

  function toggleFocusEra(): void {
    if (!selectedEra) return;
    if (focusedEraId === selectedEra.id) { focusedEraId = null; return; }
    focusedEraId = selectedEra.id;
    fitToSelection();
  }

  function fitToSelection(): void {
    if (!canvas || !zoomBehavior) return;
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
    if (selectedPoint) {
      const ms = isoToTimestampMs(selectedPoint.date);
      const pad = Math.max(domainSpan / 200, 1);
      setViewportState(createViewportState({ startMs: ms - pad, endMs: ms + pad, selectedPointId, selectedEraId, search }));
      return;
    }
    if (selectedEra) {
      const sMs = isoToTimestampMs(selectedEra.start);
      const eMs = isoToTimestampMs(selectedEra.end);
      const pad = Math.max((eMs - sMs) * 0.15, domainSpan / 200, 1);
      setViewportState(createViewportState({ startMs: sMs - pad, endMs: eMs + pad, selectedPointId, selectedEraId, search }));
    }
  }

  function closeDetails(): void {
    selectedPointId = null;
    selectedEraId = null;
  }

  const scrubValue = $derived.by(() => {
    void transform; void width; void height;
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    const state = getViewportState();
    const center = (state.startMs + state.endMs) / 2;
    const span = Math.max(domainMaxMs - domainMinMs, 1);
    return Math.round(((center - domainMinMs) / span) * 1000);
  });

  function handleScrub(value: number): void {
    if (!canvas || !zoomBehavior) return;
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    const span = Math.max(domainMaxMs - domainMinMs, 1);
    const center = domainMinMs + (value / 1000) * span;
    const current = getViewportState();
    const half = Math.max((current.endMs - current.startMs) / 2, span / 2000);
    const nextStart = center - half;
    const nextEnd = center + half;
    // reuse setViewportState logic by constructing a state
    setViewportState({ ...current, startMs: nextStart, endMs: nextEnd });
  }

  const domainLabels = $derived.by(() => {
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    return { start: formatRangeLabel(domainMinMs), end: formatRangeLabel(domainMaxMs) };
  });

  const minimapState = $derived.by(() => {
    void transform; void width; void height;
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    const state = getViewportState();
    return { domainStartMs: domainMinMs, domainEndMs: domainMaxMs, viewStartMs: state.startMs, viewEndMs: state.endMs };
  });

  function handleMinimapChange(startMs: number, endMs: number): void {
    setViewportState(createViewportState({ startMs, endMs, selectedPointId, selectedEraId, search }));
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
      pointCount: displayPointEvents.length,
      eraCount: displayEras.length,
    };
  });
</script>

<svelte:window onkeydown={handleWindowKeydown} />

<div class="hv-timeline" bind:this={container}>
  <TimelineControls
    bind:search
    bind:searchInput
    {onSettings}
    onFit={fit}
    onZoomIn={zoomIn}
    onZoomOut={zoomOut}
    onZoomStart={startZoom}
    onZoomStop={stopZoom}
    onZoomClick={handleZoomClick}
    onJumpDate={jumpToDate}
    suggestions={searchSuggestions}
    onSelectSuggestion={(item) => {
      if (item.kind === 'point') { selectedPointId = item.id; selectedEraId = null; }
      else { selectedEraId = item.id; selectedPointId = null; }
      search = item.label;
    }}
  />

  <div class="hv-timeline__body" class:hv-timeline__body--with-details={!!(selectedPoint || selectedEra)}>
    <div class="hv-timeline__canvas-wrap">
      <canvas
        bind:this={canvas}
        class="hv-timeline__canvas"
        tabindex="0"
        aria-label="History timeline. Use arrow keys to move selection, plus and minus to zoom, F to fit, slash to search."
        aria-describedby="hv-timeline-a11y-help"
        onclick={handleCanvasClick}
        onkeydown={handleCanvasKeydown}
        onpointermove={handlePointerMove}
        onpointerleave={handlePointerLeave}
      ></canvas>
      <p id="hv-timeline-a11y-help" class="hv-sr-only">Arrow keys move selection. Plus and minus zoom. F fits view. Slash focuses search. Escape clears selection.</p>
      <div class="hv-sr-only" aria-live="polite" aria-atomic="true">{selectionAnnouncement}. {visibleRange.start} to {visibleRange.end}.</div>

      {#if hoverTip}
        <div class="hv-timeline__tooltip" style={`left:${Math.min(hoverTip.x + 12, Math.max(12, width - 220))}px;top:${Math.max(12, hoverTip.y - 10)}px`}>
          <p class="hv-timeline__tooltip-title">{hoverTip.title}</p>
          <p class="hv-timeline__tooltip-meta">{hoverTip.meta}</p>
        </div>
      {/if}
      <div class="hv-timeline__overlay-bottom">
        <div class="hv-timeline__overlay-row">
          <TimelineBreadcrumbs rangeStart={visibleRange.start} rangeEnd={visibleRange.end} onFit={fit} />
          <div class="hv-timeline__list-toggle-row">
            <Button size="sm" variant="default" pressed={showListView} onclick={() => (showListView = !showListView)}><Icon name="list" size={15}/>{showListView ? 'Hide list' : 'List'}</Button>
            <Button size="sm" variant="default" onclick={exportPng}><Icon name="download" size={15}/>PNG</Button>
          </div>
        </div>

        {#if showListView}
          <div class="hv-timeline__list-panel">
            <TimelineListView
              pointEvents={displayPointEvents}
              eras={displayEras}
              {selectedPointId}
              {selectedEraId}
              onSelectPoint={(id) => { selectedPointId = id; selectedEraId = null; }}
              onSelectEra={(id) => { selectedEraId = id; selectedPointId = null; }}
            />
          </div>
        {/if}

        <div class="hv-timeline__overview">
          <TimelineOverview
            {...minimapState}
            minLabel={domainLabels.start}
            maxLabel={domainLabels.end}
            value={scrubValue}
            onViewportChange={handleMinimapChange}
            onScrub={handleScrub}
          />
        </div>

        <TimelineStatusBar
          start={visibleRange.start}
          end={visibleRange.end}
          pointCount={visibleRange.pointCount}
          eraCount={visibleRange.eraCount}
          selectedLabel={selectedPoint ? `Selected: ${selectedPoint.title}` : selectedEra ? `Selected: ${selectedEra.title}` : ''}
        />
      </div>
    </div>

    {#if selectedPoint || selectedEra}
      <TimelineDetails {selectedPoint} {selectedEra} onClose={closeDetails} onFitSelection={fitToSelection} onFocusEra={toggleFocusEra} focusedEraActive={focusedEraId !== null && focusedEraId === selectedEraId} onCompare={toggleCompare} compareActive={(comparePointId !== null && comparePointId === selectedPointId) || (compareEraId !== null && compareEraId === selectedEraId)} />
    {/if}
  </div>
</div>

<style lang="scss">
  @layer components {
    .hv-timeline {
      width: 100%;
      height: 100dvh;
      min-height: 0;
      background: var(--timeline-bg, var(--bg));
      position: relative;
      overflow: hidden;
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
      container-type: inline-size;
    }
    .hv-timeline__body { display: grid; min-height: 0; position: relative; }
    .hv-timeline__body--with-details { grid-template-columns: minmax(0, 1fr) minmax(320px, 400px); }
    .hv-timeline__canvas-wrap { position: relative; min-width: 0; min-height: 0; }
    .hv-timeline__canvas {
      display: block;
      width: 100%;
      height: 100%;
      min-height: 320px;
      touch-action: none;
      cursor: grab;
    }
    .hv-timeline__overlay-bottom {
      position: absolute;
      left: 16px;
      right: 16px;
      bottom: 16px;
      display: grid;
      gap: 8px;
      z-index: 6;
      pointer-events: none;
    }
    .hv-timeline__overlay-bottom > * { pointer-events: auto; }
    .hv-timeline__overlay-row { display:flex; justify-content:space-between; gap:8px; align-items:end; flex-wrap:wrap; }
    .hv-timeline__list-panel {
      max-height: min(34vh, 320px);
      overflow: auto;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: color-mix(in srgb, var(--bg-elevated) 92%, transparent);
      backdrop-filter: blur(8px);
      box-shadow: 0 8px 24px var(--shadow-color);
    }
    .hv-timeline__list-toggle-row {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 0 16px 8px;
      margin-top: -4px;
    }
    .hv-timeline__list-toggle {
      border: 1px solid var(--border-strong);
      background: var(--bg-elevated);
      color: var(--text-muted);
      border-radius: 8px;
      padding: 6px 10px;
      font: inherit;
      font-size: 12px;
      cursor: pointer;
    }
    .hv-timeline__list-toggle[aria-pressed='true'] {
      color: var(--text);
      border-color: var(--focus);
    }

    .hv-timeline__tooltip {
      position: absolute;
      z-index: 4;
      max-width: 220px;
      padding: 8px 10px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      box-shadow: 0 8px 20px var(--shadow-color);
      pointer-events: none;
    }
    .hv-timeline__tooltip-title { margin: 0; font-size: 12px; font-weight: 600; color: var(--text); }
    .hv-timeline__tooltip-meta { margin: 4px 0 0; font-size: 11px; color: var(--text-muted); }

    .hv-sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 1px, 1px);
      white-space: nowrap;
      border: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      .hv-timeline,
      .hv-timeline * {
        scroll-behavior: auto;
      }
    }
  }
</style>