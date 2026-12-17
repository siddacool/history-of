import { parseTimelineData, type TimelineData, type PointEvent, type EraEvent } from '#lib/events';

export const ADMIN_DRAFT_KEY = 'history-of.admin.draft.v1';

export function saveAdminDraft(pointEvents: PointEvent[], eras: EraEvent[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      ADMIN_DRAFT_KEY,
      JSON.stringify({ pointEvents, eras, savedAt: new Date().toISOString() }),
    );
  } catch {
    // ignore local draft persistence errors
  }
}

export function loadAdminDraft(): TimelineData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ADMIN_DRAFT_KEY);
    if (!raw) return null;
    return parseTimelineData(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function clearAdminDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ADMIN_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
