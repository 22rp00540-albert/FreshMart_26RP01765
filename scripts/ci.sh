#!/bin/bash
# FreshMart CI steps used by Jenkins (Tasks 3, 4, 5, 7)
set -eu

APP_DIR="${APP_DIR:-/freshmart}"
BUILD_TAG="${BUILD_TAG:-${BUILD_NUMBER:-local}}"
IMAGE_API="${IMAGE_API:-freshmart-api}"
IMAGE_WEB="${IMAGE_WEB:-freshmart-web}"
IMAGE_TEST="${IMAGE_TEST:-freshmart-api-test}"
FORCE_DEPLOY="${FORCE_DEPLOY:-true}"

cd "$APP_DIR"

echo "=== Checkout / Workspace ==="
pwd
ls -la
docker --version

echo "=== Task 3: Build ==="
docker build -t "${IMAGE_API}:${BUILD_TAG}" -t "${IMAGE_API}:latest" ./backend
docker build -t "${IMAGE_WEB}:${BUILD_TAG}" -t "${IMAGE_WEB}:latest" ./frontend
docker images | grep freshmart || true

echo "=== Task 4: Unit Tests ==="
docker build --target test -t "${IMAGE_TEST}:${BUILD_TAG}" ./backend
docker run --rm "${IMAGE_TEST}:${BUILD_TAG}" npm run test:unit

echo "=== Task 4: Integration Tests ==="
docker run --rm "${IMAGE_TEST}:${BUILD_TAG}" npm run test:integration

echo "=== Task 5: SAST ==="
bash scripts/sast.sh

if [ "$FORCE_DEPLOY" = "true" ]; then
  echo "=== Task 7: Deploy ==="
  docker compose up -d --build
  docker compose ps
  echo "Health check..."
  for i in $(seq 1 40); do
    if curl -fsS http://host.docker.internal:4000/api/health >/dev/null 2>&1 \
       || curl -fsS http://localhost:4000/api/health >/dev/null 2>&1; then
      echo "API is healthy"
      echo "FreshMart CI succeeded (Tasks 3,4,5,7)."
      exit 0
    fi
    sleep 2
  done
  echo "API health check timed out" >&2
  exit 1
fi

echo "FreshMart CI succeeded (Tasks 3,4,5). Deploy skipped."
