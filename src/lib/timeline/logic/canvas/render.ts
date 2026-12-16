import { isoToTimestampMs } from '#lib/events';
import type { EraEvent, PointEvent } from '#lib/events';
import { layoutEras } from '../../utils/layout';
import { layoutHorizontalPointLabels, layoutVerticalPointLabels } from '../../utils/label-layout';
import { getTimelineTicks } from '../../utils/scale';
import {
  ERA_GAP,
  ERA_HEIGHT,
  PADDING_X,
  VERTICAL_BOTTOM,
  VERTICAL_TOP,
} from '../../utils/viewport';
import type { TimelineLayoutMetrics, TimelineTheme } from '../../types';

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
  /** Current zoom scale (1 = default). Used for label priority/declutter. */
  zoomK?: number;
  /** Focused era id (dims non-focused content). */
  focusedEraId?: string | null;
  comparePointId?: string | null;
  compareEraId?: string | null;
  comparePointIds?: string[];
  compareEraIds?: string[];
  selectionPulse?: number;
  showGrid?: boolean;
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
    zoomK = 1,
    focusedEraId = null,
    comparePointId = null,
    compareEraId = null,
    comparePointIds = [],
    compareEraIds = [],
    selectionPulse = 0,
    showGrid = true,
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
      height,
      layout,
      ticks,
      pointEvents,
      eras,
      uiScale,
      theme,
      selectedPointId,
      selectedEraId,
      zoomK,
      focusedEraId,
      comparePointId,
      compareEraId,
      comparePointIds,
      compareEraIds,
      selectionPulse,
      showGrid,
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
      zoomK,
      focusedEraId,
      comparePointId,
      compareEraId,
      comparePointIds,
      compareEraIds,
      selectionPulse,
      showGrid,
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

interface Cluster<T> {
  x: number;
  y: number;
  items: T[];
}
function clusterByPixel<T>(items: T[], getPos: (t: T) => number, threshold: number): Cluster<T>[] {
  const sorted = [...items].sort((a, b) => getPos(a) - getPos(b));
  const out: Cluster<T>[] = [];
  for (const it of sorted) {
    const p = getPos(it);
    const last = out[out.length - 1];
    if (last && Math.abs(p - last.x) <= threshold) {
      last.items.push(it);
      last.x = (last.x * (last.items.length - 1) + p) / last.items.length;
    } else out.push({ x: p, y: 0, items: [it] });
  }
  return out;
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
  zoomK: number;
  focusedEraId: string | null;
  comparePointId: string | null;
  compareEraId: string | null;
  comparePointIds: string[];
  compareEraIds: string[];
  selectionPulse: number;
  showGrid: boolean;
  timeToPixel: (ms: number) => number;
  rangeMin: number;
  rangeMax: number;
}

function drawHorizontal(args: DrawArgs): void {
  const {
    ctx,
    width,
    height = 0,
    layout,
    ticks,
    pointEvents,
    eras,
    uiScale,
    theme,
    selectedPointId,
    selectedEraId,
    zoomK,
    focusedEraId,
    comparePointId,
    compareEraId,
    comparePointIds,
    compareEraIds,
    selectionPulse,
    showGrid,
    timeToPixel,
  } = args;
  const axisY = layout.axisY;
  const focusedEra = focusedEraId ? (eras.find((e) => e.id === focusedEraId) ?? null) : null;
  const focusedStart = focusedEra ? isoToTimestampMs(focusedEra.start) : null;
  const focusedEnd = focusedEra ? isoToTimestampMs(focusedEra.end) : null;

  // subtle gridlines
  if (showGrid) {
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    for (const tick of ticks) {
      if (!tick.major) continue;
      const x = Math.round(timeToPixel(tick.ms)) + 0.5;
      if (x < PADDING_X - 40 || x > width - PADDING_X + 40) continue;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
  }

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
    const dimmed = !!focusedEra && item.era.id !== focusedEra.id;
    ctx.globalAlpha = dimmed ? 0.2 : 1;
    const baseColor = item.era.color || (selected ? theme.eraFillSelected : theme.eraFill);
    ctx.fillStyle = baseColor;
    ctx.strokeStyle = selected
      ? theme.eraStrokeSelected
      : item.era.color
        ? theme.eraStroke
        : theme.eraStroke;
    ctx.lineWidth = selected ? 2 : 1;
    drawRoundedRect(ctx, x1, y, w, ERA_HEIGHT, 6);
    ctx.fill();
    ctx.stroke();
    if (selected) {
      ctx.save();
      ctx.strokeStyle = theme.eraStrokeSelected;
      ctx.globalAlpha = (dimmed ? 0.2 : 1) * 0.35;
      ctx.lineWidth = 6;
      drawRoundedRect(ctx, x1, y, w, ERA_HEIGHT, 6);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = dimmed ? 0.2 : 1;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(x1 + 8, y, Math.max(0, w - 16), ERA_HEIGHT);
    ctx.clip();
    ctx.fillStyle = theme.eraLabel;
    ctx.font = `${selected ? 600 : 500} ${Math.round(15 * uiScale)}px ${theme.fontFamily}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.era.title, x1 + 10, y + ERA_HEIGHT / 2 + 0.5);
    ctx.restore();
  }

  const visiblePoints = pointEvents.filter((point) => {
    const x = timeToPixel(isoToTimestampMs(point.date));
    return x >= PADDING_X - 20 && x <= width - PADDING_X + 20;
  });
  const pointFont = `${Math.round(14 * uiScale)}px ${theme.fontFamily}`;
  ctx.font = pointFont;
  const priorityIds = new Set<string>(selectedPointId ? [selectedPointId] : []);
  const maxLanes = zoomK < 0.7 ? 2 : zoomK < 1.4 ? 3 : zoomK < 2.5 ? 4 : 6;
  const pointLabelLayout = layoutHorizontalPointLabels({
    items: visiblePoints,
    getId: (p) => p.id,
    getPosition: (p) => timeToPixel(isoToTimestampMs(p.date)),
    getLabel: (p) => p.title,
    measureText: (label) => ctx.measureText(label).width,
    fontHeight: Math.round(14 * uiScale),
    maxLanes,
    priorityIds,
  });

  for (const placed of pointLabelLayout.items) {
    if (placed.hidden) continue;
    const point = placed.item;
    const isSelected = point.id === selectedPointId;
    const pms = isoToTimestampMs(point.date);
    const dimmed =
      !!focusedEra &&
      (focusedStart == null || focusedEnd == null || pms < focusedStart || pms > focusedEnd);
    ctx.globalAlpha = dimmed ? 0.2 : 1;
    const x = Math.round(timeToPixel(pms)) + 0.5;
    const laneY = layout.pointAreaY - 10 - placed.lane * (placed.height + 6);
    const labelBottom = laneY;

    ctx.strokeStyle = isSelected ? theme.pointSelected : theme.pointConnector;
    ctx.lineWidth = isSelected ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(x, axisY);
    ctx.lineTo(x, labelBottom + 2);
    ctx.stroke();

    ctx.fillStyle = isSelected ? theme.pointSelected : theme.label;
    ctx.font = isSelected ? `600 ${Math.round(14 * uiScale)}px ${theme.fontFamily}` : pointFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(point.title, x, laneY);
    ctx.globalAlpha = 1;
  }

  const clusterThreshold = zoomK < 0.8 ? 14 : zoomK < 1.5 ? 10 : 6;
  const pointClusters = clusterByPixel(
    visiblePoints,
    (p) => timeToPixel(isoToTimestampMs(p.date)),
    clusterThreshold,
  );
  for (const cluster of pointClusters) {
    const clusterHasSelected = cluster.items.some((p) => p.id === selectedPointId);
    const rep = clusterHasSelected
      ? (cluster.items.find((p) => p.id === selectedPointId) ?? cluster.items[0])
      : cluster.items[0];
    const pms = isoToTimestampMs(rep.date);
    const dimmed =
      !!focusedEra &&
      (focusedStart == null || focusedEnd == null || pms < focusedStart || pms > focusedEnd);
    ctx.globalAlpha = dimmed ? 0.2 : 1;
    const cx = Math.round(cluster.x);
    const selected = clusterHasSelected;
    const radius =
      (selected ? 6 : 4.5) * uiScale +
      (cluster.items.length > 1 ? Math.min(4, cluster.items.length * 0.4) : 0);
    ctx.fillStyle = selected ? theme.pointSelected : theme.point;
    ctx.beginPath();
    ctx.arc(cx, axisY, radius, 0, Math.PI * 2);
    ctx.fill();
    if ('important' in rep && (rep as { important?: boolean }).important) {
      ctx.strokeStyle = selected ? theme.pointSelected : theme.point;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, axisY, radius + 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    if ('bookmarked' in rep && (rep as { bookmarked?: boolean }).bookmarked) {
      ctx.fillStyle = theme.background;
      ctx.beginPath();
      ctx.arc(cx, axisY, Math.max(1.5, radius - 2), 0, Math.PI * 2);
      ctx.fill();
    }
    if (selected) {
      ctx.strokeStyle = theme.pointSelected;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, axisY, radius, 0, Math.PI * 2);
      ctx.stroke();
      if (selectionPulse > 0) {
        ctx.globalAlpha = (dimmed ? 0.2 : 1) * (0.25 + (1 - selectionPulse) * 0.2);
        ctx.beginPath();
        ctx.arc(cx, axisY, radius + 4 + selectionPulse * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = dimmed ? 0.2 : 1;
      }
    }
    if (cluster.items.length > 1) {
      ctx.fillStyle = theme.background;
      ctx.font = `${Math.round(9 * uiScale)}px ${theme.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(cluster.items.length), cx, axisY + 0.5);
    }
    ctx.globalAlpha = 1;
  }

  // compare ghost
  const cmpPointIds = new Set([...(comparePointId ? [comparePointId] : []), ...comparePointIds]);
  const cmpEraIds = new Set([...(compareEraId ? [compareEraId] : []), ...compareEraIds]);
  for (const id of cmpPointIds) {
    if (id === selectedPointId) continue;
    const p = pointEvents.find((x) => x.id === id);
    if (!p) continue;
    const x = Math.round(timeToPixel(isoToTimestampMs(p.date))) + 0.5;
    ctx.save();
    ctx.strokeStyle = theme.pointSelected;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, axisY);
    ctx.lineTo(x, layout.pointAreaY - 8);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(x, axisY, 7 * uiScale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const id of cmpEraIds) {
    if (id === selectedEraId) continue;
    const e = eras.find((x) => x.id === id);
    if (!e) continue;
    const x1 = timeToPixel(isoToTimestampMs(e.start));
    const x2 = timeToPixel(isoToTimestampMs(e.end));
    ctx.save();
    ctx.strokeStyle = theme.eraStrokeSelected;
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x1, layout.eraTop, Math.max(2, x2 - x1), ERA_HEIGHT);
    ctx.restore();
  }
}

function drawVertical(args: DrawArgs): void {
  const {
    ctx,
    width,
    height = 0,
    layout,
    ticks,
    pointEvents,
    eras,
    uiScale,
    theme,
    selectedPointId,
    selectedEraId,
    zoomK,
    focusedEraId,
    comparePointId,
    compareEraId,
    comparePointIds,
    compareEraIds,
    selectionPulse,
    showGrid,
    timeToPixel,
  } = args;
  const axisX = layout.axisX;
  const focusedEra = focusedEraId ? (eras.find((e) => e.id === focusedEraId) ?? null) : null;
  const focusedStart = focusedEra ? isoToTimestampMs(focusedEra.start) : null;
  const focusedEnd = focusedEra ? isoToTimestampMs(focusedEra.end) : null;

  // subtle gridlines
  if (showGrid) {
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    for (const tick of ticks) {
      if (!tick.major) continue;
      const y = Math.round(timeToPixel(tick.ms)) + 0.5;
      if (y < VERTICAL_TOP - 30 || y > height - VERTICAL_BOTTOM + 30) continue;
      ctx.beginPath();
      ctx.moveTo(12, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
  }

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
    const dimmed = !!focusedEra && item.era.id !== focusedEra.id;
    ctx.globalAlpha = dimmed ? 0.2 : 1;
    const baseColor = item.era.color || (selected ? theme.eraFillSelected : theme.eraFill);
    ctx.fillStyle = baseColor;
    ctx.strokeStyle = selected
      ? theme.eraStrokeSelected
      : item.era.color
        ? theme.eraStroke
        : theme.eraStroke;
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
    ctx.globalAlpha = 1;
  }

  const visiblePoints = pointEvents.filter((point) => {
    const y = timeToPixel(isoToTimestampMs(point.date));
    return y >= VERTICAL_TOP - 20 && y <= height - VERTICAL_BOTTOM + 20;
  });
  const pointFont = `${Math.round(13 * uiScale)}px ${theme.fontFamily}`;
  ctx.font = pointFont;
  const priorityIds = new Set<string>(selectedPointId ? [selectedPointId] : []);
  const maxLanesV = zoomK < 0.8 ? 2 : zoomK < 1.8 ? 3 : 4;
  const pointLabelLayout = layoutVerticalPointLabels({
    items: visiblePoints,
    getId: (p) => p.id,
    getPosition: (p) => timeToPixel(isoToTimestampMs(p.date)),
    getLabel: (p) => p.title,
    measureText: (label) => ctx.measureText(label).width,
    fontHeight: Math.round(14 * uiScale),
    maxLanes: maxLanesV,
    priorityIds,
  });

  for (const placed of pointLabelLayout.items) {
    if (placed.hidden) continue;
    const point = placed.item;
    const pms = isoToTimestampMs(point.date);
    const dimmed =
      !!focusedEra &&
      (focusedStart == null || focusedEnd == null || pms < focusedStart || pms > focusedEnd);
    ctx.globalAlpha = dimmed ? 0.2 : 1;
    const y = Math.round(timeToPixel(pms)) + 0.5;
    const lane = Math.max(0, placed.lane);
    const colWidth = 110;
    const labelX = axisX - 14 - lane * colWidth;
    const maxW = Math.max(40, labelX - 8);
    ctx.strokeStyle = theme.pointConnector;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(axisX, y);
    ctx.lineTo(labelX + 4, y);
    ctx.stroke();

    ctx.fillStyle = theme.label;
    ctx.font = pointFont;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    let label = point.title;
    while (label.length > 1 && ctx.measureText(label).width > maxW) {
      label = label.slice(0, -1);
    }
    if (label !== point.title) label = label.trimEnd() + 'ΓÇª';
    ctx.fillText(label, labelX, y);
    ctx.globalAlpha = 1;
  }

  const clusterThresholdV = zoomK < 0.8 ? 14 : zoomK < 1.5 ? 10 : 6;
  const pointClustersV = clusterByPixel(
    visiblePoints,
    (p) => timeToPixel(isoToTimestampMs(p.date)),
    clusterThresholdV,
  );
  for (const cluster of pointClustersV) {
    const clusterHasSelected = cluster.items.some((p) => p.id === selectedPointId);
    const rep = clusterHasSelected
      ? (cluster.items.find((p) => p.id === selectedPointId) ?? cluster.items[0])
      : cluster.items[0];
    const pms = isoToTimestampMs(rep.date);
    const dimmed =
      !!focusedEra &&
      (focusedStart == null || focusedEnd == null || pms < focusedStart || pms > focusedEnd);
    ctx.globalAlpha = dimmed ? 0.2 : 1;
    const y = Math.round(cluster.x) + 0.5;
    const selected = clusterHasSelected;
    const radius =
      (selected ? 6 : 4.5) * uiScale +
      (cluster.items.length > 1 ? Math.min(4, cluster.items.length * 0.4) : 0);
    ctx.fillStyle = selected ? theme.pointSelected : theme.point;
    ctx.beginPath();
    ctx.arc(axisX, y, radius, 0, Math.PI * 2);
    ctx.fill();
    if ('important' in rep && (rep as { important?: boolean }).important) {
      ctx.strokeStyle = selected ? theme.pointSelected : theme.point;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(axisX, y, radius + 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    if ('bookmarked' in rep && (rep as { bookmarked?: boolean }).bookmarked) {
      ctx.fillStyle = theme.background;
      ctx.beginPath();
      ctx.arc(axisX, y, Math.max(1.5, radius - 2), 0, Math.PI * 2);
      ctx.fill();
    }
    if (selected) {
      ctx.strokeStyle = theme.pointSelected;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      if (selectionPulse > 0) {
        ctx.globalAlpha = (dimmed ? 0.2 : 1) * (0.25 + (1 - selectionPulse) * 0.2);
        ctx.beginPath();
        ctx.arc(axisX, y, radius + 4 + selectionPulse * 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = dimmed ? 0.2 : 1;
      }
    }
    if (cluster.items.length > 1) {
      ctx.fillStyle = theme.background;
      ctx.font = `${Math.round(9 * uiScale)}px ${theme.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(cluster.items.length), axisX, y + 0.5);
    }
    ctx.globalAlpha = 1;
  }

  const cmpPointIds = new Set([...(comparePointId ? [comparePointId] : []), ...comparePointIds]);
  const cmpEraIds = new Set([...(compareEraId ? [compareEraId] : []), ...compareEraIds]);
  for (const id of cmpPointIds) {
    if (id === selectedPointId) continue;
    const p = pointEvents.find((x) => x.id === id);
    if (!p) continue;
    const y = Math.round(timeToPixel(isoToTimestampMs(p.date))) + 0.5;
    ctx.save();
    ctx.strokeStyle = theme.pointSelected;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(axisX, y);
    ctx.lineTo(axisX - 16, y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(axisX, y, 7 * uiScale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const id of cmpEraIds) {
    if (id === selectedEraId) continue;
    const e = eras.find((x) => x.id === id);
    if (!e) continue;
    const y1 = timeToPixel(isoToTimestampMs(e.start));
    const y2 = timeToPixel(isoToTimestampMs(e.end));
    ctx.save();
    ctx.strokeStyle = theme.eraStrokeSelected;
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(layout.eraLeft, y1, ERA_HEIGHT, Math.max(2, y2 - y1));
    ctx.restore();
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
