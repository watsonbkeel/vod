#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SERVICE_NAME="${DEPLOY_SERVICE_NAME:-vod.service}"
PRODUCTION_ROOT="${DEPLOY_PRODUCTION_ROOT:-/root/vod/vod}"
RELEASE_ROOT="${DEPLOY_RELEASE_ROOT:-/root/vod/releases}"
ENV_FILE="${DEPLOY_ENV_FILE:-${PRODUCTION_ROOT}/.env}"
CURRENT_LINK="${RELEASE_ROOT}/current"
COMMIT="$(git -C "$ROOT_DIR" rev-parse HEAD)"
RELEASE_DIR="${RELEASE_ROOT}/${COMMIT}"
STAGING_DIR="${RELEASE_ROOT}/.staging-${COMMIT}-$$"
BACKUP_ROOT="${RELEASE_ROOT}/backups"
READY_URL="${DEPLOY_READY_URL:-http://127.0.0.1:13000/}"
READY_TIMEOUT_MS="${DEPLOY_READY_TIMEOUT_MS:-30000}"
READY_INTERVAL_MS="${DEPLOY_READY_INTERVAL_MS:-250}"
STAGING_MOVED=0

cleanup() {
  if [ "$STAGING_MOVED" -eq 0 ]; then
    rm -rf "$STAGING_DIR"
  fi
}
trap cleanup EXIT

if [ -n "$(git -C "$ROOT_DIR" status --porcelain)" ]; then
  echo "Refusing to deploy from a dirty worktree: $ROOT_DIR" >&2
  exit 1
fi

if ! systemctl show "$SERVICE_NAME" -p ExecStart --value 2>/dev/null | grep -Fq "${CURRENT_LINK}/.next/standalone/server.js"; then
  echo "Refusing to deploy: ${SERVICE_NAME} must use ${CURRENT_LINK}/.next/standalone/server.js" >&2
  echo "Update the existing systemd unit once, then retry this script." >&2
  exit 1
fi

if [ -f "$ENV_FILE" ] && grep -Eq '^[[:space:]]*CHANNEL_TRIAL_(ENABLED|PUBLIC_ENABLED)[[:space:]]*=[[:space:]]*true[[:space:]]*$' "$ENV_FILE"; then
  echo "Refusing to deploy with channel-trial feature flags enabled." >&2
  exit 1
fi

cd "$ROOT_DIR"
npm run build

mkdir -p "$RELEASE_ROOT" "$BACKUP_ROOT"
if [ -e "$RELEASE_DIR" ]; then
  echo "Release already exists: $RELEASE_DIR" >&2
  exit 1
fi

mkdir "$STAGING_DIR"
mkdir -p "$STAGING_DIR/.next"
cp -a .next/standalone "$STAGING_DIR/.next/standalone"
mkdir -p "$STAGING_DIR/.next/standalone/.next"
cp -a .next/static "$STAGING_DIR/.next/standalone/.next/static"
cp -a public "$STAGING_DIR/.next/standalone/public"

test -f "$STAGING_DIR/.next/standalone/server.js"
test -d "$STAGING_DIR/.next/standalone/.next/static"
test -d "$STAGING_DIR/.next/standalone/public"
file_count="$(find "$STAGING_DIR" -type f -printf '.' | wc -c)"
cat > "$STAGING_DIR/RELEASE_MANIFEST" <<EOF
commit=$COMMIT
source_worktree=$ROOT_DIR
built_at=$(date -u +%Y-%m-%dT%H:%M:%SZ)
file_count=$file_count
entrypoint=.next/standalone/server.js
static_dir=.next/standalone/.next/static
public_dir=.next/standalone/public
EOF
mv "$STAGING_DIR" "$RELEASE_DIR"
STAGING_MOVED=1

previous_target=""
if [ -L "$CURRENT_LINK" ]; then
  previous_target="$(readlink -f "$CURRENT_LINK")"
fi
backup_dir="$BACKUP_ROOT/${COMMIT}-$(date -u +%Y%m%dT%H%M%SZ)"
if [ -n "$previous_target" ] && [ -d "$previous_target" ]; then
  mkdir "$backup_dir"
  printf 'previous_release=%s\n' "$previous_target" > "$backup_dir/ROLLBACK_TARGET"
  cp -a "$previous_target/RELEASE_MANIFEST" "$backup_dir/RELEASE_MANIFEST" 2>/dev/null || true
fi

rollback() {
  trap - ERR
  if [ -n "$previous_target" ] && [ -d "$previous_target" ]; then
    ln -s "$previous_target" "${CURRENT_LINK}.rollback-$$"
    mv -Tf "${CURRENT_LINK}.rollback-$$" "$CURRENT_LINK"
    if systemctl start "$SERVICE_NAME" && systemctl is-active --quiet "$SERVICE_NAME"; then
      node "$ROOT_DIR/scripts/wait-for-http.cjs" \
        --url "$READY_URL" \
        --timeout-ms "$READY_TIMEOUT_MS" \
        --interval-ms "$READY_INTERVAL_MS" \
        --pid "$(systemctl show "$SERVICE_NAME" -p MainPID --value)" || true
    fi
  fi
}

systemctl stop "$SERVICE_NAME"
trap rollback ERR
ln -s "$RELEASE_DIR" "${CURRENT_LINK}.next-$$"
mv -Tf "${CURRENT_LINK}.next-$$" "$CURRENT_LINK"
systemctl start "$SERVICE_NAME"
systemctl is-active --quiet "$SERVICE_NAME"
node "$ROOT_DIR/scripts/wait-for-http.cjs" \
  --url "$READY_URL" \
  --timeout-ms "$READY_TIMEOUT_MS" \
  --interval-ms "$READY_INTERVAL_MS" \
  --pid "$(systemctl show "$SERVICE_NAME" -p MainPID --value)"
trap - ERR

systemctl show "$SERVICE_NAME" --property=MainPID --property=ExecMainStartTimestamp --no-pager
echo "Deployed release $COMMIT from $ROOT_DIR"
