import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { EASE, Stagger, StaggerItem } from './Motion';
import { useI18n, type L } from '../i18n';
import { ui } from '../i18n/ui';

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · TRAVEL KAZAKHSTAN`;
  }, [title]);
}

export function Breadcrumb({ title }: { title: string }) {
  const { t } = useI18n();
  return (
    <nav aria-label="Breadcrumb" className="text-[12.5px] text-ink-3">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li><Link to="/" className="transition-colors hover:text-teal">{t(ui.homeLink)}</Link></li>
        <li aria-hidden><ChevronRight size={13} /></li>
        <li aria-current="page" className="font-medium text-ink">{title}</li>
      </ol>
    </nav>
  );
}

/** Editorial page header: breadcrumb, serif title (left) and lead (right). */
export function PageHead({ title, lead, eyebrow, aside }: { title: L; lead: string; eyebrow?: string; aside?: ReactNode }) {
  const { t } = useI18n();
  useTitle(t(title));
  const rise = (delay: number) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: EASE, delay } });
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(20,184,166,0.14),transparent)]" aria-hidden />
      <div className="wrap relative pt-8 sm:pt-12">
        <motion.div {...rise(0)}><Breadcrumb title={t(title)} /></motion.div>
        <div className="mt-8 grid gap-6 border-b border-line pb-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            {eyebrow && <motion.p {...rise(0.05)} className="eyebrow mb-3">{eyebrow}</motion.p>}
            <motion.h1 {...rise(0.08)} className="display text-[40px] leading-[1.04] sm:text-[56px] lg:text-[68px]">{t(title)}</motion.h1>
          </div>
          <motion.div {...rise(0.18)} className="flex flex-col justify-end gap-5 lg:col-span-5">
            <p className="text-[15.5px] leading-[1.65] text-ink-2">{lead}</p>
            {aside}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** Cross-link band at the end of a page. */
export function CrossLinks({ links }: { links: { to: string; eyebrow: L; title: L }[] }) {
  const { t } = useI18n();
  return (
    <div className="wrap mt-24 pb-28">
      <Stagger className="grid gap-4 md:grid-cols-2">
        {links.map((l) => (
          <StaggerItem key={l.to}>
            <Link to={l.to} className="card card-hover group block h-full p-7 sm:p-9">
              <span className="eyebrow">{t(l.eyebrow)}</span>
              <span className="display mt-2 flex items-center gap-3 text-[26px] leading-tight">
                {t(l.title)}
                <ChevronRight className="shrink-0 text-teal transition-transform duration-300 group-hover:translate-x-1.5" size={22} aria-hidden />
              </span>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  );
}
