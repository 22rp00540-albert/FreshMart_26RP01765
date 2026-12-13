#!/bin/bash
# Task 5 - SAST (Static Application Security Testing)
set -eu

BUILD_TAG="${BUILD_TAG:-latest}"
IMAGE_TEST="${IMAGE_TEST:-freshmart-api-test}"

echo "Running npm audit (dependency SAST)..."
docker run --rm "${IMAGE_TEST}:${BUILD_TAG}" sh -c "npm audit --audit-level=high" || true

echo "Secret-pattern scan (educational SAST)..."
FOUND=0

if grep -RIn "BEGIN RSA PRIVATE KEY" --include="*.js" --include="*.jsx" --include="*.yml" --include="*.yaml" backend/src frontend/src 2>/dev/null; then
  FOUND=1
fi

if grep -RInE "AKIA[0-9A-Z]{16}" --include="*.js" --include="*.jsx" --include="*.yml" --include="*.yaml" backend/src frontend/src 2>/dev/null; then
  FOUND=1
fi

if grep -RInE "api[_-]?key[[:space:]]*=" --include="*.js" --include="*.jsx" --include="*.yml" --include="*.yaml" backend/src frontend/src 2>/dev/null; then
  FOUND=1
fi

if [ "$FOUND" -eq 0 ]; then
  echo "No high-risk secret patterns found."
fi

echo "SAST stage completed."
