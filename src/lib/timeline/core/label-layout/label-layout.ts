export interface LabelLayoutItem<T> {
  item: T;
  x: number; // horizontal center position (horizontal mode) or anchor x
  y: number; // horizontal anchor y (point area) or vertical center position
  width: number;
  height: number;
  lane: number;
}

export interface LabelLayoutResult<T> {
  items: Array<LabelLayoutItem<T> & { labelX: number; labelY: number; hidden: boolean }>;
  laneCount: number;
}

export interface LayoutPointLabelsArgs<T> {
  items: T[];
  getId: (item: T) => string;
  getPosition: (item: T) => number; // x in horizontal, y in vertical
  getLabel: (item: T) => string;
  measureText: (label: string) => number;
  fontHeight: number;
  paddingX?: number;
  paddingY?: number;
  gap?: number;
  maxLanes?: number;
  /** Prioritized ids (selected/search matches) should be placed first. */
  priorityIds?: Set<string>;
}

export function layoutHorizontalPointLabels<T>(
  args: LayoutPointLabelsArgs<T>,
): LabelLayoutResult<T> {
  const {
    items,
    getId,
    getPosition,
    getLabel,
    measureText,
    fontHeight,
    paddingX = 6,
    paddingY = 3,
    gap = 8,
    maxLanes = 6,
    priorityIds,
  } = args;

  const sorted = [...items]
    .map((item) => {
      const label = getLabel(item);
      const width = measureText(label) + paddingX * 2;
      const height = fontHeight + paddingY * 2;
      return {
        item,
        id: getId(item),
        x: getPosition(item),
        y: 0,
        width,
        height,
        label,
        priority: priorityIds?.has(getId(item)) ? 1 : 0,
      };
    })
    .sort((a, b) => a.x - b.x);

  const laneEnds: number[] = [];
  const placed: Array<
    LabelLayoutItem<T> & { labelX: number; labelY: number; hidden: boolean; priority: number }
  > = [];

  for (const it of sorted) {
    const left = it.x - it.width / 2;
    const right = it.x + it.width / 2;
    let lane = -1;
    for (let i = 0; i < laneEnds.length; i++) {
      if (left >= laneEnds[i] + gap) {
        lane = i;
        break;
      }
    }
    if (lane === -1 && laneEnds.length < maxLanes) {
      lane = laneEnds.length;
      laneEnds.push(-Infinity);
    }
    if (lane === -1 && it.priority > 0 && laneEnds.length < maxLanes + 1) {
      // allow one extra lane for selected/priority label to avoid overlap
      lane = laneEnds.length;
      laneEnds.push(-Infinity);
    }
    if (lane === -1) {
      placed.push({ ...it, lane: -1, labelX: it.x, labelY: 0, hidden: true });
      continue;
    }
    laneEnds[lane] = right;
    placed.push({ ...it, lane, labelX: it.x, labelY: 0, hidden: false });
  }

  // restore original order for stable rendering? not necessary
  return { items: placed, laneCount: laneEnds.length };
}

export function layoutVerticalPointLabels<T>(args: LayoutPointLabelsArgs<T>): LabelLayoutResult<T> {
  const {
    items,
    getId,
    getPosition,
    getLabel,
    measureText,
    fontHeight,
    paddingX = 6,
    paddingY = 2,
    gap = 6,
    maxLanes = 6,
    priorityIds,
  } = args;

  const sorted = [...items]
    .map((item) => {
      const label = getLabel(item);
      const width = measureText(label) + paddingX * 2;
      const height = fontHeight + paddingY * 2;
      return {
        item,
        id: getId(item),
        x: 0,
        y: getPosition(item),
        width,
        height,
        label,
        priority: priorityIds?.has(getId(item)) ? 1 : 0,
      };
    })
    .sort((a, b) => a.y - b.y);

  const laneEnds: number[] = [];
  const placed: Array<
    LabelLayoutItem<T> & { labelX: number; labelY: number; hidden: boolean; priority: number }
  > = [];
  for (const it of sorted) {
    const top = it.y - it.height / 2;
    const bottom = it.y + it.height / 2;
    let lane = -1;
    for (let i = 0; i < laneEnds.length; i++) {
      if (top >= laneEnds[i] + gap) {
        lane = i;
        break;
      }
    }
    if (lane === -1 && laneEnds.length < maxLanes) {
      lane = laneEnds.length;
      laneEnds.push(-Infinity);
    }
    if (lane === -1 && it.priority > 0 && laneEnds.length < maxLanes + 1) {
      lane = laneEnds.length;
      laneEnds.push(-Infinity);
    }
    if (lane === -1) {
      placed.push({ ...it, lane: -1, labelX: 0, labelY: it.y, hidden: true });
      continue;
    }
    laneEnds[lane] = bottom;
    placed.push({ ...it, lane, labelX: 0, labelY: it.y, hidden: false });
  }
  return { items: placed, laneCount: laneEnds.length };
}
