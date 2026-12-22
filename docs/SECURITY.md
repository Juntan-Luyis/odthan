# Sécurité ODTHAN — architecture et limites

## Ce qui est en place dans le code

| Menace (OWASP) | Mesure | Où |
|---|---|---|
| Injection SQL | Aucune requête SQL construite à la main : client Supabase (requêtes paramétrées) + filtres de recherche nettoyés (`cleanQuery`) + RLS sur toutes les tables ; détection de motifs d'injection dans l'URL | `lib/data.ts`, migrations `004_rls.sql`, `lib/security/edge.ts` |
| XSS | React échappe par défaut ; JSON-LD échappé (`<`) ; CSP (pas d'objet, pas d'iframe, `base-uri`/`form-action` verrouillés) ; détection `<script>`, `javascript:`, gestionnaires d'événements | `next.config.mjs`, middleware |
| CSRF | Server Actions de Next.js (contrôle Origin/Host) + refus de toute écriture dont l'`Origin` n'est pas notre hôte ; cookies Supabase `SameSite=Lax` | `middleware.ts` |
| Validation des entrées | Schémas `zod` stricts (longueurs, formats, listes blanches) ; honeypot sur le contact ; le sujet pré-rempli du contact n'accepte que 2 mots-clés | `lib/validation.ts` |
| Authentification / sessions | Supabase Auth (mots de passe hachés par Supabase, e-mail confirmé), `getUser()` côté serveur, jamais `getSession()` | `middleware.ts`, `lib/auth.ts` |
| Contrôle d'accès | Rôles `SUPER_ADMIN…CLIENT`, permissions vérifiées côté serveur **et** par RLS (95 contrôles `npm run test:db`) | `lib/permissions.ts`, migrations |
| Force brute / abus | Limitation par IP et par type de route (connexion/inscription : 10 / min ; contact : 6 / min ; pages : 240 / min ; API : 120 / min), strikes, **bannissement temporaire progressif** (15 min, doublé à chaque récidive, plafonné à 24 h) ; détection des échecs de connexion par identité (InfGlo) | `lib/security/edge.ts`, `lib/infglo/security.ts` |
| Scanners | Sondes `/.env`, `/wp-login.php`, `/.git`… → 403 + strike | `lib/security/edge.ts` |
| Transport | HSTS 2 ans, `upgrade-insecure-requests` (HTTPS/TLS fourni par Vercel) | `next.config.mjs` |
| En-têtes | CSP, HSTS, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP | `next.config.mjs` |
| Journalisation | JSON sur stdout (journaux Vercel) + table `security_events` (IP **hachée**) + page **Admin → Sécurité** | `lib/security/events.ts`, migration `011` |
| Alertes | Webhook Slack/Discord/Teams (`SECURITY_ALERT_WEBHOOK_URL`), 1 alerte / type / 5 min | `lib/security/events.ts` |
| Faux positifs | Règles ciblées (motifs d'attaque explicites), seuils généreux, bannissements temporaires, expiration automatique, tests de non-régression sur des recherches légitimes | `tests/security.test.ts` |

## Limites à connaître (honnêteté)

1. **DDoS volumétrique** : un middleware applicatif ne l'arrête pas. Activez le **Vercel Firewall / Attack Challenge Mode** (Vercel → Project → Firewall) ou placez Cloudflare devant le domaine. C'est la vraie protection DDoS/WAF ; le code ajouté freine les abus applicatifs.
2. **État en mémoire** : compteurs et bannissements vivent dans chaque instance serverless (pas partagés, perdus au redémarrage). Pour un blocage global, utilisez les règles du Vercel Firewall ou un Redis (Upstash) à la place de `EdgeGuard`.
3. **CSP** : `script-src` garde `'unsafe-inline'` (amorçage de Next.js). Durcissement possible : nonces par requête dans le middleware — impose le rendu dynamique de toutes les pages et un test complet.
4. **Le corps des requêtes n'est pas analysé** par le middleware ; la défense est la validation `zod` + RLS.
5. **Mots de passe / 2FA** : gérés par Supabase. Activez dans Supabase → Authentication : *Leaked password protection*, longueur minimale 10, et la MFA TOTP pour les comptes admin.
6. Rien de tout cela n'a été exécuté contre votre base ni déployé : voir la checklist de mise en service ci-dessous.

## Mise en service (dans l'ordre)
1. Exécuter `supabase/migrations/011_security_events.sql` puis `012_retire_anciens_services.sql` (SQL Editor).
2. Vercel → Environment Variables : `SECURITY_SALT` (≥ 32 caractères aléatoires), `SECURITY_ALERT_WEBHOOK_URL` (facultatif), vérifier `SUPABASE_SERVICE_ROLE_KEY`.
3. Vercel → Firewall : activer les règles managées et la limitation de débit globale.
4. Redéployer, puis tester : `curl -i "https://odthan.com/?q=1%20union%20select%20x"` doit répondre **403** et apparaître dans *Admin → Sécurité*.
5. Planifier `select public.purge_security_events(180);` (pg_cron) pour la rétention.
6. Administration → Paramètres : renseigner l'e-mail public (affiché en haut du site), l'adresse LinkedIn et vérifier le nom de profil WhatsApp (`odthan`).
