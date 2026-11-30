#!/bin/sh
set -eu
: "${LOCAL_READER_PASSWORD:?Set a local URL-safe password}"
: "${LOCAL_DB_PASSWORD:?Set a local database password}"
case "$LOCAL_READER_PASSWORD" in *[!a-zA-Z0-9_-]*) echo "Use a URL-safe reader password" >&2; exit 1;; esac
export LOCAL_READER_PASSWORD LOCAL_DB_PASSWORD
docker compose up -d --wait db
# Upgrade existing pilot volumes as well as newly initialized databases.
docker compose exec -T db psql -U postgres -v ON_ERROR_STOP=1 <<'SQL'
SELECT pg_advisory_lock(71008);
SELECT NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='practice_content.pack'::regclass
  AND conname='pack_identity_present') AS needs_upgrade \gset
\if :needs_upgrade
\i /pilot-migrations/008_public_pack_identity.sql
\endif
SQL
docker compose exec -T db psql -U postgres -v ON_ERROR_STOP=1 -v reader_password="$LOCAL_READER_PASSWORD" <<'SQL'
SELECT 'CREATE ROLE practice_reader LOGIN' WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname='practice_reader') \gexec
ALTER ROLE practice_reader PASSWORD :'reader_password';
GRANT USAGE ON SCHEMA practice_content TO practice_reader;
GRANT SELECT ON practice_content.pack TO practice_reader;
SQL
seed=$(mktemp)
trap 'rm -f "$seed"' EXIT
python3 tools/seed.py > "$seed"
docker compose exec -T db psql -U postgres -v ON_ERROR_STOP=1 < "$seed"
docker compose up -d --build api
