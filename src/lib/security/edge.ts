/**
 * ODTHAN Security — briques pures, compatibles Edge Runtime (aucune API Node, aucun import externe).
 * Utilisées par src/middleware.ts ; testées dans tests/security.test.ts.
 *
 * Limites assumées : l'état (compteurs, blocages) vit en mémoire d'une instance serverless.
 * Il freine les abus courants à coût nul, mais ne remplace PAS un pare-feu réseau (Vercel Firewall / Cloudflare)
 * pour un vrai DDoS volumétrique — voir docs/SECURITY.md.
 */

export type ThreatKind = 'sqli' | 'xss' | 'path_traversal' | 'scanner_probe' | 'header_injection';
export type Threat = { kind: ThreatKind; rule: string };

/** IP du client telle que fournie par la plateforme (Vercel renseigne x-real-ip / x-forwarded-for). */
export function clientIp(h: { get(name: string): string | null }): string {
  const real = h.get('x-real-ip');
  if (real) return real.trim().slice(0, 64);
  const fwd = h.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim().slice(0, 64);
  return 'unknown';
}

const safeDecode = (s: string): string => {
  let out = s;
  for (let i = 0; i < 2; i++) { // double encodage (%252e) : on décode deux fois au maximum
    try { const d = decodeURIComponent(out); if (d === out) break; out = d; } catch { break; }
  }
  return out;
};

const RULES: { kind: ThreatKind; rule: string; re: RegExp }[] = [
  { kind: 'sqli', rule: 'union-select', re: /\bunion\b[\s/*+]+(?:all[\s/*+]+)?select\b/i },
  { kind: 'sqli', rule: 'tautology', re: /['"`]\s*(?:or|and)\s+['"`]?\d+['"`]?\s*=\s*['"`]?\d+/i },
  { kind: 'sqli', rule: 'time-based', re: /\b(?:sleep|benchmark|pg_sleep|waitfor\s+delay)\s*\(/i },
  { kind: 'sqli', rule: 'schema-probe', re: /\binformation_schema\b|\bpg_catalog\b|\bsqlite_master\b/i },
  { kind: 'sqli', rule: 'stacked-query', re: /;\s*(?:drop|alter|truncate|insert|update|delete)\s+/i },
  { kind: 'xss', rule: 'script-tag', re: /<\s*\/?\s*script\b/i },
  { kind: 'xss', rule: 'js-protocol', re: /\bjavascript\s*:/i },
  { kind: 'xss', rule: 'event-handler', re: /<[^>]{0,80}\bon[a-z]{3,20}\s*=/i },
  { kind: 'xss', rule: 'embed-tag', re: /<\s*(?:iframe|object|embed|svg)\b[^>]*>/i },
  { kind: 'path_traversal', rule: 'dot-dot', re: /(?:^|[\\/])\.\.(?:[\\/]|$)/ },
  { kind: 'path_traversal', rule: 'sensitive-file', re: /\/etc\/passwd|\/proc\/self|\bboot\.ini\b|\bwin\.ini\b/i },
  { kind: 'header_injection', rule: 'crlf', re: /[\r\n]/ },
  { kind: 'scanner_probe', rule: 'dotfile', re: /^\/\.(?:env|git|svn|hg|aws|ssh|htaccess|htpasswd|DS_Store)(?:\/|$|\.)/i },
  { kind: 'scanner_probe', rule: 'cms-probe', re: /^\/(?:wp-admin|wp-login\.php|wp-content|wp-includes|xmlrpc\.php|phpmyadmin|pma|administrator\/index\.php|cgi-bin|vendor\/phpunit|actuator|server-status)(?:\/|$|\?)/i },
  { kind: 'scanner_probe', rule: 'backup-file', re: /\.(?:sql|bak|old|swp|orig|tar\.gz|zip)$/i },
];

/**
 * Inspecte chemin + paramètres de requête (jamais le corps : les formulaires sont validés par zod côté serveur).
 * Les règles visent des motifs d'attaque explicites pour limiter les faux positifs (un visiteur qui cherche « select » n'est pas bloqué).
 */
export function detectThreat(pathname: string, search: string): Threat | null {
  const path = safeDecode(pathname);
  const qs = safeDecode(search.replace(/\+/g, ' '));
  for (const r of RULES) {
    if (r.kind === 'scanner_probe') { if (r.re.test(path)) return { kind: r.kind, rule: r.rule }; continue; }
    if (r.re.test(path) || r.re.test(qs)) return { kind: r.kind, rule: r.rule };
  }
  return null;
}

/** CSRF : une requête qui modifie l'état et dont l'Origin n'est pas notre hôte est rejetée. Absence d'Origin = hors navigateur (webhook, cron) → autorisé (ces routes ont leur propre secret). */
export function isCrossOriginMutation(method: string, origin: string | null, host: string | null): boolean {
  if (['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase())) return false;
  if (!origin || origin === 'null' && !host) return false;
  if (!host) return false;
  try { return new URL(origin).host !== host; } catch { return true; }
}

export type RateRule = { name: string; limit: number; windowMs: number };
export type Decision =
  | { action: 'allow' }
  | { action: 'limit'; rule: string; retryAfterSec: number }
  | { action: 'block'; reason: 'banned' | 'strikes'; retryAfterSec: number };

/**
 * Limiteur à fenêtre fixe + bannissement temporaire progressif.
 * - Dépasser une règle → 429 ; chaque dépassement ou menace détectée = 1 « strike ».
 * - `strikeLimit` strikes dans `strikeWindowMs` → IP bannie `banMs` (doublé à chaque récidive, plafonné à 24 h).
 * Mémoire bornée (maxKeys) pour qu'une attaque par rotation d'IP ne puisse pas saturer l'instance.
 */
export class EdgeGuard {
  private win = new Map<string, { n: number; reset: number }>();
  private strikes = new Map<string, number[]>();
  private bans = new Map<string, { until: number; level: number }>();
  constructor(private o: { strikeLimit?: number; strikeWindowMs?: number; banMs?: number; maxKeys?: number } = {}) {}
  private get strikeLimit() { return this.o.strikeLimit ?? 5; }
  private get strikeWindowMs() { return this.o.strikeWindowMs ?? 10 * 60_000; }
  private get banMs() { return this.o.banMs ?? 15 * 60_000; }
  private get maxKeys() { return this.o.maxKeys ?? 10_000; }

  private trim<T>(m: Map<string, T>) { while (m.size > this.maxKeys) m.delete(m.keys().next().value as string); }

  isBanned(ip: string, now: number): number {
    const b = this.bans.get(ip);
    if (!b) return 0;
    if (b.until <= now) return 0;
    return Math.ceil((b.until - now) / 1000);
  }

  /** Enregistre un strike ; renvoie true si l'IP vient d'être bannie. */
  strike(ip: string, now: number): boolean {
    const arr = (this.strikes.get(ip) ?? []).filter((t) => now - t < this.strikeWindowMs);
    arr.push(now);
    this.strikes.set(ip, arr); this.trim(this.strikes);
    if (arr.length >= this.strikeLimit && this.isBanned(ip, now) === 0) {
      const prev = this.bans.get(ip);
      const level = prev && now - prev.until < 24 * 3_600_000 ? prev.level + 1 : 0;
      const dur = Math.min(this.banMs * 2 ** level, 24 * 3_600_000);
      this.bans.set(ip, { until: now + dur, level }); this.trim(this.bans);
      this.strikes.delete(ip);
      return true;
    }
    return false;
  }

  check(ip: string, rule: RateRule, now: number): Decision {
    const banned = this.isBanned(ip, now);
    if (banned) return { action: 'block', reason: 'banned', retryAfterSec: banned };
    const key = `${rule.name}|${ip}`;
    const cur = this.win.get(key);
    if (!cur || cur.reset <= now) { this.win.delete(key); this.win.set(key, { n: 1, reset: now + rule.windowMs }); this.trim(this.win); return { action: 'allow' }; }
    cur.n += 1;
    if (cur.n > rule.limit) {
      const retry = Math.max(1, Math.ceil((cur.reset - now) / 1000));
      // Un client qui insiste malgré le 429 accumule des strikes (seulement 1 sur 2 dépassements pour épargner les connexions NAT partagées).
      if (cur.n > rule.limit * 2) this.strike(ip, now);
      return { action: 'limit', rule: rule.name, retryAfterSec: retry };
    }
    return { action: 'allow' };
  }
}

/** Choisit la règle de débit selon la route : connexion/inscription/contact beaucoup plus strictes que la navigation. */
export function rateRuleFor(method: string, pathname: string): RateRule {
  const m = method.toUpperCase();
  if (m !== 'GET' && m !== 'HEAD') {
    if (/^\/(?:login|register|forgot-password|reset-password)\/?$/.test(pathname)) return { name: 'auth', limit: 10, windowMs: 60_000 };
    if (pathname === '/contact') return { name: 'contact', limit: 6, windowMs: 60_000 };
    if (pathname.startsWith('/api/')) return { name: 'api-write', limit: 60, windowMs: 60_000 };
    return { name: 'write', limit: 40, windowMs: 60_000 };
  }
  if (pathname.startsWith('/api/')) return { name: 'api', limit: 120, windowMs: 60_000 };
  return { name: 'page', limit: 240, windowMs: 60_000 };
}

/** Routes appelées par des services de confiance (webhook Supabase, cron Vercel) : authentifiées par secret, hors limitation par IP. */
export const isTrustedMachineRoute = (pathname: string) => pathname === '/api/push/notify' || pathname === '/api/infglo/cron';
