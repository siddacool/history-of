import timelineJson from '#lib/events/data/timeline.json';
import { parseTimelineData } from '#lib/events';
import type { PageLoad } from './$types';

export const load: PageLoad = () => {
  const timeline = parseTimelineData(timelineJson);

  return {
    timeline,
  };
};
