#!/bin/sh
# Starts the built site on an empty test database. TEST_DATABASE_URL must be a database you can lose.
set -e
export DATABASE_URL="${TEST_DATABASE_URL:-postgres://ads:ads@127.0.0.1:5432/ads_test}"
case "$DATABASE_URL" in *test*) ;; *) echo "TEST_DATABASE_URL must have 'test' in its name"; exit 1;; esac
psql "$DATABASE_URL" -qc 'drop schema public cascade; create schema public' 2>/dev/null
unset BREVO_API_KEY TURNSTILE_SECRET_KEY S3_BUCKET_PUBLIC S3_BUCKET_PRIVATE BLOB_READ_WRITE_TOKEN
npx payload migrate >/dev/null
npm run -s seed >/dev/null
exec npx next start > test-server.log 2>&1
