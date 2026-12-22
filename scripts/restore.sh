#!/usr/bin/env bash
# Restauration d'une sauvegarde ODTHAN, avec vérification d'intégrité.
# Usage : BACKUP_PASSPHRASE=... ./scripts/restore.sh <archive.tar.gz.enc> [--target "<URL Postgres>"] [--apply]
# Sans --apply : déchiffre, vérifie les empreintes et la lisibilité du dump (aucune écriture en base) — c'est le test périodique de reprise.
# Avec --apply et --target : restaure dans la base cible (à faire d'abord sur un projet Supabase VIERGE ou de test).
set -euo pipefail
umask 077
ARCHIVE="${1:?archive requise}"; shift || true
: "${BACKUP_PASSPHRASE:?BACKUP_PASSPHRASE requis}"
TARGET=""; APPLY=0
while [ $# -gt 0 ]; do case "$1" in --target) TARGET="$2"; shift 2;; --apply) APPLY=1; shift;; *) echo "option inconnue : $1" >&2; exit 2;; esac; done
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT

[ -f "$ARCHIVE.sha256" ] && { ( cd "$(dirname "$ARCHIVE")" && sha256sum -c "$(basename "$ARCHIVE").sha256" ) || { echo "ÉCHEC : archive altérée" >&2; exit 3; }; }
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass env:BACKUP_PASSPHRASE -in "$ARCHIVE" | tar -C "$WORK" -xzf - || { echo "ÉCHEC : mauvaise phrase secrète ou archive corrompue" >&2; exit 4; }
( cd "$WORK" && sha256sum -c MANIFEST.sha256 --quiet ) || { echo "ÉCHEC : empreintes du manifeste invalides" >&2; exit 5; }
pg_restore --list "$WORK/db/odthan.dump" >/dev/null || { echo "ÉCHEC : dump illisible" >&2; exit 6; }
echo "Intégrité OK ($(cat "$WORK/META.json"))"

if [ "$APPLY" -eq 1 ]; then
  [ -n "$TARGET" ] || { echo "--apply exige --target" >&2; exit 2; }
  echo "Restauration dans la base cible…"
  pg_restore --clean --if-exists --no-owner --no-privileges --single-transaction -d "$TARGET" "$WORK/db/odthan.dump"
  echo "Contrôle post-restauration :"
  psql "$TARGET" -v ON_ERROR_STOP=1 -Atc "select 'services', count(*) from public.services union all select 'service_requests', count(*) from public.service_requests union all select 'user_roles', count(*) from public.user_roles union all select 'security_events', count(*) from public.security_events" || true
  echo "Fichiers Storage à réimporter depuis : $WORK/files (copiez-les AVANT la fin du script ou relancez avec KEEP=1)."
  [ "${KEEP:-0}" = 1 ] && { trap - EXIT; echo "Dossier conservé : $WORK"; }
fi
echo "Terminé."
