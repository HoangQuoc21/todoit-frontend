#!/usr/bin/env bash
set -Eeuo pipefail

trap 'printf "Deployment failed on line %s.\n" "$LINENO" >&2' ERR

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"

docker compose version >/dev/null
docker info >/dev/null

git pull --ff-only
docker compose config --quiet
docker compose build --pull frontend
docker compose up -d --no-build --pull never --wait frontend

echo "TodoIt frontend is ready."
