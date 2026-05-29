# Deployment

## Vercel (default)
1. Import the repo in Vercel.
2. Add env vars from `.env.example` (Production + Preview).
3. Deploy. ISR, edge middleware, and image optimization work natively.
4. Enable Vercel Analytics for RUM; point `/api/vitals` forwarding at it.
5. Configure Firewall rules + Attack Challenge Mode for WAF.

## Cloudflare Pages (branch)
```bash
npx @cloudflare/next-on-pages
npx wrangler pages deploy .vercel/output/static
```
Config in `infra/cloudflare/wrangler.toml`. Add WAF custom rules from
`infra/cloudflare/waf-rules.md`. Use Cloudflare Cache Rules for
`stale-while-revalidate` on HTML.

## Docker / AWS
```bash
docker build -t apex .
docker run -p 3000:3000 --env-file .env.local apex
# or the full local stack:
docker compose up --build
```
For AWS, deploy the container to ECS Fargate behind CloudFront + WAFv2, with
RDS (primary + read replica) and ElastiCache. See `infra/aws-cdk/README.md`.

## CI/CD & DORA-elite targets
- GitHub Actions gates every PR on lint, types, **bundle budget**, **Lighthouse**, and security.
- Aim for daily deploys, < 1h lead time, and canary or blue-green rollouts
  (Vercel skew protection / weighted Cloudflare deployments / ECS blue-green).
- Roll back automatically on a vitals regression > 10% or error-budget burn alert.
