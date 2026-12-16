import timelineJson from '#lib/events/resources/timeline.json';
import { parseTimelineData } from '#lib/events';
import type { PageLoad } from './$types';

export const load: PageLoad = () => {
  return { timeline: parseTimelineData(timelineJson) };
};
