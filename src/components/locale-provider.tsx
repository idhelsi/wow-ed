'use client';
import {createContext, useContext, useEffect, useSyncExternalStore} from 'react';
import {
  COUNTRY_STORAGE_KEY, DEFAULT_COUNTRY, DEFAULT_LOCALE, DICTIONARIES,
  LOCALES, LOCALE_STORAGE_KEY, normalizeCountry, normalizeLocale,
  type Dictionary, type Locale,
} from '@/lib/i18n';

type LocaleState = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  country: string;
  setCountry: (country: string) => void;
  t: Dictionary;
};

const LocaleContext = createContext<LocaleState>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  country: DEFAULT_COUNTRY,
  setCountry: () => {},
  t: DICTIONARIES[DEFAULT_LOCALE],
});

export function useLocale() {
  return useContext(LocaleContext);
}

function readPreference(key: string): string | null {
  try {
    const saved = window.localStorage.getItem(key);
    if (saved) return saved;
  } catch {}
  const match = document.cookie.match(new RegExp(`(?:^|; )${key}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function savePreference(key: string, value: string) {
  try { window.localStorage.setItem(key, value); } catch {}
  document.cookie = `${key}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

// Preferência como fonte externa (localStorage/cookie): servidor renderiza
// o padrão Português/Brasil e o cliente assume o salvo sem flash de erro.
const listeners = new Set<() => void>();
function emitChange() { listeners.forEach(l => l()); }
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}
function getSnapshot(): string {
  const locale = normalizeLocale(readPreference(LOCALE_STORAGE_KEY));
  const country = normalizeCountry(readPreference(COUNTRY_STORAGE_KEY));
  return `${locale}|${country}`;
}
function getServerSnapshot(): string {
  return `${DEFAULT_LOCALE}|${DEFAULT_COUNTRY}`;
}

// Preferência de idioma/região do visitante: padrão Português/Brasil,
// salva em localStorage e cookie. Não converte moeda nem muda preços.
export function LocaleProvider({children}: {children: React.ReactNode}) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [localeRaw, countryRaw] = snapshot.split('|');
  const locale = normalizeLocale(localeRaw);
  const country = normalizeCountry(countryRaw);

  useEffect(() => {
    document.documentElement.lang =
      LOCALES.find(l => l.code === locale)?.htmlLang || 'pt-BR';
  }, [locale]);

  const setLocale = (next: Locale) => {
    savePreference(LOCALE_STORAGE_KEY, next);
    emitChange();
  };
  const setCountry = (next: string) => {
    savePreference(COUNTRY_STORAGE_KEY, normalizeCountry(next));
    emitChange();
  };

  return (
    <LocaleContext.Provider value={{locale, setLocale, country, setCountry, t: DICTIONARIES[locale]}}>
      {children}
    </LocaleContext.Provider>
  );
}
