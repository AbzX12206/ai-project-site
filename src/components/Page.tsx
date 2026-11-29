import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { pageByKey, type RouteKey } from '../routes';

export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · QazAI Ops`;
  }, [title]);
}

/** Editorial page header: breadcrumb, index + title on the left, lead on the right. */
export function PageHeader({ route, lead, aside }: { route: RouteKey; lead: string; aside?: ReactNode }) {
  const { t } = useI18n();
  const p = pageByKey(route);
  useTitle(t(p.name));
  return (
    <div className="wrap pt-8 sm:pt-10">
      <nav aria-label="Breadcrumb" className="font-mono text-[11px] text-ink-3">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link to="/" className="link-u">{t(ui.home)}</Link></li>
          <li aria-hidden className="text-ink-4">/</li>
          <li aria-current="page" className="text-ink">{t(p.name)}</li>
        </ol>
      </nav>
      <div className="mt-8 grid gap-6 border-b border-ink pb-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <div className="font-mono text-[12px] text-accent">{p.index} /</div>
          <h1 className="display mt-2 text-[32px] leading-[1.05] sm:text-[44px] lg:text-[52px]">{t(p.name)}</h1>
        </div>
        <div className="flex flex-col justify-end gap-5 lg:col-span-6">
          <p className="max-w-xl text-[15px] leading-[1.6] text-ink-2">{lead}</p>
          {aside}
        </div>
      </div>
    </div>
  );
}

export function NextStep({ route }: { route: RouteKey }) {
  const { t } = useI18n();
  const p = pageByKey(route);
  const next = pageByKey(p.next);
  const rel = pageByKey(p.related);
  return (
    <div className="wrap mt-20 pb-20">
      <div className="grid border-t border-ink md:grid-cols-12">
        <Link to={next.path} className="group flex flex-col gap-3 py-8 md:col-span-8 md:border-r md:border-rule md:pr-10">
          <span className="eyebrow-accent">{t(ui.nextStep)} · {next.index}</span>
          <span className="display flex items-center gap-4 text-[26px] leading-tight sm:text-[32px]">
            {t(next.name)}
            <ArrowRight className="shrink-0 transition-transform group-hover:translate-x-1" size={26} strokeWidth={1.5} aria-hidden />
          </span>
          <span className="max-w-xl text-[14px] text-ink-2">{t(next.desc)}</span>
        </Link>
        <Link to={rel.path} className="group flex flex-col gap-3 border-t border-rule py-8 md:col-span-4 md:border-t-0 md:pl-10">
          <span className="eyebrow">{t(ui.related)} · {rel.index}</span>
          <span className="text-[17px] font-semibold text-ink group-hover:text-accent">{t(rel.name)} →</span>
          <span className="text-[13px] text-ink-3">{t(rel.desc)}</span>
        </Link>
      </div>
    </div>
  );
}
