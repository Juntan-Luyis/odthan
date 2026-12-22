import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { SUPABASE_ANON, SUPABASE_URL } from '@/lib/env';
import { EdgeGuard, clientIp, detectThreat, isCrossOriginMutation, isTrustedMachineRoute, rateRuleFor } from '@/lib/security/edge';
import { recordSecurityEvent, type SecurityEvent } from '@/lib/security/events';

const PROTECTED = ['/admin', '/account'];
/** État en mémoire de l'instance (voir les limites dans docs/SECURITY.md). */
const guard = new EdgeGuard();

const deny = (status: 403 | 429, retryAfterSec?: number) =>
  new NextResponse(status === 429 ? 'Trop de requêtes. Réessayez dans un instant.' : 'Requête refusée.', {
    status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', ...(retryAfterSec ? { 'Retry-After': String(retryAfterSec) } : {}) },
  });

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname, search } = request.nextUrl;
  const ip = clientIp(request.headers);
  const now = Date.now();
  const log = (ev: SecurityEvent) => event.waitUntil(recordSecurityEvent({ ...ev, ip, path: pathname }));

  // ── 1. Défense en profondeur avant toute logique applicative ──────────────────────────────
  if (!isTrustedMachineRoute(pathname)) {
    const banned = guard.isBanned(ip, now);
    if (banned) return deny(429, banned);

    const threat = detectThreat(pathname, search);
    if (threat) {
      const nowBanned = guard.strike(ip, now);
      log({ kind: `threat.${threat.kind}`, severity: nowBanned ? 'critical' : 'warning', detail: { rule: threat.rule, banned: nowBanned ? 'yes' : 'no' } });
      return deny(403);
    }
    if (isCrossOriginMutation(request.method, request.headers.get('origin'), request.headers.get('host'))) {
      guard.strike(ip, now);
      log({ kind: 'csrf.origin_mismatch', severity: 'warning', detail: { method: request.method } });
      return deny(403);
    }
    const d = guard.check(ip, rateRuleFor(request.method, pathname), now);
    if (d.action !== 'allow') {
      if (d.action === 'limit') log({ kind: 'ratelimit.exceeded', severity: 'info', detail: { rule: d.rule } });
      return deny(429, d.retryAfterSec);
    }
  }

  // ── 2. Session Supabase + contrôle d'accès aux zones protégées ────────────────────────────
  let response = NextResponse.next({ request });
  if (!SUPABASE_URL || !SUPABASE_ANON) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  // getUser() valide le jeton auprès de Supabase (jamais getSession() côté serveur).
  const { data: { user } } = await supabase.auth.getUser();

  if (!user && PROTECTED.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
    log({ kind: 'access.unauthenticated_protected_area', severity: 'info' });
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = {
  matcher: ['/((?!\\.well-known|_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|icons/|brand/|images/|og-default.png|offline.html|robots.txt|sitemap.xml).*)'],
};
