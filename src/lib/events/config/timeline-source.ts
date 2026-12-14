const PUBLIC_TIMELINE_SOURCE = import.meta.env.PUBLIC_TIMELINE_SOURCE as string | undefined;
const PUBLIC_TIMELINE_READ_URL = import.meta.env.PUBLIC_TIMELINE_READ_URL as string | undefined;
const PUBLIC_TIMELINE_GITHUB_OWNER = import.meta.env.PUBLIC_TIMELINE_GITHUB_OWNER as
  | string
  | undefined;
const PUBLIC_TIMELINE_GITHUB_REPO = import.meta.env.PUBLIC_TIMELINE_GITHUB_REPO as
  | string
  | undefined;
const PUBLIC_TIMELINE_GITHUB_PATH = import.meta.env.PUBLIC_TIMELINE_GITHUB_PATH as
  | string
  | undefined;
const PUBLIC_TIMELINE_GITHUB_BRANCH = import.meta.env.PUBLIC_TIMELINE_GITHUB_BRANCH as
  | string
  | undefined;

export type TimelineSourceMode = 'local' | 'remote' | 'github';

export interface TimelineSourceConfig {
  mode: TimelineSourceMode;
  readUrl: string;
  github: {
    owner: string;
    repo: string;
    path: string;
    branch: string;
  };
}

const DEFAULT_GITHUB_PATH = 'src/lib/events/data/timeline.json';
const DEFAULT_GITHUB_BRANCH = 'main';

/**
 * Returns the configured timeline data source.
 *
 * - `local`: use bundled JSON for reads and local dev endpoint for writes.
 * - `remote`: read timeline JSON from `PUBLIC_TIMELINE_READ_URL`.
 * - `github`: read/write timeline JSON via GitHub (public raw read, Contents API write).
 */
export function getTimelineSourceConfig(): TimelineSourceConfig {
  const mode = parseMode(PUBLIC_TIMELINE_SOURCE);
  const github = {
    owner: (PUBLIC_TIMELINE_GITHUB_OWNER || '').trim(),
    repo: (PUBLIC_TIMELINE_GITHUB_REPO || '').trim(),
    path: (PUBLIC_TIMELINE_GITHUB_PATH || DEFAULT_GITHUB_PATH).trim() || DEFAULT_GITHUB_PATH,
    branch: (PUBLIC_TIMELINE_GITHUB_BRANCH || DEFAULT_GITHUB_BRANCH).trim() || DEFAULT_GITHUB_BRANCH,
  };

  const readUrl =
    (PUBLIC_TIMELINE_READ_URL || '').trim() || buildDefaultReadUrl(mode, github);

  return { mode, readUrl, github };
}

function parseMode(value: string | undefined): TimelineSourceMode {
  if (value === 'remote' || value === 'github' || value === 'local') return value;
  return 'local';
}

function buildDefaultReadUrl(
  mode: TimelineSourceMode,
  github: TimelineSourceConfig['github'],
): string {
  if (mode === 'github' && github.owner && github.repo) {
    return `https://raw.githubusercontent.com/${encodeURIComponent(github.owner)}/${encodeURIComponent(github.repo)}/${encodeURIComponent(github.branch)}/${github.path
      .split('/')
      .map(encodeURIComponent)
      .join('/')}`;
  }

  return '';
}
