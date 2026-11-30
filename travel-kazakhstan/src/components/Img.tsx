import { useState } from 'react';
import { photos } from '../data/photos';

/** Inline SVG landscape used when an image cannot load — never a broken-image icon. */
export function Placeholder({ label, className = '' }: { label?: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-sand-3 ${className}`} role="img" aria-label={label}>
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
        <rect width="400" height="250" fill="#ECE6DC" />
        <circle cx="300" cy="70" r="26" fill="#E0A458" opacity=".8" />
        <path d="M0 190 L90 110 L150 160 L230 80 L320 170 L400 130 V250 H0Z" fill="#0E5A58" opacity=".85" />
        <path d="M0 215 Q100 185 200 205 T400 200 V250 H0Z" fill="#C67D28" opacity=".55" />
      </svg>
    </div>
  );
}

type Props = {
  id: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export default function Img({ id, alt, className = '', sizes = '(min-width: 1024px) 50vw, 100vw', priority = false }: Props) {
  const p = photos[id];
  const [failed, setFailed] = useState(false);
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
      onError={() => setFailed(true)}
      className={`bg-sand-3 object-cover ${className}`}
    />
  );
}
