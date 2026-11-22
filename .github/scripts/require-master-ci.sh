#!/usr/bin/env bash
set -euo pipefail

if [[ "$GITHUB_REF" != refs/heads/master ]]; then
  echo "::error::Uruchom workflow dla gałęzi master."
  exit 1
fi

if ! result=$(gh api --method GET --paginate \
    "repos/$GITHUB_REPOSITORY/actions/workflows/ci.yml/runs" \
    -f branch=master -f event=push -f head_sha="$GITHUB_SHA" -F per_page=100 \
    | jq -rs --arg sha "$GITHUB_SHA" '
        [.[].workflow_runs[] | select(.head_sha == $sha and .head_branch == "master" and .event == "push")]
        | max_by(.run_number)
        | if . == null then "brak przebiegu"
          elif .status == "completed" then .conclusion
          else .status end
      '); then
  echo "::error::Nie udało się odczytać wyniku CI z API GitHuba."
  exit 1
fi

if [[ "$result" != success ]]; then
  echo "::error::Commit $GITHUB_SHA wymaga udanego przebiegu „Sprawdzanie” po pushu na master. Stan: $result."
  exit 1
fi
