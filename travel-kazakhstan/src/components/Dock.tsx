import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp, Scale, Search } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { useSession } from '../state/session';
import { EASE } from './Motion';

/** App-style floating quick-action dock: search, comparison tray, scroll-to-top with progress ring. */
export default function Dock() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const { compare } = useSession();
  const { scrollYProgress } = useScroll();
  const ring = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const on = () => setVisible(window.scrollY > 420);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const hidden = pathname === '/tours' && compare.length > 0; // the tours page has its own compare bar

  return (
    <AnimatePresence>
      {visible && !hidden && (
        <motion.nav
          aria-label={t(ui.dockLabel)}
          initial={{ opacity: 0, y: 24, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: 24, x: '-50%' }}
          transition={{ duration: 0.35, ease: EASE }}
          className="fixed bottom-4 left-1/2 z-30 flex items-center gap-1 rounded-full border border-line-strong bg-surface-solid/80 p-1.5 shadow-float backdrop-blur-xl">
          <Link to="/tours" className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-white/[0.06]">
            <Search size={15} aria-hidden /> <span className="hidden sm:inline">{t(ui.dockSearch)}</span>
          </Link>
          <Link to="/tours?compare=1" className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-white/[0.06]" aria-label={`${t(ui.compareBadge)}: ${compare.length}`}>
            <Scale size={15} aria-hidden /> <span className="hidden sm:inline">{t(ui.compareBadge)}</span>
            <span className={`min-w-[20px] rounded-full px-1.5 text-center text-[11px] font-bold ${compare.length ? 'bg-teal text-night' : 'bg-white/[0.08] text-ink-3'}`}>{compare.length}</span>
          </Link>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={t(ui.dockTop)}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-ochre text-night transition-colors hover:bg-ochre-deep">
            <svg viewBox="0 0 40 40" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="20" cy="20" r="18" fill="none" stroke="rgba(11,15,20,0.25)" strokeWidth="2.5" />
              <motion.circle cx="20" cy="20" r="18" fill="none" stroke="#0B0F14" strokeWidth="2.5" strokeLinecap="round" style={{ pathLength: ring }} />
            </svg>
            <ArrowUp size={16} className="relative" aria-hidden />
          </button>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
