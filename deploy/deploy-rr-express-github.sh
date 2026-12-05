#!/usr/bin/env bash
# Forced command for the GitHub Actions automation key.
#
# The workflow asks SSH to run `/usr/local/bin/deploy-rr-express <sha>`. Because
# ~ukidev/.ssh/authorized_keys pins this wrapper with `restrict,command=...`,
# sshd discards that request and hands it over as SSH_ORIGINAL_COMMAND instead.
# Accept only the single deployment command so the key cannot be reused as a
# general-purpose shell on the server.
set -euo pipefail

readonly requested="${SSH_ORIGINAL_COMMAND:-}"

if [[ ! "$requested" =~ ^/usr/local/bin/deploy-rr-express[[:space:]]+([0-9a-f]{40})$ ]]; then
  echo "Refusing SSH command. Only /usr/local/bin/deploy-rr-express <40-digit sha> is permitted." >&2
  exit 2
fi

exec /usr/local/bin/deploy-rr-express "${BASH_REMATCH[1]}"
