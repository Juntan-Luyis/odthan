# Sauvegardes et reprise après sinistre (DRP)

## Ce qui est sauvegardé (`scripts/backup.sh`)
Base PostgreSQL (schémas `public` et `storage`) · fichiers des 4 buckets Storage · configuration (fichiers de config, migrations, noms des variables — **jamais** les valeurs). Archive **chiffrée AES-256** (PBKDF2, 600 000 itérations), manifeste SHA-256, empreinte de l'archive. Un contrôle de lisibilité du dump est exécuté à chaque sauvegarde.

**Rétention (GFS)** : 14 quotidiennes · 8 hebdomadaires (dimanche) · 12 mensuelles (1er du mois), réglable (`RETENTION_*`).

## Mise en place
1. GitHub (dépôt **privé**) → Settings → Secrets : `BACKUP_PASSPHRASE` (≥ 20 car., **aussi conservée dans un gestionnaire de mots de passe hors GitHub** : sans elle, aucune restauration), `SUPABASE_DB_URL` (chaîne « Direct connection » ou pooler session), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
2. Le workflow `.github/workflows/backup.yml` tourne chaque jour à 05:30 UTC, sauvegarde puis **teste la restaurabilité**, et garde l'archive 30 jours en artefact.
3. Pour une conservation longue et indépendante de GitHub, copier `backups/*.enc` vers un stockage objet séparé (S3, Cloudflare R2, Backblaze). Activez aussi les sauvegardes natives Supabase (plan Pro : quotidiennes + PITR) : elles complètent, sans remplacer, celles-ci.
4. Exécution manuelle : `BACKUP_PASSPHRASE=… SUPABASE_DB_URL=… ./scripts/backup.sh ./backups`.

## Objectifs
RPO (perte de données maximale) : **24 h** (1 h avec PITR Supabase). RTO (délai de remise en service) visé : **2 h** pour le site, 4 h pour base + fichiers.

## Procédure de reprise
1. **Qualifier** (voir `INCIDENT-RESPONSE.md`) et **préserver les preuves** si c'est un incident de sécurité.
2. **Site/code** : Vercel → Deployments → promouvoir une version saine, ou redéployer `main`. Si Vercel est indisponible : importer le dépôt dans un nouveau projet.
3. **Base** : créer un projet Supabase vierge (ou de test), exécuter les migrations `001…012` si le dump ne contient pas le schéma, puis :
   `BACKUP_PASSPHRASE=… ./scripts/restore.sh backups/odthan-<date>.tar.gz.enc --target "<URL Postgres>" --apply`
4. **Vérifier l'intégrité** : le script contrôle l'archive, le manifeste SHA-256 et le dump, puis affiche les comptages (`services`, `service_requests`, `user_roles`, `security_events`) à comparer avec la production. Vérifier aussi `AuditChain.verify` (InfGlo) sur `admin_activity_logs`.
5. **Fichiers** : réimporter `files/<bucket>/…` dans Storage (Dashboard ou API) ; contrôler quelques pièces jointes et images.
6. **Redémarrer en sécurité** : régénérer **toutes** les clés si compromission (service role, VAPID, webhook), mettre à jour les variables Vercel, redéployer, remettre Supabase Auth → URL de redirection, réactiver le webhook push.
7. **Contrôles de sortie** : connexion client et admin, création d'une demande, envoi d'un message de contact, page d'accueil, `/admin/security`, test 403 (`?q=union select`). Lever le mode maintenance.

## Tests réguliers
- **Chaque sauvegarde** : restaurabilité automatique (étape du workflow).
- **Chaque trimestre** : restauration complète (`--apply`) dans un projet Supabase de test, chronométrée (mesure du RTO réel), comptages comparés, résultat consigné.
- **Chaque année** : exercice de perte totale (nouveau projet Vercel + nouveau projet Supabase).
