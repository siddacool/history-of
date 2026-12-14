<script module lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';

  export interface TimelineProps {
    pointEvents: PointEvent[];
    eras: EraEvent[];
  }
</script>

<script lang="ts">
  import { isoToTimestampMs } from '#lib/events';
  import { scaleUtc } from 'd3-scale';
  import { select } from 'd3-selection';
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

  let { pointEvents, eras }: TimelineProps = $props();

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
  const AXIS_Y = 170;
  const ERA_TOP = 206;
  const ERA_HEIGHT = 28;
  const ERA_GAP = 10;
  const POINT_AREA_Y = 128;

  function getBaseScale() {
    const timestamps: number[] = [];
    for (const point of pointEvents) timestamps.push(isoToTimestampMs(point.date));
    for (const era of eras) {
      timestamps.push(isoToTimestampMs(era.start));
      timestamps.push(isoToTimestampMs(era.end));
    }
    const bounds = getDomainBounds(timestamps);
    const padded = padDomain(bounds.minMs, bounds.maxMs, 0.08);
    return scaleUtc()
      .domain([new Date(padded.minMs), new Date(padded.maxMs)])
      .range([PADDING_X, Math.max(PADDING_X + 1, width - PADDING_X)]);
  }

  function resize(): void {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect.width));
    height = Math.max(320, Math.floor(rect.height));
  }

  function draw(): void {
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const base = getBaseScale();
    const z = transform.rescaleX(base);
    const [d0, d1] = z.domain();
    const domainMinMs = d0.getTime();
    const domainMaxMs = d1.getTime();
    lastScaleDomainMin = domainMinMs;
    lastScaleDomainMax = domainMaxMs;
    lastRangeMin = PADDING_X;
    lastRangeMax = Math.max(PADDING_X + 1, width - PADDING_X);
    const ticks = getTimelineTicks(domainMinMs, domainMaxMs, Math.max(6, Math.floor(width / 140)));

    ctx.fillStyle = '#f6f1e8';
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = '#6b6258';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PADDING_X, AXIS_Y + 0.5);
    ctx.lineTo(width - PADDING_X, AXIS_Y + 0.5);
    ctx.stroke();

    let lastTickLabelX = -Infinity;
    for (const tick of ticks) {
      const x = Math.round(z(new Date(tick.ms))) + 0.5;
      if (x < PADDING_X - 40 || x > width - PADDING_X + 40) continue;
      ctx.strokeStyle = tick.major ? '#8b8176' : '#c9c0b3';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, AXIS_Y - (tick.major ? 10 : 6));
      ctx.lineTo(x, AXIS_Y + (tick.major ? 10 : 6));
      ctx.stroke();

      ctx.font = tick.major
        ? "12px 'Raleway', system-ui, -apple-system, sans-serif"
        : "11px 'Raleway', system-ui, -apple-system, sans-serif";
      const labelWidth = ctx.measureText(tick.label).width;
      const minGap = tick.major ? 10 : 6;
      if (x - lastTickLabelX < labelWidth / 2 + minGap + 20) continue;
      ctx.fillStyle = '#4f473f';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(tick.label, x, AXIS_Y - 14);
      lastTickLabelX = x;
    }

    const eraLayout = layoutEras(eras);
    for (const item of eraLayout.items) {
      const x1 = z(new Date(item.startMs));
      const x2 = z(new Date(item.endMs));
      if (x2 < PADDING_X || x1 > width - PADDING_X) continue;
      const y = ERA_TOP + item.lane * (ERA_HEIGHT + ERA_GAP);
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
      ctx.font = "13px 'Raleway', system-ui, -apple-system, sans-serif";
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
      ctx.moveTo(x, AXIS_Y - 18);
      ctx.lineTo(x, AXIS_Y - 34);
      ctx.stroke();

      const selected = point.id === selectedPointId;
      ctx.fillStyle = selected ? '#8f2f27' : '#a44a3f';
      ctx.beginPath();
      ctx.arc(x, POINT_AREA_Y, selected ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#8f2f27';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.font = "12px 'Raleway', system-ui, -apple-system, sans-serif";
      const labelWidth = ctx.measureText(point.title).width;
      if (selected || x - lastPointLabelX > labelWidth / 2 + 24) {
        ctx.fillStyle = '#3f372f';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(point.title, x, POINT_AREA_Y - 8);
        lastPointLabelX = x;
      }
    }

    if (pointEvents.length === 0 && eras.length === 0) {
      ctx.fillStyle = '#6b6258';
      ctx.font = "16px 'Raleway', system-ui, -apple-system, sans-serif";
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
    if (!canvas) return;
    resize();
    const observer = new ResizeObserver(() => {
      resize();
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  });

  $effect(() => {
    if (!canvas) return;
    const selection = select(canvas);
    zoomBehavior = zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([0.005, 120])
      .on('zoom', (event: D3ZoomEvent<HTMLCanvasElement, unknown>) => {
        transform = event.transform;
      });
    selection.call(zoomBehavior);
    return () => {
      selection.on('.zoom', null);
    };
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

  function fit(): void {
    if (!canvas || !zoomBehavior) return;
    zoomBehavior.transform(select(canvas), zoomIdentity);
  }

  function handleCanvasClick(event: MouseEvent): void {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const domainSpan = Math.max(lastScaleDomainMax - lastScaleDomainMin, 1);
    const rangeSpan = Math.max(lastRangeMax - lastRangeMin, 1);

    // Check points first (small targets)
    let closestPoint: PointEvent | null = null;
    let closestDist = Infinity;
    for (const point of pointEvents) {
      const px =
        lastRangeMin +
        ((isoToTimestampMs(point.date) - lastScaleDomainMin) / domainSpan) * rangeSpan;
      const dx = px - x;
      const dy = POINT_AREA_Y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 14 && dist < closestDist) {
        closestDist = dist;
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
      const y1 = ERA_TOP + item.lane * (ERA_HEIGHT + ERA_GAP);
      const y2 = y1 + ERA_HEIGHT;
      if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
        selectedEraId = item.era.id;
        selectedPointId = null;
        return;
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

<div class="hv-timeline" bind:this={container}>
  <div class="hv-timeline__controls">
    <button type="button" class="hv-timeline__control" onclick={zoomOut}>-</button>
    <button type="button" class="hv-timeline__control" onclick={zoomIn}>+</button>
    <button type="button" class="hv-timeline__control hv-timeline__control--wide" onclick={fit}>
      Fit
    </button>
  </div>
  <canvas
    bind:this={canvas}
    class="hv-timeline__canvas"
    aria-label="History timeline"
    onclick={handleCanvasClick}
  ></canvas>

  <TimelineDetails {selectedPoint} {selectedEra} onClose={closeDetails} />

  <div class="hv-timeline__statusbar" aria-label="Timeline status">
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
      right: 16px;
      display: flex;
      gap: 8px;
      z-index: 2;
    }

    .hv-timeline__control {
      min-width: 36px;
      height: 36px;
      padding: 0 10px;
      border: 1px solid #b9ac99;
      border-radius: 8px;
      background: #fffaf2;
      color: #3f372f;
      font: inherit;
      cursor: pointer;
    }

    .hv-timeline__control--wide {
      min-width: 52px;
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
      gap: 10px;
      padding: 10px 16px;
      border-top: 1px solid #d8cfbf;
      background: #f1ebe1;
      font-size: 12px;
      color: #5f564d;
      min-height: 40px;
      overflow: hidden;
      white-space: nowrap;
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

