import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { useI18n } from '../i18n/LanguageContext';
import { useTheme } from '../theme/ThemeContext';

const FALLBACK = {
  schoolName: 'MUBUGA TSS',
  shortName: 'MUBUGA TSS',
  logoUrl: '',
  motto: '',
  address: '',
  phone: '',
  email: '',
  website: '',
  allowVisitorPhotos: true,
  defaultLanguage: 'en',
  defaultTheme: 'system',
};

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const { applyDefaultLanguage, t } = useI18n();
  const { applyDefaultTheme } = useTheme();
  const [settings, setSettings] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/public/settings');
      const next = { ...FALLBACK, ...data.data };
      setSettings(next);
      applyDefaultLanguage(next.defaultLanguage);
      applyDefaultTheme(next.defaultTheme);
      return next;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, [applyDefaultLanguage, applyDefaultTheme]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    document.title = `${settings.shortName || settings.schoolName} · ${t('common.appName')}`;
  }, [settings.schoolName, settings.shortName, t]);

  const update = useCallback((patch) => {
    setSettings((current) => ({ ...current, ...patch }));
  }, []);

  const value = useMemo(() => ({ settings, loading, refresh, update }), [settings, loading, refresh, update]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside SettingsProvider');
  return context;
}
