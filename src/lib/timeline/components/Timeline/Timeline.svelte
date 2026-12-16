<script module lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';
  import { isoToTimestampMs, formatIsoToDisplayDateTime } from '#lib/events';
  import type { ViewportState } from '../../types';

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
  /* eslint-disable @typescript-eslint/no-unused-vars */
  import { scaleUtc } from 'd3-scale';
  import { select } from 'd3-selection';
  import {
    zoom,
    zoomIdentity,
    type D3ZoomEvent,
    type ZoomBehavior,
    type ZoomTransform,
  } from 'd3-zoom';
  import { densityStore } from '#lib/common/store/density/density.store.svelte.ts';
  import {
    DEFAULT_TIMELINE_THEME,
    readTimelineThemeFromCss,
    renderTimeline,
  } from '../../logic/canvas';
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
  } from '../../utils';
  import TimelineDetails from './TimelineDetails/TimelineDetails.svelte';
  import TimelineControls from './TimelineControls/TimelineControls.svelte';
  import TimelineCommandPalette from './TimelineCommandPalette/TimelineCommandPalette.svelte';
  import TimelineComparePanel from './TimelineComparePanel/TimelineComparePanel.svelte';
  import TimelineStatusBar from './TimelineStatusBar/TimelineStatusBar.svelte';
  import { gridStore } from '#lib/common/store/grid/grid.store.svelte.ts';
  import { pushToast } from '#lib/common/logic/toast/toast.ts';
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';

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
      comparePointIds: compareItems.filter((i) => i.kind === 'point').map((i) => i.id),
      compareEraIds: compareItems.filter((i) => i.kind === 'era').map((i) => i.id),
      selectionPulse,
      showGrid: gridStore.visible,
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
    void gridStore.visible;
    draw();
  });

  $effect(() => {
    // selection pulse animation
    if (!selectedPointId && !selectedEraId) {
      selectionPulse = 0;
      return;
    }
    const reduce =
      typeof window !== 'undefined' &&
      (document.documentElement.dataset.motion === 'reduce' ||
        (document.documentElement.dataset.motion !== 'full' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches));
    if (reduce) {
      selectionPulse = 0;
      return;
    }
    let raf = 0;
    const tick = (t: number) => {
      selectionPulse = (Math.sin(t / 350) + 1) / 2;
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      selectionPulse = 0;
    };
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
  let themeVersion = $state(0);

  let searchPaletteOpen = $state(false);
  let compareAddOpen = $state(false);
  let focusedEraId = $state<string | null>(null);
  let comparePointId = $state<string | null>(null);
  let compareEraId = $state<string | null>(null);
  let selectionPulse = 0;

  type CompareRef = { kind: 'point' | 'era'; id: string };
  let compareOpen = $state(false);
  let compareItems = $state<CompareRef[]>([]);
  let detailsHistory = $state<{ kind: 'point' | 'era'; id: string }[]>([]);

  $effect(() => {
    if (typeof document === 'undefined') return;
    const obs = new MutationObserver(() => {
      themeVersion += 1;
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  });

  function fitToCompare(): void {
    if (!canvas || !zoomBehavior || compareItems.length === 0) return;
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
    let min = Infinity;
    let max = -Infinity;
    for (const ref of compareItems) {
      if (ref.kind === 'point') {
        const p = displayPointEvents.find((x) => x.id === ref.id);
        if (!p) continue;
        const ms = isoToTimestampMs(p.date);
        min = Math.min(min, ms);
        max = Math.max(max, ms);
      } else {
        const e = displayEras.find((x) => x.id === ref.id);
        if (!e) continue;
        min = Math.min(min, isoToTimestampMs(e.start));
        max = Math.max(max, isoToTimestampMs(e.end));
      }
    }
    if (!Number.isFinite(min) || !Number.isFinite(max)) return;
    if (min === max) {
      const pad = Math.max(domainSpan / 200, 1);
      min -= pad;
      max += pad;
    } else {
      const pad = Math.max((max - min) * 0.15, domainSpan / 200, 1);
      min -= pad;
      max += pad;
    }
    setViewportState(
      createViewportState({ startMs: min, endMs: max, selectedPointId, selectedEraId, search }),
    );
  }

  function fitToItem(item: { kind: 'point' | 'era'; id: string }): void {
    if (!canvas || !zoomBehavior) return;
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
    if (item.kind === 'point') {
      const p = displayPointEvents.find((x) => x.id === item.id);
      if (!p) return;
      const ms = isoToTimestampMs(p.date);
      const pad = Math.max(domainSpan / 200, 1);
      setViewportState(
        createViewportState({
          startMs: ms - pad,
          endMs: ms + pad,
          selectedPointId: item.id,
          selectedEraId: null,
          search,
        }),
      );
      return;
    }
    const e = displayEras.find((x) => x.id === item.id);
    if (!e) return;
    const sMs = isoToTimestampMs(e.start);
    const eMs = isoToTimestampMs(e.end);
    const pad = Math.max((eMs - sMs) * 0.15, domainSpan / 200, 1);
    setViewportState(
      createViewportState({
        startMs: sMs - pad,
        endMs: eMs + pad,
        selectedPointId: null,
        selectedEraId: item.id,
        search,
      }),
    );
  }

  function selectNavigable(offset: number): void {
    if (navigableItems.length === 0) return;
    const currentIndex = navigableItems.findIndex((item) =>
      item.kind === 'point' ? item.id === selectedPointId : item.id === selectedEraId,
    );
    const nextIndex =
      currentIndex === -1
        ? offset > 0
          ? 0
          : navigableItems.length - 1
        : Math.max(0, Math.min(navigableItems.length - 1, currentIndex + offset));
    const next = navigableItems[nextIndex];
    if (!next) return;
    closeCompare();
    selectedPointId = next.kind === 'point' ? next.id : null;
    selectedEraId = next.kind === 'era' ? next.id : null;
    fitToItem(next);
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

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      searchPaletteOpen = !searchPaletteOpen;
      return;
    }

    if (typing) return;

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
      searchPaletteOpen = true;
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
    if (displayPointEvents[0]) {
      selectedPointId = displayPointEvents[0].id;
      selectedEraId = null;
    } else if (displayEras[0]) {
      selectedEraId = displayEras[0].id;
      selectedPointId = null;
    }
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
    canvas.style.cursor = hit ? 'pointer' : 'grab';
  }

  function handlePointerLeave(): void {
    if (canvas) canvas.style.cursor = 'grab';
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
      closeCompare();
      selectedPointId = hit.id;
      selectedEraId = null;
      return;
    }
    if (hit?.kind === 'era') {
      closeCompare();
      selectedEraId = hit.id;
      selectedPointId = null;
      return;
    }

    selectedPointId = null;
    selectedEraId = null;
  }

  const displayPointEvents = $derived(pointEvents);
  const displayEras = $derived(eras);
  const selectedPoint = $derived(
    displayPointEvents.find((point) => point.id === selectedPointId) ?? null,
  );
  const selectedEra = $derived(displayEras.find((era) => era.id === selectedEraId) ?? null);
  const navigableItems = $derived(
    [
      ...displayPointEvents.map((p) => ({
        kind: 'point' as const,
        id: p.id,
        ms: isoToTimestampMs(p.date),
        label: p.title,
      })),
      ...displayEras.map((e) => ({
        kind: 'era' as const,
        id: e.id,
        ms: isoToTimestampMs(e.start),
        label: e.title,
      })),
    ].sort((a, b) => a.ms - b.ms),
  );
  const compareAddItems = $derived.by(() => {
    const selected = new Set(compareItems.map((i) => i.kind + ':' + i.id));
    return [
      ...displayEras.map((e) => ({
        kind: 'era' as const,
        id: e.id,
        label: e.title,
        meta: `${formatIsoToDisplayDateTime(e.start)} → ${formatIsoToDisplayDateTime(e.end)}`,
      })),
      ...displayPointEvents.map((p) => ({
        kind: 'point' as const,
        id: p.id,
        label: p.title,
        meta: formatIsoToDisplayDateTime(p.date),
      })),
    ].filter((i) => !selected.has(i.kind + ':' + i.id));
  });

  const paletteItems = $derived.by(() => {
    const eraItems = displayEras.map((e) => ({
      kind: 'era' as const,
      id: e.id,
      label: e.title,
      meta: `${formatIsoToDisplayDateTime(e.start)} → ${formatIsoToDisplayDateTime(e.end)}`,
    }));
    const pointItems = displayPointEvents.map((p) => ({
      kind: 'point' as const,
      id: p.id,
      label: p.title,
      meta: formatIsoToDisplayDateTime(p.date),
    }));
    return [...eraItems, ...pointItems];
  });

  const selectionAnnouncement = $derived(
    selectedPoint
      ? `Selected event: ${selectedPoint.title}`
      : selectedEra
        ? `Selected era: ${selectedEra.title}`
        : 'No selection',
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
        ms =
          Date.UTC(1970, 0, 1) +
          Math.round((year - 1970) * 365.2425 * 86400000) +
          (month - 1) * 30 * 86400000 +
          (day - 1) * 86400000;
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
    setViewportState(
      createViewportState({
        startMs: ms - half,
        endMs: ms + half,
        selectedPointId,
        selectedEraId,
        search,
      }),
    );
  }

  function compareRefForSelection(): CompareRef | null {
    if (selectedPoint) return { kind: 'point', id: selectedPoint.id };
    if (selectedEra) return { kind: 'era', id: selectedEra.id };
    return null;
  }

  function isCompared(ref: CompareRef): boolean {
    return compareItems.some((i) => i.kind === ref.kind && i.id === ref.id);
  }

  function toggleCompare(): void {
    const ref = compareRefForSelection();
    if (!ref) return;
    if (!compareOpen) {
      compareOpen = true;
      compareItems = [ref];
      comparePointId = ref.kind === 'point' ? ref.id : null;
      compareEraId = ref.kind === 'era' ? ref.id : null;
      selectedPointId = null;
      selectedEraId = null;
      return;
    }
    if (isCompared(ref)) {
      compareItems = compareItems.filter((i) => !(i.kind === ref.kind && i.id === ref.id));
      if (compareItems.length === 0) {
        compareOpen = false;
        comparePointId = null;
        compareEraId = null;
      } else {
        const first = compareItems[0];
        comparePointId = first.kind === 'point' ? first.id : null;
        compareEraId = first.kind === 'era' ? first.id : null;
      }
      return;
    }
    compareItems = [...compareItems, ref];
    comparePointId = compareItems[0]?.kind === 'point' ? compareItems[0].id : null;
    compareEraId = compareItems[0]?.kind === 'era' ? compareItems[0].id : null;
  }

  function addToCompare(ref: CompareRef): void {
    if (!compareOpen) {
      compareOpen = true;
      compareItems = [ref];
    } else if (!isCompared(ref)) {
      compareItems = [...compareItems, ref];
    }
    comparePointId = compareItems[0]?.kind === 'point' ? compareItems[0].id : null;
    compareEraId = compareItems[0]?.kind === 'era' ? compareItems[0].id : null;
  }

  function removeFromCompare(ref: CompareRef): void {
    compareItems = compareItems.filter((i) => !(i.kind === ref.kind && i.id === ref.id));
    if (compareItems.length === 0) {
      compareOpen = false;
      comparePointId = null;
      compareEraId = null;
      return;
    }
    comparePointId = compareItems[0]?.kind === 'point' ? compareItems[0].id : null;
    compareEraId = compareItems[0]?.kind === 'era' ? compareItems[0].id : null;
  }

  function closeCompare(): void {
    compareOpen = false;
    compareItems = [];
    comparePointId = null;
    compareEraId = null;
  }

  function openDetailsFor(ref: { kind: 'point' | 'era'; id: string }, pushHistory = false): void {
    closeCompare();
    const current = selectedPointId
      ? { kind: 'point' as const, id: selectedPointId }
      : selectedEraId
        ? { kind: 'era' as const, id: selectedEraId }
        : null;
    if (pushHistory && current && (current.kind !== ref.kind || current.id !== ref.id)) {
      detailsHistory = [...detailsHistory, current];
    } else if (!pushHistory) {
      detailsHistory = [];
    }
    selectedPointId = ref.kind === 'point' ? ref.id : null;
    selectedEraId = ref.kind === 'era' ? ref.id : null;
  }

  function goBackDetails(): void {
    const prev = detailsHistory[detailsHistory.length - 1];
    if (!prev) return;
    detailsHistory = detailsHistory.slice(0, -1);
    selectedPointId = prev.kind === 'point' ? prev.id : null;
    selectedEraId = prev.kind === 'era' ? prev.id : null;
    fitToItem(prev);
  }

  async function shareSelection(): Promise<void> {
    if (typeof window === 'undefined') return;
    const state = getViewportState();
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(state))))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/g, '');
    const url = new URL(window.location.href);
    url.searchParams.set('v', b64);
    const href = url.toString();
    const title = selectedPoint?.title ?? selectedEra?.title ?? 'Timeline';
    try {
      if (navigator.share) {
        await navigator.share({ title, url: href });
        return;
      }
    } catch {
      // user cancelled or share unavailable
    }
    try {
      await navigator.clipboard.writeText(href);
      pushToast('Link copied', 'success');
    } catch {
      window.prompt('Copy link', href);
    }
  }

  function fitToSelection(): void {
    if (!canvas || !zoomBehavior) return;
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
    if (selectedPoint) {
      const ms = isoToTimestampMs(selectedPoint.date);
      const pad = Math.max(domainSpan / 200, 1);
      setViewportState(
        createViewportState({
          startMs: ms - pad,
          endMs: ms + pad,
          selectedPointId,
          selectedEraId,
          search,
        }),
      );
      return;
    }
    if (selectedEra) {
      const sMs = isoToTimestampMs(selectedEra.start);
      const eMs = isoToTimestampMs(selectedEra.end);
      const pad = Math.max((eMs - sMs) * 0.15, domainSpan / 200, 1);
      setViewportState(
        createViewportState({
          startMs: sMs - pad,
          endMs: eMs + pad,
          selectedPointId,
          selectedEraId,
          search,
        }),
      );
    }
  }

  function closeDetails(): void {
    selectedPointId = null;
    selectedEraId = null;
    comparePointId = null;
    compareEraId = null;
    focusedEraId = null;
  }

  const scrubValue = $derived.by(() => {
    void transform;
    void width;
    void height;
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
    void transform;
    void width;
    void height;
    const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
    const state = getViewportState();
    return {
      domainStartMs: domainMinMs,
      domainEndMs: domainMaxMs,
      viewStartMs: state.startMs,
      viewEndMs: state.endMs,
    };
  });

  function handleMinimapChange(startMs: number, endMs: number): void {
    setViewportState(
      createViewportState({ startMs, endMs, selectedPointId, selectedEraId, search }),
    );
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
    onOpenSearch={() => (searchPaletteOpen = true)}
    {onSettings}
    onFit={fit}
    onZoomIn={zoomIn}
    onZoomOut={zoomOut}
    onZoomStart={startZoom}
    onZoomStop={stopZoom}
    onZoomClick={handleZoomClick}
  />

  <div
    class="hv-timeline__body"
    class:hv-timeline__body--with-details={!!(selectedPoint || selectedEra)}
  >
    <div class="hv-timeline__canvas-wrap">
      <canvas
        bind:this={canvas}
        class="hv-timeline__canvas"
        tabindex="0"
        aria-label="History timeline. Use arrow keys to move selection, plus and minus to zoom, F to fit, Ctrl+K or slash to search."
        aria-describedby="hv-timeline-a11y-help"
        onclick={handleCanvasClick}
        onkeydown={handleCanvasKeydown}
        onpointermove={handlePointerMove}
        onpointerleave={handlePointerLeave}
      ></canvas>
      <p id="hv-timeline-a11y-help" class="hv-sr-only">
        Arrow keys move selection. Plus and minus zoom. F fits view. Ctrl+K or slash opens search.
        Escape clears selection.
      </p>
      <div class="hv-sr-only" aria-live="polite" aria-atomic="true">
        {selectionAnnouncement}. {visibleRange.start} to {visibleRange.end}.
      </div>
    </div>

    {#if selectedPoint || selectedEra}
      <TimelineDetails
        {selectedPoint}
        {selectedEra}
        pointEvents={displayPointEvents}
        eras={displayEras}
        onClose={closeDetails}
        onFitSelection={fitToSelection}
        onCompare={toggleCompare}
        compareActive={(selectedPointId !== null &&
          compareItems.some((i) => i.kind === 'point' && i.id === selectedPointId)) ||
          (selectedEraId !== null &&
            compareItems.some((i) => i.kind === 'era' && i.id === selectedEraId))}
        onShare={shareSelection}
        onPrev={() => selectNavigable(-1)}
        onNext={() => selectNavigable(1)}
        canPrev={navigableItems.findIndex((item) =>
          selectedPointId
            ? item.kind === 'point' && item.id === selectedPointId
            : selectedEraId
              ? item.kind === 'era' && item.id === selectedEraId
              : false,
        ) > 0}
        canNext={(() => {
          const idx = navigableItems.findIndex((item) =>
            selectedPointId
              ? item.kind === 'point' && item.id === selectedPointId
              : selectedEraId
                ? item.kind === 'era' && item.id === selectedEraId
                : false,
          );
          return idx >= 0 && idx < navigableItems.length - 1;
        })()}
      />
    {/if}

    <div class="hv-timeline__overlay-bottom">
      <div class="hv-timeline__overlay-row">
        <div class="hv-timeline__list-toggle-row">
          <span class="hv-timeline__mobile-only">
            <IconButton
              label="Fit to view"
              variant="default"
              onclick={fit}
              class="hv-timeline__action-btn"
            >
              <Icon role="fit" size={18} />
            </IconButton>
          </span>
        </div>
      </div>

      <TimelineStatusBar
        start={visibleRange.start}
        end={visibleRange.end}
        pointCount={visibleRange.pointCount}
        eraCount={visibleRange.eraCount}
        selectedLabel=""
      />
    </div>
  </div>

  <TimelineCommandPalette
    open={searchPaletteOpen}
    onOpenChange={(open) => (searchPaletteOpen = open)}
    items={paletteItems}
    onSelect={(item) => {
      if (item.kind === 'point') {
        closeCompare();
        selectedPointId = item.id;
        selectedEraId = null;
        comparePointId = null;
        compareEraId = null;
        focusedEraId = null;
        const p = displayPointEvents.find((x) => x.id === item.id);
        if (p && canvas && zoomBehavior) {
          const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
          const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
          const ms = isoToTimestampMs(p.date);
          const pad = Math.max(domainSpan / 200, 1);
          setViewportState(
            createViewportState({
              startMs: ms - pad,
              endMs: ms + pad,
              selectedPointId: item.id,
              selectedEraId: null,
              search,
            }),
          );
        }
      } else {
        closeCompare();
        selectedEraId = item.id;
        selectedPointId = null;
        comparePointId = null;
        compareEraId = null;
        focusedEraId = null;
        const e = displayEras.find((x) => x.id === item.id);
        if (e && canvas && zoomBehavior) {
          const { minMs: domainMinMs, maxMs: domainMaxMs } = getPaddedDomain(pointEvents, eras);
          const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
          const sMs = isoToTimestampMs(e.start);
          const eMs = isoToTimestampMs(e.end);
          const pad = Math.max((eMs - sMs) * 0.15, domainSpan / 200, 1);
          setViewportState(
            createViewportState({
              startMs: sMs - pad,
              endMs: eMs + pad,
              selectedPointId: null,
              selectedEraId: item.id,
              search,
            }),
          );
        }
      }
    }}
  />
  <TimelineCommandPalette
    open={compareAddOpen}
    onOpenChange={(open) => (compareAddOpen = open)}
    items={compareAddItems}
    placeholder="Search events and eras to add..."
    ariaLabel="Add to compare"
    emptyText="No more items to add."
    onSelect={(item) => {
      addToCompare({ kind: item.kind, id: item.id });
    }}
  />

  {#if compareOpen}
    <TimelineComparePanel
      pointEvents={displayPointEvents}
      eras={displayEras}
      items={compareItems}
      onClose={closeCompare}
      onRemove={removeFromCompare}
      onFit={fitToCompare}
      onRequestAdd={() => (compareAddOpen = true)}
      onOpen={(ref) => {
        openDetailsFor(ref);
        fitToItem(ref);
      }}
    />
  {/if}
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
    .hv-timeline__body {
      display: grid;
      min-height: 0;
      position: relative;
    }
    .hv-timeline__body--with-details {
      grid-template-columns: minmax(0, 1fr) minmax(320px, 400px);
    }
    .hv-timeline__canvas-wrap {
      position: relative;
      min-width: 0;
      min-height: 0;
    }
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
      bottom: 20px;
      display: grid;
      gap: 8px;
      z-index: 6;
      pointer-events: none;
    }
    @media (max-width: 700px) {
      .hv-timeline__overlay-bottom {
        left: 12px;
        right: 12px;
      }
    }
    .hv-timeline__overlay-bottom > * {
      pointer-events: auto;
    }
    .hv-timeline__overlay-row {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      align-items: end;
      flex-wrap: wrap;
    }
    .hv-timeline__action-label {
      display: inline;
    }
    .hv-timeline__mobile-only {
      display: none;
    }
    @media (max-width: 700px) {
      .hv-timeline__action-label {
        display: none;
      }
      :global(.hv-timeline__action-btn.ui-btn) {
        width: 42px;
        min-width: 42px;
        height: 42px;
        padding: 0;
        justify-content: center;
      }
      :global(.hv-timeline__action-btn--desktop-only.ui-btn) {
        display: none;
      }
      .hv-timeline__list-toggle-row {
        flex-direction: column;
        align-items: flex-end;
      }
      .hv-timeline__mobile-only {
        display: inline-flex;
      }
    }
    :global(.hv-timeline__list-popover) {
      width: min(420px, calc(100vw - 32px));
      max-height: min(42vh, 420px);
      overflow: auto;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      backdrop-filter: blur(8px);
      box-shadow: 0 8px 24px var(--shadow-color);
      z-index: 30;
    }
    .hv-timeline__list-toggle-row {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding: 0;
    }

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
