import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CalendarCheck, Menu, Scale, X } from 'lucide-react';
import { useI18n, type Lang } from '../i18n';
import { ui } from '../i18n/ui';
import { nav } from '../routes';
import { useSession } from '../state/session';
import { Lockup } from './Brand';

export function LangToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="inline-flex rounded-full border border-line-strong bg-white p-0.5" role="group" aria-label={t(ui.langLabel)}>
      {(['kz', 'ru'] as Lang[]).map((l) => (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
          className={`rounded-full px-3 py-1 text-[12px] font-bold tracking-wider transition-colors ${lang === l ? 'bg-ink text-sand' : 'text-ink-3 hover:text-ink'}`}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function Badges({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  const { compare, bookings } = useSession();
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <Link to="/tours?compare=1" className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-2.5 py-1 text-[12px] font-semibold text-ink-2 hover:border-ink" title={t(ui.compareBadge)}>
        <Scale size={14} aria-hidden /> <span className="sr-only sm:not-sr-only">{t(ui.compareBadge)}</span>
        <span className={`min-w-[18px] rounded-full px-1.5 text-center text-[11px] ${compare.length ? 'bg-teal text-white' : 'bg-sand-2 text-ink-3'}`}>{compare.length}</span>
      </Link>
      <Link to="/booking#my-bookings" className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-2.5 py-1 text-[12px] font-semibold text-ink-2 hover:border-ink" title={t(ui.bookingsBadge)}>
        <CalendarCheck size={14} aria-hidden /> <span className="sr-only sm:not-sr-only">{t(ui.bookingsBadge)}</span>
        <span className={`min-w-[18px] rounded-full px-1.5 text-center text-[11px] ${bookings.length ? 'bg-ochre text-white' : 'bg-sand-2 text-ink-3'}`}>{bookings.length}</span>
      </Link>
    </div>
  );
}

export default function Header() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-sand/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-ink focus:px-3 focus:py-2 focus:text-sand">{t(ui.skip)}</a>
      <div className="wrap flex h-16 items-center gap-4">
        <Link to="/" className="shrink-0" aria-label="TRAVEL KAZAKHSTAN"><Lockup /></Link>
        <div className="ml-auto flex items-center gap-2.5">
          <Badges className="hidden md:flex" />
          <LangToggle />
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t(ui.closeMenu) : t(ui.menu)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-white text-ink lg:hidden">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <nav className="hidden border-t border-line lg:block" aria-label="Primary">
        <ul className="wrap flex h-11 items-center justify-between">
          {nav.map((n) => (
            <li key={n.path}>
              <NavLink to={n.path} end={n.path === '/'}
                className={({ isActive }) => `relative whitespace-nowrap px-1 py-3 text-[13.5px] font-medium transition-colors ${isActive ? 'text-teal' : 'text-ink-2 hover:text-ink'}`}>
                {({ isActive }) => (<>{t(n.label)}{isActive && <span className="absolute inset-x-1 -bottom-px h-[2px] rounded-full bg-teal" />}</>)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Portal: the header's backdrop-filter would otherwise become the containing block for this fixed panel */}
      {open && createPortal(
        <div id="mobile-nav" className="fade-in fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-line bg-sand lg:hidden">
          <nav className="wrap py-4" aria-label="Mobile">
            <Badges className="mb-4 md:hidden" />
            <ul>
              {nav.map((n, i) => (
                <li key={n.path}>
                  <NavLink to={n.path} end={n.path === '/'}
                    className={({ isActive }) => `flex items-baseline gap-4 border-b border-line py-3.5 font-serif text-[22px] ${isActive ? 'text-teal' : 'text-ink'}`}>
                    <span className="w-6 font-sans text-[11px] font-semibold text-ink-4">{String(i + 1).padStart(2, '0')}</span>
                    {t(n.label)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>,
        document.body,
      )}
    </header>
  );
}
