#!/usr/bin/env bash
# Publica a imagem no GHCR e atualiza a instância do homelab, no padrão ~/services/svc de lá.
#
#   pnpm run deploy                  # check → publica a imagem → copia o compose → pull → up → health
#   pnpm run deploy -- --skip-check  # pula o `pnpm check`
#
# Pré-requisito no Mac: `docker login ghcr.io` com permissão de escrita em pacotes.
# Variáveis (com padrão): HOMELAB_HOST=homelab, HOMELAB_SVC=services/nestly (relativo ao home de lá).
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE="ghcr.io/hitaloose/nestly"
HOST="${HOMELAB_HOST:-homelab}"
SVC_DIR="${HOMELAB_SVC:-services/nestly}"
SVC_NAME="$(basename "$SVC_DIR")"
PORT="$(sed -nE 's/^PORT=([0-9]+).*/\1/p' deploy/homelab/service.env)"
URL="https://$SVC_NAME.taila538fd.ts.net"
HEALTH_ATTEMPTS=45
HEALTH_INTERVAL_SECONDS=2
POSTGRES_PASSWORD_BYTES=24

info() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
die() { printf '\033[1;31mxx\033[0m %s\n' "$*" >&2; exit 1; }

skip_check=0
for arg in "$@"; do
  case "$arg" in
    --skip-check) skip_check=1 ;;
    --) ;; # o pnpm repassa o separador
    *) die "opção desconhecida: $arg" ;;
  esac
done

# A imagem leva o commit no nome: o que está no homelab é sempre um commit conhecido.
[ -z "$(git status --porcelain)" ] || die "commit as mudanças antes do deploy"
commit="$(git rev-parse --short HEAD)"

if [ "$skip_check" = 0 ]; then
  info "pnpm check"
  pnpm check
fi

info "publicando $IMAGE:$commit (linux/amd64)"
docker buildx build \
  --platform linux/amd64 \
  --tag "$IMAGE:latest" \
  --tag "$IMAGE:$commit" \
  --push \
  .

info "conferindo $HOST"
ssh "$HOST" "mkdir -p '$SVC_DIR/data'"

if ! ssh "$HOST" "test -f '$SVC_DIR/.env'"; then
  info "criando ~/$SVC_DIR/.env com uma senha nova do Postgres (nunca é sobrescrito)"
  password="$(openssl rand -hex "$POSTGRES_PASSWORD_BYTES")"
  sed "s/^POSTGRES_PASSWORD=$/POSTGRES_PASSWORD=$password/" deploy/homelab/.env.example \
    | ssh "$HOST" "umask 077 && cat > '$SVC_DIR/.env'"
fi

if ssh "$HOST" "grep -qE '^PLUGGY_CLIENT_ID=$' '$SVC_DIR/.env'"; then
  die "preencha a Pluggy em $HOST:~/$SVC_DIR/.env e rode o deploy de novo"
fi

info "atualizando ~/$SVC_DIR (compose.yml e service.env)"
rsync -az deploy/homelab/compose.yml deploy/homelab/service.env "$HOST:$SVC_DIR/"

info "pull e up"
first_deploy=0
ssh "$HOST" "test -f services/gateway/nginx/conf.d/$SVC_NAME.conf" || first_deploy=1
ssh "$HOST" "cd '$SVC_DIR' && docker compose pull --quiet api"
ssh "$HOST" "cd services && ./svc up $SVC_NAME"
if [ "$first_deploy" = 1 ]; then
  info "primeiro deploy: svc sync (gateway + nó $SVC_NAME na tailnet)"
  ssh "$HOST" "cd services && ./svc sync"
fi

info "esperando /api/health"
for _ in $(seq 1 "$HEALTH_ATTEMPTS"); do
  if health="$(ssh "$HOST" "curl -sf http://127.0.0.1:$PORT/api/health")"; then
    echo "$health"
    info "pronto: $URL ($commit)"
    exit 0
  fi
  sleep "$HEALTH_INTERVAL_SECONDS"
done
ssh "$HOST" "cd services && ./svc logs $SVC_NAME --tail 40" || true
die "o app não respondeu em 127.0.0.1:$PORT"
