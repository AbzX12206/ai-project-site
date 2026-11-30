import { Link } from 'react-router-dom';
import { CalendarDays, Compass, Mountain } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { categories, levels, type Destination } from '../data/destinations';
import { regionById } from '../data/regions';
import { tours } from '../data/tours';
import { photos } from '../data/photos';
import Img from './Img';
import { Drawer } from './Overlay';
import { TourMini } from './Cards';

const fmtCoord = (v: number, pos: string, neg: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? pos : neg}`;

export default function DestinationDrawer({ d, onClose }: { d: Destination; onClose: () => void }) {
  const { t } = useI18n();
  const matching = tours.filter((x) => x.destinations.includes(d.id));
  const p = photos[d.photo];
  return (
    <Drawer onClose={onClose} label={t(d.name)}>
      <div className="relative">
        <Img id={d.photo} alt={t(d.name)} className="aspect-[16/10] w-full" sizes="640px" priority />
        {p && <a href={p.page} target="_blank" rel="noreferrer" className="absolute bottom-2 right-3 rounded bg-night/60 px-2 py-0.5 text-[10.5px] text-white/90 hover:text-white">{t(ui.photoCredit)}: {p.author} · {p.license}</a>}
      </div>
      <div className="px-6 pb-12 pt-7 sm:px-9">
        <div className="flex flex-wrap gap-1.5">
          <span className="tag">{t(regionById(d.region).name)}</span>
          <span className="tag">{t(categories.find((c) => c.id === d.category)!.label)}</span>
        </div>
        <h2 className="display mt-3 text-[34px] leading-[1.1]">{t(d.name)}</h2>
        <p className="mt-1 font-serif text-[18px] italic text-ink-2">{t(d.tagline)}</p>
        {d.photoNote && <p className="mt-3 inline-flex rounded-lg border border-ochre/30 bg-ochre-soft px-2.5 py-1 text-[12px] text-ochre-deep">{t(d.photoNote)}</p>}
        <p className="mt-5 text-[15px] leading-[1.7] text-ink-2">{t(d.description)}</p>

        <dl className="mt-7 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
          <div className="bg-surface p-4"><dt className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-ink-3"><CalendarDays size={13} aria-hidden />{t(ui.season)}</dt><dd className="mt-1 text-[13.5px] font-medium">{t(d.season)}</dd></div>
          <div className="bg-surface p-4"><dt className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-ink-3"><Mountain size={13} aria-hidden />{t(ui.level)}</dt><dd className="mt-1 text-[13.5px] font-medium">{t(levels[d.level])}</dd></div>
          <div className="bg-surface p-4"><dt className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-ink-3"><Compass size={13} aria-hidden />{t(ui.coords)}</dt><dd className="mt-1 font-mono text-[12.5px]">≈ {fmtCoord(d.coords[0], 'N', 'S')}, {fmtCoord(d.coords[1], 'E', 'W')}</dd></div>
        </dl>

        <h3 className="eyebrow mt-9">{t(ui.tips)}</h3>
        <ul className="mt-3 space-y-2.5">
          {d.tips.map((tip, i) => (
            <li key={i} className="flex gap-3 border-l-2 border-ochre pl-3 text-[14px] leading-relaxed text-ink-2">{t(tip)}</li>
          ))}
        </ul>

        <h3 className="eyebrow mt-9">{t(ui.matchingTours)}</h3>
        <div className="mt-3 space-y-2.5">
          {matching.length ? matching.map((x) => <TourMini key={x.id} tour={x} />) : (
            <p className="text-[14px] text-ink-3">{t(ui.noTours)} <Link to="/contact" className="link">{t(ui.requestCustom)}</Link></p>
          )}
        </div>
      </div>
    </Drawer>
  );
}
