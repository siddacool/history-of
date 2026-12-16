import { isoToTimestampMs } from '#lib/events';
import type { EraEvent, PointEvent } from '#lib/events';
import { layoutEras } from '../layout';
import { ERA_GAP, ERA_HEIGHT } from '../viewport';
import type { TimelineHitTarget, TimelineLayoutMetrics } from '../../types';

interface HitTestArgs {
  x: number;
  y: number;
  layout: TimelineLayoutMetrics;
  pointEvents: PointEvent[];
  eras: EraEvent[];
  domainMinMs: number;
  domainMaxMs: number;
  rangeMin: number;
  rangeMax: number;
}

export function hitTestTimeline(args: HitTestArgs): TimelineHitTarget | null {
  const { x, y, layout, pointEvents, eras, domainMinMs, domainMaxMs, rangeMin, rangeMax } = args;
  const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
  const rangeSpan = Math.max(rangeMax - rangeMin, 1);

  if (!layout.vertical) {
    // 1) Point dots (most precise)
    let closestPointDot: PointEvent | null = null;
    let closestDotDist = Infinity;
    for (const point of pointEvents) {
      const px = rangeMin + ((isoToTimestampMs(point.date) - domainMinMs) / domainSpan) * rangeSpan;
      const dx = Math.abs(px - x);
      const dotDist = Math.sqrt(
        dx * dx + Math.abs(layout.pointAreaY - y) * Math.abs(layout.pointAreaY - y),
      );
      if (dotDist < 14 && dx < closestDotDist) {
        closestDotDist = dx;
        closestPointDot = point;
      }
    }
    if (closestPointDot) return { kind: 'point', id: closestPointDot.id };

    // 2) Eras (before broad point-label band so eras remain clickable)
    const eraLayout = layoutEras(eras);
    for (const item of eraLayout.items) {
      const x1 = rangeMin + ((item.startMs - domainMinMs) / domainSpan) * rangeSpan;
      const x2 = rangeMin + ((item.endMs - domainMinMs) / domainSpan) * rangeSpan;
      const y1 = layout.eraTop + item.lane * (ERA_HEIGHT + ERA_GAP);
      const y2 = y1 + ERA_HEIGHT;
      if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
        return { kind: 'era', id: item.era.id };
      }
    }

    // 3) Point labels (generous band)
    let closestPointLabel: PointEvent | null = null;
    let closestLabelDist = Infinity;
    for (const point of pointEvents) {
      const px = rangeMin + ((isoToTimestampMs(point.date) - domainMinMs) / domainSpan) * rangeSpan;
      const dx = Math.abs(px - x);
      const inLabel = dx < 80 && y >= layout.pointAreaY - 140 && y <= layout.pointAreaY - 8;
      if (inLabel && dx < closestLabelDist) {
        closestLabelDist = dx;
        closestPointLabel = point;
      }
    }
    if (closestPointLabel) return { kind: 'point', id: closestPointLabel.id };
  } else {
    const axisX = layout.axisX;
    let closestPoint: PointEvent | null = null;
    let closestDist = Infinity;
    for (const point of pointEvents) {
      const py = rangeMin + ((isoToTimestampMs(point.date) - domainMinMs) / domainSpan) * rangeSpan;
      const dy = Math.abs(py - y);
      const dxDot = Math.abs(axisX - x);
      const dyDot = Math.abs(py - y);
      const inDotAxis = Math.sqrt(dxDot * dxDot + dyDot * dyDot) < 14;
      const inDotOld = Math.sqrt(Math.abs(axisX + 34 - x) ** 2 + dyDot * dyDot) < 14;
      const inDot = inDotAxis || inDotOld;
      const inLabel = x <= axisX + 10 && x >= Math.max(0, axisX - 360) && dy < 20;
      if ((inDot || inLabel) && dy < closestDist) {
        closestDist = dy;
        closestPoint = point;
      }
    }
    if (closestPoint) return { kind: 'point', id: closestPoint.id };

    const eraLayout = layoutEras(eras);
    for (const item of eraLayout.items) {
      const y1 = rangeMin + ((item.startMs - domainMinMs) / domainSpan) * rangeSpan;
      const y2 = rangeMin + ((item.endMs - domainMinMs) / domainSpan) * rangeSpan;
      const x1 = layout.eraLeft + item.lane * (ERA_HEIGHT + ERA_GAP);
      const x2 = x1 + ERA_HEIGHT;
      if (x >= x1 && x <= x2 && y >= y1 && y <= y2) {
        return { kind: 'era', id: item.era.id };
      }
    }
  }

  return null;
}
