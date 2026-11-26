import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { configureFormatting } from '../utils/format';
import { dictionaries } from './locales';

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', short: 'EN', htmlLang: 'en', locale: 'en-GB' },
  { code: 'rw', label: 'Kinyarwanda', native: 'Ikinyarwanda', short: 'RW', htmlLang: 'rw', locale: 'en-GB' },
  { code: 'sw', label: 'Kiswahili', native: 'Kiswahili', short: 'SW', htmlLang: 'sw', locale: 'en-GB' },
  { code: 'fr', label: 'French', native: 'Français', short: 'FR', htmlLang: 'fr', locale: 'fr-FR' },
];

const STORAGE_KEY = 'vms_lang';
const DEFAULT_LANG = 'en';
const isSupported = (code) => LANGUAGES.some((item) => item.code === code);

function readStoredLanguage() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return isSupported(stored) ? stored : null;
  } catch {
    return null;
  }
}

function lookup(dictionary, key) {
  return key.split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), dictionary);
}

function interpolate(template, vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name) => (vars[name] === undefined ? match : String(vars[name])));
}

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => readStoredLanguage() || DEFAULT_LANG);
  const language = LANGUAGES.find((item) => item.code === lang) || LANGUAGES[0];

  const setLang = useCallback((code, { persist = true } = {}) => {
    if (!isSupported(code)) return;
    setLangState(code);
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, code);
      } catch {
        /* storage unavailable */
      }
    }
  }, []);

  const applyDefaultLanguage = useCallback((code) => {
    if (!isSupported(code)) return;
    if (readStoredLanguage()) return;
    setLangState(code);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language.htmlLang;
    document.documentElement.dataset.lang = language.code;
  }, [language]);

  const t = useCallback(
    (key, vars) => {
      const fromCurrent = lookup(dictionaries[lang], key);
      const value = typeof fromCurrent === 'string' ? fromCurrent : lookup(dictionaries.en, key);
      if (typeof value !== 'string') return key;
      return interpolate(value, vars);
    },
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, applyDefaultLanguage, t, locale: language.locale, language, languages: LANGUAGES }),
    [lang, setLang, applyDefaultLanguage, t, language]
  );

  configureFormatting({ locale: language.locale, t });

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useI18n must be used inside LanguageProvider');
  return context;
}
