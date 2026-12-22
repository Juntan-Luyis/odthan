'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Révèle les éléments [data-reveal] quand ils entrent dans l'écran.
 * Dégrade proprement : sans JS, sans IntersectionObserver ou avec « réduire les animations », tout reste visible
 * (la classe .reveal-ready qui masque les éléments n'est posée que lorsqu'on sait pouvoir les révéler).
 * Relancé à chaque changement de page pour couvrir la navigation côté client.
 */
export function RevealRoot() {
  const path = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)'));
    if (els.length === 0 || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('reveal-ready');
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
