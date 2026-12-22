import type { Metadata } from 'next';
import Link from 'next/link';
import { getHome, getDict } from '@/i18n';

export const metadata: Metadata = { title: 'Plan du site', description: 'Toutes les pages publiques d’ODTHAN.', alternates: { canonical: '/plan-du-site' } };
export const dynamic = 'force-dynamic';

export default async function SitemapPage() {
  const [{ h }, { t }] = await Promise.all([getHome(), getDict()]);
  const sections: [string, string][] = [
    ['/#apropos', h.nav.about], ['/#activites', h.nav.activities], ['/#projets', h.nav.projects], ['/#investir', h.nav.invest],
  ];
  const pages: [string, string][] = [
    ['/', h.nav.home], ['/actualites', h.nav.news], ['/carriere', h.nav.careers], ['/contact', h.nav.contact],
    ['/mentions-legales', h.footer.legal], ['/privacy', h.footer.privacy], ['/account-deletion', h.footer.deletion],
  ];
  const account: [string, string][] = [['/login', t.nav.login], ['/register', t.nav.register], ['/account', t.nav.account]];
  const List = ({ title, items }: { title: string; items: [string, string][] }) => (
    <section><h2 className="text-lg font-bold">{title}</h2><ul className="mt-3 space-y-2">{items.map(([href, label]) => <li key={href}><Link href={href} className="text-neutral-700 hover:text-brand">{label}</Link></li>)}</ul></section>
  );
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold md:text-4xl">{h.sitemap.title}</h1>
      <div className="mt-4 h-1 w-14 rounded-full bg-brand" />
      <p className="mt-5 text-neutral-600">{h.sitemap.intro}</p>
      <div className="mt-8 grid gap-8 sm:grid-cols-3">
        <List title="Pages" items={pages} /><List title={h.sitemap.sections} items={sections} /><List title={h.sitemap.account} items={account} />
      </div>
    </div>
  );
}
