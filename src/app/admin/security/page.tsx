import { checkPerm } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Card, Empty, Forbidden, PageHead, Stat } from '@/components/admin-ui';

export const metadata = { title: 'Sécurité' };
export const dynamic = 'force-dynamic';

type Ev = { id: number; created_at: string; kind: string; severity: 'info' | 'warning' | 'critical'; path: string | null; ip_hash: string | null; detail: Record<string, unknown> };
const TONE: Record<Ev['severity'], string> = { info: 'bg-neutral-100 text-neutral-700', warning: 'bg-amber-100 text-amber-900', critical: 'bg-brand text-white' };
const LABEL: Record<Ev['severity'], string> = { info: 'Info', warning: 'Alerte', critical: 'Critique' };

export default async function SecurityAdmin() {
  if (!(await checkPerm('logs.view'))) return <Forbidden />;
  const supabase = await createClient();
  const since = new Date(Date.now() - 24 * 3_600_000).toISOString();
  const [{ data, error }, crit, warn] = await Promise.all([
    supabase.from('security_events').select('*').order('created_at', { ascending: false }).limit(100),
    supabase.from('security_events').select('id', { count: 'exact', head: true }).eq('severity', 'critical').gte('created_at', since),
    supabase.from('security_events').select('id', { count: 'exact', head: true }).eq('severity', 'warning').gte('created_at', since),
  ]);
  const rows = (data ?? []) as Ev[];
  const refs = new Set(rows.filter((r) => r.ip_hash).map((r) => r.ip_hash)).size;
  return (
    <>
      <PageHead title="Sécurité" sub="Événements détectés par le pare-feu applicatif · adresses IP anonymisées (référence partielle)" />
      {error && <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Journal indisponible : exécutez la migration 011_security_events.sql et vérifiez SUPABASE_SERVICE_ROLE_KEY.</p>}
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Stat label="Critiques (24 h)" value={crit.count ?? 0} tone="brand" />
        <Stat label="Alertes (24 h)" value={warn.count ?? 0} />
        <Stat label="Sources distinctes (100 derniers)" value={refs} />
      </div>
      {rows.length === 0 ? <Empty>Aucun événement enregistré.</Empty> : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b bg-neutral-50 text-xs text-neutral-500"><tr><th className="px-3 py-2">Date (UTC)</th><th className="px-3 py-2">Gravité</th><th className="px-3 py-2">Type</th><th className="px-3 py-2">Chemin</th><th className="px-3 py-2">Réf.</th><th className="px-3 py-2">Détail</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.id} className="border-b last:border-0 align-top">
                <td className="whitespace-nowrap px-3 py-2">{r.created_at.slice(0, 19).replace('T', ' ')}</td>
                <td className="px-3 py-2"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${TONE[r.severity]}`}>{LABEL[r.severity]}</span></td>
                <td className="px-3 py-2 font-medium">{r.kind}</td>
                <td className="max-w-[14rem] truncate px-3 py-2" title={r.path ?? ''}>{r.path}</td>
                <td className="px-3 py-2 font-mono text-xs">{r.ip_hash?.slice(0, 8)}</td>
                <td className="px-3 py-2 text-xs text-neutral-600">{Object.entries(r.detail ?? {}).map(([k, v]) => `${k}=${String(v)}`).join(' · ')}</td>
              </tr>))}</tbody>
          </table>
        </Card>
      )}
    </>
  );
}
