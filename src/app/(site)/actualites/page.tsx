import type { Metadata } from 'next';
import Link from 'next/link';
import { getHome } from '@/i18n';

export const metadata: Metadata = { title: 'Actualités', description: 'Annonces et nouvelles du groupe ODTHAN.', alternates: { canonical: '/actualites' } };
export const dynamic = 'force-dynamic';

export default async function NewsPage() {
  const { h } = await getHome();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold md:text-4xl">{h.news.title}</h1>
      <div className="mt-4 h-1 w-14 rounded-full bg-brand" />
      <p className="mt-5 text-neutral-600">{h.news.intro}</p>
      <div className="mt-10 rounded-2xl border border-dashed border-neutral-300 p-10 text-center">
        <p className="font-semibold">{h.news.empty}</p>
        <Link href="/contact" className="mt-4 inline-block font-semibold text-brand">{h.news.cta}</Link>
      </div>
    </div>
  );
}
