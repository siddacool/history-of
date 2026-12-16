import timelineJson from '#lib/events/resources/timeline.json';
import { getTimelineSourceConfig, parseTimelineData } from '#lib/events';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = () => {
  const timeline = parseTimelineData(timelineJson);
  const source = getTimelineSourceConfig();

  return {
    timeline,
    sourceLabel:
      source.mode === 'local'
        ? 'Bundled JSON (local dev)'
        : source.mode === 'github'
          ? `GitHub (${source.github.owner}/${source.github.repo || 'not configured'})`
          : source.readUrl || 'Remote API',
    sourceMode: source.mode,
    isDev: import.meta.env.DEV,
  };
};
