import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Plus } from 'lucide-react';
import { useI18n } from '../i18n';
import { ui } from '../i18n/ui';
import { faq, offices } from '../data/contact';
import KazMap from '../components/KazMap';
import { ScrollReveal } from '../components/Motion';
import { CrossLinks, PageHead } from '../components/Page';

type F = { name: string; email: string; phone: string; topic: string; message: string };
const EMPTY: F = { name: '', email: '', phone: '', topic: 'custom', message: '' };

export default function Contact() {
  const { t } = useI18n();
  const c = ui.contact;
  const [f, setF] = useState<F>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof F, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof F, boolean>>>({});
  const [sent, setSent] = useState<string | null>(null);
  const [office, setOffice] = useState('astana');

  const check = (v: F) => {
    const e: Partial<Record<keyof F, string>> = {};
    if (v.name.trim().length < 2) e.name = t(ui.booking.errRequired);
    if (!v.email.trim()) e.email = t(ui.booking.errRequired);
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = t(ui.booking.errEmail);
    if (v.phone.trim() && v.phone.replace(/\D/g, '').length < 10) e.phone = t(ui.booking.errPhone);
    if (v.message.trim().length < 20) e.message = t(c.errMessage);
    return e;
  };
  const up = (k: keyof F, v: string) => {
    const next = { ...f, [k]: v };
    setF(next);
    if (touched[k]) setErrors(check(next)); // instant validation once a field has been visited
  };
  const blur = (k: keyof F) => { setTouched((p) => ({ ...p, [k]: true })); setErrors(check(f)); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = check(f);
    setErrors(errs);
    setTouched({ name: true, email: true, phone: true, message: true });
    if (Object.keys(errs).length) { window.setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0); return; }
    setSent(`REQ-${Date.now().toString(36).toUpperCase().slice(-6)}`);
  };
  const showErr = (k: keyof F) => touched[k] && errors[k];
  const inv = (k: keyof F) => ({ 'aria-invalid': showErr(k) ? true : undefined, 'aria-describedby': showErr(k) ? `c-err-${k}` : undefined });
  const err = (k: keyof F) => showErr(k) ? <p id={`c-err-${k}`} className="err" role="alert">{errors[k]}</p> : null;

  return (
    <>
      <PageHead title={ui.pageTitle.contact} lead={t(c.lead)} />

      <ScrollReveal as="section" className="wrap mt-12 grid gap-8 lg:grid-cols-12" aria-labelledby="offices-title">
        <h2 id="offices-title" className="sr-only">{t(c.offices)}</h2>
        <div className="grid gap-4 lg:col-span-5">
          {offices.map((o) => (
            <button key={o.id} type="button" onClick={() => setOffice(o.id)} aria-pressed={office === o.id}
              className={`rounded-2xl border p-5 text-left backdrop-blur-xl transition-[border-color,box-shadow] duration-300 ${office === o.id ? 'border-teal/60 bg-surface shadow-glow' : 'border-line bg-surface hover:border-teal/40'}`}>
              <h3 className="font-serif text-[20px] font-medium">{t(o.title)}</h3>
              <ul className="mt-3 space-y-1.5 text-[13.5px] text-ink-2">
                <li className="flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-teal" aria-hidden /><span><span className="sr-only">{t(c.address)}: </span>{t(o.address)}</span></li>
                <li className="flex gap-2"><Phone size={15} className="mt-0.5 shrink-0 text-teal" aria-hidden />{o.phone}</li>
                <li className="flex gap-2"><Mail size={15} className="mt-0.5 shrink-0 text-teal" aria-hidden /><span className="break-all">{o.email}</span></li>
                <li className="flex gap-2"><Clock size={15} className="mt-0.5 shrink-0 text-teal" aria-hidden /><span><span className="sr-only">{t(c.hoursLabel)}: </span>{t(c.hours)}</span></li>
              </ul>
            </button>
          ))}
        </div>
        <div className="lg:col-span-7">
          <div className="glass relative overflow-hidden rounded-3xl p-4 sm:p-8">
            <p className="eyebrow">{t(c.offices)}</p>
            <KazMap className="mt-4" showDestinations={false} showRoutes={false} selected={offices.find((o) => o.id === office)!.region}
              onSelect={(r) => { const o = offices.find((x) => x.region === r); if (o) setOffice(o.id); }}
              onPin={(id) => setOffice(id)} activePin={office}
              extraPins={offices.map((o) => ({ id: o.id, lat: o.lat, lon: o.lon, label: t(o.title), region: o.region }))} />
            <p className="mt-4 text-[14px] font-semibold">{t(offices.find((o) => o.id === office)!.address)}</p>
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal as="section" className="wrap mt-20 grid gap-12 lg:grid-cols-12" aria-labelledby="form-title">
        <div className="lg:col-span-7">
          <h2 id="form-title" className="display text-[32px]">{t(c.formTitle)}</h2>
          {sent ? (
            <div className="fade-in mt-6 rounded-2xl border border-teal bg-teal-soft p-7" role="status">
              <CheckCircle2 size={28} className="text-teal" aria-hidden />
              <h3 className="mt-3 font-serif text-[24px]">{t(c.sent)}</h3>
              <p className="mt-2 text-[14.5px] text-ink-2">{t(c.sentLead)} <strong className="font-mono">{sent}</strong></p>
              <button type="button" onClick={() => { setF(EMPTY); setSent(null); setTouched({}); setErrors({}); }} className="btn-ghost btn-sm mt-5">{t(c.another)}</button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="c-name" className="label">{t(c.name)}</label>
                <input id="c-name" autoComplete="name" value={f.name} onChange={(e) => up('name', e.target.value)} onBlur={() => blur('name')} className={`input ${showErr('name') ? 'input-err' : ''}`} {...inv('name')} />
                {err('name')}
              </div>
              <div>
                <label htmlFor="c-email" className="label">{t(c.email)}</label>
                <input id="c-email" type="email" autoComplete="email" value={f.email} onChange={(e) => up('email', e.target.value)} onBlur={() => blur('email')} className={`input ${showErr('email') ? 'input-err' : ''}`} {...inv('email')} />
                {err('email')}
              </div>
              <div>
                <label htmlFor="c-phone" className="label">{t(c.phone)}</label>
                <input id="c-phone" type="tel" autoComplete="tel" placeholder="+7 7__ ___ __ __" value={f.phone} onChange={(e) => up('phone', e.target.value)} onBlur={() => blur('phone')} className={`input ${showErr('phone') ? 'input-err' : ''}`} {...inv('phone')} />
                {err('phone')}
              </div>
              <div>
                <label htmlFor="c-topic" className="label">{t(c.topic)}</label>
                <select id="c-topic" value={f.topic} onChange={(e) => up('topic', e.target.value)} className="input">
                  {([['custom', c.tCustom], ['group', c.tGroup], ['booking', c.tBooking], ['other', c.tOther]] as const).map(([v, l]) => <option key={v} value={v}>{t(l)}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="c-msg" className="label">{t(c.message)}</label>
                <textarea id="c-msg" rows={5} maxLength={1500} placeholder={t(c.messagePh)} value={f.message} onChange={(e) => up('message', e.target.value)} onBlur={() => blur('message')} className={`input ${showErr('message') ? 'input-err' : ''}`} {...inv('message')} />
                <div className="flex justify-between">{err('message') ?? <span />}<span className="mt-1 text-[11.5px] text-ink-4">{f.message.trim().length}/20+</span></div>
              </div>
              <div className="sm:col-span-2"><button type="submit" className="btn-teal">{t(c.send)}</button></div>
            </form>
          )}
        </div>

        <div className="lg:col-span-5">
          <h2 className="display text-[32px]">{t(c.faq)}</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {faq.map((item, i) => (
              <details key={i} className="group py-1" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-semibold [&::-webkit-details-marker]:hidden">
                  {t(item.q)}
                  <Plus size={18} className="shrink-0 text-teal transition-transform group-open:rotate-45" aria-hidden />
                </summary>
                <p className="pb-4 text-[14px] leading-relaxed text-ink-2">{t(item.a)}</p>
              </details>
            ))}
          </div>
        </div>
      </ScrollReveal>

      <CrossLinks links={[
        { to: '/tours', eyebrow: ui.nav.tours, title: ui.pageTitle.tours },
        { to: '/booking', eyebrow: ui.nav.booking, title: ui.pageTitle.booking },
      ]} />
    </>
  );
}
