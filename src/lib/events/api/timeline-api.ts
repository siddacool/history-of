import { parseTimelineData } from '../validation/validate-timeline/validate-timeline';
import type { TimelineData } from '../types/timeline-event';
import { getTimelineSourceConfig, type TimelineSourceConfig } from '../config/timeline-source';

export interface TimelineReadResult {
  timeline: TimelineData;
  sourceLabel: string;
}

export interface TimelineSaveResult {
  message: string;
}

const LOCAL_DEV_ENDPOINT = '/__admin/timeline';
const GITHUB_API = 'https://api.github.com';
const ADMIN_TOKEN_STORAGE_KEY = 'history-of.admin.github-token';

/** Returns the configured timeline source. */
export function getTimelineSource(): TimelineSourceConfig {
  return getTimelineSourceConfig();
}

/**
 * Reads timeline data from the configured source.
 * For `local` mode, returns `null` so callers can use bundled JSON.
 */
export async function readTimeline(
  fetchFn: typeof fetch = fetch,
): Promise<TimelineReadResult | null> {
  const config = getTimelineSourceConfig();

  if (config.mode === 'local') {
    return null;
  }

  if (config.mode === 'remote') {
    if (!config.readUrl) {
      throw new Error('PUBLIC_TIMELINE_READ_URL is required when PUBLIC_TIMELINE_SOURCE=remote.');
    }
    const timeline = await fetchTimelineJson(config.readUrl, fetchFn);
    return { timeline, sourceLabel: config.readUrl };
  }

  // github
  const readUrl = config.readUrl || buildGithubRawUrl(config);
  if (!readUrl) {
    throw new Error(
      'GitHub timeline source is missing config. Set PUBLIC_TIMELINE_GITHUB_OWNER and PUBLIC_TIMELINE_GITHUB_REPO.',
    );
  }
  const timeline = await fetchTimelineJson(readUrl, fetchFn);
  return { timeline, sourceLabel: `GitHub (${config.github.owner}/${config.github.repo})` };
}

/**
 * Saves timeline data to the configured admin target.
 *
 * - local dev: writes via Vite dev middleware (`/__admin/timeline`).
 * - github: commits the JSON file via GitHub Contents API using a PAT.
 */
export async function saveTimeline(
  timeline: TimelineData,
  options?: { githubToken?: string; fetchFn?: typeof fetch },
): Promise<TimelineSaveResult> {
  const config = getTimelineSourceConfig();
  const fetchFn = options?.fetchFn ?? fetch;

  if (config.mode === 'github') {
    const token = (options?.githubToken || getStoredAdminToken() || '').trim();
    if (!token) {
      throw new Error(
        'A GitHub token is required to save to GitHub. Enter a token in Admin settings.',
      );
    }
    return saveTimelineToGithub(timeline, config, token, fetchFn);
  }

  // local or remote-read: try local dev endpoint first (works in pnpm dev).
  return saveTimelineToLocalDev(timeline, fetchFn);
}

/** Persists the admin GitHub token in localStorage (admin device only). */
export function storeAdminToken(token: string): void {
  if (typeof localStorage === 'undefined') return;
  const trimmed = token.trim();
  if (!trimmed) {
    localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    return;
  }
  localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, trimmed);
}

/** Reads the admin GitHub token from localStorage. */
export function getStoredAdminToken(): string {
  if (typeof localStorage === 'undefined') return '';
  return localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) ?? '';
}

/** Clears the stored admin GitHub token. */
export function clearStoredAdminToken(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
}

async function fetchTimelineJson(url: string, fetchFn: typeof fetch): Promise<TimelineData> {
  const response = await fetchFn(url, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Failed to load timeline (${response.status}) from ${url}`);
  }

  const json = (await response.json()) as unknown;
  return parseTimelineData(json);
}

async function saveTimelineToLocalDev(
  timeline: TimelineData,
  fetchFn: typeof fetch,
): Promise<TimelineSaveResult> {
  const response = await fetchFn(LOCAL_DEV_ENDPOINT, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(timeline),
  });

  const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!response.ok || !result.ok) {
    throw new Error(
      result.error ??
        `Local save failed (${response.status}). Make sure you are running local dev (pnpm dev).`,
    );
  }

  return { message: 'Saved to src/lib/events/resources/timeline.json' };
}

async function saveTimelineToGithub(
  timeline: TimelineData,
  config: TimelineSourceConfig,
  token: string,
  fetchFn: typeof fetch,
): Promise<TimelineSaveResult> {
  const { owner, repo, path, branch } = config.github;
  if (!owner || !repo) {
    throw new Error(
      'GitHub source requires PUBLIC_TIMELINE_GITHUB_OWNER and PUBLIC_TIMELINE_GITHUB_REPO.',
    );
  }

  const contentsUrl = `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;

  const content = encodeBase64Utf8(JSON.stringify(timeline, null, 2) + '\n');

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const sha = await getGithubFileSha(contentsUrl, branch, token, fetchFn);

    const response = await fetchFn(contentsUrl, {
      method: 'PUT',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      body: JSON.stringify({
        message: `chore: update timeline data`,
        content,
        sha,
        branch,
      }),
    });

    const result = (await response.json().catch(() => ({}))) as {
      content?: { sha?: string };
      message?: string;
    };

    if (response.ok) {
      return { message: `Saved to GitHub (${owner}/${repo}@${branch})` };
    }

    const message = result.message ?? `GitHub save failed (${response.status}).`;
    const isConflict = response.status === 409 || /does not match/i.test(message);
    if (!isConflict || attempt === 2) {
      throw new Error(message);
    }
  }

  throw new Error('GitHub save failed after retry.');
}

async function getGithubFileSha(
  contentsUrl: string,
  branch: string,
  token: string,
  fetchFn: typeof fetch,
): Promise<string | undefined> {
  const response = await fetchFn(`${contentsUrl}?ref=${encodeURIComponent(branch)}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });

  if (response.status === 404) return undefined;
  if (!response.ok) {
    const result = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(result.message ?? `Failed to read GitHub file metadata (${response.status}).`);
  }

  const result = (await response.json()) as { sha?: string };
  return result.sha;
}

function buildGithubRawUrl(config: TimelineSourceConfig): string {
  const { owner, repo, path, branch } = config.github;
  if (!owner || !repo) return '';
  return `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/${encodeURIComponent(branch)}/${path
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
}

function encodeBase64Utf8(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
export async function checkGithubToken(
  token: string,
  fetchFn: typeof fetch = fetch,
): Promise<{ ok: boolean; message: string }> {
  const config = getTimelineSourceConfig();
  const trimmed = token.trim();
  if (!trimmed) return { ok: false, message: 'No token provided.' };

  const { owner, repo, path, branch } = config.github;
  if (!owner || !repo) {
    return { ok: false, message: 'GitHub source is not configured (owner/repo missing).' };
  }

  const contentsUrl = `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/${path
    .split('/')
    .map(encodeURIComponent)
    .join('/')}?ref=${encodeURIComponent(branch)}`;

  try {
    const response = await fetchFn(contentsUrl, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${trimmed}`,
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });

    if (response.ok) {
      return { ok: true, message: `Token active. Access OK for ${owner}/${repo}@${branch}.` };
    }

    const result = (await response.json().catch(() => ({}))) as { message?: string };
    if (response.status === 401)
      return { ok: false, message: 'Token is invalid or expired (401).' };
    if (response.status === 403)
      return { ok: false, message: `Token lacks access (403): ${result.message ?? 'forbidden'}` };
    if (response.status === 404)
      return {
        ok: false,
        message: `Repo/file not found or no access (404): ${owner}/${repo}/${path}`,
      };
    return { ok: false, message: result.message ?? `GitHub check failed (${response.status}).` };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Token check failed.' };
  }
}
