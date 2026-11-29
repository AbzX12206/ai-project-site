import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useI18n, type Lang } from '../i18n';
import { ui } from '../i18n/ui';

export const sections = [
  { id: 'architecture', label: ui.nav.architecture },
  { id: 'topologies', label: ui.nav.topologies },
  { id: 'workbench', label: ui.nav.workbench },
  { id: 'data-quality', label: ui.nav.data },
  { id: 'governance', label: ui.nav.governance },
] as const;

export function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0" aria-hidden>
      <rect width="32" height="32" rx="6" fill="#1e2a78" />
      <path d="M8 22V10h4l4 7 4-7h4v12h-3v-7l-4 7h-2l-4-7v7z" fill="#fff" />
      <circle cx="25" cy="7" r="3" fill="#10b981" />
    </svg>
  );
}

function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="seg" role="group" aria-label={t(ui.langLabel)}>
      {(['kz', 'ru'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`seg-btn ${lang === l ? 'bg-ink-700 text-white' : 'text-slate-600 hover:text-ink-900'}`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function StatusBadge({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-700 ${className}`}>
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
      </span>
      {t(ui.status)}
    </span>
  );
}

export default function Header() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('');

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: '-80px 0px -55% 0px', threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-ink-700 focus:px-3 focus:py-2 focus:text-white">
        {t(ui.skipToContent)}
      </a>
      <div className="container-page flex h-16 items-center gap-4">
        <a href="#top" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <Logo />
          <span className="min-w-0 leading-tight">
            <span className="block whitespace-nowrap font-mono text-[15px] font-bold tracking-tight text-ink-900">QAZAI OPS</span>
            <span className="hidden max-w-[260px] truncate text-[11px] text-slate-500 sm:block xl:hidden">{t(ui.brandTag)}</span>
          </span>
        </a>

        <nav className="ml-auto hidden items-center xl:flex" aria-label="Primary">
          {sections.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`relative whitespace-nowrap px-2.5 py-2 text-[13px] font-medium transition-colors ${
                active === s.id ? 'text-ink-900' : 'text-slate-600 hover:text-ink-900'
              }`}
            >
              <span className="mr-1 font-mono text-[10px] text-slate-400">0{i + 1}</span>
              {t(s.label)}
              {active === s.id && <span className="absolute inset-x-2.5 -bottom-[13px] h-0.5 bg-ink-700" />}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          <StatusBadge className="hidden md:inline-flex" />
          <LangSwitch />
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-700 xl:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t(ui.closeMenu) : t(ui.menu)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="fade-in border-t border-slate-200 bg-white xl:hidden" aria-label="Mobile">
          <ul className="container-page divide-y divide-slate-100 py-2">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 py-3 text-sm font-medium ${active === s.id ? 'text-ink-900' : 'text-slate-700'}`}
                >
                  <span className="font-mono text-[11px] text-slate-400">0{i + 1}</span>
                  {t(s.label)}
                </a>
              </li>
            ))}
            <li className="py-3 md:hidden">
              <StatusBadge />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
