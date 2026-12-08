#!/usr/bin/env bash
# Check internal links and anchors of dist/ offline with lychee. Needs `npm run build` first.
set -euo pipefail

export PATH="$HOME/.local/bin:$PATH"
if ! command -v lychee >/dev/null; then
  echo "check_links.sh: lychee not found on PATH; install from https://github.com/lycheeverse/lychee/releases" >&2
  exit 1
fi

site=$(mktemp -d)
cleanup() { rm -rf "$site"; }
trap cleanup EXIT

# Serve dist under the site's base path so that root-relative links resolve.
ln -s "$PWD/dist" "$site/bof3-wiki"
lychee --offline --include-fragments --index-files index.html --no-progress \
  --root-dir "$site" --exclude-path 404.html "$site/bof3-wiki"
