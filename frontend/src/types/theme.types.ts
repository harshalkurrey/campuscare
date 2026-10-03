export type Theme = 'light' | 'dark' | 'system';

export interface ThemeContextState {
  theme: Theme;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: Theme) => void;
}
