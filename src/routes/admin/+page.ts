import timelineJson from '#lib/events/data/timeline.json';
import { getTimelineSourceConfig, parseTimelineData } from '#lib/events';
import type { PageLoad } from './$types';

const dev = import.meta.env.DEV;

export const load: PageLoad = () => {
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
    isDev: dev,
  };
};
