#!/usr/bin/env bash
set -euo pipefail

branch="release/$PRODUCT"
title="chore(release): $RELEASE_TAG"
body="$RUNNER_TEMP/$PRODUCT.md"
# Regenerate only the bot's own branch and reject concurrent updates.
previous=$(git rev-parse --verify "refs/remotes/origin/$branch" 2>/dev/null || true)
if [[ -n "$previous" && "$(git log -1 --format=%ae "$previous")" != '41898282+github-actions[bot]@users.noreply.github.com' ]]; then
  echo "Review manual changes on $branch before regenerating it." >&2
  exit 1
fi
if [[ "$(git ls-remote origin refs/heads/main | cut -f1)" != "$GITHUB_SHA" ]]; then
  echo "A newer main commit supersedes this draft."
  exit 0
fi

git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git add README.md
case "$PRODUCT" in
  library) git lfs install --local
    git add metadata/kit.json design/nuxt-ui.figcraft ;;
  plugin) git add plugin/figcraft-plugin.json plugin/Cargo.toml plugin/Cargo.lock ;;
  *) exit 1 ;;
esac
git commit -m "$title"
git push --force-with-lease="refs/heads/$branch:$previous" origin "HEAD:refs/heads/$branch"

if [[ -n "$PR_NUMBER" ]]; then
  gh api --method PATCH "repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER" -f title="$title" -F body=@"$body"
else
  gh pr create --draft --head "$branch" --base main --title "$title" --body-file "$body"
fi

# Explicit dispatch also covers PRs created with the workflow token.
gh workflow run ci.yml --ref "$branch"
