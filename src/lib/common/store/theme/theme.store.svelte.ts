export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

class ThemeStore {
  preference = $state<ThemePreference>('system');
  resolved = $state<ResolvedTheme>('light');

  setState(preference: ThemePreference, resolved: ResolvedTheme): void {
    this.preference = preference;
    this.resolved = resolved;
  }
}

export const themeStore = new ThemeStore();
