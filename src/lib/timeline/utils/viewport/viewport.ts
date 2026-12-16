import { isoToTimestampMs } from '#lib/events';
import type { EraEvent, PointEvent } from '#lib/events';
import { getDomainBounds, padDomain } from '../scale';
import type { TimelineLayoutMetrics, TimelineOrientation } from '../../types';

export const PADDING_X = 56;
export const PADDING_Y = 56;
export const VERTICAL_TOP = 110;
export const VERTICAL_BOTTOM = 36;
export const ERA_HEIGHT = 28;
export const ERA_GAP = 10;
export const MOBILE_BP = 700;

export function isVerticalMode(width: number): boolean {
  return width < MOBILE_BP;
}

export function getOrientation(width: number): TimelineOrientation {
  return isVerticalMode(width) ? 'vertical' : 'horizontal';
}

export function getLayout(width: number, height: number): TimelineLayoutMetrics {
  const vertical = isVerticalMode(width);
  if (vertical) {
    const axisX = Math.round(width * 0.46);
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
  const axisY = Math.max(140, Math.round(height * 0.44));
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

export function getPaddedDomain(
  pointEvents: PointEvent[],
  eras: EraEvent[],
): {
  minMs: number;
  maxMs: number;
} {
  const timestamps: number[] = [];
  for (const point of pointEvents) timestamps.push(isoToTimestampMs(point.date));
  for (const era of eras) {
    timestamps.push(isoToTimestampMs(era.start));
    timestamps.push(isoToTimestampMs(era.end));
  }
  const bounds = getDomainBounds(timestamps);
  return padDomain(bounds.minMs, bounds.maxMs, 0.08);
}

export function getRangeForLayout(
  width: number,
  height: number,
  vertical: boolean,
): [number, number] {
  return vertical
    ? [VERTICAL_TOP, Math.max(VERTICAL_TOP + 1, height - VERTICAL_BOTTOM)]
    : [PADDING_X, Math.max(PADDING_X + 1, width - PADDING_X)];
}

export function formatRangeLabel(ms: number): string {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const label = Math.abs(y).toString().padStart(4, '0');
  return y < 0 ? `${label} BCE` : label;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
