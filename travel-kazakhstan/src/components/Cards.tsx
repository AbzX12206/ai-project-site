import { Link } from 'react-router-dom';
import { Clock, MapPin, Star, Users } from 'lucide-react';
import { priceFrom, useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { regionById } from '../data/regions';
import { levels, type Destination } from '../data/destinations';
import { tourTypes, type Tour } from '../data/tours';
import Img from './Img';

export function DestinationCard({ d, onOpen, className = '', tall = false }: { d: Destination; onOpen: () => void; className?: string; tall?: boolean }) {
  const { t } = useI18n();
  return (
    <button type="button" onClick={onOpen} className={`group relative block w-full overflow-hidden rounded-2xl bg-ink text-left ${className}`}>
      <Img id={d.photo} alt={t(d.name)} className={`w-full transition-transform duration-500 group-hover:scale-[1.03] ${tall ? 'aspect-[4/5] h-full' : 'aspect-[4/3]'}`} sizes="(min-width: 1024px) 33vw, 100vw" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/15 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5">
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[11.5px] font-semibold text-ink">{t(regionById(d.region).name)}</span>
          <span className="rounded-full border border-white/50 px-2.5 py-0.5 text-[11.5px] font-medium text-white">{t(levels[d.level])}</span>
        </div>
        <h3 className="mt-2.5 font-serif text-[22px] font-medium leading-tight text-white">{t(d.name)}</h3>
        <p className="mt-1 text-[13px] text-white/80">{t(d.tagline)}</p>
      </div>
    </button>
  );
}

export function Rating({ value, reviews }: { value: number; reviews?: number }) {
  const { t } = useI18n();
  return (
    <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink">
      <Star size={14} className="fill-ochre text-ochre" aria-hidden /> {value.toFixed(1)}
      {reviews != null && <span className="font-normal text-ink-3">· {reviews} {t(ui.reviews)}</span>}
    </span>
  );
}

export function TourMeta({ tour }: { tour: Tour }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-2">
      <span className="inline-flex items-center gap-1.5"><Clock size={14} aria-hidden /> {tour.days} {t(ui.daysLong)}</span>
      <span className="inline-flex items-center gap-1.5"><Users size={14} aria-hidden /> {tour.group[0]}–{tour.group[1]} {t(ui.people)}</span>
      <span className="inline-flex items-center gap-1.5"><MapPin size={14} aria-hidden /> {t(regionById(tour.region).name)}</span>
    </div>
  );
}

export function TourMini({ tour }: { tour: Tour }) {
  const { t, lang } = useI18n();
  return (
    <Link to={`/tours?open=${tour.id}`} className="group flex gap-4 rounded-xl border border-line bg-white p-3 transition-colors hover:border-teal">
      <Img id={tour.photo} alt={t(tour.title)} className="h-20 w-24 shrink-0 rounded-lg" sizes="120px" />
      <div className="min-w-0">
        <div className="text-[11.5px] font-semibold uppercase tracking-wider text-ochre-deep">{t(tourTypes.find((x) => x.id === tour.type)!.label)}</div>
        <div className="mt-0.5 line-clamp-2 text-[14px] font-semibold leading-snug text-ink group-hover:text-teal">{t(tour.title)}</div>
        <div className="mt-1 text-[12.5px] text-ink-3">{tour.days} {t(ui.daysLong)} · {priceFrom(tour.price, lang)}</div>
      </div>
    </Link>
  );
}
