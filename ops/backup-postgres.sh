#!/bin/sh
set -eu
umask 077

: "${DATABASE_URL:?DATABASE_URL must be set}"
: "${BACKUP_DIR:?BACKUP_DIR must point to an encrypted or off-site mounted directory}"

allow_unmounted_directory=false
if [ "${1:-}" = "--test-mode" ]; then
  allow_unmounted_directory=true
elif [ "$#" -gt 0 ]; then
  echo "Usage: $0 [--test-mode]" >&2
  exit 2
fi

if [ "$BACKUP_DIR" = "/" ] ||
  { [ "$allow_unmounted_directory" != true ] && ! mountpoint -q "$BACKUP_DIR"; }; then
  echo "BACKUP_DIR must be a mounted encrypted/off-site destination." >&2
  exit 1
fi

timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
filename="g-invoicer-${timestamp}.dump"
temporary_file=".${filename}.tmp"
if [ -e "$BACKUP_DIR/$filename" ] || [ -e "$BACKUP_DIR/$temporary_file" ]; then
  echo "A backup with this timestamp already exists." >&2
  exit 1
fi

trap 'rm -f -- "$BACKUP_DIR/$temporary_file"' EXIT

docker run --rm \
  --network "${DOCKER_NETWORK:-bridge}" \
  -e DATABASE_URL \
  -v "$BACKUP_DIR:/backups" \
  postgres:17-alpine \
  sh -ec 'pg_dump --format=custom --dbname="$DATABASE_URL" --file="/backups/$1" &&
    pg_restore --list "/backups/$1" >/dev/null' sh "$temporary_file"

mv -- "$BACKUP_DIR/$temporary_file" "$BACKUP_DIR/$filename"
trap - EXIT
