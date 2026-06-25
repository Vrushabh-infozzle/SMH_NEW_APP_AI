#!/usr/bin/env bash
# Push newest dump OFFSITE. The `backup` container writes dumps to infra/backups/daily/.
# First configure an rclone remote (Bunny/R2/B2):  rclone config
set -euo pipefail
REMOTE="${BACKUP_REMOTE:-bunny:smh-backups}"
SRC="$(cd "$(dirname "$0")" && pwd)/backups"
AGE_RECIPIENT="${AGE_RECIPIENT:-}" # optional: encrypt with `age -R`

latest="$(ls -t "$SRC"/daily/*.sql.gz 2>/dev/null | head -1 || true)"
[ -z "$latest" ] && { echo "no dump in $SRC/daily"; exit 1; }

if [ -n "$AGE_RECIPIENT" ]; then
  age -r "$AGE_RECIPIENT" -o "$latest.age" "$latest"
  rclone copy "$latest.age" "$REMOTE/"
else
  echo "⚠️ AGE_RECIPIENT empty — pushing UNENCRYPTED. Set it to encrypt user data."
  rclone copy "$latest" "$REMOTE/"
fi
echo "✅ pushed $(basename "$latest") → $REMOTE"
