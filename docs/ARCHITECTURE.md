# Architecture

## Principle: server-first, edge-first, modular monolith

Apex is a **modular monolith** — a single deployable, organised by domain
(`content`, `commerce`/products, `auth`, observability). Boundaries are explicit
(each domain owns its data source + components) so a module can later be
extracted into a service without a rewrite. Extraction is **documented, not
implemented** — premature microservices add operational cost without payoff at
this stage.

```
            ┌───────────────── Edge (middleware.ts) ─────────────────┐
  Request → │ CSP nonce · auth gate · geo · A/B bucket · WAF (host)   │
            └────────────────────────┬───────────────────────────────┘
                                     │
        ┌────────────────────────────┴────────────────────────────┐
        │                  Next.js App Router                       │
        │  RSC (default) → SSG / ISR / streaming-SSR per route      │
        │  Client islands hydrate only where interactive            │
        └───────┬───────────────────────────────┬───────────────────┘
                │                               │
        ┌───────┴────────┐             ┌────────┴─────────┐
        │ Cache (lib)    │             │ Data (lib/db)    │
        │ Redis ↔ memory │             │ Prisma + replicas│
        └───────┬────────┘             └────────┬─────────┘
                │                               │
           Upstash Redis              PgBouncer → PostgreSQL
                                       (primary + read replica)
```

## Rendering decision tree
1. Is the page indexable? → never pure CSR.
2. Is the content the same for everyone and rarely changing? → **SSG**.
3. Does it change on a schedule / on publish? → **ISR** (+ revalidate webhook).
4. Is it per-request / real-time? → **streaming SSR** with Suspense boundaries.
5. Is a region of the page interactive? → wrap just that region in a client island.

## Caching layers
- **Browser:** fingerprinted `/_next/static/*` → `immutable`, 1 year.
- **CDN/edge:** HTML + API responses with `s-maxage` + `stale-while-revalidate`.
- **Application:** `cached(key, ttl, fn)` cache-aside helper over Redis.
- **Database:** reads routed to replicas; PgBouncer transaction pooling; query
  indexes derived from access patterns; monthly partitioning for high-write tables.

## Data layer notes
- `DATABASE_URL` is the pooled connection (`?pgbouncer=true&connection_limit=1`).
- `DIRECT_DATABASE_URL` bypasses the pooler for migrations only.
- `db.$primary()` forces a read against the primary for read-after-write consistency.
