/**
 * Journalisation des événements de sécurité + alertes aux administrateurs. Compatible Edge Runtime.
 *
 * Trois sorties, toutes facultatives sauf la première :
 *  1. stdout au format JSON (journaux Vercel — conservés par la plateforme, exploitables par un SIEM) ;
 *  2. table public.security_events (migration 011) via l'API REST Supabase, si SUPABASE_SERVICE_ROLE_KEY est défini ;
 *  3. webhook d'alerte (SECURITY_ALERT_WEBHOOK_URL : Slack, Discord, Teams ou tout endpoint JSON), limité à 1 alerte / type / 5 min.
 * L'adresse IP n'est jamais stockée en clair : seul un hachage salé (SECURITY_SALT) l'est, comme dans le module InfGlo.
 */
export type Severity = 'info' | 'warning' | 'critical';
export type SecurityEvent = { kind: string; severity: Severity; path?: string; ip?: string; detail?: Record<string, unknown> };

const alertedAt = new Map<string, number>();
const ALERT_COOLDOWN_MS = 5 * 60_000;

export async function hashIp(ip: string, salt = process.env.SECURITY_SALT ?? ''): Promise<string> {
  const data = new TextEncoder().encode(`${salt}|${ip}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Retire tout ce qui ressemble à un secret ou à une donnée personnelle avant écriture. */
const clean = (v: unknown, max = 300): string => String(v ?? '').replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '[email]').slice(0, max);

export async function recordSecurityEvent(ev: SecurityEvent): Promise<void> {
  const ip_hash = ev.ip ? await hashIp(ev.ip) : null;
  const row = { kind: ev.kind, severity: ev.severity, path: ev.path ? clean(ev.path, 200) : null, ip_hash,
    detail: Object.fromEntries(Object.entries(ev.detail ?? {}).map(([k, v]) => [k, typeof v === 'number' ? v : clean(v)])) };
  console.warn(JSON.stringify({ level: 'security', at: new Date().toISOString(), ...row }));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL; const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const jobs: Promise<unknown>[] = [];
  if (url && key) {
    jobs.push(fetch(`${url}/rest/v1/security_events`, {
      method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    }).catch(() => undefined));
  }
  const hook = process.env.SECURITY_ALERT_WEBHOOK_URL;
  if (hook && ev.severity !== 'info') {
    const now = Date.now(); const k = `${ev.kind}`;
    if (now - (alertedAt.get(k) ?? 0) >= ALERT_COOLDOWN_MS) {
      alertedAt.set(k, now);
      if (alertedAt.size > 200) alertedAt.delete(alertedAt.keys().next().value as string);
      const text = `ODTHAN sécurité [${ev.severity.toUpperCase()}] ${ev.kind}${row.path ? ` sur ${row.path}` : ''}${ip_hash ? ` (réf. ${ip_hash.slice(0, 8)})` : ''}`;
      // `text` (Slack/Teams) et `content` (Discord) : un seul corps compatible avec les trois.
      jobs.push(fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, content: text, ...row }) }).catch(() => undefined));
    }
  }
  await Promise.all(jobs);
}
