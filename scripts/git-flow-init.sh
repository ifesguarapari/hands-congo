#!/usr/bin/env bash
set -euo pipefail
# Configuração reproduzível sem stash ou alteração de arquivos em andamento.
git rev-parse --verify main >/dev/null
git config --local gitflow.branch.master main
git config --local gitflow.branch.develop develop
git config --local gitflow.prefix.feature issue/
for prefix in bugfix release hotfix support; do
  git config --local "gitflow.prefix.$prefix" "$prefix/"
done
git config --local gitflow.prefix.versiontag v
if ! git show-ref --verify --quiet refs/heads/develop; then
  if git show-ref --verify --quiet refs/remotes/origin/develop; then
    git branch --track develop origin/develop
  else
    git branch develop main
  fi
fi
git flow config
