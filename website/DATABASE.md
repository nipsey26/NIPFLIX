# Database and Migration Guide

## PostgreSQL/Neon configuration

Set `DATABASE_URL` to a PostgreSQL connection URL. Neon deployments may require the provider's connection parameters and SSL configuration.

Use exactly one root Prisma configuration: `prisma.config.ts`.

Environment loading order:
1. Process environment variables are preserved.
2. `.env.local` is loaded only for variables not already set.
3. `.env` is loaded only for variables not already set.

This repository currently has no live database credentials. Do not run migrations or seed data until `DATABASE_URL` is configured and the target database is explicitly approved.

## Phase 3 migration

The proposed migration is stored at:

`prisma/migrations/20261217000000_phase3_database_foundation/migration.sql`

It is prepared SQL and is not applied.

Before applying to a non-production environment:

1. Back up the target database.
2. Confirm the migration history with `prisma migrate status`.
3. Apply with `prisma migrate deploy`.
4. Run application smoke tests.
5. Record the applied migration and backup identifier.

Do not use `prisma migrate reset` against production or shared databases.

## Backup and rollback

- Create a point-in-time or logical backup before deployment.
- Record the Neon/PostgreSQL branch or snapshot identifier.
- Rollback should restore the verified snapshot or run a reviewed rollback migration.
- Do not infer success from a migration command alone; verify table counts and key constraints afterward.

## Launch blockers

- A production `DATABASE_URL` must be provided before database validation against a live database.
- PostgreSQL trigger, concurrent refund, and concurrent webhook behavior must be runtime-tested against an isolated disposable PostgreSQL database before migration approval.
- Prisma remains at `6.19.3`; npm reports Prisma-related high findings. A major Prisma 7 upgrade is not applied automatically.
- Database-backed session storage is prepared, but it is inactive until the migration is applied and existing JWT cookies are re-issued through the updated login routes.
