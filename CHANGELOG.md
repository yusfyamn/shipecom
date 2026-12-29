# Changelog

All notable changes to shipecom will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## Unreleased

- Added a Docker quick start that waits for the panel and storefront, and
  contributor, Store API, and deployment guides.
- Added the missing store schema migration. The Docker app applies migrations
  by default; existing databases managed with `db:push` should read the
  [upgrade notes](docs/DEPLOYMENT.md#schema-and-data).
- Demo seed now skips populated stores instead of replacing their records.
- Fixed production serving of demo product media, and expanded CI checks for
  fresh setup, Postgres integration tests, and the storefront.

## [1.0.0] - 2026-11-06

### Initial Release

The first stable release of shipecom, an anti-bloat, AI-native single-tenant e-commerce engine.

#### Added

- **Next.js 16 admin panel.** Thin routes, Server Actions, and permission controls (`requirePermission`).
- **Astro storefront (`theme/`).** Zero-hydration by default. A standalone package that talks only to `/api/store/*`.
- **Drizzle ORM and Postgres.** Typed schemas for orders, products, variants, and customers.
- **Money and stock.**
  - Integer minor units for every amount (`formatPrice`).
  - Checkout and stock allocation commit in one Postgres transaction.
- **Integrations.**
  - Stripe Checkout, webhook signature checks, and release of orders that are never captured.
  - Resend email adapter and S3-compatible media uploads.
- **AI-native layout.** Files stay under 300 lines. Domain code lives in `src/features/<domain>`.
