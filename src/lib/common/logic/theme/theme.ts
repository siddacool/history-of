import {
  themeStore,
  type ThemePreference,
  type ResolvedTheme,
} from '#lib/common/store/theme/theme.store.svelte.ts';

const STORAGE_KEY = 'history-of.theme';

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(resolved: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  document.documentElement.classList.toggle('light', resolved === 'light');
  document.documentElement.style.colorScheme = resolved;
}

export function initTheme(): void {
  if (typeof window === 'undefined') return;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  const preference = isThemePreference(saved) ? saved : 'system';
  const resolved = preference === 'system' ? getSystemTheme() : preference;
  themeStore.setState(preference, resolved);
  applyTheme(resolved);

  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', () => {
    if (themeStore.preference !== 'system') return;
    const next = getSystemTheme();
    themeStore.setState('system', next);
    applyTheme(next);
  });
}

export function setThemePreference(preference: ThemePreference): void {
  const resolved = preference === 'system' ? getSystemTheme() : preference;
  themeStore.setState(preference, resolved);
  if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, preference);
  applyTheme(resolved);
}
