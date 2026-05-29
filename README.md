# Apex — High-Performance Website Template (2026)

A forkable, production-ready, **server-first / edge-first** website starter that encodes
modern best practices for performance, security, SEO, and observability. Clone it, set
your environment variables, and run a single command.

> **Status:** The primary **Next.js 15 (App Router)** implementation is fully wired and
> runnable. Alternative-framework branches (Astro, Qwik) and AWS IaC are provided as
> documented scaffolds — see [`docs/ALTERNATIVE-FRAMEWORKS.md`](docs/ALTERNATIVE-FRAMEWORKS.md)
> and [`infra/aws-cdk`](infra/aws-cdk). This is called out honestly rather than shipped as
> non-working placeholder code.

---

## Features

| Area | What's included |
| --- | --- |
| **Rendering** | RSC by default · SSG (`/blog`) · ISR (`/blog/[slug]`, `/products/[id]`) · streaming SSR (`/dashboard`) · client islands only for interactivity |
| **Performance** | Core Web Vitals targets, 400 KB JS budget enforced in CI, AVIF/WebP images, immutable asset caching, critical-path discipline |
| **Caching** | Browser (immutable) · CDN (`stale-while-revalidate`) · application (Redis cache-aside) · database (read replicas + PgBouncer) · invalidation webhook |
| **Backend** | Stateless APIs, Prisma + PostgreSQL, read-replica routing, rate limiting, env validation, partitioning example |
| **Security** | Strict CSP with per-request nonce, HSTS, `X-Frame-Options`, `Permissions-Policy`, Auth.js v5 ready, WAF rule examples, Dependabot + `npm audit`/Snyk |
| **SEO** | Full crawlable HTML, JSON-LD (Organization, WebSite, Breadcrumb, Article, FAQ, Product), auto `sitemap.xml` + `robots.txt`, clean URLs, pillar-cluster linking |
| **Design / UX** | Mobile-first, WCAG 2.2 AA, ≥44px touch targets, dark mode (no FOUC), skeleton loaders, validated forms, empty/error states, skip link |
| **DevOps** | GitHub Actions (lint, type-check, bundle budget, Lighthouse CI, security scan), Dockerfile (standalone, non-root), `docker-compose`, launch-verify script |

## Tech stack

- **Framework:** Next.js 15+ (App Router) · React 19 · TypeScript **strict** (no `any`)
- **Styling:** Tailwind CSS 4 · `clsx` + `tailwind-merge`
- **Database:** PostgreSQL · Prisma ORM · PgBouncer pooling · read replicas (PlanetScale-compatible)
- **Cache:** Upstash Redis (with in-memory dev fallback)
- **Auth:** Auth.js / NextAuth v5 (HttpOnly, Secure, SameSite cookies)
- **Hosting:** Vercel (default) · Cloudflare Pages branch · AWS (CDK guide)
- **Observability:** Web Vitals RUM endpoint · Sentry-ready · OpenTelemetry-ready · Checkly/Playwright synthetics

---

## Quick start

```bash
git clone <your-fork-url> apex && cd apex
cp .env.example .env.local      # then fill in values (see below)
npm install
npm run dev                     # http://localhost:3000
```

The app runs **with zero external services** in development: if Redis/Postgres
credentials are absent, the cache falls back to memory and content is served from
the sample data in `src/content`. To exercise the full data layer:

```bash
docker compose up -d postgres pgbouncer redis
npm run db:migrate              # create tables
npm run db:seed                 # seed sample rows
```

### Required environment variables

See [`.env.example`](.env.example) for the full list. Minimum to boot:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical base URL (used by SEO, sitemap, OG) |
| `AUTH_SECRET` | Auth.js signing secret (`openssl rand -base64 32`) |
| `REVALIDATE_SECRET` | Shared secret for the cache-invalidation webhook |
| `DATABASE_URL` | Pooled Postgres URL (via PgBouncer in prod) |

Env vars are validated at boot by [`src/lib/env.ts`](src/lib/env.ts) — the build
**fails fast** with a clear message if anything is missing or malformed.

---

## Project structure

```
apex-template/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx              # root layout: fonts, JSON-LD, RUM, skip link
│  │  ├─ page.tsx                # home (SSG / force-static)
│  │  ├─ blog/                   # listing (SSG) + [slug] (ISR)
│  │  ├─ products/[id]/          # product (ISR) + Product JSON-LD
│  │  ├─ dashboard/              # streaming SSR with Suspense
│  │  ├─ sitemap.ts · robots.ts · manifest.ts
│  │  └─ api/                    # health · revalidate · subscribe · vitals
│  ├─ components/                # navbar, footer, islands, json-ld, web-vitals
│  ├─ content/                   # swappable CMS-style data sources
│  └─ lib/                       # env, security, db, cache, rate-limit, seo, utils
├─ prisma/                       # schema, partitioning.sql, seed
├─ middleware.ts                 # edge: CSP nonce, auth, geo, A/B
├─ infra/                        # pgbouncer, cloudflare (wrangler + WAF), aws-cdk
├─ .github/workflows/ci.yml      # lint · types · bundle budget · Lighthouse · security
├─ scripts/verify-launch.mjs     # launch-readiness checker
├─ docs/                         # ARCHITECTURE, DEPLOYMENT, SECURITY, ALTERNATIVE-FRAMEWORKS
├─ Dockerfile · docker-compose.yml · lighthouserc.js
└─ LAUNCH_CHECKLIST.md
```

## Rendering strategy by route

| Route | Strategy | Why |
| --- | --- | --- |
| `/` | SSG (`force-static`) | Marketing content, never user-specific |
| `/blog` | SSG | Built at deploy time from content source |
| `/blog/[slug]` | ISR (`revalidate=3600`) | Fresh within an hour; new slugs render on demand |
| `/products/[id]` | ISR (`revalidate=300`) | Price/stock freshness without per-request cost |
| `/dashboard` | Streaming SSR (`force-dynamic`) | Per-request data, streamed via Suspense |

Interactive **client islands** (`'use client'`): theme toggle, newsletter form,
web-vitals reporter. Everything else is a Server Component shipping zero JS.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `start` | Production build / serve |
| `npm run lint` · `typecheck` · `format` | Quality gates |
| `npm run size` | Check the 400 KB gzipped JS budget (size-limit) |
| `npm run analyze` | Bundle analyzer report |
| `npm run db:migrate` · `db:seed` · `db:studio` | Database workflow |
| `npm run verify:launch` | Run the launch-readiness checklist |
| `npm run test:e2e` | Playwright synthetic/E2E tests |

## API routes

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness probe (`no-store`) |
| `POST` | `/api/revalidate` | Cache-invalidation webhook — header `x-revalidate-secret`, body `{ path }` or `{ tag }` |
| `POST` | `/api/subscribe` | Rate-limited, validated newsletter signup |
| `POST` | `/api/vitals` | RUM ingestion (Web Vitals beacon) |

**Example — invalidate a blog post on CMS publish:**

```bash
curl -X POST https://yoursite.com/api/revalidate \
  -H "x-revalidate-secret: $REVALIDATE_SECRET" \
  -H "content-type: application/json" \
  -d '{"path":"/blog/server-first-rendering"}'
# → { "revalidated": true, "path": "/blog/server-first-rendering", "now": 1730000000000 }
```

## Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). Short version:

- **Vercel:** import the repo, set env vars, deploy. ISR + edge middleware work natively.
- **Cloudflare Pages:** `npx @cloudflare/next-on-pages` then `wrangler pages deploy` — config in `infra/cloudflare`.
- **AWS / Docker:** `docker build -t apex . && docker run -p 3000:3000 --env-file .env.local apex` — see `infra/aws-cdk`.

## Screenshots

> _Add screenshots of `/`, `/blog`, and `/dashboard` here once deployed._

## Troubleshooting

- **Build fails with "Invalid environment variables"** — a required var in `.env.local` is missing/malformed; the error lists each one.
- **`prisma generate` errors** — run it before `build` (CI does this); the Docker build runs it automatically.
- **CSP blocks a script in production** — add a nonce or an explicit source in `src/lib/security.mjs`; dev uses a relaxed policy by design.
- **`npm run size` fails** — a page exceeds 400 KB gzipped; run `npm run analyze` to find the offender (usually a heavy client component that should be a Server Component).

## License

MIT — see [`LICENSE`](LICENSE).
