import Link from 'next/link';
import { getDict, getHome } from '@/i18n';
import { getSiteSettings } from '@/lib/data';
import { getAccess, isStaffRole } from '@/lib/auth';
import { getContactInfo } from '@/lib/contact-info';
import { Logo } from '@/components/Logo';
import { setLang, logout } from '@/app/actions';
import { MobileNav } from '@/components/MobileNav';
import { Icon, WhatsAppIcon } from '@/components/Icon';
import { BrandSocial } from '@/components/BrandSocial';
import { LEGAL_NAME } from '@/lib/company';
import { ConsentBanner, PageTracker } from '@/components/Analytics';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ t, lang }, { h }] = await Promise.all([getDict(), getHome()]);
  const [settings, access] = await Promise.all([getSiteSettings(), getAccess()]);
  const info = getContactInfo(settings);
  const staff = isStaffRole(access.roles);
  const links = [
    { href: '/', label: h.nav.home }, { href: '/#apropos', label: h.nav.about }, { href: '/#activites', label: h.nav.activities },
    { href: '/#projets', label: h.nav.projects }, { href: '/actualites', label: h.nav.news }, { href: '/carriere', label: h.nav.careers },
    { href: '/contact', label: h.nav.contact },
  ];
  const cta = { href: '/contact?sujet=investissement', label: h.nav.invest };
  const langForm = (
    <form action={setLang} className="flex overflow-hidden rounded-lg border border-neutral-300 text-xs font-semibold lg:border-white/25" aria-label="Langue / Lang">
      <button name="lang" value="fr" aria-pressed={lang === 'fr'} className={`px-2.5 py-1.5 ${lang === 'fr' ? 'bg-ink text-white lg:bg-white lg:text-navy-deep' : 'bg-white lg:bg-transparent lg:text-white'}`}>FR</button>
      <button name="lang" value="ht" aria-pressed={lang === 'ht'} className={`px-2.5 py-1.5 ${lang === 'ht' ? 'bg-ink text-white lg:bg-white lg:text-navy-deep' : 'bg-white lg:bg-transparent lg:text-white'}`}>HT</button>
    </form>
  );
  const linkCls = 'inline-flex items-center gap-1.5 transition hover:text-white';
  return (
    <>
      {/* Barre supérieure : localisation, e-mail, téléphone, réseaux sociaux, langue, compte */}
      <div className="bg-navy-deep text-xs text-white/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-5 gap-y-1 px-4 py-1.5">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <li className="inline-flex items-center gap-1.5"><Icon name="pin" className="h-3.5 w-3.5 text-brand" />{h.top.location}</li>
            <li className="hidden sm:block">
              {info.email
                ? <a href={`mailto:${info.email}`} className={linkCls}><Icon name="mail" className="h-3.5 w-3.5 text-brand" />{info.email}</a>
                : <Link href="/contact" className={linkCls}><Icon name="mail" className="h-3.5 w-3.5 text-brand" />{h.top.write}</Link>}
            </li>
            {info.phoneDisplay && <li><a href={`tel:${info.phoneTel}`} className={linkCls}><Icon name="phone" className="h-3.5 w-3.5 text-brand" />{info.phoneDisplay}</a></li>}
          </ul>
          <div className="hidden items-center gap-4 lg:flex">
            <BrandSocial items={info.social} size="sm" />
            {langForm}
            {access.user ? (
              <span className="flex items-center gap-3">
                {staff && <Link href="/admin" className="font-semibold text-white hover:underline">{t.nav.admin}</Link>}
                <Link href="/account" className={linkCls}>{t.nav.account}</Link>
                <form action={logout}><button className="transition hover:text-white">{t.nav.logout}</button></form>
              </span>
            ) : (
              <span className="flex items-center gap-3"><Link href="/login" className={linkCls}>{t.nav.login}</Link><Link href="/register" className={linkCls}>{t.nav.register}</Link></span>
            )}
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <Logo sub={h.footer.tagline} />
          <nav className="hidden items-center gap-5 text-sm font-semibold xl:gap-6 lg:flex" aria-label="Principal">
            {links.map((l) => <Link key={l.href} href={l.href} className="relative py-1 text-neutral-700 transition hover:text-brand after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-brand after:transition-transform hover:after:scale-x-100">{l.label}</Link>)}
          </nav>
          <Link href={cta.href} className="btn-shine hidden min-h-11 items-center rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-md shadow-brand/25 transition hover:-translate-y-0.5 hover:bg-brand-dark lg:inline-flex">{cta.label}</Link>
          <MobileNav label={t.nav.menu} links={links} cta={cta} langForm={langForm}
            auth={access.user ? { account: t.nav.account, logout: t.nav.logout, admin: staff ? t.nav.admin : null } : { login: t.nav.login, register: t.nav.register }}
            logoutAction={logout} />
        </div>
      </header>

      <main>{children}</main>

      <footer className="mt-24 bg-navy-deep text-white/75">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Logo dark sub={h.footer.tagline} />
            <p className="mt-4 max-w-xs text-sm">{h.hero.text}</p>
            <a href="https://www.odthan.com" className="mt-4 inline-block text-sm font-semibold text-white hover:underline">www.odthan.com</a>
          </div>
          <nav aria-label={h.footer.group}>
            <h2 className="text-sm font-bold text-white">{h.footer.group}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {links.slice(1, 6).map((l) => <li key={l.href}><Link href={l.href} className="transition hover:text-white">{l.label}</Link></li>)}
            </ul>
          </nav>
          <nav aria-label={h.footer.info}>
            <h2 className="text-sm font-bold text-white">{h.footer.info}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/mentions-legales" className="transition hover:text-white">{h.footer.legal}</Link></li>
              <li><Link href="/privacy" className="transition hover:text-white">{h.footer.privacy}</Link></li>
              <li><Link href="/plan-du-site" className="transition hover:text-white">{h.footer.sitemap}</Link></li>
              <li><Link href="/contact" className="transition hover:text-white">{h.nav.contact}</Link></li>
              <li><Link href="/account-deletion" className="transition hover:text-white">{h.footer.deletion}</Link></li>
            </ul>
          </nav>
          <div>
            <h2 className="text-sm font-bold text-white">{h.footer.follow}</h2>
            <div className="mt-3"><BrandSocial items={info.social} /></div>
            <ul className="mt-5 space-y-2 text-sm">
              <li className="inline-flex items-center gap-2"><Icon name="pin" className="h-4 w-4 text-brand" />{h.top.location}</li>
              {info.phoneDisplay && <li><a href={`tel:${info.phoneTel}`} className="inline-flex items-center gap-2 transition hover:text-white"><Icon name="phone" className="h-4 w-4 text-brand" />{info.phoneDisplay}</a></li>}
              {info.email && <li><a href={`mailto:${info.email}`} className="inline-flex items-center gap-2 transition hover:text-white"><Icon name="mail" className="h-4 w-4 text-brand" />{info.email}</a></li>}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-white/55">
            <p>© {new Date().getFullYear()} {LEGAL_NAME}. {t.footer.rights}</p>
            <p>www.odthan.com</p>
          </div>
        </div>
      </footer>

      <a href={info.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label={t.contact.whatsappBtn}
        className="fixed bottom-4 right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105">
        <WhatsAppIcon className="h-7 w-7" />
      </a>
      <PageTracker />
      <ConsentBanner text={t.consent.text} accept={t.consent.accept} decline={t.consent.decline} privacy={t.consent.privacy} />
    </>
  );
}
