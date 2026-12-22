import type { SocialItem } from '@/lib/contact-info';

/** Icônes des réseaux de ODTHAN (liens externes, aucun suivi). `sm` = pastilles compactes de la barre supérieure. */
export function BrandSocial({ items, size = 'md' }: { items: SocialItem[]; size?: 'sm' | 'md' }) {
  if (items.length === 0) return null;
  const box = size === 'sm' ? 'h-7 w-7' : 'h-10 w-10';
  const glyph = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5';
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((n) => (
        <li key={n.key}>
          <a href={n.url} target="_blank" rel="noopener noreferrer" aria-label={n.label}
            className={`flex ${box} items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-brand focus-visible:outline-white`}>
            <svg viewBox="0 0 24 24" fill="currentColor" className={glyph} aria-hidden="true"><path d={n.path} /></svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
