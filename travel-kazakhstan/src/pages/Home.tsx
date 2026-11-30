import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown, Compass, Leaf, Search, Users } from 'lucide-react';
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
import { CountUp, EASE, ScrollReveal, Stagger, StaggerItem } from '../components/Motion';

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
  const sel = 'w-full cursor-pointer appearance-none border-0 bg-transparent px-0 py-1 text-[15px] font-semibold text-white focus:outline-none focus:ring-0';
  const cell = 'block px-5 py-3.5 transition-colors hover:bg-white/[0.04]';
  const lab = 'text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55';
  return (
    <form onSubmit={go} aria-label={t(h.searchTitle)}
      className="grid overflow-hidden rounded-3xl border border-white/15 bg-night/45 shadow-float backdrop-blur-2xl md:grid-cols-[1fr_1fr_1fr_auto] md:divide-x md:divide-white/10">
      <label className={cell}><span className={lab}>{t(h.searchRegion)}</span>
        <select value={region} onChange={(e) => setRegion(e.target.value)} className={sel}>
          <option value="">{t(h.anyRegion)}</option>
          {regions.map((r) => <option key={r.id} value={r.id}>{t(r.name)}</option>)}
        </select>
      </label>
      <label className={`${cell} border-t border-white/10 md:border-t-0`}><span className={lab}>{t(h.searchMonth)}</span>
        <select value={month} onChange={(e) => setMonth(e.target.value)} className={sel}>
          <option value="">{t(h.anyMonth)}</option>
          {months.map((m, i) => <option key={i} value={i + 1}>{t(m)}</option>)}
        </select>
      </label>
      <label className={`${cell} border-t border-white/10 md:border-t-0`}><span className={lab}>{t(h.searchType)}</span>
        <select value={type} onChange={(e) => setType(e.target.value)} className={sel}>
          <option value="">{t(h.anyType)}</option>
          {tourTypes.map((x) => <option key={x.id} value={x.id}>{t(x.label)}</option>)}
        </select>
      </label>
      <div className="p-2">
        <motion.button whileTap={{ scale: 0.97 }} type="submit" className="flex h-full w-full items-center justify-center gap-2 rounded-2xl bg-ochre px-7 py-4 text-[15px] font-bold text-night shadow-[0_10px_40px_-10px_rgba(245,158,11,0.8)] transition-colors hover:bg-ochre-deep">
          <Search size={18} aria-hidden /> {t(h.find)}
        </motion.button>
      </div>
    </form>
  );
}

function Hero() {
  const { t } = useI18n();
  const h = ui.home;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const scale = useTransform(scrollYProgress, [0, 1], [1.08, 1.18]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const reduce = useReducedMotion();
  const hero = photos['hero'] ? 'hero' : 'charyn';
  const words = t(h.title).split(' ');

  return (
    <section ref={ref} className="relative isolate -mt-16 overflow-hidden lg:-mt-28">
      <motion.div className="absolute inset-0 will-change-transform" style={reduce ? undefined : { y, scale }}>
        <Img id={hero} alt="" className="h-full w-full" sizes="100vw" priority />
      </motion.div>
      {/* vignette + seamless blend into the canvas */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_30%_40%,transparent_0%,rgba(7,10,14,0.55)_70%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-night/70 via-night/25 to-sand" />
      <motion.div style={reduce ? undefined : { opacity: fade }} className="wrap relative flex min-h-[92vh] flex-col justify-end pb-12 pt-40 lg:pb-16">
        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-night/40 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-ochre-deep backdrop-blur-md">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ochre" aria-hidden /> {t(h.eyebrow)}
        </motion.p>
        <h1 className="mt-5 max-w-5xl font-serif text-[46px] font-medium leading-[1.02] tracking-display text-white sm:text-[72px] lg:text-[92px]" aria-label={t(h.title)}>
          {words.map((w, i) => (
            <span key={`${w}-${i}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
              <motion.span className="inline-block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.08 }}>
                {w}&nbsp;
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.55 }}
          className="mt-6 max-w-2xl text-[16px] leading-relaxed text-white/80 sm:text-[18px]">{t(h.lead)}</motion.p>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE, delay: 0.75 }} className="mt-10">
          <QuickSearch />
        </motion.div>
        <div className="mt-4 flex items-center justify-between text-[11px] text-white/45">
          <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="hidden items-center gap-1.5 sm:inline-flex" aria-hidden>
            <ChevronDown size={14} /> scroll
          </motion.span>
          {photos[hero] && <span className="ml-auto">{t(ui.photoCredit)}: {photos[hero].author} · {photos[hero].license}</span>}
        </div>
      </motion.div>
    </section>
  );
}

function Stats() {
  const { t } = useI18n();
  const avg = (tours.reduce((s, x) => s + x.rating, 0) / tours.length).toFixed(1);
  const items = [
    [String(regions.length), ui.about.n1],
    [String(destinations.length), ui.home.statPlaces],
    [String(tours.length), ui.about.n2],
    [avg, ui.about.n4],
  ] as const;
  return (
    <section className="wrap relative -mt-2" aria-label={t(ui.about.numbersTitle)}>
      <Stagger as="div" className="glass grid grid-cols-2 overflow-hidden rounded-3xl lg:grid-cols-4">
        {items.map(([v, l], i) => (
          <StaggerItem key={i} className={`px-6 py-7 sm:px-8 ${i % 2 ? 'border-l border-line' : ''} ${i >= 2 ? 'border-t border-line lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}>
            <CountUp value={v} className="block font-serif text-[44px] leading-none text-ink" />
            <span className="mt-2 block text-[13px] text-ink-2">{t(l)}</span>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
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
  const photo = pin && destById(pin)?.region === shown ? destById(pin)!.photo : dests[0]?.photo;

  return (
    <section className="wrap overflow-x-clip py-24 lg:py-32" aria-labelledby="map-title">
      <ScrollReveal className="max-w-2xl">
        <p className="eyebrow">{t(h.mapEyebrow)}</p>
        <h2 id="map-title" className="display mt-3 text-[36px] leading-tight sm:text-[48px]">{t(h.mapTitle)}</h2>
        <p className="mt-3 text-[15.5px] text-ink-2">{t(h.mapLead)}</p>
      </ScrollReveal>
      <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start">
        <ScrollReveal className="relative lg:col-span-8" delay={0.1}>
          <div className="pointer-events-none absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,rgba(20,184,166,0.12),transparent)]" aria-hidden />
          <KazMap selected={selected} onSelect={(id) => { setSelected(id); setPin(null); }} onHover={setHover} onPin={setPin} activePin={pin} />
          <p className="mt-2 text-[12px] text-ink-3 lg:hidden">{t(h.mapHint)}</p>
        </ScrollReveal>
        <aside className="lg:col-span-4" aria-live="polite" aria-label={t(h.spotlight)}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={shown} className="card overflow-hidden shadow-float"
              initial={{ opacity: 0, y: 18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
              {photo && (
                <div className="relative overflow-hidden">
                  <Img id={photo} alt={t(r.name)} className="aspect-[16/9] w-full" sizes="420px" />
                  <div className="absolute inset-0 bg-gradient-to-t from-sand-2 via-transparent to-transparent" />
                </div>
              )}
              <div className="p-6">
                <p className="eyebrow">{t(h.spotlight)}</p>
                <h3 className="display mt-1 text-[30px] leading-tight">{t(r.name)}</h3>
                <p className="mt-1 font-serif italic text-ink-2">{t(r.tagline)}</p>
                <dl className="mt-5 space-y-3 text-[13.5px]">
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-3">{t(h.landmarks)}</dt>
                    <dd className="mt-1.5 flex flex-wrap gap-1.5">
                      {dests.map((d) => (
                        <button key={d.id} type="button" onClick={() => { setSelected(d.region); setPin(d.id); }}
                          className={`rounded-full border px-2.5 py-0.5 text-[12.5px] transition-colors ${pin === d.id ? 'border-ochre bg-ochre-soft text-ochre-deep' : 'border-line-strong text-ink-2 hover:border-teal/60 hover:text-ink'}`}>
                          {t(d.name)}
                        </button>
                      ))}
                    </dd>
                  </div>
                  <div className="grid grid-cols-2 gap-3 border-t border-line pt-3">
                    <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-3">{t(ui.season)}</dt><dd className="mt-0.5 font-medium text-ink">{t(r.season)}</dd></div>
                    <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-3">{t(h.startingPrice)}</dt><dd className="mt-0.5 font-semibold text-ochre">{minPrice ? priceFrom(minPrice, lang) : t(h.onRequest)}</dd></div>
                  </div>
                  <div className="border-t border-line pt-3"><dt className="text-[11px] font-semibold uppercase tracking-wider text-ink-3">{t(h.climate)}</dt><dd className="mt-0.5 text-ink-2">{t(r.terrain)}</dd></div>
                </dl>
                <div className="mt-6 flex flex-wrap gap-2">
                  <Link to={`/regions?r=${shown}`} className="btn-teal btn-sm">{t(h.exploreRegion)} <ArrowRight size={15} aria-hidden /></Link>
                  <Link to={`/destinations?region=${shown}`} className="btn-ghost btn-sm">{t(ui.nav.destinations)}</Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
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
  const openDest = open ? destById(open) : null;

  return (
    <>
      <Hero />
      <Stats />
      <MapSection />

      {/* Popular destinations — asymmetric, staggered grid */}
      <section className="relative border-y border-line bg-sand-2/50 py-24 lg:py-32" aria-labelledby="popular-title">
        <div className="wrap">
          <ScrollReveal className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{t(h.popularEyebrow)}</p>
              <h2 id="popular-title" className="display mt-3 text-[36px] leading-tight sm:text-[48px]">{t(h.popularTitle)}</h2>
            </div>
            <Link to="/destinations" className="btn-ghost">{t(h.allDestinations)} <ArrowRight size={16} aria-hidden /></Link>
          </ScrollReveal>
          <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2">
            <StaggerItem className="lg:col-span-5 lg:row-span-2"><DestinationCard d={featured[0]} onOpen={() => setOpen(featured[0].id)} tall className="h-full" /></StaggerItem>
            <StaggerItem className="lg:col-span-4"><DestinationCard d={featured[1]} onOpen={() => setOpen(featured[1].id)} /></StaggerItem>
            <StaggerItem className="lg:col-span-3"><DestinationCard d={featured[2]} onOpen={() => setOpen(featured[2].id)} /></StaggerItem>
            <StaggerItem className="lg:col-span-3"><DestinationCard d={featured[3]} onOpen={() => setOpen(featured[3].id)} /></StaggerItem>
            <StaggerItem className="lg:col-span-4"><DestinationCard d={featured[6]} onOpen={() => setOpen(featured[6].id)} /></StaggerItem>
          </Stagger>
          <Stagger className="mt-4 grid gap-4 sm:grid-cols-2">
            <StaggerItem><DestinationCard d={featured[4]} onOpen={() => setOpen(featured[4].id)} /></StaggerItem>
            <StaggerItem><DestinationCard d={featured[5]} onOpen={() => setOpen(featured[5].id)} /></StaggerItem>
          </Stagger>
        </div>
      </section>

      {/* Why us */}
      <section className="wrap py-24 lg:py-32" aria-labelledby="why-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-4">
            <p className="eyebrow">{t(h.whyEyebrow)}</p>
            <h2 id="why-title" className="display mt-3 text-[34px] leading-tight sm:text-[42px]">{t(h.whyTitle)}</h2>
          </ScrollReveal>
          <Stagger className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
            {([[Compass, h.why1t, h.why1d], [Leaf, h.why2t, h.why2d], [Users, h.why3t, h.why3d]] as const).map(([Icon, title, desc], i) => (
              <StaggerItem key={i} className="card card-hover p-6">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-teal/30 bg-teal-soft text-teal-bright"><Icon size={20} aria-hidden /></span>
                <h3 className="mt-5 text-[17px] font-semibold leading-snug text-ink">{t(title)}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{t(desc)}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Seasonal banner */}
      <section className="wrap pb-28">
        <ScrollReveal className="relative isolate overflow-hidden rounded-[28px] border border-line">
          <Img id="sherkala" alt={t(h.seasonTitle)} className="absolute inset-0 h-full w-full" sizes="100vw" />
          <div className="absolute inset-0 bg-gradient-to-r from-night via-night/75 to-night/10" />
          <div className="relative max-w-xl px-7 py-16 sm:px-12 sm:py-24">
            <p className="text-[12px] font-semibold uppercase tracking-[0.18em] text-ochre-deep">{t(h.seasonEyebrow)}</p>
            <h2 className="mt-3 font-serif text-[34px] font-medium leading-tight text-white sm:text-[46px]">{t(h.seasonTitle)}</h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-white/80">{t(h.seasonLead)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/tours?open=mangystau-jeep" className="btn-ochre">{t(ui.viewTours)} <ArrowRight size={16} aria-hidden /></Link>
              <Link to="/booking?tour=mangystau-jeep" className="btn-ghost">{t(ui.bookNow)}</Link>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {openDest && <DestinationDrawer d={openDest} onClose={() => setOpen(null)} />}
    </>
  );
}
