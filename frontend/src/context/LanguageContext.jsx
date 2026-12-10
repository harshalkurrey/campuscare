import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import en from '../i18n/en';
import hi from '../i18n/hi';

const STORAGE_KEY = 'campus-care-language';
const DICTIONARIES = { en, hi };
const LanguageContext = createContext(null);

function readSavedLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function LanguageProvider({ children }) {
  const [lang, setLanguage] = useState(readSavedLanguage);

  const setLang = useCallback((nextLanguage) => {
    const next = nextLanguage === 'hi' ? 'hi' : 'en';
    setLanguage(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Keep the language switch usable when storage is unavailable.
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'hi'
      ? 'Campus Care | कैंपस शिकायतों का दर्ज समाधान'
      : 'Campus Care | Grievances resolved on record';
  }, [lang]);

  const t = useCallback(
    (key, values) => {
      const phrase = String(key ?? '');
      const translated = DICTIONARIES[lang][phrase] || phrase;
      if (!values) return translated;
      return translated.replace(/\{(\w+)\}/g, (match, name) =>
        Object.hasOwn(values, name) ? String(values[name]) : match
      );
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return context;
}

export function TranslationText({ children }) {
  const { t } = useLanguage();
  if (typeof children !== 'string') return children;

  const text = children;
  const leadingSpace = /^\s/.test(text) ? ' ' : '';
  const trailingSpace = /\s$/.test(text) ? ' ' : '';
  const phrase = text.trim();
  if (!phrase) return text;
  return `${leadingSpace}${t(phrase)}${trailingSpace}`;
}
