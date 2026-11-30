import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Copy, Download, Trash2 } from 'lucide-react';
import { fmt, kzt, useI18n, type Lang } from '../i18n';
import { ui } from '../i18n/ui';
import { tours, tourById } from '../data/tours';
import { hotels, hotelById } from '../data/hotels';
import { useSession, type Booking as BookingT } from '../state/session';
import Img from '../components/Img';
import { PageHead } from '../components/Page';

const GUIDE_PER_DAY = 25000;
const TRANSFER = 15000;
const INSURANCE_PER_DAY = 2500;
const CHILD_RATE = 0.6;

type Form = {
  kind: 'tour' | 'hotel';
  itemId: string;
  date: string;
  nights: number;
  rooms: number;
  adults: number;
  children: number;
  guide: boolean;
  transfer: boolean;
  insurance: boolean;
  name: string;
  phone: string;
  email: string;
  requests: string;
  agree: boolean;
};

const pad = (n: number) => String(n).padStart(2, '0');
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const minDate = () => { const d = new Date(); d.setDate(d.getDate() + 3); return isoDate(d); };
const normPhone = (p: string) => {
  const digits = p.replace(/\D/g, '');
  if (digits.length === 11 && (digits[0] === '7' || digits[0] === '8')) return `+7${digits.slice(1)}`;
  if (digits.length === 10) return `+7${digits}`;
  return null;
};
const prettyPhone = (p: string) => p.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 $1 $2 $3 $4');

function makeRef() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  return `KZ-TRV-${new Date().getFullYear()}-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')}`;
}

export function priceOf(f: Pick<Form, 'kind' | 'itemId' | 'nights' | 'rooms' | 'adults' | 'children' | 'guide' | 'transfer' | 'insurance'>) {
  const tour = f.kind === 'tour' ? tourById(f.itemId) : undefined;
  const hotel = f.kind === 'hotel' ? hotelById(f.itemId) : undefined;
  if (!tour && !hotel) return null;
  const days = tour ? tour.days : f.nights;
  const people = f.adults + f.children;
  const lines: { key: string; amount: number; detail: string }[] = [];
  if (tour) {
    lines.push({ key: 'adults', amount: tour.price * f.adults, detail: `${kzt(tour.price)} × ${f.adults}` });
    if (f.children) lines.push({ key: 'children', amount: tour.price * CHILD_RATE * f.children, detail: `${kzt(tour.price * CHILD_RATE)} × ${f.children}` });
  } else if (hotel) {
    lines.push({ key: 'base', amount: hotel.price * f.nights * f.rooms, detail: `${kzt(hotel.price)} × ${f.nights} × ${f.rooms}` });
  }
  if (f.guide) lines.push({ key: 'guide', amount: GUIDE_PER_DAY * days, detail: `${kzt(GUIDE_PER_DAY)} × ${days}` });
  if (f.transfer) lines.push({ key: 'transfer', amount: TRANSFER, detail: '1 × 2' });
  if (f.insurance) lines.push({ key: 'insurance', amount: INSURANCE_PER_DAY * people * days, detail: `${kzt(INSURANCE_PER_DAY)} × ${people} × ${days}` });
  const total = lines.reduce((s, l) => s + l.amount, 0);
  return { lines, total, deposit: Math.round(total * 0.3), days };
}

function receiptText(b: BookingT, lang: Lang) {
  const t = (s: { kz: string; ru: string }) => s[lang];
  const k = ui.booking;
  const item = b.kind === 'tour' ? tourById(b.itemId)?.title : hotelById(b.itemId)?.name;
  return [
    'TRAVEL KAZAKHSTAN',
    `${t(k.reference)}: ${b.ref}`,
    `${t(k.created)}: ${new Date(b.createdAt).toLocaleString(lang === 'kz' ? 'kk-KZ' : 'ru-RU')}`,
    '',
    `${b.kind === 'tour' ? t(k.tour) : t(k.hotel)}: ${item ? t(item) : b.itemId}`,
    `${b.kind === 'tour' ? t(k.date) : t(k.checkin)}: ${b.date}`,
    ...(b.kind === 'hotel' ? [`${t(k.nights)}: ${b.nights}`, `${t(k.rooms)}: ${b.rooms}`] : []),
    `${t(k.adults)}: ${b.adults}`,
    `${t(k.children)}: ${b.children}`,
    '',
    `${t(k.traveler)}: ${b.name}`,
    `${t(k.phone)}: ${prettyPhone(b.phone)}`,
    `${t(k.email)}: ${b.email}`,
    ...(b.requests ? [`${t(k.requests)}: ${b.requests}`] : []),
    '',
    `${t(k.total)}: ${kzt(b.total)}`,
    `${t(k.deposit)}: ${kzt(Math.round(b.total * 0.3))}`,
    '',
    t(k.demo),
  ].join('\n');
}

function Stepper({ step }: { step: number }) {
  const { t } = useI18n();
  const k = ui.booking;
  return (
    <ol className="grid grid-cols-3 gap-2" aria-label="Steps">
      {[k.step1, k.step2, k.step3].map((s, i) => (
        <li key={i} aria-current={step === i ? 'step' : undefined} className={`border-t-[3px] pt-2 text-[13px] font-semibold ${i < step ? 'border-teal text-teal' : i === step ? 'border-ink text-ink' : 'border-line text-ink-4'}`}>
          <span className="mr-1.5 text-[11px]">{String(i + 1).padStart(2, '0')}</span>{t(s)}
        </li>
      ))}
    </ol>
  );
}

function Counter({ label, value, min, max, onChange, hint }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; hint?: string }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} className="h-10 w-10 rounded-full border border-line-strong bg-surface text-lg disabled:opacity-40" aria-label={`${label} −`}>−</button>
        <output className="w-10 text-center font-serif text-[22px]" aria-live="polite">{value}</output>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} className="h-10 w-10 rounded-full border border-line-strong bg-surface text-lg disabled:opacity-40" aria-label={`${label} +`}>+</button>
      </div>
      {hint && <p className="mt-1 text-[11.5px] text-ink-3">{hint}</p>}
    </div>
  );
}

function Receipt({ b, onNew }: { b: BookingT; onNew: () => void }) {
  const { t, lang } = useI18n();
  const k = ui.booking;
  const [copied, setCopied] = useState(false);
  const text = receiptText(b, lang);
  const item = b.kind === 'tour' ? tourById(b.itemId) : undefined;
  const hotel = b.kind === 'hotel' ? hotelById(b.itemId) : undefined;
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `${b.ref}.txt`; document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1500); } catch { /* clipboard unavailable */ }
  };
  return (
    <motion.div initial={{ opacity: 0, y: 30, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 240, damping: 26 }} className="mx-auto max-w-2xl">
      <div className="glass overflow-hidden rounded-3xl shadow-float">
        <div className="relative overflow-hidden border-b border-line bg-[radial-gradient(120%_140%_at_0%_0%,rgba(20,184,166,0.35),rgba(20,184,166,0.06)_60%)] px-7 py-8 text-ink sm:px-10">
          <CheckCircle2 size={32} className="text-teal-bright" aria-hidden />
          <h2 className="mt-3 font-serif text-[32px] font-medium leading-tight">{t(k.confirmed)}</h2>
          <p className="mt-2 text-[14.5px] text-ink-2">{t(k.confirmedLead)}</p>
        </div>
        <div className="px-7 py-7 sm:px-10">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-dashed border-line-strong pb-5">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-ink-3">{t(k.reference)}</span>
            <span className="font-mono text-[22px] font-bold tracking-wider text-ink">{b.ref}</span>
          </div>
          <dl className="mt-5 grid gap-3 text-[14px] sm:grid-cols-2">
            <div className="sm:col-span-2"><dt className="text-ink-3">{b.kind === 'tour' ? t(k.tour) : t(k.hotel)}</dt><dd className="font-semibold">{item ? t(item.title) : hotel ? t(hotel.name) : b.itemId}</dd></div>
            <div><dt className="text-ink-3">{b.kind === 'tour' ? t(k.date) : t(k.checkin)}</dt><dd className="font-semibold">{b.date}{b.kind === 'hotel' && ` · ${b.nights} × ${b.rooms}`}</dd></div>
            <div><dt className="text-ink-3">{t(k.travelers)}</dt><dd className="font-semibold">{b.adults} {t(k.adultsLine)}{b.children ? `, ${b.children} ${t(k.childrenLine)}` : ''}</dd></div>
            <div><dt className="text-ink-3">{t(k.traveler)}</dt><dd className="font-semibold">{b.name}</dd></div>
            <div><dt className="text-ink-3">{t(k.phone)}</dt><dd className="font-semibold">{prettyPhone(b.phone)}</dd></div>
          </dl>
          <div className="mt-6 flex items-end justify-between border-t border-line pt-5">
            <div><div className="text-[12px] uppercase tracking-wider text-ink-3">{t(k.total)}</div><div className="font-serif text-[30px]">{kzt(b.total)}</div></div>
            <div className="text-right text-[13px] text-ink-3">{t(k.deposit)}<div className="font-semibold text-ink">{kzt(Math.round(b.total * 0.3))}</div></div>
          </div>
          <div className="mt-7 flex flex-wrap gap-2">
            <button type="button" onClick={download} className="btn-teal btn-sm"><Download size={14} aria-hidden /> {t(k.download)}</button>
            <button type="button" onClick={copy} className="btn-ghost btn-sm">{copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />} {copied ? t(k.copied) : t(k.copy)}</button>
            <button type="button" onClick={onNew} className="btn-ghost btn-sm">{t(k.newBooking)}</button>
          </div>
          <p className="mt-5 text-[12px] text-ink-3">{t(k.demo)}</p>
        </div>
      </div>
    </motion.div>
  );
}

function MyBookings() {
  const { t } = useI18n();
  const k = ui.booking;
  const { bookings, removeBooking } = useSession();
  return (
    <section id="my-bookings" className="wrap mt-20 scroll-mt-32 pb-24" aria-labelledby="mb-title">
      <h2 id="mb-title" className="display border-b border-line pb-3 text-[30px]">{t(k.myBookings)} <span className="text-ink-4">· {bookings.length}</span></h2>
      {bookings.length === 0 ? <p className="mt-4 text-[14px] text-ink-3">{t(k.noBookings)}</p> : (
        <ul className="divide-y divide-line">
          {bookings.map((b) => {
            const name = b.kind === 'tour' ? tourById(b.itemId)?.title : hotelById(b.itemId)?.name;
            return (
              <li key={b.ref} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
                <span className="font-mono text-[13px] font-bold text-teal">{b.ref}</span>
                <span className="min-w-0 flex-1 text-[14px] font-semibold">{name ? t(name) : b.itemId}</span>
                <span className="text-[13px] text-ink-3">{b.date}</span>
                <span className="text-[14px] font-semibold">{kzt(b.total)}</span>
                <button type="button" onClick={() => removeBooking(b.ref)} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-rose hover:underline"><Trash2 size={13} aria-hidden />{t(k.cancel)}</button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function Booking() {
  const { t } = useI18n();
  const k = ui.booking;
  const [params] = useSearchParams();
  const { addBooking } = useSession();
  const initial = (): Form => {
    const tour = params.get('tour'), hotel = params.get('hotel');
    return {
      kind: hotel && hotelById(hotel) ? 'hotel' : 'tour',
      itemId: hotel && hotelById(hotel) ? hotel : tour && tourById(tour) ? tour : '',
      date: '', nights: 2, rooms: 1, adults: 2, children: 0,
      guide: false, transfer: false, insurance: true,
      name: '', phone: '', email: '', requests: '', agree: false,
    };
  };
  const [f, setF] = useState<Form>(initial);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<BookingT | null>(null);
  const up = <K extends keyof Form>(key: K, v: Form[K]) => { setF((p) => ({ ...p, [key]: v })); setErrors((e) => ({ ...e, [key]: '' })); };

  const price = useMemo(() => priceOf(f), [f]);
  const tour = f.kind === 'tour' ? tourById(f.itemId) : undefined;
  const hotel = f.kind === 'hotel' ? hotelById(f.itemId) : undefined;
  const maxPeople = tour ? tour.group[1] : 12;

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!f.itemId) e.itemId = t(k.errItem);
      if (!f.date) e.date = t(k.errRequired);
      else if (f.date < minDate()) e.date = t(k.errDate);
      if (f.adults < 1) e.adults = t(k.errAdults);
      if (tour && f.adults + f.children > tour.group[1]) e.adults = fmt(t(k.errGroup), { max: tour.group[1] });
    }
    if (s === 2) {
      if (!f.name.trim()) e.name = t(k.errRequired);
      else if (f.name.trim().split(/\s+/).length < 2 || f.name.trim().length < 5) e.name = t(k.errName);
      if (!f.phone.trim()) e.phone = t(k.errRequired);
      else if (!normPhone(f.phone)) e.phone = t(k.errPhone);
      if (!f.email.trim()) e.email = t(k.errRequired);
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = t(k.errEmail);
      if (!f.agree) e.agree = t(k.errAgree);
    }
    setErrors(e);
    if (Object.keys(e).length) {
      window.setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0);
      return false;
    }
    return true;
  };

  const next = () => { if (validate(step)) setStep((s) => s + 1); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 2) return next();
    if (!validate(0)) { setStep(0); return; }
    if (!validate(2) || !price) return;
    const b: BookingT = {
      ref: makeRef(), createdAt: new Date().toISOString(), kind: f.kind, itemId: f.itemId, date: f.date,
      nights: f.nights, rooms: f.rooms, adults: f.adults, children: f.children,
      addons: { guide: f.guide, transfer: f.transfer, insurance: f.insurance }, total: Math.round(price.total),
      name: f.name.trim(), phone: normPhone(f.phone)!, email: f.email.trim(), requests: f.requests.trim(),
    };
    addBooking(b);
    setDone(b);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const reset = () => { setF({ ...initial(), itemId: '' }); setStep(0); setDone(null); setErrors({}); };

  const err = (key: string) => errors[key] ? <p id={`err-${key}`} className="err" role="alert">{errors[key]}</p> : null;
  const inv = (key: string) => ({ 'aria-invalid': !!errors[key] || undefined, 'aria-describedby': errors[key] ? `err-${key}` : undefined });
  const lineLabel: Record<string, string> = {
    adults: `${t(k.adults)}`, children: `${t(k.children)}`, base: t(k.base),
    guide: t(k.guide), transfer: t(k.transfer), insurance: t(k.insurance),
  };

  return (
    <>
      <PageHead title={ui.pageTitle.booking} lead={t(k.lead)} />
      <div className="wrap mt-10">
        {done ? <Receipt b={done} onNew={reset} /> : (
          <form onSubmit={submit} noValidate className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <Stepper step={step} />

              {step === 0 && (
                <fieldset className="fade-in mt-8 space-y-6">
                  <legend className="sr-only">{t(k.step1)}</legend>
                  <div>
                    <span className="label">{t(k.kind)}</span>
                    <div className="inline-flex rounded-full border border-line-strong bg-surface p-1">
                      {(['tour', 'hotel'] as const).map((x) => (
                        <button key={x} type="button" aria-pressed={f.kind === x} onClick={() => setF((p) => ({ ...p, kind: x, itemId: '' }))}
                          className={`rounded-full px-5 py-1.5 text-[13.5px] font-semibold ${f.kind === x ? 'bg-teal text-night' : 'text-ink-2'}`}>
                          {x === 'tour' ? t(k.kindTour) : t(k.kindHotel)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="b-item" className="label">{f.kind === 'tour' ? t(k.tour) : t(k.hotel)}</label>
                    <select id="b-item" value={f.itemId} onChange={(e) => up('itemId', e.target.value)} className={`input ${errors.itemId ? 'input-err' : ''}`} {...inv('itemId')}>
                      <option value="">{t(k.choose)}</option>
                      {f.kind === 'tour'
                        ? tours.map((x) => <option key={x.id} value={x.id}>{t(x.title)} · {x.days} {t(ui.days)} · {kzt(x.price)}</option>)
                        : hotels.map((x) => <option key={x.id} value={x.id}>{t(x.name)} · {kzt(x.price)}/{t(ui.perNight)}</option>)}
                    </select>
                    {err('itemId')}
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="b-date" className="label">{f.kind === 'tour' ? t(k.date) : t(k.checkin)}</label>
                      <input id="b-date" type="date" min={minDate()} value={f.date} onChange={(e) => up('date', e.target.value)} className={`input ${errors.date ? 'input-err' : ''}`} {...inv('date')} />
                      {err('date')}
                    </div>
                    {f.kind === 'hotel' && (
                      <div className="grid grid-cols-2 gap-4">
                        <Counter label={t(k.nights)} value={f.nights} min={1} max={21} onChange={(v) => up('nights', v)} />
                        <Counter label={t(k.rooms)} value={f.rooms} min={1} max={6} onChange={(v) => up('rooms', v)} />
                      </div>
                    )}
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <Counter label={t(k.adults)} value={f.adults} min={1} max={maxPeople} onChange={(v) => up('adults', v)} />
                      {err('adults')}
                    </div>
                    <Counter label={t(k.children)} value={f.children} min={0} max={Math.max(0, maxPeople - f.adults)} onChange={(v) => up('children', v)} hint={f.kind === 'tour' ? t(k.childNote) : undefined} />
                  </div>
                </fieldset>
              )}

              {step === 1 && (
                <fieldset className="fade-in mt-8">
                  <legend className="label">{t(k.addons)}</legend>
                  <div className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                    {([['guide', k.guide, k.guideNote], ['transfer', k.transfer, k.transferNote], ['insurance', k.insurance, k.insuranceNote]] as const).map(([key, l, note]) => (
                      <label key={key} className="flex cursor-pointer items-center gap-4 px-5 py-4 has-[:focus-visible]:bg-teal-soft">
                        <input type="checkbox" checked={f[key]} onChange={(e) => up(key, e.target.checked)} className="h-5 w-5 rounded border-line-strong text-teal accent-teal" />
                        <span className="flex-1"><span className="block text-[15px] font-semibold">{t(l)}</span><span className="text-[12.5px] text-ink-3">{t(note)}</span></span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {step === 2 && (
                <fieldset className="fade-in mt-8 grid gap-5 sm:grid-cols-2">
                  <legend className="sr-only">{t(k.step3)}</legend>
                  <div className="sm:col-span-2">
                    <label htmlFor="b-name" className="label">{t(k.name)}</label>
                    <input id="b-name" autoComplete="name" value={f.name} onChange={(e) => up('name', e.target.value)} className={`input ${errors.name ? 'input-err' : ''}`} {...inv('name')} />
                    {err('name')}
                  </div>
                  <div>
                    <label htmlFor="b-phone" className="label">{t(k.phone)}</label>
                    <input id="b-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+7 7__ ___ __ __" value={f.phone} onChange={(e) => up('phone', e.target.value)} className={`input ${errors.phone ? 'input-err' : ''}`} {...inv('phone')} />
                    {err('phone')}
                  </div>
                  <div>
                    <label htmlFor="b-email" className="label">{t(k.email)}</label>
                    <input id="b-email" type="email" autoComplete="email" value={f.email} onChange={(e) => up('email', e.target.value)} className={`input ${errors.email ? 'input-err' : ''}`} {...inv('email')} />
                    {err('email')}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="b-req" className="label">{t(k.requests)}</label>
                    <textarea id="b-req" rows={3} maxLength={500} value={f.requests} placeholder={t(k.requestsPh)} onChange={(e) => up('requests', e.target.value)} className="input" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="flex items-start gap-3 text-[14px]">
                      <input type="checkbox" checked={f.agree} onChange={(e) => up('agree', e.target.checked)} className="mt-0.5 h-5 w-5 accent-teal" {...inv('agree')} />
                      {t(k.agree)}
                    </label>
                    {err('agree')}
                  </div>
                </fieldset>
              )}

              <div className="mt-10 flex items-center justify-between gap-3 border-t border-line pt-6">
                {step > 0 ? <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-ghost">{t(k.back)}</button> : <span />}
                {step < 2
                  ? <button type="button" onClick={next} className="btn-teal">{t(k.next)}</button>
                  : <button type="submit" className="btn-ochre">{t(k.submit)}</button>}
              </div>
              <p className="mt-4 text-[12px] text-ink-3">{t(k.demo)}</p>
            </div>

            <aside className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-line bg-surface lg:sticky lg:top-32" aria-live="polite">
                {(tour || hotel) && <Img id={tour ? tour.photo : hotel!.photo} alt="" className="aspect-[16/8] w-full" sizes="420px" />}
                <div className="p-6">
                  <h2 className="eyebrow-muted">{t(k.summary)}</h2>
                  {tour && <p className="mt-2 font-serif text-[20px] leading-snug">{t(tour.title)}</p>}
                  {hotel && <p className="mt-2 font-serif text-[20px] leading-snug">{t(hotel.name)}</p>}
                  {!price ? <p className="mt-3 text-[14px] text-ink-3">{t(k.nothingSelected)}</p> : (
                    <>
                      <dl className="mt-4 space-y-2.5 text-[14px]">
                        {price.lines.map((l) => (
                          <div key={l.key} className="flex items-baseline justify-between gap-3">
                            <dt className="min-w-0"><span className="text-ink-2">{lineLabel[l.key]}</span><span className="block text-[11.5px] text-ink-4">{l.detail}</span></dt>
                            <dd className="shrink-0 font-semibold">{kzt(l.amount)}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
                        <span className="text-[13px] font-semibold uppercase tracking-wider">{t(k.total)}</span>
                        <span className="font-serif text-[30px]">{kzt(price.total)}</span>
                      </div>
                      <div className="mt-1 flex justify-between text-[13px] text-ink-3"><span>{t(k.deposit)}</span><span>{kzt(price.deposit)}</span></div>
                    </>
                  )}
                  {!tour && !hotel && <p className="mt-4 text-[13px]"><Link to="/tours" className="link">{t(ui.nav.tours)}</Link> · <Link to="/hotels" className="link">{t(ui.nav.hotels)}</Link></p>}
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
      <MyBookings />
    </>
  );
}
