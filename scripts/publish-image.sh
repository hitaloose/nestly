#!/usr/bin/env sh
# Builds the homelab image (amd64) and pushes it as :latest and :<commit>.
set -eu

if [ -z "${NESTLY_IMAGE:-}" ]; then
  echo "Set NESTLY_IMAGE, for example NESTLY_IMAGE=ghcr.io/<user>/nestly pnpm image:publish" >&2
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  echo "Commit your changes first: the image is tagged with the current commit." >&2
  exit 1
fi

commit=$(git rev-parse --short HEAD)
docker buildx build \
  --platform linux/amd64 \
  --tag "$NESTLY_IMAGE:latest" \
  --tag "$NESTLY_IMAGE:$commit" \
  --push \
  .
echo "Published $NESTLY_IMAGE:latest and $NESTLY_IMAGE:$commit"
