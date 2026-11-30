import { useSearchParams, Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';
import { kzt, useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { regions, regionById } from '../data/regions';
import { destById } from '../data/destinations';
import { amenities, hotels, propertyTypes, type PropertyType } from '../data/hotels';
import Img from '../components/Img';
import { Stagger, StaggerItem } from '../components/Motion';
import { CrossLinks, PageHead } from '../components/Page';

const PRICE_STEPS = [20000, 30000, 40000, 50000, 60000, 70000];

export default function Hotels() {
  const { t } = useI18n();
  const hh = ui.hotels;
  const [params, setParams] = useSearchParams();
  const region = params.get('region') ?? '';
  const type = (params.get('type') ?? '') as PropertyType | '';
  const stars = Number(params.get('stars') ?? 0);
  const max = Number(params.get('max') ?? 70000);
  const set = (k: string, v: string | null) =>
    setParams((p) => { const n = new URLSearchParams(p); if (v) n.set(k, v); else n.delete(k); return n; }, { replace: true });

  const list = hotels
    .filter((h) => (!region || h.region === region) && (!type || h.type === type) && (!stars || (h.stars ?? 0) >= stars) && h.price <= max)
    .sort((a, b) => b.rating - a.rating);
  const usedRegions = regions.filter((r) => hotels.some((h) => h.region === r.id));
  const filtersOn = region || type || stars || max < 70000;

  return (
    <>
      <PageHead title={ui.pageTitle.hotels} lead={t(hh.lead)} />
      <div className="wrap mt-10 grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="space-y-7 lg:sticky lg:top-32">
            <fieldset>
              <legend className="eyebrow-muted mb-2">{t(ui.region)}</legend>
              <select value={region} onChange={(e) => set('region', e.target.value || null)} className="input py-2" aria-label={t(ui.region)}>
                <option value="">{t(ui.home.anyRegion)}</option>
                {usedRegions.map((r) => <option key={r.id} value={r.id}>{t(r.name)}</option>)}
              </select>
            </fieldset>
            <fieldset>
              <legend className="eyebrow-muted mb-2">{t(hh.type)}</legend>
              <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
                <button type="button" onClick={() => set('type', null)} aria-pressed={!type} className={`chip ${!type ? 'chip-on' : 'chip-off'}`}>{t(ui.all)}</button>
                {propertyTypes.map((p) => <button key={p.id} type="button" onClick={() => set('type', p.id)} aria-pressed={type === p.id} className={`chip ${type === p.id ? 'chip-on' : 'chip-off'}`}>{t(p.label)}</button>)}
              </div>
            </fieldset>
            <fieldset>
              <legend className="eyebrow-muted mb-2">{t(hh.stars)}</legend>
              <div className="flex flex-wrap gap-2">
                {[0, 3, 4, 5].map((s) => (
                  <button key={s} type="button" onClick={() => set('stars', s ? String(s) : null)} aria-pressed={stars === s} className={`chip ${stars === s ? 'chip-on' : 'chip-off'}`}>
                    {s ? <>{s}+ <Star size={12} className="fill-current" aria-hidden /></> : t(hh.anyStars)}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="eyebrow-muted mb-2">{t(hh.maxPrice)}</legend>
              <div className="font-serif text-[22px]">{kzt(max)}</div>
              <input type="range" min={0} max={PRICE_STEPS.length - 1} step={1} value={PRICE_STEPS.indexOf(max) === -1 ? PRICE_STEPS.length - 1 : PRICE_STEPS.indexOf(max)}
                onChange={(e) => { const v = PRICE_STEPS[Number(e.target.value)]; set('max', v === 70000 ? null : String(v)); }} className="mt-2 w-full" aria-label={t(hh.maxPrice)} />
              <div className="flex justify-between text-[11px] text-ink-4"><span>{kzt(PRICE_STEPS[0])}</span><span>{kzt(70000)}</span></div>
            </fieldset>
            {filtersOn && <button type="button" onClick={() => setParams({}, { replace: true })} className="link text-[13px]">{t(ui.reset)}</button>}
          </div>
        </aside>

        <div className="min-w-0 lg:col-span-9">
          <p className="text-[13px] text-ink-3" aria-live="polite"><strong className="text-ink">{list.length}</strong> / {hotels.length} {t(ui.found)}</p>
          {list.length === 0 ? (
            <p className="mt-4 rounded-2xl border border-dashed border-line-strong p-10 text-center text-ink-3">{t(ui.nothing)}</p>
          ) : (
            <Stagger as="ul" key={`${region}-${type}-${stars}-${max}`} amount={0.02} className="mt-4 grid gap-5 sm:grid-cols-2">
              {list.map((h) => (
                <StaggerItem as="li" key={h.id} className="card card-hover group flex flex-col overflow-hidden">
                  <div className="relative overflow-hidden">
                    <Img id={h.photo} alt={t(h.name)} className="aspect-[16/10] w-full group-hover:scale-[1.06]" sizes="(min-width: 1024px) 30vw, 100vw" />
                    <span className="absolute left-3 top-3 rounded-full bg-night/60 px-2.5 py-0.5 text-[11.5px] font-semibold text-white backdrop-blur-md">{t(propertyTypes.find((p) => p.id === h.type)!.label)}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-0.5 text-ochre" aria-label={h.stars ? `${h.stars}★` : t(hh.noStars)}>
                          {h.stars ? Array.from({ length: h.stars }).map((_, i) => <Star key={i} size={13} className="fill-current" aria-hidden />) : <span className="text-[11.5px] font-medium text-ink-3">{t(hh.noStars)}</span>}
                        </div>
                        <h2 className="mt-1 font-serif text-[21px] font-medium leading-snug">{t(h.name)}</h2>
                        <p className="mt-0.5 flex items-center gap-1 text-[13px] text-ink-3"><MapPin size={13} aria-hidden /> {t(h.place)} · {t(regionById(h.region).name)}</p>
                      </div>
                      <div className="shrink-0 rounded-lg bg-teal px-2 py-1 text-center text-night" title={t(hh.guestRating)}>
                        <div className="text-[15px] font-bold leading-none">{h.rating.toFixed(1)}</div>
                        <div className="mt-0.5 text-[9.5px] opacity-80">{h.reviews}</div>
                      </div>
                    </div>
                    <p className="mt-3 text-[14px] text-ink-2">{t(h.description)}</p>
                    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="amenities">
                      {h.amenities.map((a) => <li key={a} className="tag">{t(amenities[a])}</li>)}
                    </ul>
                    {h.nearby.length > 0 && (
                      <p className="mt-3 text-[12.5px] text-ink-3">{t(hh.nearby)}: {h.nearby.map((id) => t(destById(id)!.name)).join(', ')}</p>
                    )}
                    <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
                      <div><span className="font-serif text-[22px]">{kzt(h.price)}</span> <span className="text-[12px] text-ink-3">/ {t(ui.perNight)}</span></div>
                      <Link to={`/booking?hotel=${h.id}`} className="btn-teal btn-sm">{t(hh.reserve)}</Link>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          )}
          <p className="mt-6 text-[12px] text-ink-3">{t(hh.note)}</p>
        </div>
      </div>
      <CrossLinks links={[
        { to: '/tours', eyebrow: ui.nav.tours, title: ui.pageTitle.tours },
        { to: '/booking', eyebrow: ui.nav.booking, title: ui.pageTitle.booking },
      ]} />
    </>
  );
}
