#!/usr/bin/env bash
set -euo pipefail

readonly app=/opt/rr-express
readonly repo="$app/repo.git"
readonly service=rr-express.service
readonly health=http://127.0.0.1:8800/health
readonly sha="${1:-}"

if [[ $# != 1 || ! "$sha" =~ ^[0-9a-f]{40}$ || "$EUID" == 0 ]]; then
  echo "Run as the deploy user with exactly one Git commit SHA." >&2
  exit 2
fi

umask 022
exec 9>"$app/.deploy.lock"
flock -n 9 || { echo "Another deployment is running." >&2; exit 1; }

for dir in "$repo" "$app/releases" "$app/shared/"{data,uploads,logs}; do
  [[ -d "$dir" ]] || { echo "Missing server directory: $dir" >&2; exit 1; }
done

previous=
if [[ -L "$app/current" ]]; then
  previous="$(readlink -f "$app/current")"
  [[ "$previous" == "$app/releases/"* && -d "$previous" ]] \
    || { echo "The current symlink must point to an existing release." >&2; exit 1; }
elif [[ -e "$app/current" ]]; then
  echo "Refusing to replace $app/current because it is not a symlink." >&2
  exit 1
fi

export GIT_TERMINAL_PROMPT=0
git --git-dir="$repo" fetch --no-tags origin '+refs/heads/main:refs/remotes/origin/main'
if [[ "$(git --git-dir="$repo" rev-parse refs/remotes/origin/main)" != "$sha" ]]; then
  echo "Skipping $sha: it is no longer the tip of main."
  exit 0
fi

release="$(mktemp -d "$app/releases/${sha:0:12}.XXXXXX")"
switched=0

switch_to() {
  ln -sfn -- "$1" "$release/.next" &&
    mv -Tf -- "$release/.next" "$app/current"
}

wait_for_health() {
  local attempt
  for ((attempt = 0; attempt < 30; attempt++)); do
    if curl --noproxy '*' -fsS --max-time 2 "$health" 2>/dev/null |
        grep -Eq '"status"[[:space:]]*:[[:space:]]*"healthy"'; then
      return 0
    fi
    sleep 1
  done
  return 1
}

on_exit() {
  local status=$?
  trap - EXIT
  if ((status != 0 && switched)); then
    echo "Deployment failed; restoring the previous release." >&2
    if [[ -n "$previous" ]]; then
      if ! { switch_to "$previous" && sudo -n /usr/bin/systemctl restart "$service" && wait_for_health; }; then
        echo "Rollback health check failed; inspect $service on the server." >&2
      fi
    else
      sudo -n /usr/bin/systemctl stop "$service" ||
        echo "Could not stop $service; inspect it on the server." >&2
      rm -f -- "$app/current"
    fi
  fi
  exit "$status"
}
trap on_exit EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

# Only deploy sources from the selected commit. Persistent files stay on the host.
git --git-dir="$repo" archive "$sha" frontend backend |
  tar -xf - -C "$release" \
    --exclude='.env' --exclude='.env.*' --exclude='.npmrc' \
    --exclude='node_modules' --exclude='frontend/dist' \
    --exclude='backend/.venv' --exclude='backend/venv' --exclude='__pycache__' \
    --exclude='backend/uploads' --exclude='backend/logs' \
    --exclude='*.db' --exclude='*.db-*' --exclude='*.sqlite*'

ln -s -- "$app/shared/uploads" "$release/backend/uploads"
ln -s -- "$app/shared/logs" "$release/backend/logs"
python3 -m venv "$release/venv"
"$release/venv/bin/python" -m pip install --disable-pip-version-check \
  -r "$release/backend/requirements.txt"

(
  cd "$release/frontend"
  npm ci --include=dev --no-audit --no-fund
  VITE_API_BASE_URL='' npm run build
)
test -s "$release/frontend/dist/index.html"
chmod 0755 "$release"

# Avoid switching to an old build if another push landed during installation.
git --git-dir="$repo" fetch --no-tags origin '+refs/heads/main:refs/remotes/origin/main'
if [[ "$(git --git-dir="$repo" rev-parse refs/remotes/origin/main)" != "$sha" ]]; then
  echo "Skipping $sha: main advanced while the release was building."
  exit 0
fi

switched=1
switch_to "$release"
sudo -n /usr/bin/systemctl restart "$service"
wait_for_health || { echo "FastAPI did not pass its health check." >&2; exit 1; }
printf 'Deployed %s at %s\n' "$sha" "$release"
