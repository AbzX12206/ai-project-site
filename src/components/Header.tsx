import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck, Menu, Scale, X } from 'lucide-react';
import { useI18n, type Lang } from '../i18n';
import { ui } from '../i18n/ui';
import { nav } from '../routes';
import { useSession } from '../state/session';
import { Lockup } from './Brand';
import { EASE } from './Motion';

export function LangToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div className="relative inline-flex rounded-full border border-line-strong bg-white/[0.04] p-0.5" role="group" aria-label={t(ui.langLabel)}>
      {(['kz', 'ru'] as Lang[]).map((l) => (
        <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
          className={`relative rounded-full px-3 py-1 text-[12px] font-bold tracking-wider transition-colors ${lang === l ? 'text-night' : 'text-ink-2 hover:text-ink'}`}>
          {lang === l && <motion.span layoutId="lang-pill" className="absolute inset-0 rounded-full bg-teal" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />}
          <span className="relative">{l.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

function Badges({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  const { compare, bookings } = useSession();
  const pill = 'inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white/[0.04] px-2.5 py-1 text-[12px] font-semibold text-ink-2 transition-colors hover:border-teal/60 hover:text-ink';
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <Link to="/tours?compare=1" className={pill} title={t(ui.compareBadge)}>
        <Scale size={14} aria-hidden /> <span className="sr-only sm:not-sr-only">{t(ui.compareBadge)}</span>
        <motion.span key={compare.length} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className={`min-w-[18px] rounded-full px-1.5 text-center text-[11px] ${compare.length ? 'bg-teal text-night' : 'bg-white/[0.06] text-ink-3'}`}>{compare.length}</motion.span>
      </Link>
      <Link to="/booking#my-bookings" className={pill} title={t(ui.bookingsBadge)}>
        <CalendarCheck size={14} aria-hidden /> <span className="sr-only sm:not-sr-only">{t(ui.bookingsBadge)}</span>
        <motion.span key={bookings.length} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className={`min-w-[18px] rounded-full px-1.5 text-center text-[11px] ${bookings.length ? 'bg-ochre text-night' : 'bg-white/[0.06] text-ink-3'}`}>{bookings.length}</motion.span>
      </Link>
    </div>
  );
}

export default function Header() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [open]);

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-[background-color,border-color] duration-300 ${scrolled || pathname !== '/' ? 'border-line bg-sand/70' : 'border-transparent bg-gradient-to-b from-night/70 to-transparent'}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded focus:bg-teal focus:px-3 focus:py-2 focus:text-night">{t(ui.skip)}</a>
      <div className="wrap flex h-16 items-center gap-4">
        <Link to="/" className="shrink-0" aria-label="TRAVEL KAZAKHSTAN"><Lockup /></Link>
        <div className="ml-auto flex items-center gap-2.5">
          <Badges className="hidden md:flex" />
          <LangToggle />
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t(ui.closeMenu) : t(ui.menu)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-white/[0.04] text-ink lg:hidden">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <nav className="hidden lg:block" aria-label="Primary">
        <ul className="wrap flex h-12 items-center justify-between pb-2">
          {nav.map((n) => (
            <li key={n.path}>
              <NavLink to={n.path} end={n.path === '/'}
                className={({ isActive }) => `relative block whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors ${isActive ? 'text-night' : 'text-ink-2 hover:text-ink'}`}>
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-teal shadow-[0_6px_24px_-8px_rgba(20,184,166,0.8)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                    <span className="relative">{t(n.label)}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Portal: the header's backdrop-filter would otherwise become the containing block for this fixed panel */}
      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div id="mobile-nav" key="mnav" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
              className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-line bg-sand/95 backdrop-blur-xl lg:hidden">
              <nav className="wrap py-4" aria-label="Mobile">
                <Badges className="mb-4 md:hidden" />
                <motion.ul initial="h" animate="s" variants={{ h: {}, s: { transition: { staggerChildren: 0.035 } } }}>
                  {nav.map((n, i) => (
                    <motion.li key={n.path} variants={{ h: { opacity: 0, x: -16 }, s: { opacity: 1, x: 0, transition: { ease: EASE, duration: 0.35 } } }}>
                      <NavLink to={n.path} end={n.path === '/'}
                        className={({ isActive }) => `flex items-baseline gap-4 border-b border-line py-3.5 font-serif text-[22px] ${isActive ? 'text-teal' : 'text-ink'}`}>
                        <span className="w-6 font-sans text-[11px] font-semibold text-ink-4">{String(i + 1).padStart(2, '0')}</span>
                        {t(n.label)}
                      </NavLink>
                    </motion.li>
                  ))}
                </motion.ul>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </header>
  );
}
