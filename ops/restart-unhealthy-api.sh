#!/bin/sh
set -eu

container_id="$(
  docker compose --env-file /dev/null \
    -f /opt/g-invoicer/compose.prod.yaml ps --all -q api
)"

if [ -z "$container_id" ]; then
  exit 0
fi

health_status="$(docker inspect --format='{{.State.Health.Status}}' "$container_id")"
if [ "$health_status" = "unhealthy" ]; then
  docker compose --env-file /dev/null \
    -f /opt/g-invoicer/compose.prod.yaml restart api
fi
