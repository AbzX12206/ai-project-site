import { useState } from 'react';
import { photos } from '../data/photos';

/** Inline SVG landscape used only if an image cannot load — never a broken-image icon. */
export function Placeholder({ label, className = '' }: { label?: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-sand-3 ${className}`} role="img" aria-label={label}>
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <rect width="400" height="250" fill="#141B26" />
        <circle cx="300" cy="70" r="26" fill="#F59E0B" opacity=".6" />
        <path d="M0 190 L90 110 L150 160 L230 80 L320 170 L400 130 V250 H0Z" fill="#14B8A6" opacity=".35" />
        <path d="M0 215 Q100 185 200 205 T400 200 V250 H0Z" fill="#0B0F14" opacity=".8" />
      </svg>
    </div>
  );
}

type Props = { id: string; alt: string; className?: string; sizes?: string; priority?: boolean };

export default function Img({ id, alt, className = '', sizes = '(min-width: 1024px) 50vw, 100vw', priority = false }: Props) {
  const p = photos[id];
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  if (!p || failed) return <Placeholder label={alt} className={className} />;
  return (
    <img
      src={p.src}
      srcSet={`${p.srcSm} 800w, ${p.src} 1600w`}
      sizes={sizes}
      width={p.w}
      height={p.h}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      onLoad={() => setLoaded(true)}
      ref={(el) => { if (el?.complete && el.naturalWidth && !loaded) setLoaded(true); }}
      onError={() => setFailed(true)}
      className={`bg-sand-3 object-cover transition-[opacity,transform] duration-500 ease-out ${loaded ? 'opacity-100' : 'opacity-0'} ${className}`}
    />
  );
}
