export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'history-of.theme';

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark';
}

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

class ThemeStore {
  preference = $state<ThemePreference>('system');
  resolved = $state<ResolvedTheme>('light');

  init(): void {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isThemePreference(saved)) this.preference = saved;
    this.resolved = this.preference === 'system' ? getSystemTheme() : this.preference;
    this.apply();

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (this.preference !== 'system') return;
      this.resolved = getSystemTheme();
      this.apply();
    };
    mq.addEventListener('change', onChange);
  }

  set(preference: ThemePreference): void {
    this.preference = preference;
    this.resolved = preference === 'system' ? getSystemTheme() : preference;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, preference);
    }
    this.apply();
  }

  apply(): void {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.theme = this.resolved;
    document.documentElement.classList.toggle('dark', this.resolved === 'dark');
    document.documentElement.classList.toggle('light', this.resolved === 'light');
    document.documentElement.style.colorScheme = this.resolved;
  }
}

export const themeStore = new ThemeStore();
