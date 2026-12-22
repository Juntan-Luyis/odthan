# Plan de réponse aux incidents de sécurité

**Rôles** : *Responsable incident* (SUPER_ADMIN), *Technique* (accès Vercel + Supabase), *Communication* (message aux clients/partenaires).

## 1. Détection
- Alertes webhook (Slack/Discord/Teams) pour tout événement `warning`/`critical`.
- **Admin → Sécurité** : événements des dernières 24 h ; **Admin → InfGlo** : anomalies et alertes de force brute.
- Journaux Vercel (`level":"security"`), journaux d'audit Supabase, `admin_activity_logs` (chaîne de hachage vérifiable).
- Signaux d'alarme : pic de `threat.*`, bannissements en série, connexion admin inhabituelle, modification de rôles non demandée, service inaccessible.

## 2. Qualification (15 min)
Gravité **S1** (fuite de données, compte admin compromis, site défiguré) · **S2** (attaque en cours sans compromission) · **S3** (tentatives isolées). Noter l'heure UTC de début, le périmètre, la source (référence IP hachée, chemin).

## 3. Confinement / isolation
| Situation | Action immédiate |
|---|---|
| Attaque volumétrique | Vercel Firewall → *Attack Challenge Mode*, bloquer pays/ASN source |
| IP/automate abusif | Règle Firewall par IP (le ban applicatif n'est que temporaire et local à l'instance) |
| Compte admin compromis | Supabase → Authentication → Users : *Sign out* + changer le mot de passe ; désactiver le rôle (`user_roles.is_active=false`) |
| Clé secrète exposée | **Régénérer** la clé (Supabase service role, VAPID, webhook, `SECURITY_SALT` si besoin), mettre à jour Vercel, redéployer |
| Code malveillant déployé | Vercel → Deployments → *Promote to Production* sur la dernière version saine (rollback < 2 min) |
| Données touchées | Passer le site en maintenance (variable/page), couper l'accès Storage concerné |

## 4. Préservation des preuves
Avant toute remédiation destructive : exporter `security_events`, `admin_activity_logs`, `analytics_events` de la période (CSV) ; télécharger les journaux Vercel ; lancer `./scripts/backup.sh` (instantané chiffré) ; ne pas supprimer les comptes/lignes suspects — les désactiver. Consigner chaque action avec l'heure.

## 5. Éradication et reprise
Corriger la cause (dépendance, mot de passe faible, règle RLS), `npm audit`, redéployer, vérifier : connexion, demandes, contact, admin, 403 sur `?q=union select`. Réactiver progressivement. Si l'intégrité de la base est douteuse : suivre `docs/BACKUP-RESTORE.md` (reprise).

## 6. Notification
S1 : prévenir les personnes concernées et les partenaires sans délai injustifié (idéalement < 72 h), préciser nature des données, mesures prises, contact. Garder une trace écrite.

## 7. Retour d'expérience (sous 7 jours)
Chronologie, cause racine, ce qui a bien/mal fonctionné, actions correctives datées et assignées ; mettre à jour règles (`lib/security/edge.ts`) et ce document.

## Exercice
Une fois par trimestre : simuler une alerte (requête `union select`), vérifier qu'elle arrive dans le webhook et dans *Admin → Sécurité*, et dérouler les étapes 2 à 4.
