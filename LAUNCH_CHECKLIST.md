# 🚀 Launch Readiness Checklist

Run `npm run verify:launch` to auto-check the items marked **(auto)**.
Field metrics (RUM) and live monitoring must be verified manually after deploy.

## Performance
- [ ] **(auto)** All pages use RSC/SSR/SSG — no pure client-side rendering
- [ ] **(auto)** Per-page client JS ≤ 400 KB gzipped (`npm run size`)
- [ ] **(auto)** Images served as AVIF/WebP, lazy-loaded by default
- [ ] **(auto)** Fingerprinted assets cached `immutable`
- [ ] LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 (p75) green in RUM
- [ ] Edge TTFB < 100 ms in target regions

## Caching
- [ ] CDN edge caching enabled with `stale-while-revalidate`
- [ ] Redis (or Edge Config) wired for query/result caching
- [ ] Read replicas configured; PgBouncer in front of Postgres
- [ ] **(auto)** Cache-invalidation webhook live (`/api/revalidate`)

## Security
- [ ] **(auto)** Security headers + strict CSP applied
- [ ] **(auto)** HSTS preload enabled in production
- [ ] Auth.js v5 configured with short-lived tokens + silent refresh
- [ ] WAF rules deployed (see `infra/cloudflare/waf-rules.md`)
- [ ] **(auto)** Supply-chain scanning in CI (Dependabot + audit/Snyk)

## SEO
- [ ] **(auto)** JSON-LD structured data present
- [ ] **(auto)** `sitemap.xml` + `robots.txt` auto-generated
- [ ] Clean URL hierarchy + pillar-cluster internal linking
- [ ] Dynamic per-page meta + canonical tags verified

## Accessibility & UX
- [ ] WCAG 2.2 AA: contrast, focus states, skip link, reduced-motion
- [ ] Touch targets ≥ 44 px; mobile-first verified on real devices
- [ ] Loading (skeletons), empty, and error states present
- [ ] Forms validated client + server side

## DevOps & Observability
- [ ] **(auto)** CI gates: lint, type-check, bundle budget, Lighthouse, security
- [ ] **(auto)** TypeScript strict, no `any`
- [ ] RUM (Vercel Analytics / Sentry / Datadog) receiving vitals
- [ ] Synthetic checks from ≥ 5 regions (Checkly / Playwright)
- [ ] OpenTelemetry tracing exporting
- [ ] Alerts: vitals regression > 10%, error-budget exhaustion
- [ ] CI/CD: canary or blue-green deploy, < 1h lead time
