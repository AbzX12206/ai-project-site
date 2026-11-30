import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Scale, X } from 'lucide-react';
import { kzt, useI18n, type L } from '../i18n';
import { months, ui } from '../i18n/ui';
import { regions, regionById } from '../data/regions';
import { levels, destById } from '../data/destinations';
import { tours, tourById, tourTypes, type Tour, type TourType } from '../data/tours';
import { COMPARE_MAX, useSession } from '../state/session';
import Img from '../components/Img';
import { Modal } from '../components/Overlay';
import { Rating, TourMeta } from '../components/Cards';
import { Stagger, StaggerItem } from '../components/Motion';
import { CrossLinks, PageHead } from '../components/Page';

type Dur = '' | '1-2' | '3-5' | '6+';
type Price = '' | 'p1' | 'p2' | 'p3';
type Sort = 'rec' | 'price' | 'rating';

const durOk = (d: Dur, days: number) => !d || (d === '1-2' ? days <= 2 : d === '3-5' ? days >= 3 && days <= 5 : days >= 6);
const priceOk = (p: Price, v: number) => !p || (p === 'p1' ? v <= 150000 : p === 'p2' ? v > 150000 && v <= 400000 : v > 400000);

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { v: string; l: string }[] }) {
  return (
    <label className="block min-w-0">
      <span className="label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input py-2">
        {options.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
      </select>
    </label>
  );
}

function TourDetail({ tour, onClose }: { tour: Tour; onClose: () => void }) {
  const { t } = useI18n();
  const tt = ui.tours;
  return (
    <Modal onClose={onClose} label={t(tour.title)}>
      <Img id={tour.photo} alt={t(tour.title)} className="aspect-[16/8] w-full" sizes="720px" priority />
      <div className="px-6 pb-10 pt-6 sm:px-9">
        <p className="eyebrow">{t(tourTypes.find((x) => x.id === tour.type)!.label)} · {t(levels[tour.level])}</p>
        <h2 className="display mt-2 text-[30px] leading-tight">{t(tour.title)}</h2>
        <div className="mt-3"><TourMeta tour={tour} /></div>
        <p className="mt-4 text-[15px] leading-relaxed text-ink-2">{t(tour.summary)}</p>

        <h3 className="eyebrow-muted mt-8">{t(tt.included)}</h3>
        <dl className="mt-3 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
          {([[tt.meals, tour.includes.meals], [tt.transport, tour.includes.transport], [tt.stay, tour.includes.stay], [tt.guide, tour.includes.guide]] as const).map(([k, v], i) => (
            <div key={i} className="bg-surface px-4 py-3"><dt className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{t(k)}</dt><dd className="mt-0.5 text-[14px] font-medium">{t(v)}</dd></div>
          ))}
        </dl>

        <h3 className="eyebrow-muted mt-8">{t(tt.itinerary)}</h3>
        <ol className="mt-3 border-l-2 border-line">
          {tour.itinerary.map((d, i) => (
            <li key={i} className="relative pb-5 pl-6 last:pb-0">
              <span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-sand bg-teal" aria-hidden />
              <div className="text-[12px] font-semibold uppercase tracking-wider text-ochre-deep">{i + 1}-{t(tt.day)}</div>
              <div className="font-semibold">{t(d.title)}</div>
              <p className="mt-0.5 text-[14px] text-ink-2">{t(d.text)}</p>
            </li>
          ))}
        </ol>

        <p className="mt-6 text-[13px] text-ink-3"><span className="font-semibold text-ink-2">{t(tt.departures)}:</span> {tour.months.map((m) => t(months[m - 1])).join(', ')}</p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <div>
            <div className="font-serif text-[30px] font-medium text-ink">{kzt(tour.price)}</div>
            <div className="text-[12.5px] text-ink-3">{t(ui.perPerson)}</div>
          </div>
          <Link to={`/booking?tour=${tour.id}`} className="btn-ochre">{t(ui.bookNow)}</Link>
        </div>
      </div>
    </Modal>
  );
}

function CompareModal({ ids, onClose, onRemove }: { ids: string[]; onClose: () => void; onRemove: (id: string) => void }) {
  const { t } = useI18n();
  const tt = ui.tours;
  const list = ids.map(tourById).filter(Boolean) as Tour[];
  const minPrice = Math.min(...list.map((x) => x.price));
  const maxRating = Math.max(...list.map((x) => x.rating));
  const rows: { k: L; v: (x: Tour) => React.ReactNode }[] = [
    { k: tt.price, v: (x) => <span className={x.price === minPrice && list.length > 1 ? 'font-semibold text-teal' : ''}>{kzt(x.price)}</span> },
    { k: tt.duration, v: (x) => `${x.days} ${t(ui.daysLong)}` },
    { k: ui.region, v: (x) => t(regionById(x.region).name) },
    { k: ui.level, v: (x) => t(levels[x.level]) },
    { k: tt.type, v: (x) => t(tourTypes.find((y) => y.id === x.type)!.label) },
    { k: tt.group, v: (x) => `${x.group[0]}–${x.group[1]} ${t(ui.people)}` },
    { k: tt.meals, v: (x) => t(x.includes.meals) },
    { k: tt.transport, v: (x) => t(x.includes.transport) },
    { k: tt.stay, v: (x) => t(x.includes.stay) },
    { k: tt.rating, v: (x) => <span className={x.rating === maxRating && list.length > 1 ? 'font-semibold text-teal' : ''}>★ {x.rating.toFixed(1)} <span className="text-ink-3">({x.reviews})</span></span> },
    { k: tt.places, v: (x) => x.destinations.map((d) => t(destById(d)!.name)).join(', ') },
  ];
  return (
    <Modal onClose={onClose} label={t(tt.compareTitle)} wide>
      <div className="px-5 pb-8 pt-6 sm:px-8">
        <h2 className="display text-[28px]">{t(tt.compareTitle)}</h2>
        {list.length < 2 && <p className="mt-2 text-[14px] text-ochre-deep">{t(tt.compareNeed)}</p>}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr>
                <th scope="col" className="w-40" />
                {list.map((x) => (
                  <th key={x.id} scope="col" className="px-3 pb-4 align-top font-normal">
                    <Img id={x.photo} alt="" className="aspect-[4/3] w-full rounded-xl" sizes="280px" />
                    <div className="mt-2 font-serif text-[17px] font-medium leading-snug text-ink">{t(x.title)}</div>
                    <div className="mt-2 flex gap-2">
                      <Link to={`/booking?tour=${x.id}`} className="btn-teal btn-sm">{t(ui.bookNow)}</Link>
                      <button type="button" onClick={() => onRemove(x.id)} className="btn-ghost btn-sm">{t(tt.remove)}</button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-line">
                  <th scope="row" className="py-3 pr-3 align-top text-[12px] font-semibold uppercase tracking-wider text-ink-3">{t(r.k)}</th>
                  {list.map((x) => <td key={x.id} className="px-3 py-3 align-top text-ink">{r.v(x)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}

export default function Tours() {
  const { t } = useI18n();
  const tt = ui.tours;
  const [params, setParams] = useSearchParams();
  const { compare, toggleCompare, setCompare } = useSession();
  const [warn, setWarn] = useState(false);
  const region = params.get('region') ?? '';
  const dur = (params.get('dur') ?? '') as Dur;
  const price = (params.get('price') ?? '') as Price;
  const type = (params.get('type') ?? '') as TourType | '';
  const month = params.get('month') ?? '';
  const sort = (params.get('sort') ?? 'rec') as Sort;
  const openId = params.get('open');
  const compareOpen = params.get('compare') === '1';

  const set = (patch: Record<string, string | null>, replace = true) =>
    setParams((p) => { const n = new URLSearchParams(p); Object.entries(patch).forEach(([k, v]) => (v ? n.set(k, v) : n.delete(k))); return n; }, { replace });

  const list = useMemo(() => {
    const f = tours.filter((x) =>
      (!region || x.region === region || x.destinations.some((d) => destById(d)?.region === region)) &&
      durOk(dur, x.days) && priceOk(price, x.price) && (!type || x.type === type) && (!month || x.months.includes(Number(month))));
    return [...f].sort((a, b) => (sort === 'price' ? a.price - b.price : sort === 'rating' ? b.rating - a.rating || b.reviews - a.reviews : b.recommended - a.recommended));
  }, [region, dur, price, type, month, sort]);

  useEffect(() => {
    if (!warn) return;
    const id = window.setTimeout(() => setWarn(false), 2400);
    return () => window.clearTimeout(id);
  }, [warn]);

  // The header badge links to ?compare=1; with nothing selected, drop the flag.
  useEffect(() => {
    if (compareOpen && compare.length === 0) set({ compare: null });
  }, [compareOpen, compare.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const onCompare = (id: string) => { if (!toggleCompare(id)) setWarn(true); };
  const openTour = openId ? tourById(openId) : null;
  const filtersOn = region || dur || price || type || month;

  return (
    <>
      <PageHead title={ui.pageTitle.tours} lead={t(tt.lead)} />
      <div className="wrap mt-8">
        <div className="glass grid gap-3 rounded-2xl p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-6">
          <Select label={t(ui.region)} value={region} onChange={(v) => set({ region: v || null })} options={[{ v: '', l: t(ui.home.anyRegion) }, ...regions.map((r) => ({ v: r.id, l: t(r.name) }))]} />
          <Select label={t(tt.duration)} value={dur} onChange={(v) => set({ dur: v || null })} options={[{ v: '', l: t(ui.all) }, { v: '1-2', l: t(tt.d12) }, { v: '3-5', l: t(tt.d35) }, { v: '6+', l: t(tt.d6) }]} />
          <Select label={t(tt.price)} value={price} onChange={(v) => set({ price: v || null })} options={[{ v: '', l: t(tt.pAny) }, { v: 'p1', l: t(tt.p1) }, { v: 'p2', l: t(tt.p2) }, { v: 'p3', l: t(tt.p3) }]} />
          <Select label={t(tt.type)} value={type} onChange={(v) => set({ type: v || null })} options={[{ v: '', l: t(ui.home.anyType) }, ...tourTypes.map((x) => ({ v: x.id, l: t(x.label) }))]} />
          <Select label={t(tt.month)} value={month} onChange={(v) => set({ month: v || null })} options={[{ v: '', l: t(ui.home.anyMonth) }, ...months.map((m, i) => ({ v: String(i + 1), l: t(m) }))]} />
          <Select label={t(tt.sort)} value={sort} onChange={(v) => set({ sort: v === 'rec' ? null : v })} options={[{ v: 'rec', l: t(tt.sRec) }, { v: 'price', l: t(tt.sPrice) }, { v: 'rating', l: t(tt.sRating) }]} />
        </div>

        <div className="mt-6 flex items-center justify-between text-[13px] text-ink-3" aria-live="polite">
          <span><strong className="text-ink">{list.length}</strong> / {tours.length} {t(ui.found)}</span>
          {filtersOn && <button type="button" onClick={() => set({ region: null, dur: null, price: null, type: null, month: null })} className="link">{t(ui.reset)}</button>}
        </div>

        {list.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-dashed border-line-strong p-10 text-center text-ink-3">{t(ui.nothing)}</p>
        ) : (
          <Stagger as="ul" key={`${region}-${dur}-${price}-${type}-${month}-${sort}`} amount={0.02} className="mt-4 space-y-4">
            {list.map((x) => {
              const inCmp = compare.includes(x.id);
              return (
                <StaggerItem as="li" key={x.id} className="card card-hover group grid overflow-hidden md:grid-cols-[minmax(0,320px)_1fr]">
                  <button type="button" onClick={() => set({ open: x.id }, false)} className="block overflow-hidden" aria-label={t(x.title)}>
                    <Img id={x.photo} alt={t(x.title)} className="aspect-[16/10] h-full w-full group-hover:scale-[1.06] md:aspect-auto" sizes="(min-width: 768px) 320px, 100vw" />
                  </button>
                  <div className="flex min-w-0 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="eyebrow">{t(tourTypes.find((y) => y.id === x.type)!.label)} · {t(levels[x.level])}</span>
                      <Rating value={x.rating} reviews={x.reviews} />
                    </div>
                    <h2 className="mt-2 font-serif text-[23px] font-medium leading-snug">
                      <button type="button" onClick={() => set({ open: x.id }, false)} className="text-left hover:text-teal">{t(x.title)}</button>
                    </h2>
                    <div className="mt-2"><TourMeta tour={x} /></div>
                    <p className="mt-3 line-clamp-2 text-[14px] text-ink-2">{t(x.summary)}</p>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-5">
                      <div>
                        <div className="font-serif text-[26px] font-medium leading-none">{kzt(x.price)}</div>
                        <div className="mt-1 text-[12px] text-ink-3">{t(ui.perPerson)}</div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <label className={`chip cursor-pointer select-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal ${inCmp ? 'chip-on' : 'chip-off'}`}>
                          <input type="checkbox" className="sr-only" checked={inCmp} onChange={() => onCompare(x.id)} />
                          {inCmp ? <Check size={14} aria-hidden /> : <Scale size={14} aria-hidden />} {t(tt.compare)}
                        </label>
                        <button type="button" onClick={() => set({ open: x.id }, false)} className="btn-ghost btn-sm">{t(tt.itinerary)}</button>
                        <Link to={`/booking?tour=${x.id}`} className="btn-ochre btn-sm">{t(ui.bookNow)}</Link>
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        )}
      </div>

      <CrossLinks links={[
        { to: '/hotels', eyebrow: ui.nav.hotels, title: ui.pageTitle.hotels },
        { to: '/booking', eyebrow: ui.nav.booking, title: ui.pageTitle.booking },
      ]} />

      {/* Compare bar */}
      {compare.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface-solid/85 shadow-float backdrop-blur-xl">
          <div className="wrap flex flex-wrap items-center gap-3 py-3">
            <span className="text-[13px] font-semibold text-ink">{t(tt.compareBar)} · {compare.length}/{COMPARE_MAX}</span>
            <div className="flex min-w-0 flex-1 flex-wrap gap-1.5">
              {compare.map((id) => (
                <span key={id} className="inline-flex max-w-[220px] items-center gap-1 rounded-full bg-sand-2 py-1 pl-3 pr-1 text-[12.5px]">
                  <span className="truncate">{t(tourById(id)?.title ?? { kz: id, ru: id })}</span>
                  <button type="button" onClick={() => toggleCompare(id)} className="rounded-full p-0.5 hover:bg-line" aria-label={t(tt.remove)}><X size={13} /></button>
                </span>
              ))}
            </div>
            {warn && <span className="text-[12.5px] font-medium text-rose" role="status">{t(tt.compareMax)}</span>}
            <button type="button" onClick={() => setCompare([])} className="btn-ghost btn-sm">{t(tt.compareClear)}</button>
            <button type="button" onClick={() => set({ compare: '1' }, false)} disabled={compare.length < 2} className="btn-teal btn-sm" title={compare.length < 2 ? t(tt.compareNeed) : undefined}>
              <Scale size={14} aria-hidden /> {t(tt.compareOpen)}
            </button>
          </div>
        </div>
      )}
      {compare.length > 0 && <div className="h-20" aria-hidden />}

      {openTour && <TourDetail tour={openTour} onClose={() => set({ open: null })} />}
      {compareOpen && compare.length > 0 && <CompareModal ids={compare} onClose={() => set({ compare: null })} onRemove={(id) => toggleCompare(id)} />}
    </>
  );
}
