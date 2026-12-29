#!/usr/bin/env bash
set -euo pipefail

BACKUP_FILE="${1:-./backups/propertysphere_$(date +%Y%m%d_%H%M%S).dump}"
mkdir -p "$(dirname "$BACKUP_FILE")"

echo "[1/3] Creating PostgreSQL custom-format backup: $BACKUP_FILE"
pg_dump --format=custom --no-owner --dbname="$DATABASE_URL" --file="$BACKUP_FILE"

echo "[2/3] Verifying backup archive integrity"
pg_restore --list "$BACKUP_FILE" >/dev/null

echo "[3/3] Backup verified successfully: $BACKUP_FILE"
