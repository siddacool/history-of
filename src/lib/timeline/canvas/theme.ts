import type { TimelineTheme } from '../core/types';

export const DEFAULT_TIMELINE_THEME: TimelineTheme = {
  background: '#f6f1e8',
  axis: '#6b6258',
  grid: 'rgba(107, 98, 88, 0.10)',
  tickMajor: '#8b8176',
  tickMinor: '#c9c0b3',
  tickLabel: '#4f473f',
  eraFill: '#d8cbb8',
  eraFillSelected: '#cbb58f',
  eraStroke: '#8f7f6a',
  eraStrokeSelected: '#7a5a2f',
  eraLabel: '#3f372f',
  point: '#a44a3f',
  pointSelected: '#8f2f27',
  pointConnector: '#b8aa98',
  label: '#3f372f',
  emptyText: '#6b6258',
  fontFamily: "'Raleway', system-ui, -apple-system, sans-serif",
};

function cssVar(style: CSSStyleDeclaration, name: string, fallback: string): string {
  const value = style.getPropertyValue(name).trim();
  return value || fallback;
}

export function readTimelineThemeFromCss(el: HTMLElement): TimelineTheme {
  const style = getComputedStyle(el);
  return {
    background: cssVar(style, '--timeline-bg', DEFAULT_TIMELINE_THEME.background),
    axis: cssVar(style, '--timeline-axis', DEFAULT_TIMELINE_THEME.axis),
    grid: cssVar(style, '--timeline-grid', DEFAULT_TIMELINE_THEME.grid),
    tickMajor: cssVar(style, '--timeline-tick-major', DEFAULT_TIMELINE_THEME.tickMajor),
    tickMinor: cssVar(style, '--timeline-tick-minor', DEFAULT_TIMELINE_THEME.tickMinor),
    tickLabel: cssVar(style, '--timeline-tick-label', DEFAULT_TIMELINE_THEME.tickLabel),
    eraFill: cssVar(style, '--timeline-era-fill', DEFAULT_TIMELINE_THEME.eraFill),
    eraFillSelected: cssVar(
      style,
      '--timeline-era-fill-selected',
      DEFAULT_TIMELINE_THEME.eraFillSelected,
    ),
    eraStroke: cssVar(style, '--timeline-era-stroke', DEFAULT_TIMELINE_THEME.eraStroke),
    eraStrokeSelected: cssVar(
      style,
      '--timeline-era-stroke-selected',
      DEFAULT_TIMELINE_THEME.eraStrokeSelected,
    ),
    eraLabel: cssVar(style, '--timeline-era-label', DEFAULT_TIMELINE_THEME.eraLabel),
    point: cssVar(style, '--timeline-point', DEFAULT_TIMELINE_THEME.point),
    pointSelected: cssVar(style, '--timeline-point-selected', DEFAULT_TIMELINE_THEME.pointSelected),
    pointConnector: cssVar(
      style,
      '--timeline-point-connector',
      DEFAULT_TIMELINE_THEME.pointConnector,
    ),
    label: cssVar(style, '--timeline-label', DEFAULT_TIMELINE_THEME.label),
    emptyText: cssVar(style, '--timeline-empty', DEFAULT_TIMELINE_THEME.emptyText),
    fontFamily: DEFAULT_TIMELINE_THEME.fontFamily,
  };
}
