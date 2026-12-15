import { isoToTimestampMs } from '#lib/events';
import type { EraEvent, PointEvent } from '#lib/events';
import { layoutEras } from '../core/layout';
import { getTimelineTicks } from '../core/scale';
import { ERA_GAP, ERA_HEIGHT, PADDING_X, VERTICAL_BOTTOM, VERTICAL_TOP } from '../core/viewport';
import type { TimelineLayoutMetrics, TimelineTheme } from '../core/types';

export interface RenderTimelineArgs {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  layout: TimelineLayoutMetrics;
  pointEvents: PointEvent[];
  eras: EraEvent[];
  domainMinMs: number;
  domainMaxMs: number;
  rangeMin: number;
  rangeMax: number;
  uiScale: number;
  theme: TimelineTheme;
  selectedPointId: string | null;
  selectedEraId: string | null;
  /** Maps a timestamp (ms) to a pixel coordinate on the main axis. */
  timeToPixel: (ms: number) => number;
}

export function renderTimeline(args: RenderTimelineArgs): void {
  const {
    ctx,
    width,
    height,
    layout,
    pointEvents,
    eras,
    domainMinMs,
    domainMaxMs,
    rangeMin,
    rangeMax,
    uiScale,
    theme,
    selectedPointId,
    selectedEraId,
    timeToPixel,
  } = args;
  const vertical = layout.vertical;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = theme.background;
  ctx.fillRect(0, 0, width, height);

  const axisSize = vertical
    ? Math.max(6, Math.floor(height / 120))
    : Math.max(6, Math.floor(width / 140));
  const ticks = getTimelineTicks(domainMinMs, domainMaxMs, axisSize);

  if (!vertical) {
    drawHorizontal({
      ctx,
      width,
      layout,
      ticks,
      pointEvents,
      eras,
      uiScale,
      theme,
      selectedPointId,
      selectedEraId,
      timeToPixel,
      rangeMin,
      rangeMax,
    });
  } else {
    drawVertical({
      ctx,
      width,
      height,
      layout,
      ticks,
      pointEvents,
      eras,
      uiScale,
      theme,
      selectedPointId,
      selectedEraId,
      timeToPixel,
      rangeMin,
      rangeMax,
    });
  }

  if (pointEvents.length === 0 && eras.length === 0) {
    ctx.fillStyle = theme.emptyText;
    ctx.font = `${Math.round(18 * uiScale)}px ${theme.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('No timeline events yet.', width / 2, height / 2);
  }
}

interface DrawArgs {
  ctx: CanvasRenderingContext2D;
  width: number;
  height?: number;
  layout: TimelineLayoutMetrics;
  ticks: ReturnType<typeof getTimelineTicks>;
  pointEvents: PointEvent[];
  eras: EraEvent[];
  uiScale: number;
  theme: TimelineTheme;
  selectedPointId: string | null;
  selectedEraId: string | null;
  timeToPixel: (ms: number) => number;
  rangeMin: number;
  rangeMax: number;
}

function drawHorizontal(args: DrawArgs): void {
  const {
    ctx,
    width,
    layout,
    ticks,
    pointEvents,
    eras,
    uiScale,
    theme,
    selectedPointId,
    selectedEraId,
    timeToPixel,
  } = args;
  const axisY = layout.axisY;

  ctx.strokeStyle = theme.axis;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PADDING_X, axisY + 0.5);
  ctx.lineTo(width - PADDING_X, axisY + 0.5);
  ctx.stroke();

  let lastTickLabelX = -Infinity;
  for (const tick of ticks) {
    const x = Math.round(timeToPixel(tick.ms)) + 0.5;
    if (x < PADDING_X - 40 || x > width - PADDING_X + 40) continue;
    ctx.strokeStyle = tick.major ? theme.tickMajor : theme.tickMinor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, axisY - (tick.major ? 10 : 6));
    ctx.lineTo(x, axisY + (tick.major ? 10 : 6));
    ctx.stroke();

    ctx.font = tick.major
      ? `${Math.round(14 * uiScale)}px ${theme.fontFamily}`
      : `${Math.round(12 * uiScale)}px ${theme.fontFamily}`;
    const labelWidth = ctx.measureText(tick.label).width;
    const minGap = tick.major ? 10 : 6;
    if (x - lastTickLabelX < labelWidth / 2 + minGap + 20) continue;
    ctx.fillStyle = theme.tickLabel;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(tick.label, x, axisY - 14);
    lastTickLabelX = x;
  }

  const eraLayout = layoutEras(eras);
  for (const item of eraLayout.items) {
    const x1 = timeToPixel(item.startMs);
    const x2 = timeToPixel(item.endMs);
    if (x2 < PADDING_X || x1 > width - PADDING_X) continue;
    const y = layout.eraTop + item.lane * (ERA_HEIGHT + ERA_GAP);
    const w = Math.max(2, x2 - x1);
    const selected = item.era.id === selectedEraId;
    ctx.fillStyle = selected ? theme.eraFillSelected : theme.eraFill;
    ctx.strokeStyle = selected ? theme.eraStrokeSelected : theme.eraStroke;
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x1, y, w, ERA_HEIGHT, 6);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.rect(x1 + 8, y, Math.max(0, w - 16), ERA_HEIGHT);
    ctx.clip();
    ctx.fillStyle = theme.eraLabel;
    ctx.font = `${Math.round(15 * uiScale)}px ${theme.fontFamily}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.era.title, x1 + 10, y + ERA_HEIGHT / 2 + 0.5);
    ctx.restore();
  }

  let lastPointLabelX = -Infinity;
  for (const point of pointEvents) {
    const x = Math.round(timeToPixel(isoToTimestampMs(point.date))) + 0.5;
    if (x < PADDING_X - 20 || x > width - PADDING_X + 20) continue;
    ctx.strokeStyle = theme.pointConnector;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, axisY - 18);
    ctx.lineTo(x, axisY - 34);
    ctx.stroke();

    const selected = point.id === selectedPointId;
    ctx.fillStyle = selected ? theme.pointSelected : theme.point;
    ctx.beginPath();
    ctx.arc(x, layout.pointAreaY, selected ? 7 * uiScale : 5 * uiScale, 0, Math.PI * 2);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = theme.pointSelected;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.font = `${Math.round(14 * uiScale)}px ${theme.fontFamily}`;
    const labelWidth = ctx.measureText(point.title).width;
    if (selected || x - lastPointLabelX > labelWidth / 2 + 24) {
      ctx.fillStyle = theme.label;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(point.title, x, layout.pointAreaY - 8);
      lastPointLabelX = x;
    }
  }
}

function drawVertical(args: DrawArgs): void {
  const {
    ctx,
    height = 0,
    layout,
    ticks,
    pointEvents,
    eras,
    uiScale,
    theme,
    selectedPointId,
    selectedEraId,
    timeToPixel,
  } = args;
  const axisX = layout.axisX;

  ctx.strokeStyle = theme.axis;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(axisX + 0.5, VERTICAL_TOP - 24);
  ctx.lineTo(axisX + 0.5, height - VERTICAL_BOTTOM);
  ctx.stroke();

  let lastTickLabelY = -Infinity;
  for (const tick of ticks) {
    const y = Math.round(timeToPixel(tick.ms)) + 0.5;
    if (y < VERTICAL_TOP - 30 || y > height - VERTICAL_BOTTOM + 30) continue;
    ctx.strokeStyle = tick.major ? theme.tickMajor : theme.tickMinor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(axisX - (tick.major ? 10 : 6), y);
    ctx.lineTo(axisX + (tick.major ? 10 : 6), y);
    ctx.stroke();

    ctx.font = tick.major
      ? `${Math.round(13 * uiScale)}px ${theme.fontFamily}`
      : `${Math.round(11 * uiScale)}px ${theme.fontFamily}`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const labelH = tick.major ? 14 : 12;
    if (y - lastTickLabelY < labelH + 8) continue;
    ctx.fillStyle = theme.tickLabel;
    ctx.fillText(tick.label, axisX - 14, y);
    lastTickLabelY = y;
  }

  const eraLayout = layoutEras(eras);
  for (const item of eraLayout.items) {
    const y1 = timeToPixel(item.startMs);
    const y2 = timeToPixel(item.endMs);
    if (y2 < VERTICAL_TOP || y1 > height - VERTICAL_BOTTOM) continue;
    const x = layout.eraLeft + item.lane * (ERA_HEIGHT + ERA_GAP);
    const h = Math.max(2, y2 - y1);
    const selected = item.era.id === selectedEraId;
    ctx.fillStyle = selected ? theme.eraFillSelected : theme.eraFill;
    ctx.strokeStyle = selected ? theme.eraStrokeSelected : theme.eraStroke;
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, x, y1, ERA_HEIGHT, h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y1 + 8, ERA_HEIGHT, Math.max(0, h - 16));
    ctx.clip();
    ctx.fillStyle = theme.eraLabel;
    ctx.font = `${Math.round(13 * uiScale)}px ${theme.fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(x + ERA_HEIGHT / 2, y1 + h / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(item.era.title, 0, 0.5);
    ctx.restore();
  }

  let lastPointLabelY = -Infinity;
  for (const point of pointEvents) {
    const y = Math.round(timeToPixel(isoToTimestampMs(point.date))) + 0.5;
    if (y < VERTICAL_TOP - 20 || y > height - VERTICAL_BOTTOM + 20) continue;
    ctx.strokeStyle = theme.pointConnector;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(axisX + 12, y);
    ctx.lineTo(axisX + 28, y);
    ctx.stroke();

    const selected = point.id === selectedPointId;
    ctx.fillStyle = selected ? theme.pointSelected : theme.point;
    ctx.beginPath();
    ctx.arc(axisX + 34, y, selected ? 6 * uiScale : 4.5 * uiScale, 0, Math.PI * 2);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = theme.pointSelected;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.font = `${Math.round(13 * uiScale)}px ${theme.fontFamily}`;
    if (selected || y - lastPointLabelY > 18) {
      ctx.fillStyle = theme.label;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const maxW = Math.max(40, axisX - 24);
      const words = point.title.split(/\s+/);
      let line = '';
      const lines: string[] = [];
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
        while (last.length > 1 && ctx.measureText(last + '…').width > maxW)
          last = last.slice(0, -1);
        drawLines[1] = last.trimEnd() + '…';
      }
      const lineH = Math.round(15 * uiScale);
      const startY = y - ((drawLines.length - 1) * lineH) / 2;
      for (let i = 0; i < drawLines.length; i++) {
        ctx.fillText(drawLines[i], axisX - 18, startY + i * lineH);
      }
      lastPointLabelY = y + (drawLines.length > 1 ? lineH / 2 : 0);
    }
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
