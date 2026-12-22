import type { CSSProperties } from 'react';
import Link from 'next/link';
import { getDict, getHome } from '@/i18n';
import { getSiteSettings, searchPublicServices } from '@/lib/data';
import { SITE_URL } from '@/lib/env';
import { BRAND, LEGAL_NAME } from '@/lib/company';
import { getContactInfo } from '@/lib/contact-info';
import { ServiceCard } from '@/components/ServiceCard';
import { Icon } from '@/components/Icon';
import { LogoMark } from '@/components/Logo';

export const dynamic = 'force-dynamic'; // données toujours fraîches : un service publié apparaît immédiatement

/** Délai d'animation échelonné (lu par .hero-in et [data-reveal] dans globals.css). */
const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

export default async function Home() {
  const [{ t }, { h }] = await Promise.all([getDict(), getHome()]);
  const [projects, settings] = await Promise.all([searchPublicServices({}), getSiteSettings()]);
  const info = getContactInfo(settings);

  // Données structurées (SEO). `<` est échappé pour qu'aucun contenu ne puisse fermer la balise <script>.
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Organization', name: BRAND, legalName: LEGAL_NAME, url: SITE_URL, logo: `${SITE_URL}/brand/odthan-logo.png`,
    slogan: 'Infinite vision Global ambition', areaServed: 'HT',
    sameAs: info.social.map((n) => n.url),
    ...(info.phoneTel ? { contactPoint: [{ '@type': 'ContactPoint', telephone: info.phoneTel, contactType: 'customer service', ...(info.email ? { email: info.email } : {}) }] } : {}),
  }).replace(/</g, '\\u003c');

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />

      {/* ── Bannière principale ─────────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-navy text-white" aria-labelledby="hero-title">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero-haiti.svg" alt="" width={1600} height={900} fetchPriority="high" decoding="async"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[100%_center] md:object-[72%_center]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-deep/90 via-navy-deep/50 to-transparent md:via-navy-deep/30" />
        <div className="mx-auto max-w-6xl px-4 pb-44 pt-16 md:pb-52 md:pt-28">
          <div className="max-w-xl">
            <h1 id="hero-title" className="hero-in text-5xl font-extrabold tracking-tight sm:text-6xl md:text-7xl">ODTHAN</h1>
            <div className="hero-in mt-5 h-1 w-16 rounded-full bg-brand" style={delay(100)} />
            <p className="hero-in mt-5 text-2xl font-semibold leading-snug sm:text-3xl" style={delay(160)}>{h.hero.slogan1}<br />{h.hero.slogan2}</p>
            <p className="hero-in mt-5 max-w-md text-base text-white/85 sm:text-lg" style={delay(260)}>{h.hero.text}</p>
            <a href="#apropos" className="btn-shine hero-in mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand px-7 font-bold text-white shadow-lg shadow-black/25 transition hover:-translate-y-0.5 hover:bg-brand-dark" style={delay(360)}>
              {h.hero.cta}<Icon name="arrow" className="h-5 w-5" />
            </a>
          </div>
        </div>
      </section>

      {/* ── Nos activités (panneau qui chevauche la bannière) ───────────────── */}
      <section id="activites" aria-labelledby="activites-title" className="relative z-10 mx-auto -mt-32 max-w-6xl scroll-mt-24 px-4 md:-mt-40">
        <div className="rounded-3xl bg-white p-5 shadow-2xl shadow-navy-deep/25 ring-1 ring-black/5 md:p-8">
          <div className="max-w-2xl">
            <h2 id="activites-title" className="text-2xl font-extrabold md:text-3xl">{h.activities.title}</h2>
            <p className="mt-2 text-neutral-600">{h.activities.intro}</p>
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {h.activities.items.map((a, i) => (
              <li key={a.title} data-reveal style={delay(i * 70)}
                className="group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-5 transition duration-300 hover:-translate-y-1.5 hover:border-brand/40 hover:shadow-xl hover:shadow-navy/10">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-sky text-navy transition duration-300 group-hover:rotate-3 group-hover:bg-brand group-hover:text-white">
                  <Icon name={a.icon} className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-base font-bold leading-snug">{a.title}</h3>
                <p className="mt-2 text-sm text-neutral-600">{a.text}</p>
                <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-brand transition-transform duration-300 group-hover:scale-x-100" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Qui sommes-nous ─────────────────────────────────────────────────── */}
      <section id="apropos" aria-labelledby="apropos-title" className="mx-auto grid max-w-6xl scroll-mt-24 items-center gap-12 px-4 pt-24 md:grid-cols-2">
        <div data-reveal>
          <h2 id="apropos-title" className="text-3xl font-extrabold md:text-4xl">{h.about.title}</h2>
          <div className="mt-4 h-1 w-14 rounded-full bg-brand" />
          <p className="mt-6 text-lg text-neutral-700">{h.about.p1.replace('{name}', LEGAL_NAME)}</p>
          <p className="mt-4 text-neutral-600">{h.about.p2}</p>
          <Link href="/contact" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-navy px-6 font-bold text-navy transition hover:bg-navy hover:text-white">
            {h.about.cta}<Icon name="arrow" className="h-5 w-5" />
          </Link>
        </div>
        <div data-reveal style={delay(120)} className="rounded-3xl bg-navy-deep p-7 text-white shadow-xl md:p-9">
          <LogoMark className="h-auto w-40 rounded-2xl ring-1 ring-white/20" />
          <ul className="mt-7 space-y-4">
            {h.about.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-lg font-semibold">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand"><Icon name="check" className="h-4 w-4" /></span>{p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Nos valeurs ─────────────────────────────────────────────────────── */}
      <section aria-labelledby="valeurs-title" className="mt-24 bg-navy-deep py-20 text-white">
        <div className="mx-auto max-w-6xl px-4">
          <div className="max-w-2xl" data-reveal>
            <h2 id="valeurs-title" className="text-3xl font-extrabold md:text-4xl">{h.values.title}</h2>
            <p className="mt-3 text-white/70">{h.values.intro}</p>
          </div>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {h.values.items.map((v, i) => (
              <li key={v.title} data-reveal style={delay(i * 80)}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 transition duration-300 hover:-translate-y-1 hover:border-brand/60 hover:bg-white/10">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white"><Icon name={v.icon} className="h-6 w-6" /></span>
                <h3 className="mt-5 text-lg font-bold">{v.title}</h3>
                <p className="mt-2 text-sm text-white/70">{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Bannière investissement ─────────────────────────────────────────── */}
      <section id="investir" aria-labelledby="investir-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-20">
        <div data-reveal className="relative isolate overflow-hidden rounded-3xl bg-navy-deep text-white shadow-2xl shadow-navy-deep/30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/invest-haiti.svg" alt="" width={1200} height={700} loading="lazy" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-deep/90 via-navy-deep/60 to-navy-deep/10" />
          <div className="max-w-2xl px-6 py-16 sm:px-10 md:py-24">
            <h2 id="investir-title" className="text-3xl font-extrabold leading-tight sm:text-4xl md:text-5xl">{h.invest.title}</h2>
            <p className="mt-4 max-w-lg text-white/85">{h.invest.text}</p>
            <Link href="/contact?sujet=investissement" className="btn-shine mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand px-7 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-dark">
              {h.invest.cta}<Icon name="arrow" className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Nos projets : uniquement les projets publiés depuis l'administration ── */}
      <section id="projets" aria-labelledby="projets-title" className="mx-auto max-w-6xl scroll-mt-24 px-4 pt-24">
        <h2 id="projets-title" className="text-3xl font-extrabold md:text-4xl">{h.projects.title}</h2>
        <div className="mt-4 h-1 w-14 rounded-full bg-brand" />
        <p className="mt-5 max-w-2xl text-neutral-600">{h.projects.intro}</p>
        {projects.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-neutral-300 p-10 text-center">
            <p className="font-semibold">{h.projects.empty}</p>
            <Link href="/contact" className="mt-4 inline-block font-semibold text-brand">{h.news.cta}</Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{projects.map((p) => <ServiceCard key={p.id} s={p} t={t} />)}</div>
        )}
      </section>
    </>
  );
}
