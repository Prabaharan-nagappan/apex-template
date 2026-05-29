# Security

## Headers (src/lib/security.mjs + middleware.ts)
- **Content-Security-Policy** — per-request nonce + `strict-dynamic` in prod;
  relaxed (`unsafe-inline`) only in dev for DX.
- **Strict-Transport-Security** — `max-age=63072000; includeSubDomains; preload` (prod).
- **X-Frame-Options: DENY**, **X-Content-Type-Options: nosniff**,
  **Referrer-Policy: strict-origin-when-cross-origin**, locked **Permissions-Policy**.

## OWASP Top 10 (2025) mitigations
| Risk | Mitigation in this template |
| --- | --- |
| Broken access control | Edge auth gate + route checks; deny APIs in `robots` |
| Cryptographic failures | HTTPS-only (HSTS), HttpOnly+Secure+SameSite cookies |
| Injection | Prisma parameterised queries; Zod input validation everywhere |
| Insecure design | Fail-fast env validation; rate limiting; least-privilege secrets |
| Security misconfig | Strict CSP, no `x-powered-by`, non-root Docker user |
| Vulnerable components | Dependabot + `npm audit` + optional Snyk gate in CI |
| Auth failures | Auth.js v5, short-lived tokens, silent refresh |
| Data integrity | Signed webhook secret on `/api/revalidate` |
| Logging/monitoring | RUM + OpenTelemetry-ready + alerting hooks |
| SSRF | `images.remotePatterns` allowlist; `connect-src` CSP |

## Secrets
Never commit `.env*`. All secrets come from the host's secret manager. Code
reads them through the validated `env` object only.

## Reporting
Disclose vulnerabilities privately to the maintainers before public disclosure.
