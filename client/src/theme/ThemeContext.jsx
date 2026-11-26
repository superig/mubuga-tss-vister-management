import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export const THEMES = [
  { code: 'light', labelKey: 'common.light', icon: 'sun' },
  { code: 'dark', labelKey: 'common.dark', icon: 'moon' },
  { code: 'system', labelKey: 'common.system', icon: 'monitor' },
];

const STORAGE_KEY = 'vms_theme';
const DEFAULT_THEME = 'system';
const isSupported = (code) => THEMES.some((item) => item.code === code);

function readStoredTheme() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isSupported(stored) ? stored : null;
  } catch {
    return null;
  }
}

function systemPrefersDark() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => readStoredTheme() || DEFAULT_THEME);
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  const setTheme = useCallback((code, { persist = true } = {}) => {
    if (!isSupported(code)) return;
    setThemeState(code);
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, code);
      } catch {
        /* storage unavailable */
      }
    }
  }, []);

  const applyDefaultTheme = useCallback((code) => {
    if (!isSupported(code)) return;
    if (readStoredTheme()) return;
    setThemeState(code);
  }, []);

  const cycleTheme = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : theme === 'dark' ? 'system' : 'light');
  }, [theme, setTheme]);

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => setSystemDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    root.style.colorScheme = resolvedTheme;
    root.dataset.theme = theme;
  }, [resolvedTheme, theme]);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, applyDefaultTheme, cycleTheme, themes: THEMES }),
    [theme, resolvedTheme, setTheme, applyDefaultTheme, cycleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
