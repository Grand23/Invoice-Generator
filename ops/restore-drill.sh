#!/bin/sh
set -eu

: "${BACKUP_FILE:?Set BACKUP_FILE to one specific backup file}"
: "${RESTORE_DATABASE_URL:?Set RESTORE_DATABASE_URL to a separate, empty test database}"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file does not exist: $BACKUP_FILE" >&2
  exit 1
fi

docker run --rm \
  --network "${DOCKER_NETWORK:-bridge}" \
  -e RESTORE_DATABASE_URL \
  -v "$(dirname "$BACKUP_FILE"):/backups:ro" \
  postgres:17-alpine \
  sh -ec 'pg_restore --exit-on-error --no-owner --no-acl \
    --dbname="$RESTORE_DATABASE_URL" "/backups/$1" &&
    psql "$RESTORE_DATABASE_URL" -Atc \
      "SELECT count(*) FROM information_schema.tables WHERE table_schema = '\''public'\'' AND table_name IN ('\''User'\'', '\''Invoice'\'')" |
      grep -qx 2' sh "$(basename "$BACKUP_FILE")"

echo "Restore drill succeeded: both core tables exist in the test database."
