#!/usr/bin/env bash
# Cut a release: a `release-v<version>` branch that is `main` plus the built UI
# (ui/dist), which the source branch ignores. The app catalog installs by plain
# git clone with no build step, so its entry points at a release branch commit;
# every other checkout builds from source.
#
#   tools/release.sh                          # release the current main HEAD
#   RELEASE_BRANCH=release tools/release.sh   # use another branch name
#
# Steps: verify main is clean, build the UI, create `release-v<version>` from
# main (or merge main into it when it already exists), force-add ui/dist,
# commit, tag v<version> from app.json, switch back to main. Nothing is pushed;
# push the branch and the tag yourself:
#
#   git push origin main release-v<version> --tags
set -euo pipefail
cd "$(dirname "$0")/.."

[ "$(git branch --show-current)" = "main" ] || { echo "run from main"; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "main has uncommitted changes"; exit 1; }

version=$(python3 -c 'import json;print(json.load(open("app.json"))["version"])')
py_version=$(sed -nE 's/^APP_VERSION = "([^"]+)"/\1/p' backend/server.py)
[ "$version" = "$py_version" ] || { echo "app.json ($version) and backend ($py_version) versions differ"; exit 1; }
if git rev-parse -q --verify "refs/tags/v$version" >/dev/null; then
  echo "tag v$version exists: bump the version first"; exit 1
fi
branch="${RELEASE_BRANCH:-release-v$version}"

echo "== store assets"
python3 tools/check_store_assets.py

echo "== build ui"
(cd ui && npm run build --silent)
for f in ui/dist/index.mjs ui/dist/icons/nav.svg ui/dist/icons/nav-inactive.svg; do
  [ -f "$f" ] || { echo "missing $f"; exit 1; }
done

echo "== release branch $branch"
main_sha=$(git rev-parse --short HEAD)
if git rev-parse -q --verify "refs/heads/$branch" >/dev/null; then
  git switch -q "$branch"
  git merge -q --no-edit -X theirs main
else
  git switch -q -c "$branch"
fi
# The built files are ignored on main; on the release branch they are the point.
git add -f ui/dist
git commit -q -m "Release v$version" -m "main $main_sha plus the built UI (ui/dist) for catalog installs." || echo "(dist unchanged)"
git tag -a "v$version" -m "HTML Studio v$version"
rel_sha=$(git rev-parse --short HEAD)
git switch -q main
# Switching back removes ui/dist from the working tree (tracked on the release
# branch, ignored here). A local install made from this folder is copied from it
# again when the app is enabled, so a missing ui/dist leaves the installed app
# with no page to load. Put the released build back; main stays clean.
git restore --source="$branch" --worktree -- ui/dist
[ -f ui/dist/index.mjs ] || { echo "ui/dist was not restored after the release"; exit 1; }

echo "released v$version: $branch@$rel_sha (main@$main_sha)"
echo "next: git push origin main $branch --tags"
