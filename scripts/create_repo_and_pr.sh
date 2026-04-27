#!/usr/bin/env bash
set -euo pipefail

if ! command -v curl >/dev/null 2>&1; then
  echo "curl is required" >&2
  exit 1
fi
if ! command -v git >/dev/null 2>&1; then
  echo "git is required" >&2
  exit 1
fi

if [ -z "${GITHUB_TOKEN:-}" ]; then
  echo "GITHUB_TOKEN is not set" >&2
  exit 1
fi

REPO_NAME="${1:-aid-20-github-repository}"
BASE_BRANCH="${BASE_BRANCH:-main}"
FEATURE_BRANCH="${FEATURE_BRANCH:-feat/add-hiring-ops-assets}"
VISIBILITY="${VISIBILITY:-private}"
DESCRIPTION="${DESCRIPTION:-Repository for issue AID-20}"
PR_TITLE="${PR_TITLE:-feat: add hiring operations toolkit assets}"
PR_BODY="${PR_BODY:-Adds hiring operations docs, trackers, templates, and automation scripts for issue AID-20.}"

api() {
  local method="$1"
  local url="$2"
  local data="${3:-}"

  if [ -n "$data" ]; then
    curl -sS -X "$method" \
      -H "Authorization: Bearer ${GITHUB_TOKEN}" \
      -H "Accept: application/vnd.github+json" \
      -H "X-GitHub-Api-Version: 2022-11-28" \
      "$url" \
      -d "$data"
  else
    curl -sS -X "$method" \
      -H "Authorization: Bearer ${GITHUB_TOKEN}" \
      -H "Accept: application/vnd.github+json" \
      -H "X-GitHub-Api-Version: 2022-11-28" \
      "$url"
  fi
}

user_json="$(api GET https://api.github.com/user)"
OWNER="$(printf '%s' "$user_json" | sed -n 's/.*"login"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1)"
if [ -z "$OWNER" ]; then
  echo "Could not resolve GitHub username. Check GITHUB_TOKEN permissions." >&2
  exit 1
fi

# Create repo (idempotent if already exists)
create_payload=$(cat <<JSON
{"name":"${REPO_NAME}","private":$( [ "$VISIBILITY" = "private" ] && echo true || echo false ),"description":"${DESCRIPTION}"}
JSON
)
create_resp="$(api POST https://api.github.com/user/repos "$create_payload")"
if printf '%s' "$create_resp" | grep -q '"errors"'; then
  if ! printf '%s' "$create_resp" | grep -q 'name already exists on this account'; then
    echo "Repository creation failed:" >&2
    echo "$create_resp" >&2
    exit 1
  fi
fi

REMOTE_URL="https://github.com/${OWNER}/${REPO_NAME}.git"

if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REMOTE_URL"
else
  git remote add origin "$REMOTE_URL"
fi

# Ensure both branches are present locally
if ! git show-ref --verify --quiet "refs/heads/${BASE_BRANCH}"; then
  echo "Base branch '${BASE_BRANCH}' not found locally" >&2
  exit 1
fi
if ! git show-ref --verify --quiet "refs/heads/${FEATURE_BRANCH}"; then
  echo "Feature branch '${FEATURE_BRANCH}' not found locally" >&2
  exit 1
fi

git push -u origin "$BASE_BRANCH"
git push -u origin "$FEATURE_BRANCH"

pr_payload=$(cat <<JSON
{"title":"${PR_TITLE}","head":"${FEATURE_BRANCH}","base":"${BASE_BRANCH}","body":"${PR_BODY}"}
JSON
)
pr_resp="$(api POST "https://api.github.com/repos/${OWNER}/${REPO_NAME}/pulls" "$pr_payload")"

if printf '%s' "$pr_resp" | grep -q '"html_url"'; then
  PR_URL="$(printf '%s' "$pr_resp" | sed -n 's/.*"html_url"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1)"
  echo "PR created: ${PR_URL}"
else
  # Likely already exists
  echo "PR creation response:" >&2
  echo "$pr_resp" >&2
fi

echo "Done. Repo: https://github.com/${OWNER}/${REPO_NAME}"
