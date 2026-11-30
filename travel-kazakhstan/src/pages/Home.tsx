import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Leaf, Search, Users } from 'lucide-react';
import { priceFrom, useI18n } from '../i18n';
import { months, ui } from '../i18n/ui';
import { regions, regionById, type RegionId } from '../data/regions';
import { destinations, destById } from '../data/destinations';
import { tours, tourTypes } from '../data/tours';
import { photos } from '../data/photos';
import Img from '../components/Img';
import KazMap from '../components/KazMap';
import DestinationDrawer from '../components/DestinationDrawer';
import { DestinationCard } from '../components/Cards';
import { useTitle } from '../components/Page';

const FEATURED = ['bozzhyra', 'kolsai', 'yasawi', 'burabay', 'kaindy', 'katon', 'baikonur'];

function QuickSearch() {
  const { t } = useI18n();
  const h = ui.home;
  const nav = useNavigate();
  const [region, setRegion] = useState('');
  const [month, setMonth] = useState('');
  const [type, setType] = useState('');
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (region) q.set('region', region);
    if (month) q.set('month', month);
    if (type) q.set('type', type);
    nav(`/tours${q.toString() ? `?${q}` : ''}`);
  };
  const sel = 'w-full appearance-none rounded-xl border-0 bg-transparent px-0 py-1 text-[15px] font-semibold text-ink focus:outline-none focus:ring-0';
  return (
    <form onSubmit={go} className="grid gap-px overflow-hidden rounded-2xl bg-line shadow-[0_20px_60px_-20px_rgba(20,24,31,.45)] md:grid-cols-[1fr_1fr_1fr_auto]" aria-label={t(h.searchTitle)}>
      <label className="block bg-white px-5 py-3.5">
        <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{t(h.searchRegion)}</span>
        <select value={region} onChange={(e) => setRegion(e.target.value)} className={sel}>
          <option value="">{t(h.anyRegion)}</option>
          {regions.map((r) => <option key={r.id} value={r.id}>{t(r.name)}</option>)}
        </select>
      </label>
      <label className="block bg-white px-5 py-3.5">
        <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{t(h.searchMonth)}</span>
        <select value={month} onChange={(e) => setMonth(e.target.value)} className={sel}>
          <option value="">{t(h.anyMonth)}</option>
          {months.map((m, i) => <option key={i} value={i + 1}>{t(m)}</option>)}
        </select>
      </label>
      <label className="block bg-white px-5 py-3.5">
        <span className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{t(h.searchType)}</span>
        <select value={type} onChange={(e) => setType(e.target.value)} className={sel}>
          <option value="">{t(h.anyType)}</option>
          {tourTypes.map((x) => <option key={x.id} value={x.id}>{t(x.label)}</option>)}
        </select>
      </label>
      <button type="submit" className="flex items-center justify-center gap-2 bg-ochre px-7 py-4 text-[15px] font-semibold text-white transition-colors hover:bg-ochre-deep">
        <Search size={18} aria-hidden /> {t(h.find)}
      </button>
    </form>
  );
}

function MapSection() {
  const { t, lang } = useI18n();
  const h = ui.home;
  const [selected, setSelected] = useState<RegionId>('mangystau');
  const [hover, setHover] = useState<RegionId | null>(null);
  const [pin, setPin] = useState<string | null>(null);
  const shown = hover ?? selected;
  const r = regionById(shown);
  const dests = destinations.filter((d) => d.region === shown);
  const regionTours = tours.filter((x) => x.region === shown || x.destinations.some((id) => destById(id)?.region === shown));
  const minPrice = regionTours.length ? Math.min(...regionTours.map((x) => x.price)) : null;

  return (
    <section className="wrap py-20 lg:py-28" aria-labelledby="map-title">
      <div className="max-w-2xl">
        <p className="eyebrow">{t(h.mapEyebrow)}</p>
        <h2 id="map-title" className="display mt-3 text-[34px] leading-tight sm:text-[44px]">{t(h.mapTitle)}</h2>
        <p className="mt-3 text-[15px] text-ink-2">{t(h.mapLead)}</p>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-8">
          <KazMap selected={selected} onSelect={(id) => { setSelected(id); setPin(null); }} onHover={setHover} onPin={setPin} activePin={pin} />
          <p className="mt-2 text-[12px] text-ink-3 lg:hidden">{t(h.mapHint)}</p>
        </div>
        <aside className="lg:col-span-4" aria-live="polite" aria-label={t(h.spotlight)}>
          <div key={shown} className="fade-in card overflow-hidden">
            {dests[0] && <Img id={(pin && destById(pin)?.region === shown ? destById(pin)!.photo : dests[0].photo)} alt={t(r.name)} className="aspect-[16/9] w-full" sizes="420px" />}
            <div className="p-6">
              <p className="eyebrow">{t(h.spotlight)}</p>
              <h3 className="display mt-1 text-[28px] leading-tight">{t(r.name)}</h3>
              <p className="mt-1 font-serif italic text-ink-2">{t(r.tagline)}</p>
              <dl className="mt-5 space-y-3 text-[13.5px]">
                <div>
                  <dt className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{t(h.landmarks)}</dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {dests.map((d) => (
                      <button key={d.id} type="button" onClick={() => { setSelected(d.region); setPin(d.id); }}
                        className={`rounded-full border px-2.5 py-0.5 text-[12.5px] ${pin === d.id ? 'border-ochre bg-ochre-soft text-ochre-deep' : 'border-line-strong text-ink-2 hover:border-ink-3'}`}>
                        {t(d.name)}
                      </button>
                    ))}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-3 border-t border-line pt-3">
                  <div><dt className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{t(ui.season)}</dt><dd className="mt-0.5 font-medium">{t(r.season)}</dd></div>
                  <div><dt className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{t(h.startingPrice)}</dt><dd className="mt-0.5 font-semibold text-teal">{minPrice ? priceFrom(minPrice, lang) : t(h.onRequest)}</dd></div>
                </div>
                <div className="border-t border-line pt-3"><dt className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-3">{t(h.climate)}</dt><dd className="mt-0.5 text-ink-2">{t(r.terrain)}</dd></div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link to={`/regions?r=${shown}`} className="btn-teal btn-sm">{t(h.exploreRegion)} <ArrowRight size={15} aria-hidden /></Link>
                <Link to={`/destinations?region=${shown}`} className="btn-ghost btn-sm">{t(ui.nav.destinations)}</Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useI18n();
  const h = ui.home;
  useTitle(t(ui.nav.home));
  const [open, setOpen] = useState<string | null>(null);
  const featured = FEATURED.map((id) => destById(id)!);
  const hero = photos['hero'] ? 'hero' : 'charyn';
  const openDest = open ? destById(open) : null;

  return (
    <>
      {/* Hero */}
      <section className="relative isolate">
        <div className="absolute inset-0">
          <Img id={hero} alt="" className="h-full w-full" sizes="100vw" priority />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/35 to-ink/75" />
        </div>
        <div className="wrap relative flex min-h-[78vh] flex-col justify-end pb-10 pt-28 sm:min-h-[82vh] lg:pb-14">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#F2C98A]">{t(h.eyebrow)}</p>
          <h1 className="mt-4 max-w-4xl font-serif text-[44px] font-medium leading-[1.02] tracking-display text-white sm:text-[68px] lg:text-[86px]">{t(h.title)}</h1>
          <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-white/85 sm:text-[17.5px]">{t(h.lead)}</p>
          <div className="mt-10"><QuickSearch /></div>
          {photos[hero] && <p className="mt-3 text-right text-[10.5px] text-white/60">{t(ui.photoCredit)}: {photos[hero].author} · {photos[hero].license}</p>}
        </div>
      </section>

      <MapSection />

      {/* Popular destinations — asymmetric grid */}
      <section className="border-y border-line bg-sand-2/60 py-20 lg:py-28" aria-labelledby="popular-title">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{t(h.popularEyebrow)}</p>
              <h2 id="popular-title" className="display mt-3 text-[34px] leading-tight sm:text-[44px]">{t(h.popularTitle)}</h2>
            </div>
            <Link to="/destinations" className="btn-ghost">{t(h.allDestinations)} <ArrowRight size={16} aria-hidden /></Link>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2">
            <DestinationCard d={featured[0]} onOpen={() => setOpen(featured[0].id)} tall className="lg:col-span-5 lg:row-span-2" />
            <DestinationCard d={featured[1]} onOpen={() => setOpen(featured[1].id)} className="lg:col-span-4" />
            <DestinationCard d={featured[2]} onOpen={() => setOpen(featured[2].id)} className="lg:col-span-3" />
            <DestinationCard d={featured[3]} onOpen={() => setOpen(featured[3].id)} className="lg:col-span-3" />
            <DestinationCard d={featured[6]} onOpen={() => setOpen(featured[6].id)} className="lg:col-span-4" />
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <DestinationCard d={featured[4]} onOpen={() => setOpen(featured[4].id)} />
            <DestinationCard d={featured[5]} onOpen={() => setOpen(featured[5].id)} />
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="wrap py-20 lg:py-28" aria-labelledby="why-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">{t(h.whyEyebrow)}</p>
            <h2 id="why-title" className="display mt-3 text-[32px] leading-tight sm:text-[40px]">{t(h.whyTitle)}</h2>
          </div>
          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
            {([[Compass, h.why1t, h.why1d], [Leaf, h.why2t, h.why2d], [Users, h.why3t, h.why3d]] as const).map(([Icon, title, desc], i) => (
              <div key={i} className="border-t-2 border-ink pt-5">
                <Icon size={22} className="text-teal" aria-hidden />
                <h3 className="mt-4 text-[17px] font-semibold leading-snug">{t(title)}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{t(desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seasonal banner */}
      <section className="wrap pb-24">
        <div className="relative isolate overflow-hidden rounded-3xl">
          <Img id="sherkala" alt={t(h.seasonTitle)} className="absolute inset-0 h-full w-full" sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/60 to-ink/10" />
          <div className="relative max-w-xl px-7 py-14 sm:px-12 sm:py-20">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-[#F2C98A]">{t(h.seasonEyebrow)}</p>
            <h2 className="mt-3 font-serif text-[32px] font-medium leading-tight text-white sm:text-[42px]">{t(h.seasonTitle)}</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-white/85">{t(h.seasonLead)}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/tours?open=mangystau-jeep" className="btn-ochre">{t(ui.viewTours)} <ArrowRight size={16} aria-hidden /></Link>
              <Link to="/booking?tour=mangystau-jeep" className="btn border border-white/60 text-white hover:bg-white hover:text-ink">{t(ui.bookNow)}</Link>
            </div>
          </div>
        </div>
      </section>

      {openDest && <DestinationDrawer d={openDest} onClose={() => setOpen(null)} />}
    </>
  );
}
