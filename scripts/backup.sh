#!/usr/bin/env bash
# Sauvegarde chiffrée ODTHAN : base PostgreSQL (Supabase) + fichiers Storage + configuration.
# Usage : BACKUP_PASSPHRASE=... SUPABASE_DB_URL=... [SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=...] ./scripts/backup.sh [dossier_sortie]
# Prérequis : pg_dump (PostgreSQL ≥ 15), openssl, tar, curl, jq (jq/curl seulement pour les fichiers Storage).
set -euo pipefail
umask 077

: "${BACKUP_PASSPHRASE:?BACKUP_PASSPHRASE requis (≥ 20 caractères, stockée hors du dépôt)}"
: "${SUPABASE_DB_URL:?SUPABASE_DB_URL requis (chaîne de connexion Postgres, rôle avec droit de lecture)}"
[ "${#BACKUP_PASSPHRASE}" -ge 20 ] || { echo "BACKUP_PASSPHRASE trop courte (< 20)" >&2; exit 1; }
OUT="${1:-./backups}"; RETENTION_DAILY="${RETENTION_DAILY:-14}"; RETENTION_WEEKLY="${RETENTION_WEEKLY:-8}"; RETENTION_MONTHLY="${RETENTION_MONTHLY:-12}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"; WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
mkdir -p "$OUT" "$WORK/db" "$WORK/files" "$WORK/config"

echo "[1/4] Base de données…"
pg_dump --format=custom --no-owner --no-privileges --schema=public --schema=storage "$SUPABASE_DB_URL" -f "$WORK/db/odthan.dump"
pg_restore --list "$WORK/db/odthan.dump" > "$WORK/db/odthan.toc"   # échoue si le dump est illisible

echo "[2/4] Fichiers (Supabase Storage)…"
if [ -n "${SUPABASE_URL:-}" ] && [ -n "${SUPABASE_SERVICE_ROLE_KEY:-}" ]; then
  H=(-H "apikey: $SUPABASE_SERVICE_ROLE_KEY" -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY")
  for bucket in service-media category-media request-attachments social-media; do
    mkdir -p "$WORK/files/$bucket"
    # Liste récursive par préfixe (API Storage : 100 objets par page)
    walk() { local prefix="$1" off=0
      while :; do
        page="$(curl -fsS "${H[@]}" -H 'Content-Type: application/json' -X POST "$SUPABASE_URL/storage/v1/object/list/$bucket" -d "{\"prefix\":\"$prefix\",\"limit\":100,\"offset\":$off}")" || return 0
        n="$(jq length <<<"$page")"; [ "$n" -gt 0 ] || break
        while IFS=$'\t' read -r name isfile; do
          if [ "$isfile" = "true" ]; then mkdir -p "$WORK/files/$bucket/$(dirname "${prefix:+$prefix/}$name")"
            curl -fsS "${H[@]}" "$SUPABASE_URL/storage/v1/object/$bucket/${prefix:+$prefix/}$name" -o "$WORK/files/$bucket/${prefix:+$prefix/}$name" || echo "  ! échec : $bucket/${prefix:+$prefix/}$name" >&2
          else walk "${prefix:+$prefix/}$name"; fi
        done < <(jq -r '.[] | [.name, (.id != null)] | @tsv' <<<"$page")
        [ "$n" -lt 100 ] && break; off=$((off+100))
      done; }
    walk ""
  done
else echo "  (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY absents : fichiers ignorés)"; fi

echo "[3/4] Configuration (sans secrets)…"
for f in package.json package-lock.json next.config.mjs vercel.json tailwind.config.ts tsconfig.json; do [ -f "$f" ] && cp "$f" "$WORK/config/"; done
cp -r supabase/migrations "$WORK/config/migrations" 2>/dev/null || true
# Noms des variables d'environnement attendues (jamais leurs valeurs)
[ -f .env.infglo.example ] && cp .env.infglo.example "$WORK/config/"

( cd "$WORK" && find db files config -type f -print0 | sort -z | xargs -0 sha256sum > MANIFEST.sha256 )
echo "{\"created_utc\":\"$STAMP\",\"host\":\"$(hostname)\",\"format\":1}" > "$WORK/META.json"

echo "[4/4] Chiffrement AES-256 (PBKDF2)…"
ARCHIVE="$OUT/odthan-$STAMP.tar.gz.enc"
tar -C "$WORK" -czf - . | openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt -pass env:BACKUP_PASSPHRASE -out "$ARCHIVE"
( cd "$OUT" && sha256sum "$(basename "$ARCHIVE")" > "$(basename "$ARCHIVE").sha256" )

# Rétention GFS : 14 quotidiennes, 8 hebdomadaires (dimanche), 12 mensuelles (1er du mois)
python3 - "$OUT" "$RETENTION_DAILY" "$RETENTION_WEEKLY" "$RETENTION_MONTHLY" <<'PY'
import sys, os, re, datetime as d
out, nd, nw, nm = sys.argv[1], *map(int, sys.argv[2:5])
files = sorted(f for f in os.listdir(out) if re.fullmatch(r'odthan-\d{8}T\d{6}Z\.tar\.gz\.enc', f))
keep = set(files[-nd:])
weekly = [f for f in files if d.datetime.strptime(f[7:15], '%Y%m%d').weekday() == 6]; keep |= set(weekly[-nw:])
monthly = [f for f in files if f[13:15] == '01']; keep |= set(monthly[-nm:])
for f in files:
    if f not in keep:
        os.remove(os.path.join(out, f)); s = os.path.join(out, f + '.sha256')
        if os.path.exists(s): os.remove(s)
        print('  supprimée (rétention) :', f)
PY
echo "OK : $ARCHIVE ($(du -h "$ARCHIVE" | cut -f1))"
