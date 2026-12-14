<script module lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';

  export interface TimelineProps {
    pointEvents: PointEvent[];
    eras: EraEvent[];
    search?: string;
    title?: string;
    onSettings?: () => void;
  }
</script>

<script lang="ts">
  import { isoToTimestampMs } from '#lib/events';
  import { scaleUtc } from 'd3-scale';
  import { select } from 'd3-selection';
  import { densityStore } from '#lib/ui/density/density.svelte.ts';
  import {
    zoom,
    zoomIdentity,
    type D3ZoomEvent,
    type ZoomBehavior,
    type ZoomTransform,
  } from 'd3-zoom';
  import { layoutEras } from '../../utils/layout/layout';
  import TimelineDetails from './TimelineDetails/TimelineDetails.svelte';
  import { getDomainBounds, getTimelineTicks, padDomain } from '../../utils/scale/scale';

  let { pointEvents, eras, search = $bindable(''), title = '', onSettings }: TimelineProps = $props();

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

  const PADDING_X = 56;
  const PADDING_Y = 56;
  const VERTICAL_TOP = 110;
  const VERTICAL_BOTTOM = 36;
  const ERA_HEIGHT = 28;
  const ERA_GAP = 10;
  const MOBILE_BP = 700;

  function isVerticalMode(w: number): boolean {
    return w < MOBILE_BP;
  }

  function getLayout(w: number, h: number) {
    const vertical = isVerticalMode(w);
    if (vertical) {
      const axisX = Math.round(w * 0.46);
      return {
        vertical,
        axisX,
        axisY: 0,
        eraTop: 0,
        pointAreaY: 0,
        eraLeft: axisX + 28,
        pointLabelX: axisX - 14,
      };
    }
    const axisY = Math.max(140, Math.round(h * 0.44));
    return {
      vertical,
      axisX: 0,
      axisY,
      eraTop: axisY + 36,
      pointAreaY: axisY - 44,
      eraLeft: 0,
      pointLabelX: 0,
    };
  }

  function getBaseScale() {
    const timestamps: number[] = [];
    for (const point of pointEvents) timestamps.push(isoToTimestampMs(point.date));
    for (const era of eras) {
      timestamps.push(isoToTimestampMs(era.start));
      timestamps.push(isoToTimestampMs(era.end));
    }
    const bounds = getDomainBounds(timestamps);
    const padded = padDomain(bounds.minMs, bounds.maxMs, 0.08);
    const vertical = isVerticalMode(width);
    const range = vertical
      ? [VERTICAL_TOP, Math.max(VERTICAL_TOP + 1, height - VERTICAL_BOTTOM)]
      : [PADDING_X, Math.max(PADDING_X + 1, width - PADDING_X)];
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
    const statusH = el.querySelector('.hv-timeline__statusbar')?.getBoundingClientRect().height ?? 0;
    const nextH = Math.max(320, Math.floor(rect.height - statusH));
    if (nextW === width && nextH === height) return;
    width = nextW;
    height = nextH;
    draw();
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
    ctx.clearRect(0, 0, width, height);

    const base = getBaseScale();
    const z = vertical ? transform.rescaleY(base) : transform.rescaleX(base);
    const [d0, d1] = z.domain();
    const domainMinMs = d0.getTime();
    const domainMaxMs = d1.getTime();
    lastScaleDomainMin = domainMinMs;
    lastScaleDomainMax = domainMaxMs;
    lastRangeMin = vertical ? VERTICAL_TOP : PADDING_X;
    lastRangeMax = vertical ? Math.max(VERTICAL_TOP + 1, height - VERTICAL_BOTTOM) : Math.max(PADDING_X + 1, width - PADDING_X);
    const axisSize = vertical ? Math.max(6, Math.floor(height / 120)) : Math.max(6, Math.floor(width / 140));
    const ticks = getTimelineTicks(domainMinMs, domainMaxMs, axisSize);

    ctx.fillStyle = '#f6f1e8';
    ctx.fillRect(0, 0, width, height);

    if (!vertical) {
      const axisY = layout.axisY;
      ctx.strokeStyle = '#6b6258';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(PADDING_X, axisY + 0.5);
      ctx.lineTo(width - PADDING_X, axisY + 0.5);
      ctx.stroke();

      let lastTickLabelX = -Infinity;
      for (const tick of ticks) {
        const x = Math.round(z(new Date(tick.ms))) + 0.5;
        if (x < PADDING_X - 40 || x > width - PADDING_X + 40) continue;
        ctx.strokeStyle = tick.major ? '#8b8176' : '#c9c0b3';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, axisY - (tick.major ? 10 : 6));
        ctx.lineTo(x, axisY + (tick.major ? 10 : 6));
        ctx.stroke();

        ctx.font = tick.major
          ? `${Math.round(14 * ui)}px 'Raleway', system-ui, -apple-system, sans-serif`
          : `${Math.round(12 * ui)}px 'Raleway', system-ui, -apple-system, sans-serif`;
        const labelWidth = ctx.measureText(tick.label).width;
        const minGap = tick.major ? 10 : 6;
        if (x - lastTickLabelX < labelWidth / 2 + minGap + 20) continue;
        ctx.fillStyle = '#4f473f';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(tick.label, x, axisY - 14);
        lastTickLabelX = x;
      }

      const eraLayout = layoutEras(eras);
      for (const item of eraLayout.items) {
        const x1 = z(new Date(item.startMs));
        const x2 = z(new Date(item.endMs));
        if (x2 < PADDING_X || x1 > width - PADDING_X) continue;
        const y = layout.eraTop + item.lane * (ERA_HEIGHT + ERA_GAP);
        const w = Math.max(2, x2 - x1);
        const selected = item.era.id === selectedEraId;
        ctx.fillStyle = selected ? '#cbb58f' : '#d8cbb8';
        ctx.strokeStyle = selected ? '#7a5a2f' : '#8f7f6a';
        ctx.lineWidth = 1;
        drawRoundedRect(ctx, x1, y, w, ERA_HEIGHT, 6);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.rect(x1 + 8, y, Math.max(0, w - 16), ERA_HEIGHT);
        ctx.clip();
        ctx.fillStyle = '#3f372f';
        ctx.font = `${Math.round(15 * ui)}px 'Raleway', system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.era.title, x1 + 10, y + ERA_HEIGHT / 2 + 0.5);
        ctx.restore();
      }

      let lastPointLabelX = -Infinity;
      for (const point of pointEvents) {
        const x = Math.round(z(new Date(isoToTimestampMs(point.date)))) + 0.5;
        if (x < PADDING_X - 20 || x > width - PADDING_X + 20) continue;
        ctx.strokeStyle = '#b8aa98';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, axisY - 18);
        ctx.lineTo(x, axisY - 34);
        ctx.stroke();

        const selected = point.id === selectedPointId;
        ctx.fillStyle = selected ? '#8f2f27' : '#a44a3f';
        ctx.beginPath();
        ctx.arc(x, layout.pointAreaY, selected ? 7 * ui : 5 * ui, 0, Math.PI * 2);
        ctx.fill();
        if (selected) {
          ctx.strokeStyle = '#8f2f27';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.font = `${Math.round(14 * ui)}px 'Raleway', system-ui, -apple-system, sans-serif`;
        const labelWidth = ctx.measureText(point.title).width;
        if (selected || x - lastPointLabelX > labelWidth / 2 + 24) {
          ctx.fillStyle = '#3f372f';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillText(point.title, x, layout.pointAreaY - 8);
          lastPointLabelX = x;
        }
      }
    } else {
      const axisX = layout.axisX;
      ctx.strokeStyle = '#6b6258';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(axisX + 0.5, VERTICAL_TOP - 24);
      ctx.lineTo(axisX + 0.5, height - VERTICAL_BOTTOM);
      ctx.stroke();

      let lastTickLabelY = -Infinity;
      for (const tick of ticks) {
        const y = Math.round(z(new Date(tick.ms))) + 0.5;
        if (y < VERTICAL_TOP - 30 || y > height - VERTICAL_BOTTOM + 30) continue;
        ctx.strokeStyle = tick.major ? '#8b8176' : '#c9c0b3';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(axisX - (tick.major ? 10 : 6), y);
        ctx.lineTo(axisX + (tick.major ? 10 : 6), y);
        ctx.stroke();

        ctx.font = tick.major
          ? `${Math.round(13 * ui)}px 'Raleway', system-ui, -apple-system, sans-serif`
          : `${Math.round(11 * ui)}px 'Raleway', system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const labelH = tick.major ? 14 : 12;
        if (y - lastTickLabelY < labelH + 8) continue;
        ctx.fillStyle = '#4f473f';
        ctx.fillText(tick.label, axisX - 14, y);
        lastTickLabelY = y;
      }

      const eraLayout = layoutEras(eras);
      for (const item of eraLayout.items) {
        const y1 = z(new Date(item.startMs));
        const y2 = z(new Date(item.endMs));
        if (y2 < VERTICAL_TOP || y1 > height - VERTICAL_BOTTOM) continue;
        const x = layout.eraLeft + item.lane * (ERA_HEIGHT + ERA_GAP);
        const h = Math.max(2, y2 - y1);
        const selected = item.era.id === selectedEraId;
        ctx.fillStyle = selected ? '#cbb58f' : '#d8cbb8';
        ctx.strokeStyle = selected ? '#7a5a2f' : '#8f7f6a';
        ctx.lineWidth = 1;
        drawRoundedRect(ctx, x, y1, ERA_HEIGHT, h, 6);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y1 + 8, ERA_HEIGHT, Math.max(0, h - 16));
        ctx.clip();
        ctx.fillStyle = '#3f372f';
        ctx.font = `${Math.round(13 * ui)}px 'Raleway', system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.translate(x + ERA_HEIGHT / 2, y1 + h / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(item.era.title, 0, 0.5);
        ctx.restore();
      }

      let lastPointLabelY = -Infinity;
      for (const point of pointEvents) {
        const y = Math.round(z(new Date(isoToTimestampMs(point.date)))) + 0.5;
        if (y < VERTICAL_TOP - 20 || y > height - VERTICAL_BOTTOM + 20) continue;
        ctx.strokeStyle = '#b8aa98';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(axisX + 12, y);
        ctx.lineTo(axisX + 28, y);
        ctx.stroke();

        const selected = point.id === selectedPointId;
        ctx.fillStyle = selected ? '#8f2f27' : '#a44a3f';
        ctx.beginPath();
        ctx.arc(axisX + 34, y, selected ? 6 * ui : 4.5 * ui, 0, Math.PI * 2);
        ctx.fill();
        if (selected) {
          ctx.strokeStyle = '#8f2f27';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        ctx.font = `${Math.round(13 * ui)}px 'Raleway', system-ui, -apple-system, sans-serif`;
        if (selected || y - lastPointLabelY > 18) {
          ctx.fillStyle = '#3f372f';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          const maxW = Math.max(40, axisX - 24);
          const words = point.title.split(/\s+/);
          let line = '';
          const lines = [];
          for (const word of words) {
            const test = line ? line + ' ' + word : word;
            if (ctx.measureText(test).width > maxW && line) {
              lines.push(line);
              line = word;
            } else {
              line = test;
            }
          }
          if (line) lines.push(line);
          const drawLines = lines.slice(0, 2);
          if (lines.length > 2) {
            let last = drawLines[1];
            while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
            drawLines[1] = last.trimEnd() + '…';
          }
          const lineH = Math.round(15 * ui);
          const startY = y - ((drawLines.length - 1) * lineH) / 2;
          for (let i = 0; i < drawLines.length; i++) {
            ctx.fillText(drawLines[i], axisX - 18, startY + i * lineH);
          }
          lastPointLabelY = y + (drawLines.length > 1 ? lineH / 2 : 0);
        }
      }
    }

    if (pointEvents.length === 0 && eras.length === 0) {
      ctx.fillStyle = '#6b6258';
      ctx.font = `${Math.round(18 * ui)}px 'Raleway', system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No timeline events yet.', width / 2, height / 2);
    }
  }

  function drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
  ): void {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  $effect(() => {
    const target = container ?? canvas;
    if (!target) return;
    resize();
    const observer = new ResizeObserver(() => {
      resize();
    });
    observer.observe(target);
    window.addEventListener('resize', resize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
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
      draw();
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
    const typing = !!target && (
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable
    );

    if (typing) {
      if (event.key === 'Escape' && target === searchInput) {
        searchInput?.blur();
      }
      return;
    }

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

  function handleCanvasClick(event: MouseEvent): void {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const layout = getLayout(width, height);
    const domainSpan = Math.max(lastScaleDomainMax - lastScaleDomainMin, 1);
    const rangeSpan = Math.max(lastRangeMax - lastRangeMin, 1);

    if (!layout.vertical) {
      // Check points first (small targets)
      let closestPoint: PointEvent | null = null;
      let closestDist = Infinity;
      for (const point of pointEvents) {
        const px =
          lastRangeMin +
          ((isoToTimestampMs(point.date) - lastScaleDomainMin) / domainSpan) * rangeSpan;
        const dx = Math.abs(px - x);
        const dotDist = Math.sqrt(dx * dx + Math.abs(layout.pointAreaY - y) * Math.abs(layout.pointAreaY - y));
        const inDot = dotDist < 14;
        const inLabel = dx < 70 && y >= layout.pointAreaY - 34 && y <= layout.pointAreaY + 10;
        if ((inDot || inLabel) && dx < closestDist) {
          closestDist = dx;
          closestPoint = point;
        }
      }
      if (closestPoint) {
        selectedPointId = closestPoint.id;
        selectedEraId = null;
        return;
      }

      // Check eras
      const eraLayout = layoutEras(eras);
      for (const item of eraLayout.items) {
        const x1 = lastRangeMin + ((item.startMs - lastScaleDomainMin) / domainSpan) * rangeSpan;
        const x2 = lastRangeMin + ((item.endMs - lastScaleDomainMin) / domainSpan) * rangeSpan;
        const y1 = layout.eraTop + item.lane * (ERA_HEIGHT + ERA_GAP);
        const y2 = y1 + ERA_HEIGHT;
        if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
          selectedEraId = item.era.id;
          selectedPointId = null;
          return;
        }
      }
    } else {
      const axisX = layout.axisX;
      // Check points
      let closestPoint: PointEvent | null = null;
      let closestDist = Infinity;
      for (const point of pointEvents) {
        const py =
          lastRangeMin +
          ((isoToTimestampMs(point.date) - lastScaleDomainMin) / domainSpan) * rangeSpan;
        const dy = Math.abs(py - y);
        const dxDot = Math.abs(axisX + 34 - x);
        const dyDot = Math.abs(py - y);
        const inDot = Math.sqrt(dxDot * dxDot + dyDot * dyDot) < 14;
        const inLabel = x <= axisX + 10 && x >= Math.max(0, axisX - 140) && dy < 20;
        if ((inDot || inLabel) && dy < closestDist) {
          closestDist = dy;
          closestPoint = point;
        }
      }
      if (closestPoint) {
        selectedPointId = closestPoint.id;
        selectedEraId = null;
        return;
      }

      // Check eras
      const eraLayout = layoutEras(eras);
      for (const item of eraLayout.items) {
        const y1 = lastRangeMin + ((item.startMs - lastScaleDomainMin) / domainSpan) * rangeSpan;
        const y2 = lastRangeMin + ((item.endMs - lastScaleDomainMin) / domainSpan) * rangeSpan;
        const x1 = layout.eraLeft + item.lane * (ERA_HEIGHT + ERA_GAP);
        const x2 = x1 + ERA_HEIGHT;
        if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
          selectedEraId = item.era.id;
          selectedPointId = null;
          return;
        }
      }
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

  function formatRangeLabel(ms: number): string {
    const d = new Date(ms);
    const y = d.getUTCFullYear();
    const label = Math.abs(y).toString().padStart(4, '0');
    return y < 0 ? `${label} BCE` : label;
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

<svelte:window onkeydown={handleWindowKeydown} onresize={resize} />

<div class="hv-timeline" bind:this={container}>
  <div class="hv-timeline__controls">
    <div class="hv-timeline__controls-left"></div>
    <div class="hv-timeline__controls-center">
      <label class="hv-timeline__search" aria-label="Search timeline">
        <svg class="hv-timeline__search-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8" />
          <path d="M16 16l4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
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
        <button type="button" class="hv-timeline__control hv-timeline__control--settings hv-timeline__control--mobile-only" onclick={onSettings} aria-label="Settings" title="Settings">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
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
          <path d="M16 16l4.2 4.2M8 11h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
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
          <path d="M16 16l4.2 4.2M11 8v6M8 11h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      </button>
      <button type="button" class="hv-timeline__control hv-timeline__control--desktop-only" onclick={fit} aria-label="Fit to view" title="Fit to view">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4M8 12h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      {#if onSettings}
        <button type="button" class="hv-timeline__control hv-timeline__control--desktop-only" onclick={onSettings} aria-label="Settings" title="Settings">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </button>
      {/if}
    </div>
  </div>

  <button type="button" class="hv-timeline__control hv-timeline__fit-float" onclick={fit} aria-label="Fit to view" title="Fit to view">
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4M8 12h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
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
      <span class="hv-timeline__status-item"><strong>{visibleRange.start}</strong> to <strong>{visibleRange.end}</strong></span>
      <span class="hv-timeline__status-sep">·</span>
      <span class="hv-timeline__status-item">{visibleRange.pointCount} events</span>
      <span class="hv-timeline__status-sep">·</span>
      <span class="hv-timeline__status-item">{visibleRange.eraCount} eras</span>
      <span class="hv-timeline__status-sep">·</span>
      <span class="hv-timeline__status-item hv-timeline__status-item--muted">
        {selectedPoint ? `Selected: ${selectedPoint.title}` : selectedEra ? `Selected: ${selectedEra.title}` : 'Click an event or era for details'}
      </span>
    </div>
    {#if title}
      <div class="hv-timeline__status-title" title={title}>{title}</div>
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

    @media (max-width: 700px) {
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
        bottom: 56px;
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

    @media (max-width: 700px) {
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

