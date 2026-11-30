import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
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
        <li><Link to="/" className="hover:text-teal">{t(ui.homeLink)}</Link></li>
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
  return (
    <div className="wrap pt-8 sm:pt-10">
      <Breadcrumb title={t(title)} />
      <div className="mt-8 grid gap-6 border-b border-line pb-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
          <h1 className="display text-[38px] leading-[1.05] sm:text-[52px] lg:text-[64px]">{t(title)}</h1>
        </div>
        <div className="flex flex-col justify-end gap-5 lg:col-span-5">
          <p className="text-[15.5px] leading-[1.65] text-ink-2">{lead}</p>
          {aside}
        </div>
      </div>
    </div>
  );
}

/** Cross-link band at the end of a page. */
export function CrossLinks({ links }: { links: { to: string; eyebrow: L; title: L }[] }) {
  const { t } = useI18n();
  return (
    <div className="wrap mt-20 pb-20">
      <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
        {links.map((l) => (
          <Link key={l.to} to={l.to} className="group bg-white p-7 transition-colors hover:bg-sand-2 sm:p-9">
            <span className="eyebrow">{t(l.eyebrow)}</span>
            <span className="display mt-2 flex items-center gap-3 text-[26px] leading-tight">
              {t(l.title)}
              <ChevronRight className="shrink-0 transition-transform group-hover:translate-x-1" size={22} aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
