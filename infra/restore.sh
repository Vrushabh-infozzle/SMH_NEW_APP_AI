#!/usr/bin/env bash
# Restore a dump into a TARGET db. TEST on a throwaway db first — never blind-restore prod.
set -euo pipefail
DUMP="${1:?usage: restore.sh <dump.sql.gz> [DATABASE_URL]}"
URL="${2:-${DATABASE_URL:?set DATABASE_URL or pass as 2nd arg}}"
gunzip -c "$DUMP" | psql "$URL"
echo "✅ restored $DUMP → $URL"
