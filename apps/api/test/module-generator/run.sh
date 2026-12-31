#!/usr/bin/env bash
# Teste `new:module` : génère deux modules dans une copie jetable de l'API, puis
# types, lint et tests HTTP sur une base jetable (pnpm db:up). Le dépôt n'est pas modifié.
set -euo pipefail
API="$(cd "$(dirname "$0")/../.." && pwd)"
COPY="$(mktemp -d "${TMPDIR:-/tmp}/new-module.XXXXXX")"
trap 'rm -rf "${COPY:?}"' EXIT

cd "$API"
cp -R src test .hygen .hygen.js .prettierrc package.json tsconfig.json eslint.config.mjs "$COPY/"
ln -s "$API/node_modules" "$COPY/node_modules"
cp test/module-generator/generated.db-spec.ts.template "$COPY/test/db/generated.db-spec.ts"
cd "$COPY"

FIELDS='title:string,seats:int,active:boolean,startsAt:datetime,note:string?,rank:int?,billable:boolean?,endsAt:datetime?'
npx hygen module new --name SiteVisit --fields "$FIELDS"
npx hygen module new --name Category --fields 'name:string'
npx eslint --fix 'src/**/*.ts'

npx tsc --noEmit &
TYPES=$!
npx eslint '{src,test}/**/*.ts' &
LINT=$!
npx jest --config ./test/jest-db.json --bail=0 --silent generated
wait "$TYPES"
wait "$LINT"
