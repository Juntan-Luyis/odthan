import type { Metadata } from 'next';
import Link from 'next/link';
import { getHome } from '@/i18n';
import { Icon } from '@/components/Icon';

export const metadata: Metadata = { title: 'Carrière', description: 'Rejoignez ODTHAN : candidature spontanée.', alternates: { canonical: '/carriere' } };
export const dynamic = 'force-dynamic';

export default async function CareersPage() {
  const { h } = await getHome();
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold md:text-4xl">{h.careers.title}</h1>
      <div className="mt-4 h-1 w-14 rounded-full bg-brand" />
      <p className="mt-5 text-xl font-semibold text-navy">{h.careers.intro}</p>
      <p className="mt-3 text-neutral-600">{h.careers.text}</p>
      <ul className="mt-6 space-y-3">
        {h.careers.points.map((p) => (
          <li key={p} className="flex items-start gap-3"><span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand text-white"><Icon name="check" className="h-3.5 w-3.5" /></span>{p}</li>
        ))}
      </ul>
      <Link href="/contact?sujet=carriere" className="btn-shine mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand px-7 font-bold text-white transition hover:bg-brand-dark">{h.careers.cta}<Icon name="arrow" className="h-5 w-5" /></Link>
    </div>
  );
}
