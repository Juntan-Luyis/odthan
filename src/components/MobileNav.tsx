'use client';
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Icon } from './Icon';

type Auth = { login: string; register: string } | { account: string; logout: string; admin: string | null };
export function MobileNav({ label, links, cta, langForm, auth, logoutAction }: {
  label: string; links: { href: string; label: string }[]; cta: { href: string; label: string }; langForm: ReactNode; auth: Auth; logoutAction: () => void | Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  // Échap ferme le menu ; le défilement de la page est gelé tant qu'il est ouvert.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);
  return (
    <div className="lg:hidden">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-300 transition hover:border-brand">
        <Icon name={open ? 'x' : 'menu'} />
      </button>
      {open && (
        <div id="mobile-menu" className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] animate-slide overflow-y-auto border-b border-neutral-200 bg-white px-4 pb-5 pt-2 shadow-lg">
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((l) => <Link key={l.href} href={l.href} onClick={close} className="border-b border-neutral-100 py-3.5 text-base font-semibold">{l.label}</Link>)}
          </nav>
          <Link href={cta.href} onClick={close} className="btn-shine mt-4 flex min-h-12 items-center justify-center rounded-xl bg-brand font-bold text-white shadow-md">{cta.label}</Link>
          <div className="mt-3 flex flex-col gap-2">
            {'login' in auth ? (
              <>
                <Link href="/login" onClick={close} className="flex min-h-12 items-center justify-center rounded-xl border border-neutral-300 font-semibold">{auth.login}</Link>
                <Link href="/register" onClick={close} className="flex min-h-12 items-center justify-center rounded-xl border border-neutral-300 font-semibold">{auth.register}</Link>
              </>
            ) : (
              <>
                {auth.admin && <Link href="/admin" onClick={close} className="flex min-h-12 items-center justify-center rounded-xl bg-ink font-semibold text-white">{auth.admin}</Link>}
                <Link href="/account" onClick={close} className="flex min-h-12 items-center justify-center rounded-xl border border-neutral-300 font-semibold">{auth.account}</Link>
                <form action={logoutAction}><button className="min-h-12 w-full rounded-xl text-neutral-600">{auth.logout}</button></form>
              </>
            )}
            <div className="mt-2 flex justify-center">{langForm}</div>
          </div>
        </div>
      )}
    </div>
  );
}
