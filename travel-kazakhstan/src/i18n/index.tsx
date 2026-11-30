import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { usePersistentState } from '../hooks/usePersistentState';

export type Lang = 'kz' | 'ru';
/** A bilingual string. Both languages are mandatory, enforced by the type system. */
export type L = { kz: string; ru: string };

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (s: L) => string };
const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = usePersistentState<Lang>('tk.lang', 'kz', (v): v is Lang => v === 'kz' || v === 'ru');
  useEffect(() => {
    document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru';
  }, [lang]);
  const t = useCallback((s: L) => s[lang], [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}

/** Replace {placeholders} in a translated template. */
export function fmt(template: string, vars: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}

/** KZT formatting with thin-space grouping. */
export const kzt = (n: number) => `${Math.round(n).toLocaleString('ru-RU')} ₸`;

/** "from N ₸": RU «от 145 000 ₸», KZ «145 000 ₸ бастап». */
export const priceFrom = (n: number, lang: Lang) => (lang === 'kz' ? `${kzt(n)} бастап` : `от ${kzt(n)}`);
