# Cloudflare WAF — starter rules

Apply these as Custom Rules (Security → WAF):

1. **Block known-bad paths**
   `(http.request.uri.path contains "/wp-admin") or (http.request.uri.path contains "/.env")` → Block
2. **Rate-limit auth endpoints**
   Path `/api/subscribe` or `/api/auth/*` → 10 req / 10s per IP → Block
3. **Challenge suspicious bots**
   `cf.threat_score gt 14` → Managed Challenge
4. **Enforce method allowlist on APIs**
   `(http.request.uri.path contains "/api/") and not (http.request.method in {"GET" "POST"})` → Block

> Vercel equivalent: configure Firewall rules + Attack Challenge Mode in the dashboard.
