import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useI18n, type Lang } from '../i18n';
import { ui } from '../i18n/ui';
import { pages } from '../routes';

export function Mark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={`shrink-0 ${className}`} aria-hidden>
      <rect x="0.5" y="0.5" width="27" height="27" fill="none" stroke="currentColor" />
      <path d="M7 20V8h3l4 6.5L18 8h3v12h-2.6v-7.2L15 18.5h-2l-3.4-5.7V20z" fill="currentColor" />
      <rect x="21" y="3" width="4" height="4" fill="#0F5C4C" />
    </svg>
  );
}

export function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="seg" role="group" aria-label={t(ui.langLabel)}>
      {(['kz', 'ru'] as Lang[]).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={`seg-btn ${lang === l ? 'bg-ink text-canvas' : 'text-ink-3 hover:text-ink'}`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function StatusDot({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap font-mono text-[11px] text-ink-3 ${className}`}>
      <span className="h-1.5 w-1.5 bg-accent" aria-hidden />
      {t(ui.status)}
    </span>
  );
}

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `relative whitespace-nowrap px-3 py-2 text-[13px] transition-colors ${isActive ? 'text-ink font-semibold' : 'text-ink-2 hover:text-ink'}`;

export default function Header() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/90 bg-canvas/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:bg-ink focus:px-3 focus:py-2 focus:text-canvas">
        {t(ui.skipToContent)}
      </a>
      <div className="wrap flex h-14 items-center gap-6">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 text-ink">
          <Mark />
          <span className="whitespace-nowrap font-mono text-[14px] font-bold tracking-tight">QAZAI&nbsp;OPS</span>
        </Link>

        <nav className="hidden h-full items-center lg:flex" aria-label="Primary">
          <NavLink to="/" end className={linkCls}>
            {({ isActive }) => (<>{t(ui.navShort.overview)}{isActive && <span className="absolute inset-x-3 -bottom-[11px] h-[2px] bg-accent" />}</>)}
          </NavLink>
          {pages.map((p) => (
            <NavLink key={p.key} to={p.path} className={linkCls}>
              {({ isActive }) => (<>{t(p.short)}{isActive && <span className="absolute inset-x-3 -bottom-[11px] h-[2px] bg-accent" />}</>)}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <StatusDot className="hidden xl:inline-flex" />
          <LangSwitch />
          <button
            type="button"
            className="inline-flex h-8 w-8 items-center justify-center border border-rule-strong text-ink lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t(ui.closeMenu) : t(ui.menu)}
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="fade-in border-t border-rule bg-canvas lg:hidden" aria-label="Mobile">
          <ul className="wrap py-2">
            <li>
              <NavLink to="/" end className={({ isActive }) => `flex items-baseline gap-4 border-b border-rule py-3.5 text-[15px] ${isActive ? 'font-semibold text-accent' : 'text-ink'}`}>
                <span className="w-6 font-mono text-[11px] text-ink-4">00</span>
                {t(ui.nav.overview)}
              </NavLink>
            </li>
            {pages.map((p) => (
              <li key={p.key}>
                <NavLink to={p.path} className={({ isActive }) => `flex items-baseline gap-4 border-b border-rule py-3.5 text-[15px] ${isActive ? 'font-semibold text-accent' : 'text-ink'}`}>
                  <span className="w-6 font-mono text-[11px] text-ink-4">{p.index}</span>
                  {t(p.name)}
                </NavLink>
              </li>
            ))}
            <li className="py-4"><StatusDot /></li>
          </ul>
        </nav>
      )}
    </header>
  );
}
