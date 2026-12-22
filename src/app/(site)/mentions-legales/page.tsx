import type { Metadata } from 'next';
import { getHome } from '@/i18n';
import { LEGAL_DETAILS, LEGAL_NAME } from '@/lib/company';

export const metadata: Metadata = { title: 'Mentions légales', description: 'Mentions légales du site ODTHAN.', alternates: { canonical: '/mentions-legales' } };
export const dynamic = 'force-dynamic';

export default async function LegalPage() {
  const { h, lang } = await getHome();
  const fill = (s: string) => s.replace('{name}', LEGAL_NAME);
  const L = lang === 'ht'
    ? { capital: 'Kapital sosyal', registre: 'Nimewo anrejistreman', nif: 'NIF', adresse: 'Adrès', directeurPublication: 'Responsab piblikasyon' }
    : { capital: 'Capital social', registre: 'Immatriculation', nif: 'NIF', adresse: 'Adresse', directeurPublication: 'Directeur de la publication' };
  const details = (Object.keys(L) as (keyof typeof L)[]).filter((k) => LEGAL_DETAILS[k].trim());
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-extrabold md:text-4xl">{h.legal.title}</h1>
      <div className="mt-4 h-1 w-14 rounded-full bg-brand" />
      <div className="mt-8 space-y-6">
        {h.legal.sections.map((s, i) => (
          <section key={s.h}>
            <h2 className="text-lg font-bold">{s.h}</h2>
            <p className="mt-2 text-neutral-700">{fill(s.p)}</p>
            {i === 0 && details.length > 0 && (
              <dl className="mt-3 space-y-1 text-neutral-700">{details.map((k) => <div key={k}><dt className="inline font-semibold">{L[k]} : </dt><dd className="inline">{LEGAL_DETAILS[k]}</dd></div>)}</dl>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
